import {z} from "zod";
import {db,audit} from "../../../lib/db";
import {currentUser} from "../../../lib/auth";
import {seesAll} from "../../../lib/roles";
import {sameOrigin} from "../../../lib/origin";
import {allow} from "../../../lib/limit";
const Body=z.object({reason:z.enum(["capital_gains","business","house_property","foreign","other"])});
const fail=(error:string,status:number)=>Response.json({error},{status});
export async function GET(){
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const q=await db.query("select h.id,h.reason,h.created,x.name,x.email from hold_requests h join users x on x.id=h.user_id where $1 or h.user_id=$2 order by h.created desc",[seesAll(u.role),u.id]);
  return Response.json(q.rows);
}
export async function POST(req:Request){
  if(!sameOrigin(req))return fail("Not allowed",403);
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const p=Body.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Invalid update",400);
  if(!await allow("hold:"+u.id,5,60))return fail("Too many submissions. Try again later.",429);
  const q=await db.query("insert into hold_requests(user_id,reason) values($1,$2) returning id",[u.id,p.data.reason]);
  await audit(u.id,"hold request",q.rows[0].id);
  return Response.json({ok:true});
}
