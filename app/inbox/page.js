"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
export default function Inbox(){
  const [rows,setRows]=useState(null);
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login";
    const {data:cs}=await supabase.from("conversations").select("id,buyer_id,seller_id,created_at,products(title)").or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`);
    const list=[];
    for(const c of cs||[]){
      const oid=c.buyer_id===user.id?c.seller_id:c.buyer_id;
      const {data:o}=await supabase.from("public_profiles").select("full_name").eq("id",oid).maybeSingle();
      const {data:last}=await supabase.from("messages").select("body,created_at").eq("conversation_id",c.id).order("created_at",{ascending:false}).limit(1);
      const {count}=await supabase.from("messages").select("id",{count:"exact",head:true}).eq("conversation_id",c.id).neq("sender_id",user.id).is("read_at",null);
      list.push({c,name:o?.full_name||"ব্যবহারকারী",last:last?.[0],unread:count||0});}
    list.sort((a,b)=>new Date(b.last?.created_at||b.c.created_at)-new Date(a.last?.created_at||a.c.created_at));
    setRows(list);})()},[]);
  if(rows===null)return <p className="pt-10 text-center text-gray-500">লোড হচ্ছে...</p>;
  return(<div className="space-y-3 pt-4"><Link href="/" className="text-haat underline">← হোম</Link><h1 className="text-2xl font-bold text-haat">মেসেজ</h1>
    {rows.length===0&&<p className="text-gray-500">এখনো কোনো মেসেজ নেই।</p>}
    {rows.map(r=>(<Link key={r.c.id} href={"/chat/"+r.c.id} className="block rounded-2xl bg-white p-3 shadow"><div className="flex items-center justify-between"><p className="font-semibold">{r.name}</p>{r.unread>0&&<span className="rounded-full bg-red-600 px-2 text-xs text-white">{r.unread}</span>}</div><p className="text-xs text-gray-500">{r.c.products?.title}</p><p className="truncate text-sm text-gray-700">{r.last?.body||"নতুন কথোপকথন"}</p></Link>))}</div>)}
