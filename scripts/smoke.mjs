// End-to-end checks against a running server. Uses dummy accounts only; never run on production.
import assert from "node:assert";
import pg from "pg";
const base=process.env.BASE_URL??"http://localhost:3000",run=Date.now();
async function call(path,method="GET",body,cookie="",origin=base){
  const r=await fetch(base+path,{method,headers:{"content-type":"application/json",origin,cookie},body:body&&JSON.stringify(body)});
  return{status:r.status,cookie:r.headers.get("set-cookie")?.split(";")[0],data:await r.json().catch(()=>null)};
}
const account=(n)=>({name:"Dummy "+n,email:`${n}${run}@example.com`,password:"dummy-password-123"});
const register=async n=>(await call("/api/auth","POST",{mode:"register",...account(n)})).cookie;
const ok=m=>console.log("PASS "+m);
const a=await register("a"),b=await register("b"),admin=await register("admin");
assert(a&&b&&admin);ok("registration");
assert((await call("/api/auth","POST",{mode:"login",...account("a")})).cookie);ok("client login");
assert.equal((await call("/api/applications")).status,401);ok("anonymous blocked");
const sent=await call("/api/applications","POST",{salary:1285000,other:0,c80:0,eligible:true,consent:true},a);
if(sent.status===400&&sent.data.error.includes("closed"))console.log("SKIP submission checks: window closed");
else{
  assert.equal(sent.status,200);
  const mine=(await call("/api/applications","GET",null,a)).data;
  assert.equal(mine.length,1);assert.equal(mine[0].result.new.total,10400);ok("submission and estimate");
  assert.equal((await call("/api/applications","GET",null,b)).data.length,0);ok("clients isolated");
  const edit={id:mine[0].id,status:"Under Review",remarks:"dummy"};
  assert.equal((await call("/api/applications","PATCH",edit,b)).status,403);ok("client cannot edit");
  const db=new pg.Client({connectionString:process.env.DATABASE_URL});await db.connect();
  await db.query("update users set role='admin' where email=$1",[account("admin").email]);await db.end();
  const adminLogin=(await call("/api/auth","POST",{mode:"login",...account("admin")})).cookie;
  assert((await call("/api/applications","GET",null,adminLogin)).data.some(x=>x.id===edit.id));
  assert.equal((await call("/api/applications","PATCH",edit,adminLogin)).status,200);ok("admin login and update");
  const check=new pg.Client({connectionString:process.env.DATABASE_URL});await check.connect();
  assert.equal((await check.query("select * from audit_broken")).rowCount,0);
  await assert.rejects(check.query("delete from audit_log"));await check.end();ok("audit chain append-only");
  assert.equal((await call("/api/drafts","PUT",{salary:1,other:2,c80:3},a)).status,200);
  assert.equal((await call("/api/drafts","GET",null,a)).data.c80,3);
  assert.equal((await call("/api/drafts","GET",null,b)).data,null);ok("drafts saved and isolated");
  const staff=await register("staff");
  const s=new pg.Client({connectionString:process.env.DATABASE_URL});await s.connect();
  await s.query("update users set role='staff' where email=$1",[account("staff").email]);await s.end();
  assert.equal((await call("/api/applications","GET",null,staff)).data.length,0);
  assert.equal((await call("/api/applications","PATCH",edit,staff)).status,404);
  assert.equal((await call("/api/applications","PATCH",{...edit,assignee:account("staff").email},adminLogin)).status,200);
  assert.equal((await call("/api/applications","GET",null,staff)).data.length,1);ok("staff limited to assigned cases");
  const pay=(to,who)=>call("/api/billing","POST",{id:edit.id,to},who);
  assert.equal((await pay("accepted",b)).status,403);
  assert.equal((await pay("paid",adminLogin)).status,409);
  assert.equal((await pay("accepted",a)).status,200);
  assert.equal((await pay("invoiced",adminLogin)).status,200);ok("payment states");
  assert.equal((await call("/api/holds","POST",{reason:"business"},a)).status,200);
  assert.equal((await call("/api/holds","GET",null,b)).data.length,0);ok("hold queue isolated");
}
assert.equal((await call("/api/logout","POST",null,a,"https://evil.example")).status,403);ok("cross-site blocked");
assert.equal((await call("/api/logout","POST",null,a)).status,200);
assert.equal((await call("/api/applications","GET",null,a)).status,401);ok("logout invalidates session");
