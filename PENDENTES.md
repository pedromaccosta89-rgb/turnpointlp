# Pendentes da landing page (v3)

Lista guardada a 17/12/2026 para tratar mais tarde.

## Segurança (antes de ir para o ar)

1. **Proteção do webhook do Make.** O `WEBHOOK_URL` fica visível no código da página.
   - Acrescentar um campo honeypot invisível ao formulário e filtrá-lo no Make.
   - No Make, validar os campos (formato do email, 9 dígitos no telefone) e limitar o tamanho do texto.
   - O URL do webhook tem de ser `https://`.
2. **Publicar só o necessário.** Fazer upload só do conteúdo da `v3` (com `privacidade/` e `assets/`) e da página de obrigado. Nunca a raiz do repositório, que tem `.git`, `.claude/`, `skills-lock.json`, o `.docx` e a `v2`.
3. **Página de obrigado.** Refazer `obrigado/index.html` no estilo da v3:
   - sem o Tailwind por CDN (`cdn.tailwindcss.com`);
   - trocar o título "PointLevel" por TurnPoint.
4. **Cabeçalhos de segurança.** HTTPS forçado, `Content-Security-Policy`, `X-Frame-Options` e `Referrer-Policy`. Vão no `.htaccess` (cPanel) ou no `_headers` (Netlify). Falta decidir o alojamento.

## Revisão de código

- **Formulário:** carregar em Enter na parte 1 submete o formulário e fica preso com um erro, sem campo visível em falta (`v3/index.html`, handler de submit).
- **CSS morto:** cerca de 8 KB de regras de secções que já foram removidas. É para apagar.
- **SVG repetido:** as faixas animadas têm o mesmo SVG 36 vezes inline. Passar a um `<symbol>` poupa ~10 KB.

## Dados em falta

- `WEBHOOK_URL` do Make.
- URLs do Instagram, Facebook e LinkedIn, no objeto `SOCIAL`.
- Política de Privacidade:
  - confirmar o prazo de 24 meses;
  - nomear ou não as ferramentas (Make, CRM);
  - NIF.
- CTA final: confirmar que a "lista do que melhorar" é entregue no fim da sessão.
- Link do WhatsApp: saiu com a coluna do formulário. Decidir se volta à página, e onde.

## SEO e AEO (feito a 17/12: meta, canonical, Open Graph, schema JSON-LD, `llms.txt`, `robots.txt`, `sitemap.xml`)

- **Domínio:** confirmado `https://www.turnpoint.pt/` (17/12). A LP fica na raiz do domínio; a versão `turnpoint.pt` sem www deve redirecionar (301) para a versão com www.
- **Imagem de partilha:** criar uma `og:image` de 1200×630 e passar o `twitter:card` a `summary_large_image`.
- **Redes sociais:** quando houver URLs, acrescentar `sameAs` ao schema.
- **Depois de publicar:** submeter o sitemap no Google Search Console e no Bing Webmaster Tools (o ChatGPT e o Copilot usam o índice do Bing).
- **Perfil da empresa no Google:** criar ou rever o Google Business Profile de Lagos, com a mesma descrição da página.
- **obrigado/:** quando for refeita, levar `noindex`.
