import pg from "pg";
export const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
export const audit=(user:string,action:string,target?:string)=>db.query("insert into audit_log(user_id,action,target) values($1,$2,$3)",[user,action,target??null]);
