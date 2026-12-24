import {z} from "zod";
import {db,audit} from "../../../lib/db";
import {currentUser} from "../../../lib/auth";
import {seesAll} from "../../../lib/roles";
import {sameOrigin} from "../../../lib/origin";
import {move,type State} from "../../../lib/billing";
const Body=z.object({id:z.string().uuid(),to:z.enum(["accepted","invoiced","paid","refunded","cancelled"])});
const fail=(error:string,status:number)=>Response.json({error},{status});
// Manual records only: no money moves and there is no payment webhook.
export async function POST(req:Request){
  if(process.env.PAYMENTS_MODE!=="manual")return fail("Payments are not enabled",503);
  if(!sameOrigin(req))return fail("Not allowed",403);
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const p=Body.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Invalid update",400);
  const {id,to}=p.data;
  const row=(await db.query("select a.user_id,p.state from applications a left join payments p on p.application_id=a.id where a.id=$1",[id])).rows[0];
  // Only the client accepts their own quote; only CA or admin records the rest.
  const allowed=row&&(to==="accepted"?row.user_id===u.id:seesAll(u.role));
  if(!allowed)return fail("Not allowed",403);
  const from:State=row.state??"quoted";
  try{move(from,to)}catch{return fail("Invalid payment change",409)}
  const done=await db.query("insert into payments(application_id,state) values($1,$2) on conflict(application_id) do update set state=$2,updated=now() where payments.state=$3",[id,to,from]);
  if(!done.rowCount)return fail("Invalid payment change",409);
  await audit(u.id,"payment: "+to,id);
  return Response.json({ok:true});
}
