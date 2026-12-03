# CogniMente

App de treinamento cognitivo para idosos: jogos curtos para exercitar a mente,
registro de saúde e a família acompanhando de longe. Feito em Next.js 16 e React 19.

O backend (API em FastAPI) fica em [lukamfal/cogni-backend](https://github.com/lukamfal/cogni-backend).

## Como rodar

1. Suba o backend, seguindo o README dele (`docker compose up --build`).
2. Neste projeto:

```bash
npm install
echo NEXT_PUBLIC_API_URL=http://localhost:8000/api > .env.local
npm run dev
```

3. Abra http://localhost:3000 e crie uma conta.

## O que tem no app

- **6 jogos:** Jogo da Memória, Matemática, Reconhecer Família e Complete a Palavra (grátis), e Corrida e Cabo de Guerra (Premium). Cada um tem 3 níveis, um "Como jogar" e a sugestão de nível pelos resultados.
- **Primeiro acesso:** um tutorial em 5 passos e, nos dias seguintes, um check-in de humor, sono e remédios.
- **Saúde:** registro de água, sono, humor e movimento, e lembretes de remédio no horário.
- **Pausa obrigatória:** depois de 1h30 seguidas no app, uma tela de descanso de 10 minutos que não dá para fechar antes.
- **Família:** fotos dos familiares, que viram o jogo Reconhecer Família.
- **Acompanhamento:** quem se cadastra para "acompanhar" pede pelo e-mail, e quem joga permite ou recusa.
- **Acessibilidade:** texto em 3 tamanhos, modo noturno, botões grandes e cores com bom contraste.
- **Conta:** "esqueci a senha" com código de 5 dígitos por e-mail.
- **Planos:** Grátis e Premium. Por enquanto o Premium é ativado em modo de teste, sem pagamento.
- **Aviso importante** (`/aviso`): o app é um jogo de bem-estar e não substitui atendimento médico.

## Estrutura

- `app/` — páginas (rotas do Next.js). As telas de quem está logado ficam em `app/(app)/`.
- `components/` — partes reutilizadas: tutorial, check-in, pausa, lembretes, jogos.
- `lib/` — conexão com a API (`api.ts`), dados dos jogos (`games.ts`), saúde e remédios.
- `hooks/` — login (`useAuth`) e preferências de leitura e modo noturno (`usePreferences`).
- `prototype-en/` — protótipo em inglês usado na apresentação.
