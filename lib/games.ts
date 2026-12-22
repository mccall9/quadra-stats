export type Player = [string, number[], number[], number[]];
export const games: { id: string; label: string; teams: string; players: Player[] }[] = [
  {id:'ind-lal', label:'Indiana × Los Angeles', teams:'IND / LAL', players:[
    ['Andrew Nembhard',[15,10,12,19,8,16,13,11,18,21,12,14],[4,1,2,2,2,4,3,2,5,5,3,4],[3,9,5,12,6,4,10,6,9,10,8,7]],
    ['Aaron Nesmith',[6,19,6,16,17,10,32,13,22,16,8,17],[2,5,4,4,5,7,1,4,4,6,4,3],[1,2,0,3,2,1,4,2,2,1,3,2]]
  ]},
  {id:'bos-nyk', label:'Boston × New York', teams:'BOS / NYK', players:[
    ['Jalen Brunson',[29,22,26,34,30,25,28,21,36,22,31,26],[3,2,5,4,2,3,4,2,4,3,5,2],[8,6,9,7,11,5,9,6,8,4,9,7]],
    ['Jaylen Brown',[25,21,32,20,29,31,22,26,34,20,23,27],[5,4,7,6,4,3,7,5,8,4,5,6],[2,4,5,3,2,4,6,4,3,5,2,4]]
  ]}
];
