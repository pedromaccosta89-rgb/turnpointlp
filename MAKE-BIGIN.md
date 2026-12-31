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

## Campos a criar no Bigin (recomendado)

No módulo **Pipelines**, para conseguires filtrar e medir de onde vêm os negócios:

| Campo | Tipo | Valores |
|---|---|---|
| Origem do lead | Lista | Landing page · Cold email · Cold call · Redes sociais · Indicação |
| Serviço | Lista | as 6 opções do formulário |
| Colaboradores | Lista | Só eu · 2 a 5 · 6 a 10 · Mais de 10 |
| Desafio | Lista | as 4 opções do formulário |
| Quem atende | Lista | Eu · Uma pessoa dedicada · Equipa comercial · Ninguém em específico |
| Campanha | Texto | `utm_campaign` |
| Fonte | Texto | `utm_source / utm_medium` |

Se preferires não criar campos agora, tudo isto vai para a `Description` do negócio e funciona na mesma. Só não dá para filtrar.

## Cenário no Make

**1. Webhook personalizado**
- Ativar a autenticação por API key, com o mesmo valor que `MAKE_API_KEY` no Netlify.
- Definir a estrutura de dados com o JSON acima.

**2. Bigin › Search Contacts**, por `Email` = `email`.

**3. Router**

*Rota A: contacto não existe*
- **Search Companies** pelo nome = `empresa`. Se não existir, **Create a Company**.
- **Create a Contact:**
  - `First_Name` = `{{if(length(split(nome; " ")) > 1; first(split(nome; " ")); "")}}`
  - `Last_Name` = `{{if(length(split(nome; " ")) > 1; last(split(nome; " ")); nome)}}`
  - `Email` = `email`
  - `Mobile` = `telefone`
  - `Account_Name` = id da empresa

*Rota B: contacto existe*
- **Update a Contact:** só o telefone, se mudou.

**4. Negócio** (depois do router)

*Se `etapa` = 1*
- Procurar um negócio aberto deste contacto em "Novas Oportunidades". Se já houver, não criar outro.
- Se não houver, **Create a Pipeline record**:
  - `Deal_Name` = `{{empresa}} · Diagnóstico`
  - `Contact_Name` = id do contacto
  - `Account_Name` = id da empresa
  - `Sub_Pipeline` = `Jornada de vendas`
  - `Stage` = `Novas Oportunidades`
  - `Closing_Date` = hoje + 14 dias
  - `Origem do lead` = `Landing page`
  - Campanha e Fonte a partir das UTMs
- Adicionar a tag **`LP incompleto`**.

*Se `etapa` = 2*
- Encontrar o negócio criado na etapa 1.
- **Update:** Serviço, Colaboradores, Desafio e Quem atende, mais um resumo na `Description`.
- Remover a tag `LP incompleto`.
- **Create a Task:**
  - "Ligar para marcar o diagnóstico", ligada ao negócio
  - prazo: hoje
  - prioridade alta

**5. Aviso para ti**
- Email (ou WhatsApp pela Evolution API) com nome, empresa, telefone, desafio e o link do negócio no Bigin.
- Na etapa 1 o aviso pode ser mais curto: "lead parcial".

**6. Tratamento de erros**
- Juntar um *error handler* (Resume ou Rollback) nos módulos do Bigin e um email para ti se falhar, para nenhum lead se perder em silêncio.

## Coisas a rever no Bigin

- As fases **"Lost"** e **"Negative"** estão marcadas como *Closed Won* com probabilidade de 100%. Nos relatórios contam como negócios ganhos. Convém passá-las para *Closed Lost* ou apagá-las. O mesmo vale para "Next Stage", se não for usada.
- As probabilidades sobem de 9% em 9% até 90% em "Reunião de Proposta". Isto faz um "Follow Up 5" valer mais do que uma "Reunião Oportunidade" no *forecast*.
