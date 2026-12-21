"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Login(){
  const [mode,setMode]=useState("login"),[f,setF]=useState({email:"",password:"",full_name:"",phone:"",role:"buyer"}),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  async function go(e){e.preventDefault();setMsg("");
    if(f.password.length<8)return setMsg("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে");
    if(mode==="register"&&!/^01[3-9]\d{8}$/.test(f.phone))return setMsg("সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)");
    setBusy(true);
    const r=mode==="login"?await supabase.auth.signInWithPassword({email:f.email,password:f.password})
      :await supabase.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.full_name.trim(),phone:f.phone,role:f.role}}});
    setBusy(false);
    if(r.error)return setMsg(r.error.message);
    if(mode==="register"&&!r.data.session)return setMsg("ইমেইলে পাঠানো লিংকে ক্লিক করে অ্যাকাউন্ট নিশ্চিত করুন।");
    location.href="/post";}
  return(<form onSubmit={go} className="space-y-3 pt-6"><h1 className="text-2xl font-bold text-haat">{mode==="login"?"লগইন":"নতুন অ্যাকাউন্ট"}</h1>
    {mode==="register"&&<><input className="inp" placeholder="পুরো নাম" required value={f.full_name} onChange={set("full_name")}/>
    <input className="inp" placeholder="মোবাইল নম্বর" required value={f.phone} onChange={set("phone")}/>
    <select className="inp" value={f.role} onChange={set("role")}><option value="buyer">আমি ক্রেতা</option><option value="seller">আমি বিক্রেতা</option></select></>}
    <input className="inp" type="email" placeholder="ইমেইল" required value={f.email} onChange={set("email")}/>
    <input className="inp" type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" required value={f.password} onChange={set("password")}/>
    {msg&&<p className="text-red-600 text-sm">{msg}</p>}
    <button className="btn" disabled={busy}>{busy?"অপেক্ষা করুন...":mode==="login"?"লগইন করুন":"রেজিস্টার করুন"}</button>
    <button type="button" className="w-full text-haat underline" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"নতুন অ্যাকাউন্ট খুলুন":"আগে থেকেই অ্যাকাউন্ট আছে"}</button></form>)}
