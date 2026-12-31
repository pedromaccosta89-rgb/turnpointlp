// Intermediário entre o formulário da LP e o Make.
// O URL do webhook e as chaves ficam em variáveis de ambiente do Netlify, nunca no código da página.
//
// Variáveis de ambiente (Netlify > Site configuration > Environment variables):
//   MAKE_WEBHOOK_URL   obrigatória  URL do webhook do Make
//   MAKE_API_KEY       recomendada  chave enviada no cabeçalho x-make-apikey (configurar a mesma no webhook do Make)
//   TURNSTILE_SECRET   obrigatória  chave secreta do Cloudflare Turnstile
//   ALLOWED_ORIGINS    opcional     origens aceites, separadas por vírgulas (por omissão: www.turnpoint.pt e turnpoint.pt)

const OPCOES = {
  servico: ['AVAC e climatização', 'Manutenção e limpeza', 'Imobiliário', 'Clínicas e saúde', 'Spa e bem-estar', 'Outro'],
  colaboradores: ['Só eu', '2 a 5', '6 a 10', 'Mais de 10'],
  desafio: ['Mais pedidos qualificados', 'Responder mais depressa aos pedidos', 'Organizar e automatizar processos', 'Ainda não sei, preciso de um diagnóstico'],
  atende: ['Eu', 'Uma pessoa dedicada', 'Equipa comercial', 'Ninguém em específico'],
};
const ORIGEM_CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'referrer'];
const MAX_BYTES = 8 * 1024;

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
// Aspas e barras invertidas trocadas: o Make monta o JSON para o Bigin com estes valores lá dentro.
const txt = (v, max) => (typeof v === 'string'
  ? v.trim().replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\\/g, '/').replace(/"/g, '\u201d').slice(0, max)
  : '');

export function validar(d) {
  const etapa = d.etapa === '2' ? '2' : d.etapa === '1' ? '1' : null;
  if (!etapa) return { erro: 'etapa' };
  const out = {
    etapa,
    nome: txt(d.nome, 100),
    empresa: txt(d.empresa, 120),
    email: txt(d.email, 254).toLowerCase(),
    telefone: txt(d.telefone, 30),
  };
  if (out.nome.length < 2) return { erro: 'nome' };
  if (!out.empresa) return { erro: 'empresa' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(out.email)) return { erro: 'email' };
  const digitos = out.telefone.replace(/[^\d+]/g, '');
  if (!/^\+?\d{9,15}$/.test(digitos)) return { erro: 'telefone' };
  out.telefone = digitos;
  if (d.rgpd !== 'on' && d.rgpd !== true) return { erro: 'rgpd' };
  out.rgpd = true;
  if (etapa === '2') {
    for (const [k, lista] of Object.entries(OPCOES)) {
      if (!lista.includes(d[k])) return { erro: k };
      out[k] = d[k];
    }
  }
  for (const k of ORIGEM_CAMPOS) { const v = txt(d[k], 300); if (v) out[k] = v; }
  const pagina = txt(d.pagina, 500);
  if (/^https:\/\//.test(pagina)) out.pagina = pagina;
  return { dados: out };
}

async function turnstileOk(token, ip) {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret || typeof token !== 'string' || !token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const j = await r.json();
    return j.success === true;
  } catch { return false; }
}

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { ok: false });

  const permitidas = (process.env.ALLOWED_ORIGINS || 'https://www.turnpoint.pt,https://turnpoint.pt')
    .split(',').map(s => s.trim()).filter(Boolean);
  if (!permitidas.includes(req.headers.get('origin') || '')) return json(403, { ok: false });

  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, { ok: false });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json(413, { ok: false });
  let d; try { d = JSON.parse(raw); } catch { return json(400, { ok: false }); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return json(400, { ok: false });

  // Honeypot: um humano nunca preenche este campo. Responde "ok" para não dar pistas ao bot.
  if (typeof d.website === 'string' && d.website.trim() !== '') return json(200, { ok: true });

  const { dados, erro } = validar(d);
  if (erro) return json(400, { ok: false, campo: erro });

  if (!(await turnstileOk(d.turnstile, context?.ip))) return json(403, { ok: false, campo: 'verificacao' });

  const url = process.env.MAKE_WEBHOOK_URL;
  if (!url) { console.error('MAKE_WEBHOOK_URL em falta'); return json(500, { ok: false }); }

  dados.origem = 'lp-v3';
  dados.recebido_em = new Date().toISOString();
  const headers = { 'content-type': 'application/json' };
  if (process.env.MAKE_API_KEY) headers['x-make-apikey'] = process.env.MAKE_API_KEY;
  try {
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(dados), signal: AbortSignal.timeout(8000) });
    if (!r.ok) { console.error('Make respondeu', r.status); return json(502, { ok: false }); }
  } catch (e) { console.error('Falha ao contactar o Make', e?.name); return json(502, { ok: false }); }
  return json(200, { ok: true });
};

export const config = {
  path: '/api/lead',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
