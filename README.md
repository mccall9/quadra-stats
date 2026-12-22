# Quadra Stats

Painel de estatísticas da NBA em Next.js, React e TypeScript. Consulta o calendário, o placar e o histórico da temporada regular em serviços públicos da ESPN, sem chave. Esses serviços não têm garantia de estabilidade para integrações externas.

## Rodar localmente

Use Node.js 22, execute npm ci e npm run dev e abra http://localhost:3000. Execute npm run build para validar a compilação de produção.

## Rotas

- / lista as partidas por data. O parâmetro data aceita AAAA-MM-DD.
- /partidas/<id ESPN> abre a partida. O parâmetro jogador permite compartilhar o jogador selecionado.
- Uma partida desconhecida apresenta uma página 404.

A estrutura segue o [Learn Next.js Dashboard](https://github.com/vercel/next-learn/tree/main/dashboard). Os filtros de métrica e período são aplicados no navegador aos jogos da temporada regular atual.
