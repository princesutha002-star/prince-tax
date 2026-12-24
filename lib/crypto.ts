import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
// AES-256-GCM. key: 32 bytes. context binds the value to its record and field.
export function seal(data:Buffer,key:Buffer,context:string){
  const iv=randomBytes(12),c=createCipheriv("aes-256-gcm",key,iv);
  c.setAAD(Buffer.from(context));
  const body=Buffer.concat([c.update(data),c.final()]);
  return Buffer.concat([iv,c.getAuthTag(),body]);
}
export function open(box:Buffer,key:Buffer,context:string){
  const d=createDecipheriv("aes-256-gcm",key,box.subarray(0,12),{authTagLength:16});
  d.setAAD(Buffer.from(context));d.setAuthTag(box.subarray(12,28));
  return Buffer.concat([d.update(box.subarray(28)),d.final()]);
}
// DATA_KEY is 64 hex characters. Returns null when missing or malformed.
export function dataKey(){
  const k=process.env.DATA_KEY??"";
  return /^[0-9a-fA-F]{64}$/.test(k)?Buffer.from(k,"hex"):null;
}
