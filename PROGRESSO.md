# Progresso da LP TurnPoint (v3)

Branch: `claude/festive-noether-gqqfy4` · Pasta da página: `v3/`
O que falta fazer está em `PENDENTES.md`.
Página do projeto no Notion: https://app.notion.com/p/439023e85c1d8157985cee8a18518ab4

## Sessão de 16-17 dezembro 2026

### Estrutura atual da página
1. Hero: "Geramos oportunidades qualificadas para empresas de serviços." (faixa de setores removida)
2. Dor (escura): 4 dores numeradas no verde do logotipo
3. Resultados: cartões "Em breve" e as 4 métricas que medimos
4. Sistema (escura): "ligado." em coral; sem animação nos números nem linhas de resultado nos cards
5. Papéis: divisão de funções com o texto do Pedro
6. Sobre (bege): texto do Pedro, logotipo como marca de água
7. FAQ: 5 perguntas definidas pelo Pedro (sem "Resposta em 24h úteis")
8. CTA final (escura): "Vamos perceber o que pode melhorar no seu negócio." + blocos "Na conversa" / "Fica consigo"; círculo pequeno e estático; sem "Sem compromisso"
9. Formulário (escura): card com título "Peça a sua sessão gratuita." e linha curta dentro do card
10. Rodapé: geral@turnpoint.pt, telefone, link da Política de Privacidade, ícones Instagram/Facebook/LinkedIn (sem logotipo gigante)

### Decisões tomadas hoje
- Removidas as dobras "O que muda em relação a uma agência" e "Para quem é / para quem não é". A filtragem de clientes passa a ser feita no formulário.
- Formulário em 2 passos, só dropdowns no passo 2:
  - Passo 1: nome, empresa, email, telemóvel e consentimento RGPD (enviado ao webhook ao carregar em "Continuar")
  - Passo 2: serviço, nº de colaboradores, "O que precisa de melhorar primeiro?", quem atende
- O contrato é de 3 meses no mínimo. A pergunta do investimento fica fora do FAQ (a resposta seria sempre "depende").
- Não copiar estruturas de concorrentes (ex.: Tiago Nicho).
- Nova página `v3/privacidade/` (Política de Privacidade, 9 secções, conservação de 24 meses).
- Gradientes subtis em todos os fundos, mantendo o grão.

### SEO e AEO (17/12)
- Meta description, canonical, Open Graph e dados estruturados (empresa, site e FAQ) em `v3/index.html`
- `v3/llms.txt` (resumo para assistentes de IA), `v3/robots.txt` e `v3/sitemap.xml`

### Segurança do formulário (31/12)
- Netlify Function `/api/lead` entre a página e o Make: origem, honeypot, validação, Turnstile e chave para o Make
- `netlify.toml`: publica só a `v3`, cabeçalhos de segurança e redirecionamento sem www
- Nova página `v3/obrigado/` (noindex); Enter no passo 1 corrigido; aviso com contactos se o envio falhar
- Captação de UTMs, gclid e fbclid no envio

### Revisões feitas
- Revisão de código e de segurança: as conclusões estão em `PENDENTES.md`. Nada foi corrigido ainda, por decisão do Pedro.

### Threads ainda abertas no preview
- Copy do CTA final
- Elevação dos cards ao passar o rato
- Opacidade da marca de água do Sobre
- Frase curta dentro do card do formulário
