import {db} from "./db";
// Fixed window, stored in the database so it holds across server instances.
export async function allow(key:string,max:number,minutes=15){
  const q=await db.query(`insert into rate_limits values($1,1,now()+make_interval(mins=>$2))
   on conflict(key) do update set hits=case when rate_limits.reset_at<now() then 1 else rate_limits.hits+1 end,
   reset_at=case when rate_limits.reset_at<now() then excluded.reset_at else rate_limits.reset_at end returning hits`,[key,minutes]);
  return q.rows[0].hits<=max;
}
