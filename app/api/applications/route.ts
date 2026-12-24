import {sameOrigin} from "../../../lib/origin";
import {z} from "zod";
import {db,audit} from "../../../lib/db";
import {currentUser} from "../../../lib/auth";
import {allow} from "../../../lib/limit";
import {isStaff,seesAll,canSetStatus} from "../../../lib/roles";
import {calculate} from "../../../lib/tax";
const money=z.number().min(0).max(1e8);
const Input=z.object({salary:money,other:money,c80:money,eligible:z.literal(true),consent:z.literal(true)});
const Update=z.object({id:z.string().uuid(),assignee:z.string().max(200).optional(),remarks:z.string().max(1000),status:z.enum(["New Request","Documents Pending","Under Review","Calculation Completed","Payment Pending","Ready for Filing","Filed","E-Verification Pending","Completed"])});
const fail=(error:string,status:number)=>Response.json({error},{status});
export async function GET(){
  const u=await currentUser();if(!u)return fail("Log in first",401);
  const q=await db.query("select a.*,x.name,coalesce((select state from payments p where p.application_id=a.id),'quoted') as payment,(select json_agg(json_build_object('status',h.status,'at',h.at) order by h.id) from status_history h where h.application_id=a.id) as history from applications a join users x on x.id=a.user_id where $1 or a.user_id=$2 or ($3 and a.assigned_to=$2) order by a.created desc",[seesAll(u.role),u.id,u.role==="staff"]);
  await audit(u.id,"list applications");
  return Response.json(q.rows);
}
export async function POST(req:Request){
  if(!sameOrigin(req))return fail("Not allowed",403);
  const u=await currentUser();if(!u)return fail("Log in first",401);
  if(!await allow("submit:"+u.id,5,60))return fail("Too many submissions. Try again later.",429);
  const p=Input.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Check the amounts and tick both boxes",400);
  const {rules,version,reviewed_at}=(await db.query("select rules,version,reviewed_at from tax_rules where ay='2026-27' order by version desc limit 1")).rows[0];
  if(new Date()>new Date(rules.belatedBy+"T23:59:59+05:30"))return fail("The belated return window has closed. Contact your accountant.",400);
  try{
    const late=new Date()>new Date(rules.due+"T23:59:59+05:30");
    const n=calculate(rules,p.data,"new"),o=calculate(rules,p.data,"old");
    const result={reviewed:!!reviewed_at,form:"ITR-1 (to be confirmed)",new:n,old:o,late,recommended:late||n.total<=o.total?"new":"old"};
    const q=await db.query("insert into applications(user_id,ay,rules_version,input,result,fee) values($1,'2026-27',$2,$3,$4,$5) returning id",[u.id,version,p.data,result,rules.fee]);
    await audit(u.id,"submit",q.rows[0].id);
    return Response.json({ok:true});
  }catch(e){return fail(e instanceof Error&&e.message.startsWith("Income")?e.message:"Could not save",400);}
}
export async function PATCH(req:Request){
  if(!sameOrigin(req))return fail("Not allowed",403);
  const u=await currentUser();if(!u||!isStaff(u.role))return fail("Not allowed",403);
  const p=Update.safeParse(await req.json().catch(()=>null));
  if(!p.success)return fail("Invalid update",400);
  if(!canSetStatus(u.role,p.data.status))return fail("Not allowed",403);
  const done=await db.query("update applications set status=$1,remarks=$2 where id=$3 and ($4 or (assigned_to=$5 and status not in ('Filed','E-Verification Pending','Completed')))",[p.data.status,p.data.remarks,p.data.id,seesAll(u.role),u.id]);
  if(!done.rowCount)return fail("Not found or not allowed",404);
  if(p.data.assignee&&seesAll(u.role)){
    const set=await db.query("update applications set assigned_to=x.id from users x where applications.id=$1 and x.email=lower($2) and x.role in('staff','ca')",[p.data.id,p.data.assignee]);
    if(!set.rowCount)return fail("Status saved, but no staff account has that email",400);
    await audit(u.id,"assigned",p.data.id);
  }
  await audit(u.id,"status: "+p.data.status,p.data.id);
  return Response.json({ok:true});
}
