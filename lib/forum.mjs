import { randomUUID, randomInt, randomBytes, createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { get, list, put, remove, audit } from './store.mjs';
import { rateLimit, currentUser } from './auth.mjs';

export const forumCategories = [
 {id:'general',name:'Общее',icon:'flame',description:'Разговоры об игре и сервере'},
 {id:'help',name:'Помощь',icon:'help',description:'Вопросы и решения проблем'},
 {id:'unban',name:'Разблокировки',icon:'lock',description:'Заявки на снятие блокировки'},
 {id:'reports',name:'Жалобы',icon:'shield',description:'Жалобы на игроков и читеров'},
 {id:'ideas',name:'Идеи',icon:'box',description:'Предложения по улучшению сервера'},
];

const json=(value,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
const fail=(message,status=400)=>json({error:message},status);
const str=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const categoryIds=forumCategories.map(c=>c.id);
const NICK=/^[A-Za-z0-9_]{3,16}$/;
const CODE_TTL=10*60000;
const SESSION_TTL=30*24*3600000;
const tokenHash=token=>createHash('sha256').update(token).digest('hex');

function forumSession(req){
 const token=req.cookies.get('gt_forum')?.value;
 if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
 const key=tokenHash(token);
 const session=get('forumSessions',key);
 if(!session||session.expires<Date.now()){if(session)remove('forumSessions',key);return null;}
 return {key,...session};
}

function summary(thread){
 const replies=thread.replies||[];const last=replies[replies.length-1];
 return {id:thread.id,category:thread.category,title:thread.title,nickname:thread.nickname,createdAt:thread.createdAt,lastAt:thread.lastAt||thread.createdAt,replyCount:replies.length,pinned:Boolean(thread.pinned),locked:Boolean(thread.locked),lastNickname:last?.nickname||thread.nickname};
}
const orderThreads=(a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||String(b.lastAt).localeCompare(String(a.lastAt));
function forumStats(all){
 const threads=all.length,replies=all.reduce((n,t)=>n+(t.replies||[]).length,0);
 return {threads,replies,pinned:all.filter(t=>t.pinned).length,locked:all.filter(t=>t.locked).length,members:new Set(all.map(t=>String(t.nickname).toLowerCase())).size,lastAt:all.reduce((last,t)=>String(t.lastAt||t.createdAt)>last?String(t.lastAt||t.createdAt):last,'')};
}

function sendGameCode(nickname,code){
 const message=JSON.stringify({text:'',extra:[
  {text:'GriefTool ',color:'gold',bold:true},
  {text:'Код для входа на форум: ',color:'gray'},
  {text:code,color:'yellow',bold:true},
  {text:' — введи его на сайте. Действует 10 минут.',color:'gray'},
 ]});
 const id=randomUUID();
 put('deliveries',id,{
  id,orderId:'forum-auth',nickname,productId:'',
  commands:['tellraw '+nickname+' '+message],
  status:'queued',attempts:0,createdAt:new Date().toISOString(),
 });
 return id;
}

 export async function forumRoute(req,path,readJson){
 const method=req.method;
 if(path[0]==='admin'&&path[1]==='forum'){
  const user=currentUser(req);
  if(!user)return fail('Требуется вход',401);
  if(user.role==='support')return fail('Недостаточно прав',403);
  if(method==='GET'){
   const all=list('forumThreads');
   return json({threads:all.map(summary).sort(orderThreads).slice(0,200),categories:forumCategories,stats:forumStats(all)});
  }
  const thread=path[2]?get('forumThreads',String(path[2])):null;
  if((method==='PUT'||method==='DELETE')&&!thread)return fail('Тема не найдена',404);
  if(method==='PUT'&&path[2]&&path.length===3){
   const body=await readJson(req);const saved={...thread};
   let event='Тема обновлена';
   if(typeof body.pinned==='boolean'){saved.pinned=body.pinned;event=saved.pinned?'Тема закреплена':'Тема откреплена';}
   if(typeof body.locked==='boolean'){saved.locked=body.locked;event=saved.locked?'Тема закрыта':'Тема открыта';}
   put('forumThreads',thread.id,saved);
   audit(event,thread.nickname+' · '+thread.title.slice(0,60));
   return json(summary(saved));
  }
  if(method==='DELETE'&&path[2]&&path[3]==='reply'&&path[4]){
   const replyId=String(path[4]);const replies=thread.replies||[];
   if(!replies.some(r=>r.id===replyId))return fail('Ответ не найден',404);
   const left=replies.filter(r=>r.id!==replyId);
   const saved={...thread,replies:left,lastAt:left.length?left[left.length-1].createdAt:thread.createdAt};
   put('forumThreads',thread.id,saved);
   audit('Удалён ответ на форуме',thread.nickname+' · '+thread.title.slice(0,60));
   return json({ok:true,thread:saved});
  }
  if(method==='DELETE'&&path[2]&&path.length===3){
   remove('forumThreads',thread.id);
   audit('Удалена тема форума',thread.nickname+' · '+thread.title.slice(0,60));
   return json({ok:true});
  }
  return fail('Метод не поддерживается',405);
 }
 if(path[0]!=='forum')return null;
 if(path[1]==='auth'){
  if(path.length===2&&method==='GET'){
   const session=forumSession(req);
   return json({authenticated:Boolean(session),nickname:session?.nickname||''});
  }
  if(path[2]==='logout'&&method==='POST'){
   const session=forumSession(req);
   if(session)remove('forumSessions',session.key);
   const res=json({ok:true});
   res.cookies.set('gt_forum','',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:0});
   return res;
  }
  if(path[2]==='start'&&method==='POST'){
   if(!rateLimit('forum-auth',20,600000))return fail('Слишком много попыток. Подожди немного.',429);
   const body=await readJson(req);
   const nickname=str(body.nickname,16);
   if(!NICK.test(nickname))return fail('Ник: 3–16 латинских букв, цифр или символов _');
   const key=nickname.toLowerCase();
   const previous=get('forumAuth',key);
   if(previous&&previous.sentAt&&Date.now()-previous.sentAt<30000)return fail('Код уже отправлен. Подожди 30 секунд перед повторной отправкой.',429);
   const code=String(randomInt(0,1000000)).padStart(6,'0');
   put('forumAuth',key,{nickname,code,sentAt:Date.now(),expires:Date.now()+CODE_TTL,attempts:0});
   sendGameCode(nickname,code);
   const bridge=get('bridge','status');
   const connected=Boolean(bridge?.lastSeen&&Date.now()-bridge.lastSeen<90000);
   audit('Код входа на форум',nickname);
   return json({ok:true,nickname,expiresIn:CODE_TTL/1000,serverOnline:connected});
  }
  if(path[2]==='verify'&&method==='POST'){
   if(!rateLimit('forum-verify',30,600000))return fail('Слишком много попыток. Подожди немного.',429);
   const body=await readJson(req);
   const nickname=str(body.nickname,16),code=str(body.code,6);
   if(!NICK.test(nickname))return fail('Ник: 3–16 латинских букв, цифр или символов _');
   if(!/^\d{6}$/.test(code))return fail('Введи 6 цифр из игры');
   const key=nickname.toLowerCase();
   const record=get('forumAuth',key);
   if(!record||record.expires<Date.now())return fail('Код истёк. Запроси новый.',400);
   if(record.attempts>=5){remove('forumAuth',key);return fail('Слишком много неверных попыток. Запроси новый код.',400);}
   if(record.code!==code){
    put('forumAuth',key,{...record,attempts:(record.attempts||0)+1});
    return fail('Неверный код. Проверь чат в игре.',400);
   }
   remove('forumAuth',key);
   const token=randomBytes(32).toString('hex');
   const expires=Date.now()+SESSION_TTL;
   put('forumSessions',tokenHash(token),{nickname:record.nickname,expires,createdAt:Date.now()});
   audit('Вход на форум',record.nickname);
   const res=json({ok:true,nickname:record.nickname});
   res.cookies.set('gt_forum',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:SESSION_TTL/1000});
   return res;
  }
  return fail('Не найдено',404);
 }
 if(path.length===1&&method==='GET'){
  const all=list('forumThreads');
  const threads=all.map(summary).sort(orderThreads).slice(0,200);
  const counts=Object.fromEntries(forumCategories.map(c=>[c.id,all.filter(t=>t.category===c.id).length]));
  const stats={...forumStats(all),messages:all.reduce((n,t)=>n+1+(t.replies||[]).length,0)};
  return json({categories:forumCategories,counts,stats,threads});
 }
 if(path[1]==='thread'&&path[2]&&method==='GET'){
  const thread=get('forumThreads',String(path[2]));
  if(!thread)return fail('Тема не найдена',404);
  return json(thread);
 }
 if(method==='POST'&&!rateLimit('forum',12,600000))return fail('Слишком много сообщений. Попробуй позже.',429);
 const session=forumSession(req);
 if(method==='POST'&&(path.length===2&&path[1]==='thread'||path.length===4&&path[1]==='thread'&&path[3]==='reply')){
  if(!session)return fail('Сначала войди на форум: подтверди ник кодом из игры.',401);
 }
 if(path.length===2&&path[1]==='thread'&&method==='POST'){
  const body=await readJson(req);
  const nickname=session.nickname,title=str(body.title,120),text=str(body.text,5000),category=str(body.category,20);
  if(title.length<5||title.length>120)return fail('Заголовок: от 5 до 120 символов');
  if(text.length<10)return fail('Текст: не меньше 10 символов');
  if(!categoryIds.includes(category))return fail('Выбери раздел форума');
  const now=new Date().toISOString();
  const thread={id:randomUUID(),category,nickname,title,text,createdAt:now,lastAt:now,replies:[],pinned:false,locked:false};
  put('forumThreads',thread.id,thread);
  audit('Новая тема форума',nickname+' · '+title.slice(0,60));
  return json(thread,201);
 }
 if(path.length===4&&path[1]==='thread'&&path[3]==='reply'&&method==='POST'){
  const thread=get('forumThreads',String(path[2]));
  if(!thread)return fail('Тема не найдена',404);
  if(thread.locked)return fail('Тема закрыта. Новые ответы в ней недоступны.',403);
  const body=await readJson(req);
  const nickname=session.nickname,text=str(body.text,5000);
  if(text.length<2)return fail('Напиши сообщение');
  const replies=[...(thread.replies||[]),{id:randomUUID(),nickname,text,createdAt:new Date().toISOString()}].slice(-300);
  const saved={...thread,replies,lastAt:replies[replies.length-1].createdAt};
  put('forumThreads',thread.id,saved);
  audit('Ответ на форуме',nickname+' · '+thread.title.slice(0,60));
  return json(saved,201);
 }
 return fail('Не найдено',404);
}
