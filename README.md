# H.I.K · Sites sob medida

Site para clientes da H.I.K: vitrine de serviços, **orçamento interativo** com preço e prazo ao vivo, **agendamento de conversa gratuita** e **painel administrativo**.

## O que tem

- **Página inicial**: serviços, pacotes com preço "a partir de", projetos reais, processo e perguntas frequentes.
- **/orcamento**: o cliente escolhe o tipo de site, as funcionalidades, o número de páginas e o prazo, e vê a faixa de preço e o prazo atualizando com animação. Ao salvar, recebe um link só dele (`/orcamento/<token>`) e pode agendar a conversa direto dali.
- **/agendar**: dias e horários livres (calculados pela sua agenda, pelos dias bloqueados, pela antecedência mínima e pelos horários já ocupados). A confirmação tem Google Agenda, arquivo .ics, WhatsApp e cancelamento.
- **/admin**: visão geral, agendamentos (status, link da reunião, anotações, mensagem pronta no WhatsApp), orçamentos (funil Novo → Em conversa → Fechado/Perdido), agenda semanal e dias bloqueados, pacotes e todos os preços do configurador.

## Segurança

| Camada | O que faz |
|---|---|
| Rate limit (Postgres) | Login: 8 tentativas / 15 min por IP e 10 por e-mail. Agendamento: 5 / hora. Orçamento: 10 / hora. Funciona entre instâncias serverless. |
| CAPTCHA Cloudflare Turnstile | Invisível; só pede interação se o visitante parecer robô. Protege login, agendamento e orçamento. Falha fechada se a Cloudflare não responder. |
| Trava de tempo assinada (HMAC) | O servidor carimba a hora em que entregou o formulário; envio em menos de 2,5 s ou carimbo forjado/vencido é recusado. |
| Campo-armadilha | Campo invisível que só robôs preenchem. |
| Senhas e sessões | Argon2id, comparação em tempo constante (sem revelar se o e-mail existe), cookie httpOnly + SameSite, só o hash do token fica no banco. |
| Painel | Proxy barra quem não tem cookie e cada página/ação valida a sessão no servidor. |
| Cabeçalhos | Content-Security-Policy, HSTS, X-Frame-Options DENY, nosniff, COOP, Referrer-Policy; páginas privadas com noindex e no-store. |
| Dados | Validação com Zod no servidor, preço sempre recalculado no servidor, índice único parcial impede dois agendamentos ativos no mesmo horário, links privados com token de 144 bits. |

`npm audit`: 0 vulnerabilidades (com override da `effect` corrigida).

### Ativar o CAPTCHA

1. Em [dash.cloudflare.com](https://dash.cloudflare.com) → **Turnstile** → **Add widget**, informe o domínio do site e escolha o modo **Managed**.
2. Copie as chaves para `NEXT_PUBLIC_TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`.

Sem as chaves o CAPTCHA fica desligado e continuam valendo as outras camadas. Para testar localmente, use as chaves de teste da Cloudflare: `1x00000000000000000000AA` (site) e `1x0000000000000000000000000000000AA` (secreta, sempre aprova).

## Rodar localmente

Requisitos: Node 24 e PostgreSQL 18 (o script usa os binários em `C:/Program Files/PostgreSQL/18/bin`; ajuste com `PG_BIN`).

```bash
npm install
cp .env.example .env        # preencha SESSION_SECRET e ADMIN_*
npm run db:local            # sobe um Postgres só do projeto em .pgdata (porta 5433)
npm run db:migrate
npm run db:seed             # pacotes, preços, agenda seg–sex e o primeiro admin
npm run dev
```

Painel em `/admin` com o e-mail e a senha de `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Para trocar a senha depois: `ADMIN_PASSWORD=... npm run admin:create seu@email.com "Nome"`.

## Verificação

```bash
npm run typecheck && npm run lint && npm test
```

## Publicar (Vercel)

1. Crie um banco Postgres (Neon ou Supabase) e copie a URL com `?sslmode=require`.
2. Na Vercel, configure `DATABASE_URL`, `DIRECT_DATABASE_URL`, `SESSION_SECRET`, `APP_ENV=production`, `APP_URL` e as chaves do Turnstile.
3. Rode `npm run db:deploy` e `npm run db:seed` apontando para o banco de produção.

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Prisma 7 + PostgreSQL · Zod · Vitest
