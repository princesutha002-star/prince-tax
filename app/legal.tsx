"use client";
import {useT} from "../lib/i18n";
export default function Legal({title,hindi,points}:{title:string;hindi:string;points:string[][]}){
  const {t}=useT();
  return <section><h1 className="text-xl font-bold">{t(title,hindi)}</h1><p><b>{t("Draft: needs legal review before use.","मसौदा: उपयोग से पहले कानूनी जाँच आवश्यक।")}</b></p>
    <ul className="list-disc pl-5">{points.map(([en,h])=><li key={en}>{t(en,h)}</li>)}</ul></section>;
}
