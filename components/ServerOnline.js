'use client';
import {useEffect,useState} from 'react';

export default function ServerOnline(){
 const [online,setOnline]=useState(null);
 useEffect(()=>{
  let active=true,timer;
  async function load(){
   try{
    const r=await fetch('/api/status',{cache:'no-store'});
    const d=await r.json();
    if(active)setOnline(d.connected?Math.max(0,Number(d.online)||0):null);
   }catch{if(active)setOnline(null);}
  }
  function schedule(){
   clearTimeout(timer);
   if(!document.hidden)timer=setTimeout(()=>{load().finally(schedule);},30000);
  }
  load().finally(schedule);
  addEventListener('visibilitychange',schedule);
  return()=>{active=false;clearTimeout(timer);removeEventListener('visibilitychange',schedule);};
 },[]);
 if(online===null)return null;
 return <span className="online-pill" aria-live="polite" title="Данные приходят с сервера"><i aria-hidden="true"/>{online} онлайн</span>;
}
