# Quadra Stats

Painel de estatísticas da NBA em Next.js, React, TypeScript e CSS responsivo. Os dados incluídos são demonstrativos.

## Rodar localmente

Use Node.js 22 e execute `npm ci` e `npm run dev`. Abra http://localhost:3000.

## Rotas

- `/` lista as partidas disponíveis.
- `/partidas/ind-lal` e `/partidas/bos-nyk` apresentam o histórico dos jogadores.
- Uma partida desconhecida mostra a página de erro com retorno à lista.

A referência de arquitetura é o [Learn Next.js Dashboard da Vercel](https://github.com/vercel/next-learn/tree/main/dashboard). O App Router organiza as páginas em pastas e permite que só os filtros sejam interativos no navegador.

A implantação pode usar a Vercel. Consulte a [documentação da API NBA da BALLDONTLIE](https://docs.balldontlie.io/) antes de escolher o provedor de dados de produção. Confirme a cobertura e o plano dos históricos individuais. PostgreSQL e autenticação ficam reservados para recursos que exigirem dados persistentes, como favoritos sincronizados.

Execute `npm run build` para validar a compilação de produção.
