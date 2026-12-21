import Link from "next/link";
export default function Home(){return(<div className="pt-10 text-center space-y-4">
<h1 className="text-4xl font-bold text-haat">দেশহাট</h1><p className="text-gray-600">আপনার এলাকার কেনাবেচার বিশ্বস্ত ঠিকানা।</p>
<Link href="/post" className="btn block">বিজ্ঞাপন দিন</Link><Link href="/login" className="block text-haat underline">লগইন / রেজিস্টার</Link></div>)}
