// Applies each file in db/migrations once, each in its own transaction.
import {readdirSync,readFileSync} from "node:fs";
import pg from "pg";
const db=new pg.Client({connectionString:process.env.DATABASE_URL});await db.connect();
try{
  await db.query("select pg_advisory_lock(727000)");
  await db.query("create table if not exists schema_migrations(name text primary key,applied timestamptz not null default now())");
  for(const name of readdirSync("db/migrations").filter(f=>f.endsWith(".sql")).sort()){
    if((await db.query("select 1 from schema_migrations where name=$1",[name])).rowCount)continue;
    await db.query("begin");
    await db.query(readFileSync("db/migrations/"+name,"utf8"));
    await db.query("insert into schema_migrations(name) values($1)",[name]);
    await db.query("commit");console.log("applied "+name);
  }
}finally{await db.end()}
