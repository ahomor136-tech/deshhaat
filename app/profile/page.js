"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
const ST={pending:"অনুমোদনের অপেক্ষায়",approved:"চালু আছে",rejected:"বাতিল",expired:"মেয়াদ শেষ",suspended:"স্থগিত"};
async function square(file,size=400){
  const url=URL.createObjectURL(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  const m=Math.min(img.width,img.height),sx=(img.width-m)/2,sy=(img.height-m)/2;
  const c=document.createElement("canvas");c.width=c.height=size;
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,size,size);g.drawImage(img,sx,sy,m,m,0,0,size,size);
  URL.revokeObjectURL(url);
  return new Promise(r=>c.toBlob(r,"image/jpeg",0.85));
}
export default function Profile(){
  const [user,setUser]=useState(null),[p,setP]=useState(null),[name,setName]=useState(""),[phone,setPhone]=useState(""),[ads,setAds]=useState(null),[msg,setMsg]=useState(""),[ok,setOk]=useState(""),[busy,setBusy]=useState(false);
  async function load(){
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login"; setUser(user);
    const {data}=await supabase.from("profiles").select("full_name,phone,avatar_path,role").eq("id",user.id).maybeSingle();
    setP(data||{});setName(data?.full_name||"");setPhone(data?.phone||"");
    const {data:a}=await supabase.from("products").select("id,title,price,status").eq("seller_id",user.id).order("created_at",{ascending:false});
    setAds(a||[]);}
  useEffect(()=>{load()},[]);
  const url=p?.avatar_path?supabase.storage.from("avatars").getPublicUrl(p.avatar_path).data.publicUrl:null;
  const notify=()=>window.dispatchEvent(new Event("profile-updated"));
  async function pick(e){
    const f=e.target.files[0];e.target.value="";if(!f)return;setMsg("");setOk("");
    if(!["image/jpeg","image/png","image/webp"].includes(f.type))return setMsg("শুধু JPG, PNG বা WebP ছবি দিন");
    setBusy(true);
    try{
      const blob=await square(f),path=`${user.id}/avatar-${Date.now()}.jpg`;
      const up=await supabase.storage.from("avatars").upload(path,blob,{contentType:"image/jpeg"});if(up.error)throw up.error;
      const {error}=await supabase.from("profiles").update({avatar_path:path}).eq("id",user.id);if(error)throw error;
      if(p?.avatar_path)await supabase.storage.from("avatars").remove([p.avatar_path]);
      setP({...p,avatar_path:path});setOk("ছবি বদলানো হয়েছে");notify();
    }catch(err){setMsg("ছবি আপলোড ব্যর্থ: "+(err.message||""));}
    setBusy(false);}
  async function drop(){
    setBusy(true);setMsg("");setOk("");
    const {error}=await supabase.from("profiles").update({avatar_path:null}).eq("id",user.id);
    if(error)setMsg(error.message);else{await supabase.storage.from("avatars").remove([p.avatar_path]);setP({...p,avatar_path:null});notify();}
    setBusy(false);}
  async function save(e){
    e.preventDefault();setMsg("");setOk("");
    if(name.trim().length<2)return setMsg("নাম লিখুন");
    if(!/^01[3-9]\d{8}$/.test(phone))return setMsg("সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)");
    const {error}=await supabase.from("profiles").update({full_name:name.trim(),phone}).eq("id",user.id);
    if(error)return setMsg(error.message);setOk("সংরক্ষিত হয়েছে");notify();}
  async function del(a){
    if(!confirm("বিজ্ঞাপনটি মুছে ফেলবেন?"))return;
    const {data:im}=await supabase.from("product_images").select("path").eq("product_id",a.id);
    const {error}=await supabase.from("products").delete().eq("id",a.id);if(error)return setMsg(error.message);
    if(im?.length)await supabase.storage.from("product-images").remove(im.map(i=>i.path));
    setAds(ads.filter(x=>x.id!==a.id));}
  async function logout(){await supabase.auth.signOut();location.href="/";}
  if(!user||!p)return <p className="pt-10 text-center text-gray-500">লোড হচ্ছে...</p>;
  return(<div className="space-y-4 pt-2">
    <div className="flex flex-col items-center gap-2">
      <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-haat-light bg-white">{url?<img src={url} className="h-full w-full object-cover"/>:<span className="flex h-full w-full items-center justify-center text-4xl font-bold text-haat">{(name||"ব")[0]}</span>}</div>
      <label htmlFor="av" className="cursor-pointer rounded-xl border border-haat px-4 py-1.5 text-sm font-semibold text-haat">{busy?"অপেক্ষা করুন...":"ছবি / লোগো বদলান"}</label>
      <input id="av" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} disabled={busy}/>
      {url&&<button onClick={drop} disabled={busy} className="text-xs text-red-600 underline">ছবি সরিয়ে দিন</button>}
      <p className="text-xs text-gray-500">{user.email}</p>
    </div>
    <form onSubmit={save} className="space-y-3">
      <input className="inp" placeholder="নাম (বা দোকানের নাম)" value={name} onChange={e=>setName(e.target.value)}/>
      <input className="inp" placeholder="মোবাইল নম্বর" value={phone} onChange={e=>setPhone(e.target.value)}/>
      {msg&&<p className="text-sm text-red-600">{msg}</p>}{ok&&<p className="text-sm text-haat">{ok}</p>}
      <button className="btn">সংরক্ষণ করুন</button></form>
    <h2 className="text-lg font-semibold text-haat">আমার বিজ্ঞাপন</h2>
    {ads===null&&<p className="text-gray-500">লোড হচ্ছে...</p>}
    {ads&&ads.length===0&&<p className="text-gray-500">এখনো কোনো বিজ্ঞাপন দেননি।</p>}
    {(ads||[]).map(a=>(<div key={a.id} className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 shadow">
      <div className="min-w-0"><Link href={"/ad/"+a.id} className="block truncate font-semibold">{a.title}</Link><p className="text-sm text-haat">৳ {Number(a.price).toLocaleString()} · {ST[a.status]||a.status}</p></div>
      <button onClick={()=>del(a)} className="shrink-0 rounded-lg border border-red-600 px-2 py-1 text-sm text-red-600">মুছুন</button></div>))}
    <Link href="/inbox" className="block rounded-xl border-2 border-haat bg-white py-3 text-center font-semibold text-haat">মেসেজ</Link>
    <button onClick={logout} className="block w-full text-center text-haat underline">লগআউট</button>
  </div>)}
