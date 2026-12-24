import {z} from "zod";
import {db} from "../../../lib/db";
import {currentUser} from "../../../lib/auth";
import {seal,open,dataKey} from "../../../lib/crypto";
import {sameOrigin} from "../../../lib/origin";
const money=z.number().min(0).max(1e8);
const Draft=z.object({salary:money,other:money,c80:money});
const fail=(error:string,status:number)=>Response.json({error},{status});
export async function GET(){
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const key=dataKey();if(!key)return fail("Drafts are not available",503);
  const q=await db.query("select data from drafts where user_id=$1",[u.id]);
  const box=q.rows[0]?.data?.box;
  return Response.json(box?JSON.parse(open(Buffer.from(box,"base64"),key,"draft:"+u.id).toString()):null);
}
export async function PUT(req:Request){
  if(!sameOrigin(req))return fail("Not allowed",403);
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const key=dataKey();if(!key)return fail("Drafts are not available",503);
  const p=Draft.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Check the amounts",400);
  await db.query("insert into drafts values($1,$2) on conflict(user_id) do update set data=$2,updated=now()",[u.id,{box:seal(Buffer.from(JSON.stringify(p.data)),key,"draft:"+u.id).toString("base64")}]);
  return Response.json({ok:true});
}
