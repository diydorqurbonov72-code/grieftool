'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState,useRef} from 'react';
import Icon from './Icons';
import Season from './Season';
import Brand from './Brand';
import {defaultAppearance,defaultContent} from '../lib/shop-config.mjs';

const cartCount=()=>{try{const v=JSON.parse(localStorage.getItem('gt_cart')||'[]');return Array.isArray(v)?v.length:0;}catch{return 0;}};
const LUMPS=Array.from({length:6},(_,i)=>i);

export default function SiteFrame({children,settings}) {
 const [loaded,setLoaded]=useState(null),[menu,setMenu]=useState(false),[cart,setCart]=useState(0),[winterSnow,setWinterSnow]=useState(false),[fall,setFall]=useState(null);
 const progress=useRef(null),navRef=useRef(null),fallTimer=useRef(null),pathname=usePathname();
 const s=settings||loaded||{name:'GriefTool',ip:'mc.GriefTool.fun',version:'Java Edition'};
 const a={...defaultAppearance,...s.appearance},content={...defaultContent,...s.content};
 useEffect(()=>{if(!settings)fetch('/api/store').then(r=>r.json()).then(d=>setLoaded(d.settings)).catch(()=>{});},[settings]);
 useEffect(()=>{let live=true;fetch('/api/events').then(r=>r.json()).then(d=>{if(live)setWinterSnow(d.theme==='winter'&&d.menuSnow!==false);}).catch(()=>{});return()=>{live=false;};},[]);
 useEffect(()=>{setMenu(false);},[pathname]);
 useEffect(()=>()=>clearTimeout(fallTimer.current),[]);
 useEffect(()=>{setCart(cartCount());const update=e=>setCart(typeof e.detail==='number'?e.detail:cartCount());const storage=()=>setCart(cartCount());addEventListener('gt-cart',update);addEventListener('storage',storage);return()=>{removeEventListener('gt-cart',update);removeEventListener('storage',storage);};},[]);
 useEffect(()=>{let frame;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const length=document.documentElement.scrollHeight-innerHeight;progress.current?.style.setProperty('transform','scaleX('+(length>0?scrollY/length:0)+')');});};addEventListener('scroll',update,{passive:true});update();return()=>{removeEventListener('scroll',update);cancelAnimationFrame(frame);};},[]);
 function toggleMenu(){
  if(menu&&winterSnow){
   const rect=navRef.current?.getBoundingClientRect();
   if(rect){setFall({left:rect.left,top:rect.top,width:rect.width,height:rect.height});clearTimeout(fallTimer.current);fallTimer.current=setTimeout(()=>setFall(null),1100);}
  }
  setMenu(!menu);
 }
 function openCart(e){if(pathname==='/main'){e.preventDefault();window.dispatchEvent(new Event('gt-open-cart'));}}
 const links=[['/main','Главная'],['/main#shop','Магазин'],['/forum','Форум'],['/tops','Топы'],['/bans','Банлист'],['/news','Новости'],['/rules','Правила']];
 const socials=[['telegram',s.telegram,'Telegram'],['discord',s.discord,'Discord'],['vk',s.vk,'ВКонтакте']];
 return <div className="site-v2" style={{'--brand':a.accent,'--shop-bg':a.background,'--shop-surface':a.surface,'--shop-font':a.font==='montserrat'?'Montserrat':'Manrope'}}>
  <Season/>
  <header className="site-header"><div className="header-inner">
   <Link href="/main" className="brand"><Brand settings={s}/></Link>
   <nav ref={navRef} className={'public-nav '+(menu?'nav-open':'')} aria-label="Основная навигация">{links.map(([href,label])=><Link key={href} className={pathname===href?'selected':''} href={href}>{label}</Link>)}{menu&&winterSnow&&<span className="menu-snow" aria-hidden="true"></span>}</nav>
   <Link href="/main#shop" className="header-cart" onClick={openCart} aria-label={cart>0?'Корзина, товаров: '+cart:'Корзина'}><Icon name="cart" size={20}/>{cart>0&&<b>{cart}</b>}</Link>
   <button className="icon-button mobile-menu-button" onClick={toggleMenu} aria-expanded={menu} aria-label="Открыть меню"><Icon name={menu?'close':'menu'}/></button>
  </div><div className="reading-progress" ref={progress}/></header>
  {fall&&<div className="menu-snow-fall" aria-hidden="true" style={{left:fall.left,top:fall.top,width:fall.width,'--drop':(fall.height+40)+'px'}}>{LUMPS.map(i=><i key={i} style={{'--i':i}}/>)}</div>}
  {children}
  <footer className="footer"><div className="footer-top">
   <div className="footer-brand"><Link href="/main" className="brand"><Brand settings={s} small/></Link><p>{content.footerText}</p></div>
   <div><h3>Сервер</h3><Link href="/main#shop">Магазин</Link><Link href="/forum">Форум</Link><Link href="/tops">Топы игроков</Link><Link href="/bans">Банлист</Link><Link href="/rules">Правила сервера</Link><Link href="/news">Новости и обновления</Link></div>
   <div><h3>Информация</h3><Link href="/main#how-to-play">Как начать играть</Link><Link href="/privacy">Политика конфиденциальности</Link><Link href="/terms">Условия покупки</Link></div>
   <div className="footer-connect"><h3>Наши площадки</h3><div className="footer-socials">{socials.map(([icon,href,label])=>href?<a key={icon} href={href} target="_blank" rel="noreferrer" aria-label={label}><span className={'social-icon '+icon}><img src={'/images/social/'+icon+'.svg'} alt="" width={28} height={28}/></span>{label}</a>:<span key={icon} className="social-off" title="Ссылка скоро появится"><span className={'social-icon '+icon}><img src={'/images/social/'+icon+'.svg'} alt="" width={28} height={28}/></span>{label}</span>)}</div></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {s.name}</span><span>Не является официальным продуктом Minecraft. Не связан с Mojang и Microsoft.</span><a href="#" aria-label="Наверх"><Icon name="arrow" size={22}/></a></div></footer>
 </div>;
}
