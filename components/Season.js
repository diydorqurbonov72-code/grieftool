'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import Modal from './Modal';
import Icon from './Icons';
export function Pumpkin(){return <img className="minecraft-pumpkin" src="/images/minecraft/carved_pumpkin.png" width={64} height={64} alt="" aria-hidden="true" draggable={false}/>}
const WINTER_SPOTS=['main-1','forum-1','tops-1','bans-1','news-1','rules-1'];
async function call(path,body){const r=await fetch('/api/events'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error);return d;}
function pageKey(pathname){
 if(pathname==='/main'||pathname==='/')return 'main';
 for(const page of ['forum','tops','bans','news','rules'])if(pathname===('/'+page)||pathname.startsWith('/'+page+'/'))return page;
 return null;
}
function SnowFlake({size=34}){return <img className="mc-snowball" src="/images/minecraft/snowball.png" width={size} height={size} alt="" aria-hidden="true" draggable={false}/>}
export default function Season(){
 const [settings,setSettings]=useState(null),[token,setToken]=useState(''),[collected,setCollected]=useState([]),[open,setOpen]=useState(false),[nickname,setNickname]=useState(''),[command,setCommand]=useState(''),[sent,setSent]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[hidden,setHidden]=useState(false),[done,setDone]=useState(false);
 const pathname=usePathname();
 useEffect(()=>{
  let active=true;
  fetch('/api/events').then(r=>r.json()).then(async s=>{
   if(!active)return;setSettings(s);
   if(s.theme==='halloween'||s.theme==='winter'){
    const storeKey=s.theme==='winter'?'gt-winter':'gt-hunt';
    if(s.theme==='winter'){let localDone='';try{localDone=localStorage.getItem('gt-winter-done')||'';}catch{}if(localDone===s.campaign){setDone(true);return;}}
    let saved='';try{saved=localStorage.getItem(storeKey)||'';}catch{}
    const hunt=await call('/start',{token:saved});if(!active)return;
    setToken(hunt.token||'');setCollected(Array.isArray(hunt.collected)?hunt.collected:[]);
    if(s.theme==='winter'&&hunt.done){setDone(true);try{localStorage.setItem('gt-winter-done',s.campaign);}catch{}return;}
    try{localStorage.setItem(storeKey,hunt.token);}catch{}
   }
  }).catch(e=>active&&setError(e.message));
  return()=>{active=false;};
 },[]);
 useEffect(()=>{const fn=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',fn);return()=>document.removeEventListener('visibilitychange',fn);},[]);
 async function collect(spot){
  if(busy)return;setBusy(true);setError('');
  try{
   const d=await call('/collect',{token,spot});setCollected(d.collected);
   const goal=settings?.theme==='winter'?WINTER_SPOTS.length:6;
   if(d.collected.length===goal){setSent('');setCommand('');setOpen(true);}
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function claim(e){
  e.preventDefault();setBusy(true);setError('');
  try{const d=await call('/claim',{token,nickname});if(d.sent){setSent(d.nickname||nickname);if(winter){setDone(true);try{localStorage.setItem('gt-winter-done',settings?.campaign||'');}catch{}}}else setCommand(d.command||'');}
  catch(e){setError(e.message);}finally{setBusy(false);}
 }
 function openPrize(){setSent('');setCommand('');setError('');setOpen(true);}
 function closeModal(){setOpen(false);setError('');}
 if(!settings||settings.theme==='none')return null;
 const theme=settings.theme,winter=theme==='winter',page=pageKey(pathname);
 const flakes=winter&&page?WINTER_SPOTS.filter(spot=>spot.startsWith(page+'-')&&!collected.includes(spot)):[];
 const allCollected=winter?collected.length>=WINTER_SPOTS.length:collected.length>=6;
 return <>
  <div className={'season-overlay '+theme+(hidden?' paused':'')} aria-hidden="true">
   {(theme==='snow'||winter)&&Array.from({length:winter?14:8},(_,i)=><i key={i} style={{left:(i*(winter?29:43)%100)+'%',animationDelay:-(i*(winter?.63:.9))+'s',animationDuration:(winter?9+i%9:13+i%7)+'s','--drift':(winter?((i%5)-2)*26+(i%2?14:-14):(i%2?40:-30))+'px'}}/>)}
   {theme==='rain'&&<>{Array.from({length:30},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i*.23)+'s',animationDuration:(1.2+i%4*.3)+'s'}}/>)}<div className="edge-leaves left">{Array.from({length:8},(_,i)=><span key={i} style={{'--turn':i*37+'deg'}}><Icon name="leaf" size={40}/></span>)}</div><div className="edge-leaves right">{Array.from({length:8},(_,i)=><span key={i} style={{'--turn':i*47+'deg'}}><Icon name="leaf" size={40}/></span>)}</div></>}
  </div>
  {theme==='halloween'&&token&&<>
   <div className="hunt-status"><Pumpkin/><span><b>Охота за тыквами</b><small>{collected.length} / 6 · Главная, правила, новости</small></span>{allCollected&&<button onClick={openPrize}>Забрать приз →</button>}</div>
   {page&&['top','bottom'].map(position=>{const spot=page+'-'+position;return !collected.includes(spot)&&<button key={spot} disabled={busy} className={'hunt-pumpkin '+position} aria-label="Собрать тыкву" onClick={()=>collect(spot)}><Pumpkin/></button>;})}
   {error&&!open&&<p className="hunt-error" role="alert">{error}</p>}
  </>}
  {winter&&token&&!done&&<>
   <div className="hunt-status winter-status"><span className="winter-status-icon"><SnowFlake size={28}/></span><span><b>Зимний квест</b><small>Снежинок собрано: {collected.length} / {WINTER_SPOTS.length}</small></span>{allCollected&&<button onClick={openPrize}>Забрать кейс →</button>}</div>
   {flakes.length>0&&<div className="winter-flake-layer">{flakes.map(spot=><button key={spot} disabled={busy} className={'winter-flake spot-'+spot} aria-label="Найти снежинку на странице" onClick={()=>collect(spot)}><SnowFlake size={22}/></button>)}</div>}
   {error&&!open&&<p className="hunt-error" role="alert">{error}</p>}
  </>}
  {open&&<Modal title={winter?'Все снежинки собраны!':'Все тыквы найдены!'} onClose={closeModal}>
   {winter?<div className="hunt-win"><span className="hunt-win-icon"><SnowFlake size={64}/></span><p>Укажи свой игровой ник — кейс сразу отправится на сервер. Зайди в игру под этим ником, чтобы забрать награду.</p></div>:<div className="hunt-win"><Pumpkin/><p>Укажи свой игровой ник. Затем подтверди получение на сервере командой — приз доступен один раз за акцию.</p></div>}
   {winter&&sent?<div className="claim-command"><p>Кейс отправлен игроку <b>{sent}</b>.</p><small>Зайди на сервер под этим ником. Если ты не в сети, кейс придёт при входе.</small><button type="button" className="button button-orange full-width" onClick={closeModal}>Понятно</button></div>:
   <form className="admin-form" onSubmit={claim}>
    <label>Ник в Minecraft<input required pattern="[A-Za-z0-9_]{3,16}" maxLength={16} value={nickname} onChange={e=>{setNickname(e.target.value);setCommand('');}}/></label>
    <button className="button button-orange" disabled={busy}>{winter?(busy?'Отправляем…':'Получить кейс'):'Получить команду'}</button>
    {command&&!winter&&<div className="claim-command"><p>Зайди на сервер под этим ником и введи в чат в течение 15 минут:</p><code>{command}</code><small>Если приз уже получен, повторная выдача будет отклонена.</small></div>}
    {error&&<p className="form-error" role="alert">{error}</p>}
   </form>}
  </Modal>}
 </>;
}
