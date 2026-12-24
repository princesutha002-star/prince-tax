import {sameOrigin} from "../../../lib/origin";
import {z} from "zod";
import {allow} from "../../../lib/limit";
import {db,audit} from "../../../lib/db";
import {hash,verify,startSession} from "../../../lib/auth";
const Body=z.object({mode:z.enum(["login","register"]),name:z.string().max(100).default(""),email:z.string().email().toLowerCase(),password:z.string().min(10).max(100)});
const fail=(error:string,status=400)=>Response.json({error},{status});
export async function POST(req:Request){
  if(!sameOrigin(req))return fail("Not allowed",403);
  const p=Body.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Enter a valid email and a password of at least 10 characters");
  const {mode,name,email,password}=p.data;
  const ip=process.env.TRUST_PROXY==="1"?req.headers.get("x-forwarded-for")?.split(",").pop()?.trim()??"unknown":"all";
  if(!await allow("auth-ip:"+ip,ip==="all"?300:30)||!await allow("auth-email:"+email,50)||!await allow(mode+":"+email+":"+ip,10))return fail("Too many attempts. Try again later.",429);
  let user;
  if(mode==="register"){
    if(!name.trim())return fail("Enter your name");
    user=(await db.query("insert into users(name,email,password) values($1,$2,$3) on conflict do nothing returning id",[name,email,hash(password)])).rows[0];
    if(!user)return fail("Could not register with these details");
  }else{
    user=(await db.query("select * from users where email=$1",[email])).rows[0];
    if(!user){hash(password);return fail("Login failed",401);}
    if(!verify(password,user.password)){
      await audit(user.id,"login failed");
      return fail("Login failed",401);
    }
  }
  await startSession(user.id);await audit(user.id,mode);
  return Response.json({ok:true});
}
