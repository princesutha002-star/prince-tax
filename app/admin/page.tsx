"use client";
import {useEffect,useState,type FormEvent} from "react";
import {useT,words} from "../../lib/i18n";
import type {State} from "../../lib/billing";
const S=["New Request","Documents Pending","Under Review","Calculation Completed","Payment Pending","Ready for Filing","Filed","E-Verification Pending","Completed"];
type App={id:string;name:string;status:string;remarks:string;payment:State;input:{salary:number;other:number;c80:number}};
type Hold={id:string;name:string;email:string;reason:string};
export default function Admin(){
  const {t}=useT();
  const [apps,setApps]=useState<App[]>([]),[holds,setHolds]=useState<Hold[]>([]),[msg,setMsg]=useState("");
  const load=async()=>{const r=await fetch("/api/applications");if(!r.ok)return setMsg("Log in first");setApps(await r.json());const h=await fetch("/api/holds");if(h.ok)setHolds(await h.json())};
  useEffect(()=>{load()},[]);
  async function call(url:string,method:string,body:object){
    const r=await fetch(url,{method,headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    setMsg(r.ok?"✓":(await r.json()).error);load();
  }
  const save=(e:FormEvent<HTMLFormElement>,id:string)=>{e.preventDefault();const f=new FormData(e.currentTarget);call("/api/applications","PATCH",{id,status:f.get("status"),remarks:f.get("remarks"),assignee:f.get("assignee")||undefined})};
  return <><p role="status">{t(msg)}</p>
    {apps.map(a=><section key={a.id}><form onSubmit={e=>save(e,a.id)}>
      <b>{a.name}</b><p>{t("Salary","वेतन")} ₹{a.input.salary} · {t("Other","अन्य")} ₹{a.input.other} · 80C ₹{a.input.c80}</p>
      <label>{t("Status","स्थिति")}<select name="status" defaultValue={a.status}>{S.map(s=><option key={s} value={s}>{t(s)}</option>)}</select></label>
      <label>{t("Remarks","टिप्पणी")}<textarea name="remarks" defaultValue={a.remarks}/></label>
      <label>{t("Assign to staff email (CA/admin only)","स्टाफ़ ईमेल को सौंपें (केवल CA/admin)")}<input name="assignee" type="email"/></label><button>{t("Save","सेव करें")}</button></form>
      <p>{t("Payment record","भुगतान रिकॉर्ड")}: {t(a.payment)}</p>
      {(["invoiced","paid","refunded","cancelled"] as const).map(to=><button type="button" key={to} onClick={()=>call("/api/billing","POST",{id:a.id,to})}>{t(to)}</button>)}</section>)}
    {holds.map(h=><section key={h.id}><b>{t("On hold: manual review","होल्ड पर: मैन्युअल जाँच")}</b><p>{h.name} · {h.email} · {t(h.reason.replace("_"," "),words[h.reason])}</p></section>)}</>;
}
