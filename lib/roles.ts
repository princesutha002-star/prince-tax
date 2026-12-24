export type Role="client"|"staff"|"ca"|"admin";
export const isStaff=(r:Role)=>r!=="client";
export const seesAll=(r:Role)=>r==="ca"||r==="admin";
// Only a CA or admin may mark work as filed or later.
export const canSetStatus=(r:Role,s:string)=>seesAll(r)||(r==="staff"&&!["Filed","E-Verification Pending","Completed"].includes(s));
