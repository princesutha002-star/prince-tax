import assert from "node:assert";
import {randomBytes} from "node:crypto";
import {seal,open} from "./crypto.ts";
const key=randomBytes(32),box=seal(Buffer.from("dummy"),key,"user1:pan");
assert.equal(open(box,key,"user1:pan").toString(),"dummy");
assert.throws(()=>open(box,key,"user2:pan"));
assert.throws(()=>open(box,randomBytes(32),"user1:pan"));
box[box.length-1]^=1;assert.throws(()=>open(box,key,"user1:pan"));
console.log("crypto tests passed");
