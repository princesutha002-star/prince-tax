import assert from "node:assert";
import {move} from "./billing.ts";
assert.equal(move("invoiced","paid"),"paid");
assert.equal(move("paid","paid"),"paid");
assert.throws(()=>move("quoted","paid"));
assert.throws(()=>move("refunded","paid"));
console.log("billing tests passed");
