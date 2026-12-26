"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Header(){
  const [user,setUser]=useState(undefined),[av,setAv]=useState(null),[name,setName]=useState("");
  useEffect(()=>{
    async function load(u){setUser(u);
      if(!u){setAv(null);setName("");return;}
      const {data}=await supabase.from("profiles").select("avatar_path,full_name").eq("id",u.id).maybeSingle();
      setAv(data?.avatar_path||null);setName(data?.full_name||"");}
    const refresh=()=>supabase.auth.getUser().then(({data})=>load(data.user));
    refresh();
    const {data:sub}=supabase.auth.onAuthStateChange((_e,s)=>load(s?.user||null));
    window.addEventListener("profile-updated",refresh);
    return()=>{sub.subscription.unsubscribe();window.removeEventListener("profile-updated",refresh);};
  },[]);
  const url=av?supabase.storage.from("avatars").getPublicUrl(av).data.publicUrl:null;
  return(<header className="sticky top-0 z-10 bg-haat text-white"><div className="mx-auto flex max-w-md items-center justify-between px-4 py-2">
    <Link href="/" className="text-xl font-bold">দেশহাট</Link>
    {user===undefined?<span className="block h-9 w-9"/>:user?
      <Link href="/profile" aria-label="প্রোফাইল" className="block h-9 w-9 overflow-hidden rounded-full border-2 border-white bg-haat-light">{url?<img src={url} className="h-full w-full object-cover"/>:<span className="flex h-full w-full items-center justify-center font-bold text-haat">{(name||"ব")[0]}</span>}</Link>
      :<Link href="/login" className="rounded-full border border-white px-3 py-1 text-sm">লগইন</Link>}
  </div></header>)}
