"use client";
import {useT,words} from "../../lib/i18n";
import {useEffect,useState,type FormEvent} from "react";
export default function Home(){
  const [apps,setApps]=useState<any[]|null>(null),[msg,setMsg]=useState("");
  const {t}=useT();
  const logout=async()=>{const r=await fetch("/api/logout",{method:"POST"});if(r.ok){setApps(null);setMsg("")}};
  const load=()=>fetch("/api/applications").then(async r=>setApps(r.ok?await r.json():null));
  useEffect(()=>{load()},[]);
  async function post(url:string,body:object){
    const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    setMsg(r.ok?"✓":(await r.json()).error);if(r.ok)load();
  }
  async function draft(form:HTMLFormElement,save:boolean){
    const keys=["salary","other","c80"],field=(k:string)=>form.elements.namedItem(k) as HTMLInputElement;
    const r=await fetch("/api/drafts",save?{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(Object.fromEntries(keys.map(k=>[k,Number(field(k).value)])))}:undefined);
    const d=await r.json();
    if(!r.ok)return setMsg(d.error);
    if(!save&&d)for(const k of keys)field(k).value=String(d[k]);
    setMsg(save||d?"✓":t("No saved draft","कोई सेव ड्राफ़्ट नहीं"));
  }
  async function send(e:FormEvent<HTMLFormElement>,url:string){
    e.preventDefault();
    const d:any=Object.fromEntries(new FormData(e.currentTarget));
    if(url.includes("applications")){for(const k of ["salary","other","c80"])d[k]=Number(d[k]);d.eligible=!!d.eligible;d.consent=!!d.consent;}
    else d.mode=((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value;
    const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)});
    setMsg(r.ok?"✓":(await r.json()).error);if(r.ok)load();
  }
  if(!apps)return <><section><form onSubmit={e=>send(e,"/api/auth")}>
    <label>{t("Name (new clients)","नाम (नए ग्राहक)")}<input name="name"/></label>
    <label>{t("Email","ईमेल")}<input name="email" type="email" required/></label>
    <label>{t("Password","पासवर्ड")}<input name="password" type="password" minLength={10} required/></label>
    <button value="login">{t("Log in","लॉग इन")}</button><button value="register">{t("Register","पंजीकरण")}</button></form><p role="status">{t(msg)}</p></section></>;
  return <>
    <button type="button" onClick={logout}>{t("Log out","लॉग आउट")}</button>
    <section><h1 className="text-xl font-bold mb-3">{t("Start your ITR (AY 2026-27)","अपना ITR शुरू करें (AY 2026-27)")}</h1><form onSubmit={e=>send(e,"/api/applications")}>
      <label>{t("Gross salary for the year","साल का कुल वेतन")}<input name="salary" type="number" min="0" defaultValue="0"/></label>
      <label>{t("Interest and dividends","ब्याज और लाभांश")}<input name="other" type="number" min="0" defaultValue="0"/></label>
      <label>{t("80C investments (old regime)","80C निवेश (पुरानी व्यवस्था)")}<input name="c80" type="number" min="0" defaultValue="0"/></label>
      <label className="block mb-2"><input type="checkbox" name="eligible" required/> {t("I am a resident below 60 with only salary, interest and dividends: no capital gains, business, house property, foreign assets, directorship, unlisted shares or crypto.","मैं 60 से कम आयु का निवासी हूँ। मेरी आय केवल वेतन, ब्याज और लाभांश से है: कोई पूंजीगत लाभ, व्यवसाय, मकान, विदेशी संपत्ति, निदेशक पद, गैर-सूचीबद्ध शेयर या क्रिप्टो नहीं।")}</label>
      <label className="block mb-3"><input type="checkbox" name="consent" required/> {t("I consent to my accountant processing these details.","मैं अपने अकाउंटेंट को यह जानकारी उपयोग करने की सहमति देता/देती हूँ।")}</label>
      <button type="button" onClick={e=>draft(e.currentTarget.form!,true)}>{t("Save draft","ड्राफ़्ट सेव करें")}</button><button type="button" onClick={e=>draft(e.currentTarget.form!,false)}>{t("Resume draft","ड्राफ़्ट खोलें")}</button>
      <button>{t("Calculate and submit","गणना करें और भेजें")}</button></form><p role="status">{t(msg)}</p></section>
    <section><form onSubmit={e=>{e.preventDefault();post("/api/holds",{reason:new FormData(e.currentTarget).get("reason")})}}>
      <label>{t("Need ITR-2 to ITR-7? Send for manual review","ITR-2 से ITR-7? मैन्युअल जाँच के लिए भेजें")}<select name="reason">{["capital_gains","business","house_property","foreign","other"].map(k=><option key={k} value={k}>{t(k.replace("_"," "),words[k])}</option>)}</select></label>
      <button>{t("Request review","जाँच का अनुरोध करें")}</button></form></section>
    {apps.map(a=><section key={a.id}><b>{t(a.status)}</b><p>{t("Estimate, not a filed return.","अनुमान है, दाखिल रिटर्न नहीं।")} {t("New regime","नई व्यवस्था")} ₹{a.result.new.total} · {t("Old","पुरानी")} ₹{a.result.old.total} · {t("Suggested","सुझाव")}: {a.result.recommended==="new"?t("new","नई"):t("old","पुरानी")}</p>
      <p>{t("Fee","शुल्क")} ₹{a.fee}. {t("Tax is before TDS and late fee.","टैक्स TDS और विलंब शुल्क से पहले का है।")} {a.result.late&&t("Due date passed: file a belated return by 31 December 2026.","देय तिथि निकल चुकी है: 31 दिसंबर 2026 तक विलंबित रिटर्न भरें।")}</p><p>{a.remarks}</p><p>{t("Payment record","भुगतान रिकॉर्ड")}: {t(a.payment)}</p>{a.payment==="quoted"&&<button type="button" onClick={()=>post("/api/billing",{id:a.id,to:"accepted"})}>{t("Accept quote","कोटेशन स्वीकारें")}</button>}<ol className="text-sm">{a.history?.map((h:{status:string;at:string})=><li key={h.at}>{new Date(h.at).toLocaleDateString("en-IN")}: {t(h.status)}</li>)}</ol></section>)}
  </>;
}
