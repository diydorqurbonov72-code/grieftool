'use client';
import {useEffect,useRef,useState} from 'react';
import Icon from './Icons';
const FLAKES=6;
export default function Modal({title,children,onClose,wide=false}){
 const ref=useRef(null),[snow,setSnow]=useState(false);
 const onCloseRef=useRef(onClose);onCloseRef.current=onClose;
 const droppingRef=useRef(false);
 useEffect(()=>{let live=true;fetch('/api/events').then(r=>r.json()).then(d=>{if(live)setSnow(d.theme==='winter'&&d.menuSnow!==false);}).catch(()=>{});return()=>{live=false;};},[]);
 function snowFall(){
  const el=ref.current;if(!el)return;
  const r=el.getBoundingClientRect();
  const layer=document.createElement('div');
  layer.className='menu-snow-fall';layer.setAttribute('aria-hidden','true');
  layer.style.left=r.left+'px';layer.style.top=r.top+'px';layer.style.width=r.width+'px';
  layer.style.setProperty('--drop',(Math.max(innerHeight,r.top+r.height)-r.top+30)+'px');
  for(let i=0;i<FLAKES;i++){const f=document.createElement('i');f.style.setProperty('--i',i);layer.appendChild(f);}
  document.body.appendChild(layer);
  setTimeout(()=>layer.remove(),950);
 }
 function requestClose(){
  if(snow&&!droppingRef.current){droppingRef.current=true;snowFall();}
  onCloseRef.current();
 }
 const closeRef=useRef(requestClose);closeRef.current=requestClose;
 useEffect(()=>{const before=document.activeElement;const old=document.body.style.overflow;document.body.style.overflow='hidden';ref.current?.focus();function key(e){if(e.key==='Escape')closeRef.current();if(e.key==='Tab'){const all=ref.current?.querySelectorAll('button,input,select,textarea,a[href]');const items=[...all].filter(n=>!n.disabled);if(!items.length)return;const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}document.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',key);before?.focus();};},[]);
 return <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)requestClose();}}><section ref={ref} tabIndex={-1} className={'modal '+(wide?'modal-wide':'')} role="dialog" aria-modal="true" aria-labelledby="modal-title">{snow&&<span className="menu-snow modal-snow" aria-hidden="true"></span>}<div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={requestClose} aria-label="Закрыть"><Icon name="close"/></button></div>{children}</section></div>;
}
