import {cookies} from "next/headers";
import {createHash} from "node:crypto";
import {db} from "../../../lib/db";
import {sameOrigin} from "../../../lib/origin";
export async function POST(req:Request){
  if(!sameOrigin(req))return Response.json({error:"Not allowed"},{status:403});
  const jar=await cookies(),token=jar.get("sid")?.value;
  if(token)await db.query("delete from sessions where token_hash=$1",[createHash("sha256").update(token).digest("hex")]);
  jar.delete("sid");
  return Response.json({ok:true});
}
