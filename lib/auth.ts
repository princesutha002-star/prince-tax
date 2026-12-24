import {randomBytes,scryptSync,timingSafeEqual,createHash} from "node:crypto";
import {cookies} from "next/headers";
import {db} from "./db";
import type {Role} from "./roles";
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
export const hash=(p:string,salt=randomBytes(16).toString("hex"))=>salt+":"+scryptSync(p,salt,64).toString("hex");
export const verify=(p:string,stored:string)=>timingSafeEqual(Buffer.from(hash(p,stored.split(":")[0])),Buffer.from(stored));
export async function startSession(id:string){
  const token=randomBytes(32).toString("hex");
  await db.query("delete from sessions where expires<now()");
  await db.query("insert into sessions values($1,$2,now()+interval '8 hours')",[sha(token),id]);
  (await cookies()).set("sid",token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:28800,path:"/"});
}
export async function currentUser():Promise<{id:string;role:Role}|null>{
  const token=(await cookies()).get("sid")?.value;
  if(!token)return null;
  const q=await db.query("select u.id,u.role from sessions s join users u on u.id=s.user_id where token_hash=$1 and expires>now()",[sha(token)]);
  return q.rows[0]??null;
}
