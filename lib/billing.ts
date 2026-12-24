export type State="quoted"|"accepted"|"invoiced"|"paid"|"refunded"|"cancelled";
const next:Record<State,State[]>={quoted:["accepted","cancelled"],accepted:["invoiced","cancelled"],invoiced:["paid","cancelled"],paid:["refunded"],refunded:[],cancelled:[]};
export function move(from:State,to:State):State{
  if(from===to)return from; // repeated webhook delivery
  if(!next[from].includes(to))throw new Error(`Invalid payment change: ${from} to ${to}`);
  return to;
}
