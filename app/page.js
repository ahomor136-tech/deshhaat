"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Home(){
  const [ads,setAds]=useState(null),[user,setUser]=useState(null),[isAdmin,setIsAdmin]=useState(false),[pending,setPending]=useState(0);
  useEffect(()=>{(async()=>{
    const {data}=await supabase.from("products").select("id,title,price,condition,product_images(path,sort),upazilas(name_bn)").eq("status","approved").order("created_at",{ascending:false}).limit(40);
    setAds(data||[]);
    const {data:{user}}=await supabase.auth.getUser(); setUser(user);
    if(user){const {data:p}=await supabase.from("profiles").select("role").eq("id",user.id).single();
      if(p?.role==="admin"){setIsAdmin(true);
        const {count}=await supabase.from("products").select("id",{count:"exact",head:true}).eq("status","pending"); setPending(count||0);}}
  })()},[]);
  async function logout(){await supabase.auth.signOut();location.reload();}
  const img=p=>supabase.storage.from("product-images").getPublicUrl(p).data.publicUrl;
  return(<div className="space-y-4 pt-4">
    <div className="text-center"><h1 className="text-4xl font-bold text-haat">দেশহাট</h1><p className="text-gray-600">আপনার এলাকার কেনাবেচার বিশ্বস্ত ঠিকানা।</p></div>
    <Link href="/post" className="btn block text-center">বিজ্ঞাপন দিন</Link>
    {isAdmin&&<Link href="/admin" className="block rounded-xl border-2 border-haat bg-white py-3 text-center font-semibold text-haat">অ্যাডমিন: অনুমোদন ({pending} টি অপেক্ষায়)</Link>}
    {user?<button onClick={logout} className="block w-full text-center text-haat underline">লগআউট</button>:<Link href="/login" className="block text-center text-haat underline">লগইন / রেজিস্টার</Link>}
    <h2 className="text-xl font-semibold text-haat">নতুন বিজ্ঞাপন</h2>
    {ads===null&&<p className="text-gray-500">লোড হচ্ছে...</p>}
    {ads&&ads.length===0&&<p className="text-gray-500">এখনো কোনো বিজ্ঞাপন নেই।</p>}
    <div className="grid grid-cols-2 gap-3">{(ads||[]).map(x=>{const first=[...(x.product_images||[])].sort((a,b)=>a.sort-b.sort)[0];
      return(<div key={x.id} className="overflow-hidden rounded-2xl bg-white shadow">
        {first?<img src={img(first.path)} className="h-32 w-full object-cover"/>:<div className="h-32 bg-haat-light"/>}
        <div className="p-2"><p className="line-clamp-2 text-sm font-semibold">{x.title}</p>
        <p className="font-bold text-haat">৳ {Number(x.price).toLocaleString()}</p>
        <p className="text-xs text-gray-500">{x.upazilas?.name_bn} · {x.condition==="new"?"নতুন":"ব্যবহৃত"}</p></div></div>)})}</div>
  </div>)}
