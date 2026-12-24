type Regime={std:number;slabs:[number|null,number][];rebateUpTo:number;rebate:number;marginal:boolean;cap80c?:number};
export type Rules={due:string;belatedBy:string;fee:number;cess:number;limit:number;new:Regime;old:Regime};
export type Input={salary:number;other:number;c80:number};
// Scope: resident individual below 60, salary and ordinary other income only.
export function calculate(r:Rules,i:Input,k:"new"|"old"){
  const g=r[k];
  const gross=i.salary+i.other;
  const deductions=Math.min(i.salary,g.std)+Math.min(i.c80,g.cap80c??0);
  const taxable=Math.round(Math.max(0,gross-deductions)/10)*10;
  if(taxable>r.limit)throw new Error("Income above the supported limit needs accountant review");
  let tax=0,prev=0;
  for(const [upto,rate] of g.slabs){const top=upto??Infinity;tax+=Math.max(0,Math.min(taxable,top)-prev)*rate;prev=top;}
  if(taxable<=g.rebateUpTo)tax=Math.max(0,tax-g.rebate);
  else if(g.marginal)tax=Math.min(tax,taxable-g.rebateUpTo);
  return{gross,deductions,taxable,total:Math.round(tax*(1+r.cess))};
}
