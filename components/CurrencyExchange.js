'use client';
import {useState,useRef,useEffect} from 'react';
import Icon from './Icons';

const money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n/100)+' ₽';
const chips=[500,1000,2500,5000];

export default function CurrencyExchange({product,onBuy}) {
 const pack=Number(product?.coins)||500;
 const maxPounds=pack*10;
 const [pounds,setPounds]=useState(pack);
 const latest=useRef(pack);
 const frame=useRef(0);
 const range=useRef(null);
 const slider=useRef(null);
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 if(!product)return null;
 const unit=Math.round(product.price*(100-product.discount)/100);
 const total=Math.round(unit*pounds/pack);
 const perPound=unit/pack/100;
 function clamp(value){return Math.max(pack,Math.min(maxPounds,Math.round(value)));}
 function paint(value){
  slider.current?.style.setProperty('--fill',(((value-pack)/(maxPounds-pack))*100)+'%');
 }
 function commit(value){
  cancelAnimationFrame(frame.current);
  frame.current=requestAnimationFrame(()=>setPounds(value));
 }
 function pick(value){
  const next=clamp(value);
  latest.current=next;
  if(range.current)range.current.value=String(next);
  paint(next);
  commit(next);
 }
 function slide(event){
  const value=clamp(Number(event.target.value));
  latest.current=value;
  paint(value);
  commit(value);
 }
 return <section className="exchange" id="currency">
  <div className="exchange-side">
   <div className="exchange-icon"><Icon name="coin" size={36}/><i/><i/><i/></div>
   <b>Биржа</b>
   <small>{new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(perPound)} ₽ за 1 фунт</small>
  </div>
  <div className="exchange-body">
   <div className="exchange-head">
    <div><span className="section-label">ИГРОВАЯ ВАЛЮТА</span><h3>Сколько фунтов купить?</h3></div>
    <span className="exchange-badge"><Icon name="coin" size={16}/>{pounds.toLocaleString('ru-RU')} фунтов</span>
   </div>
   <div className="exchange-slider" ref={slider} style={{'--fill':'0%'}}>
    <div className="exchange-track"><i/></div>
    <input ref={range} type="range" min={pack} max={maxPounds} step="1" defaultValue={pack} onChange={slide} aria-label="Количество фунтов"/>
   </div>
   <div className="exchange-scale" aria-hidden="true"><span>{pack.toLocaleString('ru-RU')}</span><span>{Math.round((pack+maxPounds)/2).toLocaleString('ru-RU')}</span><span>{maxPounds.toLocaleString('ru-RU')}</span></div>
   <div className="exchange-chips">{chips.map(c=><button key={c} type="button" onClick={()=>pick(pounds+c)}>+{c.toLocaleString('ru-RU')}</button>)}</div>
   <div className="exchange-bottom">
    <div className="exchange-sum">
     <div><small>Отдаёте</small><b>{money(total)}</b></div>
     <div><small>Получаете</small><span className="exchange-input"><input type="number" min={pack} max={maxPounds} step="1" value={pounds} onChange={e=>pick(Number(e.target.value)||pack)} aria-label="Фунтов на баланс"/><em>фунтов</em></span></div>
    </div>
    <button className="button button-orange" type="button" onClick={()=>onBuy(latest.current)}>Купить фунты<Icon name="arrow" size={18}/></button>
   </div>
  </div>
 </section>;
}
