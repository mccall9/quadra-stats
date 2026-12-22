# Regras do projeto Quadra Stats

- Leia o código existente antes de alterar; preserve Next.js App Router, React e TypeScript, interface em pt-BR.
- Não invente dados. Use apenas as fontes ESPN especificadas em `lib/games.ts`; trate erro, resposta vazia e timeout de 8 segundos.
- PropsMadness é referência de organização e densidade. Não copie marca, logo ou textos.
- Fontes: ESPN SITE para placar e partidas (cache 60 s), roster (1 h), COMMON gamelog (5 min). Fotos e logos seguem os fallbacks ESPN existentes.
- Mantenha o design: fundo `#1C1D1F`, painel `#0A0A0A`, texto `#F4F4F5`, secundário `#A1A1AA`, destaque `#EAB308`, acima verde `#15803D`/`#4ADE80`, abaixo vermelho `#DC2626`/`#F87171`.
- Controles devem funcionar com mouse, toque e teclado, ter foco visível, estado desativado e altura mínima de 44 px; grupos quebram linha no celular. Evite overflow horizontal a 390 px.
- Não crie mercados, odds ou métricas sem dados confirmados em `data.names` do gamelog.
- Ao voltar da partida, preserve a data. Gráfico acessível a toque e foco; históricos em ordem mais recente primeiro.
- Antes de cada etapa, confira as fontes e os componentes afetados. Rode `npm run build` ao final de cada etapa e valide números com pelo menos um histórico real.
