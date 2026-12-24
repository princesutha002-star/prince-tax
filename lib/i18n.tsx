"use client";
import {createContext,useContext,useState,type ReactNode} from "react";
import Link from "next/link";
export const words:Record<string,string>={
 "New Request":"नया अनुरोध","Documents Pending":"दस्तावेज़ बाकी","Under Review":"जाँच में","Calculation Completed":"गणना पूरी","Payment Pending":"भुगतान बाकी","Ready for Filing":"फ़ाइलिंग के लिए तैयार","Filed":"दाखिल","E-Verification Pending":"ई-सत्यापन बाकी","Completed":"पूर्ण",
 quoted:"कोटेशन",accepted:"स्वीकृत",invoiced:"बिल जारी",paid:"भुगतान हुआ",refunded:"धनवापसी",cancelled:"रद्द",
 capital_gains:"पूंजीगत लाभ",business:"व्यवसाय / पेशा",house_property:"मकान से आय",foreign:"विदेशी आय या संपत्ति",other:"अन्य",
 "Log in first":"पहले लॉग इन करें","Not allowed":"अनुमति नहीं","Login failed":"लॉग इन विफल","Invalid update":"अमान्य बदलाव","Enter your name":"अपना नाम लिखें",
 "Check the amounts":"राशि जाँचें","Check the amounts and tick both boxes":"राशि जाँचें और दोनों बॉक्स चुनें","Could not save":"सेव नहीं हुआ","Could not register with these details":"इन विवरणों से पंजीकरण नहीं हुआ",
 "Enter a valid email and a password of at least 10 characters":"सही ईमेल और कम से कम 10 अक्षरों का पासवर्ड लिखें","Too many attempts. Try again later.":"बहुत प्रयास हुए। बाद में कोशिश करें।","Too many submissions. Try again later.":"बहुत अनुरोध हुए। बाद में कोशिश करें।",
 "Drafts are not available":"ड्राफ़्ट उपलब्ध नहीं","Payments are not enabled":"भुगतान चालू नहीं","Invalid payment change":"अमान्य भुगतान बदलाव","Not found or not allowed":"नहीं मिला या अनुमति नहीं",
 "Income above the supported limit needs accountant review":"सीमा से अधिक आय के लिए अकाउंटेंट की जाँच ज़रूरी","The belated return window has closed. Contact your accountant.":"विलंबित रिटर्न की अवधि समाप्त। अपने अकाउंटेंट से संपर्क करें।","Status saved, but no staff account has that email":"स्थिति सेव हुई, पर इस ईमेल का स्टाफ़ खाता नहीं"};
const Ctx=createContext({hi:false,t:(en:string,_h?:string):string=>en});
export const useT=()=>useContext(Ctx);
export function Shell({children}:{children:ReactNode}){
  const [hi,setHi]=useState(false);
  // Language is React state, so switching keeps typed form values.
  const t=(en:string,h?:string)=>hi?h??words[en]??en:en;
  return <Ctx.Provider value={{hi,t}}>
    <header className="bg-[#07563f] text-white p-4 flex justify-between items-center"><Link href="/" className="font-bold">Prince Tax &amp; Accounting</Link><button type="button" onClick={()=>setHi(!hi)}>{hi?"English":"हिन्दी"}</button></header>
    <main className="max-w-xl mx-auto p-4">{children}<footer className="text-sm flex gap-3 flex-wrap"><Link href="/disclaimer">{t("Disclaimer","अस्वीकरण")}</Link><Link href="/privacy">{t("Privacy","गोपनीयता")}</Link><Link href="/terms">{t("Terms","शर्तें")}</Link><Link href="/refund-policy">{t("Refunds","धनवापसी")}</Link></footer></main>
  </Ctx.Provider>;
}
