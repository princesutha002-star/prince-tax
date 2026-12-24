import assert from "node:assert";
import {isStaff,seesAll,canSetStatus} from "./roles.ts";
assert.equal(isStaff("client"),false);
assert.equal(seesAll("staff"),false);
assert.equal(canSetStatus("client","Under Review"),false);
assert.equal(canSetStatus("staff","Filed"),false);
assert.equal(canSetStatus("ca","Filed"),true);
console.log("role tests passed");
