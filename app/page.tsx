"use client";
import Link from "next/link";
import {useT} from "../lib/i18n";
const fees=[["ITR-1","₹499"],["ITR-2","₹999"],["ITR-3","₹1,499"],["ITR-4","₹799"],["ITR-5","₹1,999"],["ITR-6","₹2,999"],["ITR-7","₹2,999"],["ITR-U",""]];
export default function Landing(){
  const {t}=useT();
  return <>
    <section><h1 className="text-2xl font-bold mb-2">{t("Income tax return help, reviewed by your accountant","आयकर रिटर्न में मदद, आपके अकाउंटेंट की जाँच के साथ")}</h1>
      <p className="mb-3">{t("Estimates are not a filed return.","अनुमान दाखिल रिटर्न नहीं है।")}</p><Link href="/portal" className="font-bold underline">{t("Start your ITR","अपना ITR शुरू करें")}</Link></section>
    <section><h2 className="font-bold">ITR-1</h2><p>{t("Online estimate for limited cases: resident below 60 with salary, interest and dividends.","सीमित मामलों के लिए ऑनलाइन अनुमान: 60 से कम आयु के निवासी, वेतन, ब्याज और लाभांश।")}</p>
      <h2 className="font-bold mt-3">ITR-2 – ITR-7</h2><p>{t("No online estimate. Your request is held for manual review.","ऑनलाइन अनुमान नहीं। आपका अनुरोध मैन्युअल जाँच के लिए रखा जाता है।")}</p></section>
    <section><h2 className="font-bold">{t("Starting professional fees","शुरुआती सेवा शुल्क")}</h2>{fees.map(([f,p])=><p key={f}>{f}: {p||t("Custom quote","अलग कोटेशन")}</p>)}
      <p className="text-sm">{t("Service charges, not government fees. The final quote may differ.","यह सेवा शुल्क है, सरकारी शुल्क नहीं। अंतिम कोटेशन अलग हो सकता है।")}</p></section>
  </>;
}
