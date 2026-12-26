"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
export default function Ad(){
  const {id}=useParams(), router=useRouter();
  const [ad,setAd]=useState(undefined),[seller,setSeller]=useState(null),[me,setMe]=useState(null),[cur,setCur]=useState(0),[msg,setMsg]=useState("");
  useEffect(()=>{(async()=>{
    const {data}=await supabase.from("products").select("id,title,description,price,condition,seller_id,product_images(path,sort),categories(name_bn),upazilas(name_bn)").eq("id",id).maybeSingle();
    setAd(data);
    if(data){const {data:s}=await supabase.from("public_profiles").select("full_name,avatar_path").eq("id",data.seller_id).maybeSingle();setSeller(s);}
    const {data:{user}}=await supabase.auth.getUser();setMe(user);})()},[id]);
  const img=p=>supabase.storage.from("product-images").getPublicUrl(p).data.publicUrl;
  const av=seller?.avatar_path?supabase.storage.from("avatars").getPublicUrl(seller.avatar_path).data.publicUrl:null;
  async function chat(){
    if(!me)return router.push("/login");
    const {data:ex}=await supabase.from("conversations").select("id").eq("product_id",ad.id).eq("buyer_id",me.id).maybeSingle();
    if(ex)return router.push("/chat/"+ex.id);
    const {data,error}=await supabase.from("conversations").insert({product_id:ad.id,buyer_id:me.id,seller_id:ad.seller_id}).select("id").single();
    if(error)return setMsg(error.message);
    router.push("/chat/"+data.id);}
  if(ad===undefined)return <p className="pt-10 text-center text-gray-500">লোড হচ্ছে...</p>;
  if(ad===null)return <div className="space-y-3 pt-10 text-center"><p>বিজ্ঞাপনটি পাওয়া যায়নি।</p><Link href="/" className="text-haat underline">হোমপেজে যান</Link></div>;
  const imgs=[...(ad.product_images||[])].sort((a,b)=>a.sort-b.sort);
  const mine=me&&me.id===ad.seller_id;
  return(<div className="space-y-3 pt-2">
    <Link href="/" className="text-haat underline">← পেছনে</Link>
    {imgs.length>0&&<div><img src={img(imgs[cur].path)} className="h-72 w-full rounded-2xl bg-white object-contain"/>
      <div className="mt-2 flex gap-2 overflow-x-auto">{imgs.map((i,n)=><img key={i.path} onClick={()=>setCur(n)} src={img(i.path)} className={`h-16 w-16 shrink-0 rounded-lg object-cover ${n===cur?"ring-2 ring-haat":""}`}/>)}</div></div>}
    <h1 className="text-xl font-bold">{ad.title}</h1>
    <p className="text-2xl font-bold text-haat">৳ {Number(ad.price).toLocaleString()}</p>
    <p className="text-sm text-gray-600">{ad.categories?.name_bn} · {ad.upazilas?.name_bn} · {ad.condition==="new"?"নতুন":"ব্যবহৃত"}</p>
    <div className="rounded-2xl bg-white p-3"><p className="whitespace-pre-line text-sm">{ad.description}</p></div>
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
      <div className="h-10 w-10 overflow-hidden rounded-full bg-haat-light">{av?<img src={av} className="h-full w-full object-cover"/>:<span className="flex h-full w-full items-center justify-center font-bold text-haat">{(seller?.full_name||"ব")[0]}</span>}</div>
      <div><p className="text-xs text-gray-500">বিক্রেতা</p><p className="font-semibold">{seller?.full_name||"—"}</p></div></div>
    {msg&&<p className="text-sm text-red-600">{msg}</p>}
    {mine?<p className="text-center text-gray-500">এটি আপনার নিজের বিজ্ঞাপন</p>:<button onClick={chat} className="btn">বিক্রেতাকে মেসেজ করুন</button>}
  </div>)}
