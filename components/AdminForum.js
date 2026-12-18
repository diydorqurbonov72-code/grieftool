'use client';
import {useState,useEffect,useCallback} from 'react';
import Link from 'next/link';
import Icon from './Icons';

const date=value=>new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(new Date(value));
async function api(path='',method='GET',body){
 const url='/api/admin/forum'+(path?'/'+String(path).split('/').map(encodeURIComponent).join('/'):'');
 const r=await fetch(url,{method,headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
 const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка запроса');return d;
}
const order=t=>[...t].sort((a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||String(b.lastAt).localeCompare(String(a.lastAt)));
const filters=[['all','Все'],['pinned','Закреплённые'],['locked','Закрытые']];

export default function AdminForum(){
 const [threads,setThreads]=useState(null),[categories,setCategories]=useState([]),[stats,setStats]=useState(null);
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState('');
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[openId,setOpenId]=useState(''),[details,setDetails]=useState({});
 const load=useCallback(async()=>{
  try{const d=await api();setThreads(d.threads);setCategories(d.categories||[]);setStats(d.stats||null);}catch(e){setError(e.message);}
 },[]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(''),3000);return()=>clearTimeout(id);},[notice]);
 const categoryName=id=>categories.find(c=>c.id===id)?.name||'Раздел';
 async function toggle(item,field){
  setBusy(item.id+field);setError('');
  try{
   const updated=await api(item.id,'PUT',{[field]:!item[field]});
   setThreads(v=>order(v.map(t=>t.id===item.id?{...t,...updated}:t)));
   setStats(s=>s?{...s,pinned:s.pinned+(field==='pinned'?(updated.pinned?1:-1):0),locked:s.locked+(field==='locked'?(updated.locked?1:-1):0)}:s);
   setNotice(updated.pinned&&field==='pinned'?'Тема закреплена':field==='pinned'?'Тема откреплена':updated.locked?'Тема закрыта':'Тема открыта');
  }catch(e){setError(e.message);}
  finally{setBusy('');}
 }
 async function erase(item){
  if(!window.confirm('Удалить тему «'+item.title+'» вместе со всеми ответами? Это действие нельзя отменить.'))return;
  setBusy(item.id);setError('');
  try{await api(item.id,'DELETE');setThreads(v=>v.filter(t=>t.id!==item.id));if(openId===item.id)setOpenId('');setNotice('Тема удалена');load();}
  catch(e){setError(e.message);}
  finally{setBusy('');}
 }
 async function toggleReplies(item){
  if(openId===item.id){setOpenId('');return;}
  setOpenId(item.id);setError('');
  if(details[item.id])return;
  try{
   const r=await fetch('/api/forum/thread/'+encodeURIComponent(item.id));
   const d=await r.json();if(!r.ok)throw Error(d.error||'Не удалось открыть тему');
   setDetails(v=>({...v,[item.id]:d.replies||[]}));
  }catch(e){setError(e.message);}
 }
 async function eraseReply(threadId,reply){
  if(!window.confirm('Удалить ответ игрока '+reply.nickname+'? Это действие нельзя отменить.'))return;
  setBusy(reply.id);setError('');
  try{
   await api(threadId+'/reply/'+reply.id,'DELETE');
   setDetails(v=>({...v,[threadId]:(v[threadId]||[]).filter(r=>r.id!==reply.id)}));
   setNotice('Ответ удалён');load();
  }catch(e){setError(e.message);}
  finally{setBusy('');}
 }
 if(!threads)return <div className="admin-empty">{error||'Загрузка…'}</div>;
 const term=query.trim().toLowerCase();
 const shown=threads.filter(t=>(!term||t.title.toLowerCase().includes(term)||t.nickname.toLowerCase().includes(term))&&(filter==='all'||(filter==='pinned'?t.pinned:t.locked)));
 const card=(label,icon,value,note)=><div className="stat-card"><span>{label}<Icon name={icon}/></span><strong>{value}</strong><small>{note}</small></div>;
 return <section className="admin-panel">
  <div className="panel-heading"><div><h2>Форум · {threads.length}</h2><p>Пишут только игроки, которые подтвердили ник кодом из игры. Закреплённые темы показываются первыми, закрытые нельзя комментировать.</p></div></div>
  <div className="admin-stats">{card('Темы форума','forum',stats?.threads??threads.length,'Всего тем игроков')}{card('Ответы','rules',stats?.replies??0,'Сообщения в темах')}{card('Закреплено','pin',stats?.pinned??0,'Показываются первыми')}{card('Закрыто','lock',stats?.locked??0,'Без новых ответов')}</div>
  {error&&<p className="form-error" role="alert">{error}</p>}
  {notice&&<div className="admin-success" role="status"><Icon name="check" size={17}/>{notice}</div>}
  <div className="admin-order-filters">
   <input aria-label="Поиск тем на форуме" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск по теме или автору"/>
   {filters.map(([id,label])=><button key={id} type="button" className={'button '+(filter===id?'button-orange':'button-secondary')} onClick={()=>setFilter(id)}>{label}</button>)}
  </div>
  {shown.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Тема</th><th>Автор</th><th>Ответы</th><th>Активность</th><th>Действия</th></tr></thead><tbody>{shown.map(t=><FragmentRow key={t.id} t={t} open={openId===t.id} replies={details[t.id]} busy={busy} categoryName={categoryName(t.category)} onReplies={()=>toggleReplies(t)} onToggle={toggle} onErase={()=>erase(t)} onEraseReply={r=>eraseReply(t.id,r)}/>)}</tbody></table></div>:<div className="admin-empty">{term||filter!=='all'?'По фильтру тем нет.':'Тем пока нет.'}</div>}
 </section>;
}

function FragmentRow({t,open,replies,busy,categoryName,onReplies,onToggle,onErase,onEraseReply}){
 return <>
  <tr>
   <td><b>{t.title}</b><div className="forum-badges"><span className="forum-tag">{categoryName}</span>{t.pinned&&<span className="forum-badge pinned"><Icon name="pin" size={12}/>Закреплено</span>}{t.locked&&<span className="forum-badge locked"><Icon name="lock" size={12}/>Закрыта</span>}</div></td>
   <td>{t.nickname}</td>
   <td><button type="button" className="text-button" onClick={onReplies} aria-expanded={open}>{t.replyCount} {open?'▴':'▾'}</button></td>
   <td>{date(t.lastAt)}</td>
   <td><div className="table-actions">
    <button type="button" disabled={busy===t.id+'pinned'} onClick={()=>onToggle(t,'pinned')}>{t.pinned?'Открепить':'Закрепить'}</button>
    <button type="button" disabled={busy===t.id+'locked'} onClick={()=>onToggle(t,'locked')}>{t.locked?'Открыть':'Закрыть'}</button>
    <Link href={'/forum/'+t.id} target="_blank">Открыть</Link>
    <button type="button" className="danger" disabled={busy===t.id} onClick={onErase}>{busy===t.id?'Удаляем…':'Удалить'}</button>
   </div></td>
  </tr>
  {open&&<tr className="forum-mod-row"><td colSpan={5}>
   {!replies?<div className="admin-empty">Загружаем ответы…</div>:replies.length===0?<div className="admin-empty">В этой теме нет ответов.</div>:<div className="forum-mod-replies">{replies.map(r=><div className="forum-mod-reply" key={r.id}><div><b>{r.nickname}</b><small>{date(r.createdAt)}</small><p>{r.text}</p></div><button type="button" className="danger" disabled={busy===r.id} onClick={()=>onEraseReply(r)} aria-label={'Удалить ответ '+r.nickname}>{busy===r.id?'Удаляем…':'Удалить'}</button></div>)}</div>}
  </td></tr>}
 </>;
}
