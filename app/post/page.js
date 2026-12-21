"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
const OK=["image/jpeg","image/png","image/webp"],MAX=2*1024*1024,MAXN=5;
export default function Post(){
  const [user,setUser]=useState(null),[role,setRole]=useState(null),[cats,setCats]=useState([]),[ups,setUps]=useState([]),[files,setFiles]=useState([]),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
  const [f,setF]=useState({title:"",description:"",price:"",condition:"used",category_id:"",upazila_id:""});
  const set=k=>e=>setF({...f,[k]:e.target.value});
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login"; setUser(user);
    const {data:p}=await supabase.from("profiles").select("role").eq("id",user.id).single(); setRole(p?.role);
    setCats((await supabase.from("categories").select("id,name_bn").eq("is_active",true).order("sort")).data||[]);
    setUps((await supabase.from("upazilas").select("id,name_bn,districts!inner(is_active)").eq("districts.is_active",true)).data||[]);})()},[]);
  function pick(e){const l=[...e.target.files];
    if(l.length>MAXN)return setMsg(`সর্বোচ্চ ${MAXN}টি ছবি`);
    for(const x of l){if(!OK.includes(x.type))return setMsg("শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে");if(x.size>MAX)return setMsg("প্রতিটি ছবি সর্বোচ্চ ২MB");}
    setMsg("");setFiles(l);}
  async function submit(e){e.preventDefault();setMsg("");
    if(!files.length)return setMsg("কমপক্ষে একটি ছবি দিন");
    setBusy(true);
    const {data:p,error}=await supabase.from("products").insert({seller_id:user.id,title:f.title.trim(),description:f.description.trim(),price:Number(f.price),condition:f.condition,category_id:+f.category_id,upazila_id:+f.upazila_id}).select("id").single();
    if(error){setBusy(false);return setMsg(error.message);}
    for(let i=0;i<files.length;i++){const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[files[i].type];
      const path=`${user.id}/${p.id}-${i}.${ext}`;
      const up=await supabase.storage.from("product-images").upload(path,files[i],{contentType:files[i].type});
      if(up.error){setBusy(false);return setMsg("ছবি আপলোড ব্যর্থ: "+up.error.message);}
      await supabase.from("product_images").insert({product_id:p.id,path,sort:i});}
    setBusy(false);setDone(true);}
  if(done)return(<div className="pt-10 text-center space-y-3"><p className="text-xl font-semibold text-haat">বিজ্ঞাপন জমা হয়েছে</p><p>অ্যাডমিন অনুমোদনের পর এটি সবার কাছে দেখা যাবে।</p><a className="btn block" href="/post">আরেকটি বিজ্ঞাপন দিন</a></div>);
  if(role&&role==="buyer")return <p className="pt-10 text-center">বিজ্ঞাপন দিতে বিক্রেতা অ্যাকাউন্ট দরকার।</p>;
  return(<form onSubmit={submit} className="space-y-3 pt-4"><h1 className="text-2xl font-bold text-haat">বিজ্ঞাপন দিন</h1>
    <input className="inp" placeholder="শিরোনাম" required minLength={5} maxLength={100} value={f.title} onChange={set("title")}/>
    <select className="inp" required value={f.category_id} onChange={set("category_id")}><option value="">ক্যাটেগরি</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name_bn}</option>)}</select>
    <select className="inp" required value={f.upazila_id} onChange={set("upazila_id")}><option value="">উপজেলা (হবিগঞ্জ)</option>{ups.map(u=><option key={u.id} value={u.id}>{u.name_bn}</option>)}</select>
    <div className="flex gap-2">{[["new","নতুন"],["used","ব্যবহৃত"]].map(([v,l])=><button type="button" key={v} onClick={()=>setF({...f,condition:v})} className={`flex-1 rounded-xl py-2.5 border ${f.condition===v?"bg-haat text-white border-haat":"bg-white"}`}>{l}</button>)}</div>
    <input className="inp" type="number" min="0" placeholder="দাম (টাকা)" required value={f.price} onChange={set("price")}/>
    <textarea className="inp" rows={4} placeholder="বিবরণ" required minLength={10} maxLength={3000} value={f.description} onChange={set("description")}/>
    <div><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pick}/><p className="text-xs text-gray-500">সর্বোচ্চ ৫টি ছবি, প্রতিটি ২MB পর্যন্ত</p></div>
    {msg&&<p className="text-red-600 text-sm">{msg}</p>}
    <button className="btn" disabled={busy}>{busy?"জমা হচ্ছে...":"বিজ্ঞাপন জমা দিন"}</button></form>)}
