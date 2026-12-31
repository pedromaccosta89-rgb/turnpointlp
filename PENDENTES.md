# Pendentes da landing page (v3)

Lista guardada a 17/12/2026 para tratar mais tarde.

## Configurar no Netlify
- Cenário Make → Bigin: seguir `MAKE-BIGIN.md` (campos a criar no Bigin, módulos do cenário, fases "Lost"/"Negative" mal classificadas).
 (antes de ir para o ar)

O intermediário já está feito: a página envia para `/api/lead` (`netlify/functions/lead.mjs`), que valida e passa ao Make. O URL do Make nunca aparece na página. O `netlify.toml` publica só a pasta `v3`, põe os cabeçalhos de segurança e redireciona `turnpoint.pt` para `www.turnpoint.pt`.

1. **Cloudflare Turnstile** (grátis, em dash.cloudflare.com → Turnstile): criar um widget para `www.turnpoint.pt` e `turnpoint.pt`.
   - A chave **pública** (site key) vai para `TURNSTILE_SITEKEY` em `v3/index.html`.
   - A chave **secreta** vai para a variável `TURNSTILE_SECRET` no Netlify.
   - Sem estas duas chaves, a função recusa todos os envios (falha fechada).
2. **Make:** criar o webhook personalizado e ativar a autenticação por API key.
   - Variável `MAKE_WEBHOOK_URL` no Netlify, com o URL do webhook.
   - Variável `MAKE_API_KEY` no Netlify, com a mesma chave configurada no webhook (vai no cabeçalho `x-make-apikey`).
3. **Netlify:** ligar o repositório e confirmar que o publish directory é `v3` (já está no `netlify.toml`). Ligar o domínio `www.turnpoint.pt`.
4. **Limite de envios:** a função pede no máximo 10 envios por minuto por IP. Confirmar no painel do Netlify que o plano aplica este limite. Se não aplicar, o Turnstile continua a travar os bots.
5. **Teste no ar:** enviar um pedido real e ver se chega ao Make e ao Bigin.

## Revisão de código

- **CSS morto:** cerca de 8 KB de regras de secções que já foram removidas. É para apagar.
- **SVG repetido:** as faixas animadas têm o mesmo SVG 36 vezes inline. Passar a um `<symbol>` poupa ~10 KB.

## Dados em falta

- Política de Privacidade:
  - confirmar o prazo de 24 meses;
  - nomear ou não as ferramentas (Make, CRM). A Netlify e o Cloudflare Turnstile já estão nomeados;
  - NIF.
- CTA final: confirmar que a "lista do que melhorar" é entregue no fim da sessão.
- Link do WhatsApp: saiu com a coluna do formulário. Decidir se volta à página, e onde.

## SEO e AEO (feito a 17/12: meta, canonical, Open Graph, schema JSON-LD, `llms.txt`, `robots.txt`, `sitemap.xml`)

- **Domínio:** confirmado `https://www.turnpoint.pt/` (17/12). A LP fica na raiz do domínio; a versão `turnpoint.pt` sem www deve redirecionar (301) para a versão com www.
- **Imagem de partilha:** criar uma `og:image` de 1200×630 e passar o `twitter:card` a `summary_large_image`.
- **Depois de publicar:** submeter o sitemap no Google Search Console e no Bing Webmaster Tools (o ChatGPT e o Copilot usam o índice do Bing).
- **Perfil da empresa no Google:** criar ou rever o Google Business Profile de Lagos, com a mesma descrição da página.
