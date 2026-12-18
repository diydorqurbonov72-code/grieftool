'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import Icon from './Icons';

const date=value=>new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(new Date(value));
const day=value=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(new Date(value));
const plural=(n,forms)=>{const a=Math.abs(n)%100,b=a%10;return a>10&&a<20?forms[2]:b===1?forms[0]:b>=2&&b<=4?forms[1]:forms[2];};

function ThreadBadges({item}){
 return <>{item.pinned&&<span className="forum-badge pinned"><Icon name="pin" size={12}/>Закреплено</span>}{item.locked&&<span className="forum-badge locked"><Icon name="lock" size={12}/>Закрыта</span>}</>;
}

function ForumAuth({onDone}){
 const [step,setStep]=useState('nick'),[nickname,setNickname]=useState(''),[code,setCode]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[info,setInfo]=useState('');
 async function start(e){
  e.preventDefault();setBusy(true);setError('');
  try{
   const r=await fetch('/api/forum/auth/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname})});
   const d=await r.json();if(!r.ok)throw Error(d.error||'Не удалось отправить код');
   setNickname(d.nickname||nickname);setInfo(d.serverOnline?'Код отправлен в игру. Зайди на сервер под этим ником и посмотри чат.':'Код отправлен. Если сервер сейчас не в сети, код придёт, когда зайдёшь в игру.');setStep('code');
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function verify(e){
  e.preventDefault();setBusy(true);setError('');
  try{
   const r=await fetch('/api/forum/auth/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname,code})});
   const d=await r.json();if(!r.ok)throw Error(d.error||'Не удалось проверить код');
   onDone(d.nickname);
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <section className="forum-auth">
  <span className="forum-auth-icon"><Icon name="forum" size={26}/></span>
  <span className="section-label">ВХОД НА ФОРУМ</span>
  {step==='nick'?<>
   <h1>Напиши свой игровой ник</h1>
   <p>Мы отправим код в чат Minecraft на этот ник. Код увидишь только ты.</p>
   <form className="forum-auth-form" onSubmit={start}>
    <label>Игровой ник<input value={nickname} onChange={e=>setNickname(e.target.value)} placeholder="Например, Steve" minLength={3} maxLength={16} pattern="[A-Za-z0-9_]{3,16}" autoComplete="off" required/></label>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <button className="button button-orange full-width" disabled={busy}>{busy?'Отправляем код…':'Продолжить'}<Icon name="arrow" size={18}/></button>
   </form>
  </>:<>
   <h1>Введи код из игры</h1>
   <p>{info||'Код отправлен в чат Minecraft.'} Он действует 10 минут.</p>
   <p className="forum-auth-nick">Ник: <b>{nickname}</b> <button type="button" onClick={()=>{setStep('nick');setCode('');setError('');}}>изменить</button></p>
   <form className="forum-auth-form" onSubmit={verify}>
    <label>Код из чата<input value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" minLength={6} maxLength={6} required className="forum-code-input"/></label>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <button className="button button-orange full-width" disabled={busy||code.length!==6}>{busy?'Проверяем…':'Войти на форум'}<Icon name="check" size={18}/></button>
    <button className="button button-secondary full-width" type="button" disabled={busy} onClick={start}>Отправить код ещё раз</button>
   </form>
  </>}
 </section>;
}

const sorts=[['new','Новые'],['popular','Популярные'],['unanswered','Без ответов']];

export default function Forum({threadId,categoryId}){
 const [list,setList]=useState(null),[thread,setThread]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[open,setOpen]=useState(false),[reply,setReply]=useState(''),[query,setQuery]=useState(''),[sort,setSort]=useState('new');
 const [session,setSession]=useState(null);
 const [form,setForm]=useState({title:'',text:'',category:'help'});
 useEffect(()=>{
  fetch('/api/forum/auth').then(r=>r.json()).then(d=>setSession({nickname:d.authenticated?d.nickname:''})).catch(()=>setSession({nickname:''}));
 },[]);
 useEffect(()=>{
  setError('');
  const url=threadId?'/api/forum/thread/'+encodeURIComponent(threadId):'/api/forum';
  fetch(url).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка');return d;})
   .then(d=>{if(threadId)setThread(d);else setList(d);})
   .catch(e=>setError(e.message));
 },[threadId]);
 useEffect(()=>{if(categoryId)setForm(f=>({...f,category:categoryId}));},[categoryId]);
 async function logout(){
  try{await fetch('/api/forum/auth/logout',{method:'POST'});}catch{}
  setSession({nickname:''});
 }
 async function post(url,body){
  setBusy(true);setError('');
  try{
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const d=await r.json();if(!r.ok){if(r.status===401)setSession({nickname:''});throw Error(d.error||'Ошибка отправки');}
   return d;
  }catch(e){setError(e.message);return null;}
  finally{setBusy(false);}
 }
 async function createThread(e){
  e.preventDefault();
  const created=await post('/api/forum/thread',form);
  if(created){setList(v=>({...v,threads:[{id:created.id,category:created.category,title:created.title,nickname:created.nickname,createdAt:created.createdAt,lastAt:created.createdAt,replyCount:0,pinned:false,locked:false,lastNickname:created.nickname},...(v?.threads||[])]}));setForm({...form,title:'',text:''});setOpen(false);}
 }
 async function sendReply(e){
  e.preventDefault();
  const saved=await post('/api/forum/thread/'+encodeURIComponent(threadId)+'/reply',{text:reply});
  if(saved){setThread(saved);setReply('');}
 }
 const categories=list?.categories||[];
 const threads=list?.threads||[];
 const category=categoryId?categories.find(c=>c.id===categoryId):null;
 const categoryName=id=>(categories.find(c=>c.id===id)?.name)||'Общее';
 const term=query.trim().toLowerCase();
 const matches=threads.filter(t=>!term||t.title.toLowerCase().includes(term)||t.nickname.toLowerCase().includes(term));
 const shown=[...matches].sort((a,b)=>{
  if(sort==='popular')return b.replyCount-a.replyCount||String(b.lastAt).localeCompare(String(a.lastAt));
  if(sort==='unanswered')return Number(a.replyCount>0)-Number(b.replyCount>0)||String(b.createdAt).localeCompare(String(a.createdAt));
  return Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||String(b.lastAt).localeCompare(String(a.lastAt));
 });
 const stats=list?.stats||{threads:threads.length,replies:0,members:0,lastAt:''};

 if(!session)return <main className="site-main forum-page"><div className="forum-state"><p>Загружаем форум…</p></div></main>;
 if(!session.nickname)return <main className="site-main forum-page"><ForumAuth onDone={nickname=>{setSession({nickname});}}/></main>;

 const userBar=<div className="forum-user"><span><Icon name="user" size={15}/>Ты вошёл как <b>{session.nickname}</b></span><button type="button" onClick={logout}>Выйти</button></div>;
 const sortBar=<div className="forum-sort" role="tablist" aria-label="Сортировка тем">{sorts.map(([id,label])=><button key={id} type="button" role="tab" aria-selected={sort===id} className={sort===id?'active':''} onClick={()=>setSort(id)}>{label}</button>)}</div>;

 const formBlock=open&&<form className="forum-form" onSubmit={createThread}>
  <div className="forum-form-row">
   <label>Автор<input value={session.nickname} disabled readOnly/></label>
   <label>Раздел<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
  </div>
  <label>Заголовок<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="О чём тема" minLength={5} maxLength={120} required/></label>
  <label>Сообщение<textarea value={form.text} onChange={e=>setForm({...form,text:e.target.value})} placeholder="Опиши ситуацию или вопрос" minLength={10} maxLength={5000} required/></label>
  {error&&<p className="form-error" role="alert">{error}</p>}
  <button className="button button-orange" disabled={busy}>{busy?'Публикуем…':'Опубликовать тему'}<Icon name="arrow" size={17}/></button>
 </form>;

 const threadRow=item=><Link className="f-thread-row" href={'/forum/'+item.id} key={item.id}>
  <span className="f-thread-title"><b>{item.title}</b><span className="forum-badges"><ThreadBadges item={item}/></span><small>{item.category&&!categoryId?categoryName(item.category)+' · ':''}{day(item.createdAt)}</small></span>
  <span>{item.nickname}</span>
  <span>{item.replyCount}<Icon name="rules" size={14}/></span>
  <span>{item.lastNickname&&item.lastNickname!==item.nickname?<small>{item.lastNickname} · </small>:null}{date(item.lastAt)}</span>
 </Link>;

 if(error&&!list&&!thread)return (<main className="site-main forum-page"><div className="forum-state"><h2>Форум не открылся</h2><p>{error}</p><Link className="button button-orange" href="/main">Вернуться в магазин</Link></div></main>);

 if(threadId)return (<main className="site-main forum-page">
  <Link className="forum-back" href="/forum"><Icon name="arrow" size={15}/>Все категории форума</Link>
  {userBar}
  {!thread?<div className="forum-state"><p>Загружаем тему…</p></div>:<div className="forum-thread-body">
   <nav className="f-crumbs"><Link href="/forum">Форум</Link><span>/</span><Link href={'/forum/c/'+thread.category}>{categoryName(thread.category)}</Link><span>/</span><b>{thread.title}</b></nav>
   <article className="forum-thread">
    <header><span className="forum-tag">{categoryName(thread.category)}</span><ThreadBadges item={thread}/><h1>{thread.title}</h1><p className="forum-meta"><b>{thread.nickname}</b> · {date(thread.createdAt)}</p></header>
    <div className="forum-post"><span className="forum-avatar">{thread.nickname.slice(0,2).toUpperCase()}</span><p>{thread.text}</p></div>
    <section className="forum-replies">
     <h2>Ответы <span>{(thread.replies||[]).length}</span></h2>
     {(thread.replies||[]).length===0?<p className="forum-empty">{thread.locked?'В этой теме пока нет ответов.':'Пока нет ответов. Напиши первым.'}</p>:(thread.replies||[]).map(item=><article key={item.id}><span className="forum-avatar small">{item.nickname.slice(0,2).toUpperCase()}</span><div><p className="forum-meta"><b>{item.nickname}</b> · {date(item.createdAt)}</p><p>{item.text}</p></div></article>)}
    </section>
    {thread.locked?<div className="forum-locked-note"><Icon name="lock" size={16}/><span>Тема закрыта администрацией. Новые ответы в ней недоступны.</span></div>:<form className="forum-reply" onSubmit={sendReply}>
     <label>Ответ<textarea value={reply} onChange={e=>setReply(e.target.value)} placeholder="Напиши ответ по теме" maxLength={5000} required/></label>
     {error&&<p className="form-error" role="alert">{error}</p>}
     <button className="button button-orange" disabled={busy}>{busy?'Отправляем…':'Отправить ответ'}<Icon name="arrow" size={17}/></button>
    </form>}
   </article>
  </div>}
 </main>);

 if(categoryId){
  const inCategory=shown.filter(t=>t.category===categoryId);
  return (<main className="site-main forum-page">
   <nav className="f-crumbs"><Link href="/forum">Форум</Link><span>/</span><b>{category?.name||'Раздел'}</b></nav>
   {userBar}
   <header className="f-cat-head"><div><h1>{category?.name||'Раздел'}</h1><p>{category?.description||''}</p></div><button className="button button-orange" onClick={()=>setOpen(!open)}>{open?'Закрыть':'Новая тема'}<Icon name="plus" size={17}/></button></header>
   {formBlock}
   <div className="forum-list-head"><span>{inCategory.length} {plural(inCategory.length,['тема','темы','тем'])}</span>{sortBar}</div>
   <div className="f-thread-table">
    <div className="f-thread-row head"><span>Тема</span><span>Автор</span><span>Ответы</span><span>Последний ответ</span></div>
    {inCategory.length===0?<div className="lb-nobody">{sort==='unanswered'?'Все темы уже с ответами.':term?'Ничего не нашлось. Попробуй другой запрос.':'Пока нет тем. Создай первую.'}</div>:inCategory.map(threadRow)}
   </div>
  </main>);
 }

 return (<main className="site-main forum-page">
  <section className="f-hero">
   <div className="f-hero-copy">
    <span className="section-label">СООБЩЕСТВО GRIEFTOOL</span>
    <h1>Общайтесь, ищите тиммейтов,<br/>создавайте интересные разделы и темы</h1>
    <p>Тем: <b>{stats.threads}</b> · сообщений: <b>{stats.messages}</b> · участников: <b>{stats.members}</b>{threads[0]&&<> · последняя тема от <b>{threads[0].nickname}</b></>}</p>
   </div>
   <aside className="f-online">
    <h2>Активность форума</h2>
    <p>{stats.threads===0?'Форум только открылся. Создай первую тему.':<>Последнее сообщение: <b>{date(stats.lastAt)}</b></>}</p>
    <p>{stats.messages>0?<>Всего сообщений: <b>{stats.messages}</b></>:<>Здесь появятся ответы игроков.</>}</p>
   </aside>
  </section>
  {userBar}
  <div className="f-toolbar">
   <label className="f-search"><Icon name="search" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск по темам и авторам"/></label>
   <button className="button button-orange" onClick={()=>setOpen(!open)}>{open?'Закрыть':'Новая тема'}<Icon name="plus" size={17}/></button>
  </div>
  {formBlock}
  <section className="f-cats">
   <div className="f-cats-head"><h2>Доступные категории</h2><span>{categories.length}</span></div>
   {!list?<div className="forum-state"><p>Загружаем категории…</p></div>:categories.map(item=>{
    const list_=threads.filter(t=>t.category===item.id);
    const last=list_[0];
    return <Link className="f-cat" href={'/forum/c/'+item.id} key={item.id}>
     <span className="f-cat-icon"><Icon name={item.icon} size={22}/></span>
     <div className="f-cat-body">
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      <b>{list_.length} {plural(list_.length,['тема','темы','тем'])}</b>
     </div>
     <div className="f-cat-last">
      {last?<><span className="forum-tag">Тема</span><b>{last.title}</b><small>{last.nickname} · {date(last.lastAt)}</small></>:<small>Пока нет тем. Создай первую.</small>}
     </div>
    </Link>;
   })}
  </section>
  <section className="f-latest">
   <div className="f-cats-head"><h2>{term?'Найдено тем':'Последние темы'}</h2>{list&&sortBar}</div>
   {shown.length===0?<div className="forum-state"><p>{term?'По запросу ничего не нашлось. Измени поиск.':'Тем пока нет. Создай первую.'}</p></div>:shown.slice(0,8).map(threadRow)}
  </section>
 </main>);
}
