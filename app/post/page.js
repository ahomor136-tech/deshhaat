"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
const OK=["image/jpeg","image/png","image/webp"],MAXN=5,MAXB=2*1024*1024;
async function shrink(file){
  const url=URL.createObjectURL(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  const s=Math.min(1,1600/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
  URL.revokeObjectURL(url);
  let q=0.85,blob;
  do{blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));q-=0.15;}while(blob.size>MAXB&&q>0.2);
  return blob.size>MAXB?null:blob;
}
export default function Post(){
  const [user,setUser]=useState(null),[role,setRole]=useState(null),[cats,setCats]=useState([]),[ups,setUps]=useState([]),[imgs,setImgs]=useState([]),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
  const [f,setF]=useState({title:"",description:"",price:"",condition:"used",category_id:"",upazila_id:""});
  const set=k=>e=>setF({...f,[k]:e.target.value});
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login"; setUser(user);
    const {data:p}=await supabase.from("profiles").select("role").eq("id",user.id).single(); setRole(p?.role);
    setCats((await supabase.from("categories").select("id,name_bn").eq("is_active",true).order("sort")).data||[]);
    setUps((await supabase.from("upazilas").select("id,name_bn,districts!inner(is_active)").eq("districts.is_active",true)).data||[]);})()},[]);
  async function pick(e){
    const list=[...e.target.files]; e.target.value=""; setMsg("");
    const add=[];
    for(const x of list){
      if(imgs.length+add.length>=MAXN){setMsg(`সর্বোচ্চ ${MAXN}টি ছবি দেওয়া যাবে`);break;}
      if(!OK.includes(x.type)){setMsg("শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে");continue;}
      try{const b=await shrink(x); if(!b){setMsg("একটি ছবি অনেক বড়, ছোট ছবি দিন");continue;}
        add.push({blob:b,url:URL.createObjectURL(b),key:Math.random()});}
      catch{setMsg("ছবিটি পড়া যায়নি");}
    }
    setImgs(v=>[...v,...add]);
  }
  function remove(k){setImgs(v=>{const t=v.find(i=>i.key===k); if(t)URL.revokeObjectURL(t.url); return v.filter(i=>i.key!==k);});}
  async function submit(e){e.preventDefault();setMsg("");
    if(!imgs.length)return setMsg("কমপক্ষে একটি ছবি দিন");
    setBusy(true);
    const {data:p,error}=await supabase.from("products").insert({seller_id:user.id,title:f.title.trim(),description:f.description.trim(),price:Number(f.price),condition:f.condition,category_id:+f.category_id,upazila_id:+f.upazila_id}).select("id").single();
    if(error){setBusy(false);return setMsg(error.message);}
    for(let i=0;i<imgs.length;i++){
      const path=`${user.id}/${p.id}-${i}.jpg`;
      const up=await supabase.storage.from("product-images").upload(path,imgs[i].blob,{contentType:"image/jpeg"});
      if(up.error){setBusy(false);return setMsg("ছবি আপলোড ব্যর্থ: "+up.error.message);}
      await supabase.from("product_images").insert({product_id:p.id,path,sort:i});}
    setBusy(false);setDone(true);}
  if(done)return(<div className="pt-10 text-center space-y-3"><p className="text-xl font-semibold text-haat">বিজ্ঞাপন জমা হয়েছে</p><p>অ্যাডমিন অনুমোদনের পর এটি সবার কাছে দেখা যাবে।</p><a className="btn block" href="/post">আরেকটি বিজ্ঞাপন দিন</a><a className="block text-haat underline" href="/">হোমপেজে যান</a></div>);
  if(role&&role==="buyer")return <p className="pt-10 text-center">বিজ্ঞাপন দিতে বিক্রেতা অ্যাকাউন্ট দরকার।</p>;
  return(<form onSubmit={submit} className="space-y-3 pt-4"><h1 className="text-2xl font-bold text-haat">বিজ্ঞাপন দিন</h1>
    <input className="inp" placeholder="শিরোনাম" required minLength={5} maxLength={100} value={f.title} onChange={set("title")}/>
    <select className="inp" required value={f.category_id} onChange={set("category_id")}><option value="">ক্যাটেগরি</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name_bn}</option>)}</select>
    <select className="inp" required value={f.upazila_id} onChange={set("upazila_id")}><option value="">উপজেলা (হবিগঞ্জ)</option>{ups.map(u=><option key={u.id} value={u.id}>{u.name_bn}</option>)}</select>
    <div className="flex gap-2">{[["new","নতুন"],["used","ব্যবহৃত"]].map(([v,l])=><button type="button" key={v} onClick={()=>setF({...f,condition:v})} className={`flex-1 rounded-xl py-2.5 border ${f.condition===v?"bg-haat text-white border-haat":"bg-white"}`}>{l}</button>)}</div>
    <input className="inp" type="number" min="0" placeholder="দাম (টাকা)" required value={f.price} onChange={set("price")}/>
    <textarea className="inp" rows={4} placeholder="বিবরণ" required minLength={10} maxLength={3000} value={f.description} onChange={set("description")}/>
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {imgs.map(i=>(<div key={i.key} className="relative h-20 w-20"><img src={i.url} className="h-20 w-20 rounded-xl object-cover"/>
          <button type="button" onClick={()=>remove(i.key)} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white shadow">✕</button></div>))}
        {imgs.length<MAXN&&<label htmlFor="pick" className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-haat text-haat"><span className="text-2xl leading-none">+</span><span className="text-xs">ছবি</span></label>}
      </div>
      <input id="pick" type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={pick}/>
      <p className="text-xs text-gray-500">সর্বোচ্চ ৫টি ছবি ({imgs.length}/{MAXN})। বড় ছবি নিজে ছোট হয়ে যাবে।</p>
    </div>
    {msg&&<p className="text-red-600 text-sm">{msg}</p>}
    <button className="btn" disabled={busy}>{busy?"জমা হচ্ছে...":"বিজ্ঞাপন জমা দিন"}</button></form>)}
