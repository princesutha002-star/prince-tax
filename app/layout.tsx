import type {ReactNode} from "react";
import {Shell} from "../lib/i18n";
import "./globals.css";
export const metadata={title:"Prince Tax & Accounting"};
export default function Layout({children}:{children:ReactNode}){
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
