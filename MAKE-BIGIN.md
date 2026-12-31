# Formulário da LP → Make → Bigin

Mapeamento feito a partir da estrutura real do Bigin (lida a 31/12/2026, só leitura).

## O que existe no Bigin

- **Pipeline:** layout "Sales Pipeline", sub-pipeline **"Jornada de vendas"** (valor na API: `Sales Pipeline Standard`).
- **Fases**, por esta ordem: Novas Oportunidades · 1º Contacto · Follow Up · Follow Up 2 a 5 · Break Up · Reunião Oportunidade · Reunião de Proposta · Ganho · Perdido.
- **Obrigatórios num negócio:** `Deal_Name`, `Contact_Name`, `Sub_Pipeline`, `Stage`, `Closing_Date`.
- **Contactos:** `Last_Name` é obrigatório. O `Email` é único (sem distinguir maiúsculas), por isso dá para fazer *upsert* pelo email sem criar duplicados.
- **Campos personalizados:** nenhum para as respostas do formulário nem para as UTMs.

## Dados que chegam ao Make

O intermediário do Netlify envia um JSON por etapa:

| Campo | Etapa | Exemplo |
|---|---|---|
| `etapa` | 1 e 2 | `"1"` ou `"2"` |
| `nome`, `empresa`, `email`, `telefone` | 1 e 2 | email em minúsculas, telefone só com dígitos |
| `rgpd` | 1 e 2 | `true` |
| `servico`, `colaboradores`, `desafio`, `atende` | 2 | valores fixos das opções do formulário |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `fbclid`, `referrer` | 1 e 2 | só vêm se existirem |
| `pagina`, `origem` (`lp-v3`), `recebido_em` | 1 e 2 | |

## Campos: o que já existe e o que falta

Verificado nos três módulos (negócios, empresas e contactos) a 31/12/2026.

**Já existem e vão ser reaproveitados** (todos nas Empresas):

| Resposta do formulário | Campo existente | Mapeamento |
|---|---|---|
| Origem do lead | **Fonte da Lead** (lista) | `Anúncios` se vier `gclid`, `fbclid` ou `utm_medium` pago; senão `Formulário Web` |
| Serviço | **Company Type** (lista) | ver a tabela de valores na API mais abaixo |
| Colaboradores | **Dimensão** (lista) | Só eu, 2 a 5, 6 a 10 → `1-10 funcionários`; Mais de 10 → `10-30 funcionários` |
| Temperatura | **Lead Rating** (Frio/Morno/Quente) | opcional: `Morno` na etapa 1, `Quente` na etapa 2 |

Nos contactos só existe um campo personalizado (LinkedIn Profile), e nenhum se sobrepõe.

**Criados nos negócios a 31/12** (nomes na API: `Desafio`, `Quem_Atende`, `Campanha`):

| Campo | Tipo | Valores |
|---|---|---|
| Desafio | Lista | Mais pedidos qualificados · Responder mais depressa aos pedidos · Organizar e automatizar processos · Ainda não sei, preciso de um diagnóstico |
| Quem atende | Lista | Eu · Uma pessoa dedicada · Equipa comercial · Ninguém em específico |
| Campanha | Texto | `utm_source / utm_medium / utm_campaign` |

As 4 opções que faltavam no Company Type foram acrescentadas a 31/12.

### Valores a enviar pela API

O Bigin guarda dois valores em cada opção de uma lista: o que se vê no ecrã e o valor interno. A API usa o **valor interno**, e em algumas opções antigas ele é diferente do que aparece no ecrã.

**Company Type** (`Account_Type`):

| Formulário (`servico`) | Valor a enviar |
|---|---|
| AVAC e climatização | `Partner` (aparece como "Avac") |
| Manutenção e limpeza | `Limpeza de propriedades` |
| Imobiliário | `Imobiliário` |
| Clínicas e saúde | `Clínicas e saúde` |
| Spa e bem-estar | `Spa e bem estar` (sem hífen) |
| Outro | `Outro` |

**Quem Atende** (`Quem_Atende`): "Equipa comercial" → enviar `Equipa Comercial`. O nome no ecrã foi corrigido, mas o valor interno ficou com C maiúsculo. As outras 3 opções vão tal e qual.

**Desafio** (`Desafio`): as 4 opções vão tal e qual.

No Make, isto faz-se com um `switch()` no campo, por exemplo: `{{switch(servico; "AVAC e climatização"; "Partner"; "Manutenção e limpeza"; "Limpeza de propriedades"; "Spa e bem-estar"; "Spa e bem estar"; servico)}}`.

**Atenção ao telefone:** o campo "Telemóvel" das Empresas só aceita 10 caracteres, e `+351966285373` tem 13. O telefone do formulário vai para o `Mobile` do contacto, que aceita 30.

A resposta exata de cada pergunta fica também na `Description` do negócio. Assim, os mapeamentos aproximados (por exemplo, "Só eu" → "1-10 funcionários") não perdem informação.

## Cenário no Make (criado a 31/12)

- Nome: **LP TurnPoint → Bigin (formulário)**, ID 10439322, na org TurnPoint (4188066, eu2), team 2032909.
- Link: https://eu2.make.com/2032909/scenarios/10439322
- Estado: **desligado** até ao primeiro teste.
- Ligação ao Bigin: "Pedro's Bigin by Zoho CRM connection" (14819594).
- Todos os passos usam o módulo **Make an API Call** do Bigin, com caminhos `/v2/...`. Assim a empresa e o contacto fazem *upsert* e não se duplicam.

**Fluxo**
1. **Webhook** "Formulário LP".
2. **Empresa: criar ou atualizar.** `POST /v2/Accounts/upsert`, chave `Account_Name`. Grava Fonte da Lead (Anúncios se houver gclid/fbclid ou utm_medium com cpc/paid, senão Formulário Web) e Lead Rating (Morno no passo 1, Quente no passo 2).
3. **Contacto: criar ou atualizar.** `POST /v2/Contacts/upsert`, chave `Email`. Nome partido em First/Last, Mobile, ligado à empresa.
4. **Router**
   - **Passo 1** (`etapa` = 1): lê os negócios do contacto (`GET /v2/Contacts/{id}/Pipelines`) e procura um em Novas Oportunidades. Se não houver, cria `{{empresa}} · Diagnóstico` (Jornada de vendas, Novas Oportunidades, fecho a 14 dias, Campanha, tag `LP incompleto`).
   - **Passo 2** (`etapa` = 2): atualiza a empresa (Company Type, Dimensão) e procura o negócio aberto.
     - Se existir: completa-o (Desafio, Quem Atende, Description com todas as respostas), cria a tarefa "Ligar para marcar o diagnóstico" (hoje, prioridade alta) e tira a tag.
     - Se não existir: cria o negócio já completo e a tarefa.

**O que o teste de 31/12 mostrou (ficou corrigido no cenário)**
- Criar negócio exige `Pipeline: {id: 1051868000000032043}` (layout "Sales Pipeline"), `Sub_Pipeline` = `Jornada de vendas` e `Stage` = `Novas Oportunidades`: os nomes como aparecem no ecrã, não os valores internos.
- A pesquisa `/Pipelines/search` por contacto não encontra negócios acabados de criar. Por isso o cenário lê a lista de negócios do contacto e escolhe o de Novas Oportunidades com `first(map(...; "id"; "Stage"; "Novas Oportunidades"))`.
- Scoring (31/12): o módulo 15 calcula a pontuação de 0 a 100 (passo 2 = 30, passo 1 = 10; serviço até 20; colaboradores até 20; desafio até 15; quem atende até 10; email de empresa 5). O módulo 16 converte-a em Quente (70 ou mais), Morno (40 a 69) ou Frio. O número vai para o campo `Scoring` do negócio, a temperatura vai para o `lead_rating` da empresa e para uma tag do negócio. A tarefa só fica com prioridade alta se o lead for Quente. No passo 2, o módulo 14 tira "LP incompleto" e qualquer tag de temperatura antiga e o módulo 17 põe a nova. As cores das tags definem-se à mão no Bigin, porque a ligação do Make não tem permissão para mexer nas definições das tags.
- Lead Source do negócio = `Landing Page` (opção criada no Bigin a 31/12), nos dois módulos que criam negócios e no que completa o negócio no passo 2.
- Tarefa ligada ao negócio: `What_Id` + `$se_module` = `Deals`.
- Tirar a tag: corpo JSON `{"tags":[{"name":"LP incompleto"}],"ids":[...]}`.
- Upsert do contacto com o mesmo email atualiza e não duplica.
- Registos de teste criados no Bigin (para apagar): empresa "Teste TurnPoint LP", contacto "Teste TurnPoint" (teste-lp@turnpoint.pt), negócio "Teste TurnPoint LP · Diagnóstico" e a tarefa ligada.

**Proteção do JSON:** o `lead.mjs` troca `"` por `”` e `\` por `/` nos campos de texto, para um nome com aspas não partir o pedido ao Bigin.

**Por fazer**
- Webhook: ativar a autenticação por API key no Make, com o mesmo valor que `MAKE_API_KEY` no Netlify.
- Primeiro teste com dados fictícios (passo 1 e passo 2) e confirmar no Bigin.
- Aviso para ti (email ou WhatsApp) e tratamento de erros, se quiseres.

## Coisas a rever no Bigin

- As fases **"Lost"** e **"Negative"** estão marcadas como *Closed Won* com probabilidade de 100%. Nos relatórios contam como negócios ganhos. Convém passá-las para *Closed Lost* ou apagá-las. O mesmo vale para "Next Stage", se não for usada.
- As probabilidades sobem de 9% em 9% até 90% em "Reunião de Proposta". Isto faz um "Follow Up 5" valer mais do que uma "Reunião Oportunidade" no *forecast*.
