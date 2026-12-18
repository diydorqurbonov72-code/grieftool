'use client';
import {useEffect,useState} from 'react';
export default function AdminWinter(){
 const [on,setOn]=useState(false);
 useEffect(()=>{let live=true;fetch('/api/events').then(r=>r.json()).then(d=>{if(live)setOn(d.theme==='winter'&&d.menuSnow!==false);}).catch(()=>{});return()=>{live=false;};},[]);
 if(!on)return null;
 return <div className="season-overlay winter admin-winter" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{left:(i*31+7)%100+'%',animationDelay:-(i*.71)+'s',animationDuration:(11+i%8)+'s','--drift':((i%5)-2)*22+(i%2?12:-12)+'px'}}/>)}</div>;
}
