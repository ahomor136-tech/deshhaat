"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
export default function Chat(){
  const {id}=useParams();
  const [me,setMe]=useState(null),[conv,setConv]=useState(null),[msgs,setMsgs]=useState([]),[text,setText]=useState(""),[err,setErr]=useState(""),[other,setOther]=useState("");
  const end=useRef(null);
  async function load(uid){
    const {data}=await supabase.from("messages").select("id,body,sender_id,created_at").eq("conversation_id",id).order("created_at");
    setMsgs(data||[]);
    await supabase.from("messages").update({read_at:new Date().toISOString()}).eq("conversation_id",id).neq("sender_id",uid).is("read_at",null);
  }
  useEffect(()=>{let t;(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login"; setMe(user);
    const {data:c}=await supabase.from("conversations").select("id,buyer_id,seller_id,products(title)").eq("id",id).maybeSingle();
    if(!c)return setErr("এই কথোপকথন পাওয়া যায়নি");
    setConv(c);
    const oid=c.buyer_id===user.id?c.seller_id:c.buyer_id;
    const {data:o}=await supabase.from("public_profiles").select("full_name").eq("id",oid).maybeSingle(); setOther(o?.full_name||"ব্যবহারকারী");
    load(user.id); t=setInterval(()=>load(user.id),4000);})(); return()=>clearInterval(t)},[id]);
  useEffect(()=>{end.current?.scrollIntoView({behavior:"smooth"})},[msgs.length]);
  async function send(e){e.preventDefault();const b=text.trim();if(!b)return;setText("");
    const {error}=await supabase.from("messages").insert({conversation_id:id,sender_id:me.id,body:b});
    if(error)setErr(error.message);else load(me.id);}
  if(err)return <p className="pt-10 text-center text-red-600">{err}</p>;
  if(!conv||!me)return <p className="pt-10 text-center text-gray-500">লোড হচ্ছে...</p>;
  return(<div className="flex min-h-[85vh] flex-col pt-2">
    <div className="mb-2 border-b border-haat-light pb-2"><Link href="/inbox" className="text-haat underline">← মেসেজ</Link><p className="font-semibold">{other}</p><p className="text-xs text-gray-500">{conv.products?.title}</p></div>
    <div className="flex-1 space-y-2 pb-3">
      {msgs.length===0&&<p className="text-center text-sm text-gray-500">প্রথম মেসেজটি লিখুন</p>}
      {msgs.map(m=>{const mine=m.sender_id===me.id;return(<div key={m.id} className={`flex ${mine?"justify-end":"justify-start"}`}><div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine?"bg-haat text-white":"bg-white"}`}><p className="whitespace-pre-line break-words">{m.body}</p><p className={`mt-1 text-[10px] ${mine?"text-haat-light":"text-gray-400"}`}>{new Date(m.created_at).toLocaleTimeString("bn-BD",{hour:"2-digit",minute:"2-digit"})}</p></div></div>)})}
      <div ref={end}/></div>
    <form onSubmit={send} className="sticky bottom-0 flex gap-2 bg-haat-pale py-2"><input className="inp" placeholder="মেসেজ লিখুন..." maxLength={1000} value={text} onChange={e=>setText(e.target.value)}/><button className="rounded-xl bg-haat px-5 font-semibold text-white">পাঠান</button></form></div>)}
