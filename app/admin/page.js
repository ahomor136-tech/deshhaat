"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Admin(){
  const [ok,setOk]=useState(null),[list,setList]=useState([]),[msg,setMsg]=useState("");
  async function load(){
    const {data,error}=await supabase.from("products").select("id,title,description,price,condition,created_at,product_images(path),categories(name_bn),upazilas(name_bn)").eq("status","pending").order("created_at");
    if(error)setMsg(error.message);else setList(data||[]);}
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user)return location.href="/login";
    const {data:p}=await supabase.from("profiles").select("role").eq("id",user.id).single();
    if(p?.role!=="admin")return setOk(false); setOk(true); load();})()},[]);
  async function act(id,status){
    const {error}=await supabase.from("products").update({status}).eq("id",id);
    if(error)return setMsg(error.message); setList(list.filter(x=>x.id!==id));}
  const img=p=>supabase.storage.from("product-images").getPublicUrl(p).data.publicUrl;
  if(ok===null)return <p className="pt-10 text-center">অপেক্ষা করুন...</p>;
  if(ok===false)return <p className="pt-10 text-center">এই পেজ শুধু অ্যাডমিনদের জন্য।</p>;
  return(<div className="space-y-4 pt-4"><h1 className="text-2xl font-bold text-haat">অপেক্ষমাণ বিজ্ঞাপন ({list.length})</h1>
    {msg&&<p className="text-red-600 text-sm">{msg}</p>}
    {list.length===0&&<p className="text-gray-600">কোনো অপেক্ষমাণ বিজ্ঞাপন নেই।</p>}
    {list.map(x=>(<div key={x.id} className="rounded-2xl bg-white p-3 shadow space-y-2">
      <div className="flex gap-2 overflow-x-auto">{(x.product_images||[]).map(i=><img key={i.path} src={img(i.path)} className="h-28 w-28 rounded-xl object-cover"/>)}</div>
      <p className="font-semibold">{x.title}</p>
      <p className="text-sm text-gray-600">{x.categories?.name_bn} · {x.upazilas?.name_bn} · {x.condition==="new"?"নতুন":"ব্যবহৃত"}</p>
      <p className="font-bold text-haat">৳ {Number(x.price).toLocaleString()}</p>
      <p className="text-sm">{x.description}</p>
      <div className="flex gap-2"><button className="btn" onClick={()=>act(x.id,"approved")}>অনুমোদন</button>
      <button className="w-full rounded-xl border border-red-600 py-3 font-semibold text-red-600" onClick={()=>act(x.id,"rejected")}>বাতিল</button></div></div>))}
  </div>)}
