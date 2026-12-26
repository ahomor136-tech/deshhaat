import "./globals.css";
import Header from "./Header";
export const metadata={title:"দেশহাট",description:"আপনার এলাকার কেনাবেচার বিশ্বস্ত ঠিকানা।"};
export default function L({children}){return(<html lang="bn"><body className="bg-haat-pale min-h-screen"><Header/><main className="mx-auto max-w-md p-4">{children}</main></body></html>)}
