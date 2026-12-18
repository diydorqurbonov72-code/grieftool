'use client';
import {useState} from 'react';

const pick=(row,names)=>{for(const name of names){if(row[name]!==undefined&&row[name]!==null&&row[name]!=='')return row[name];}return '';};
const dateText=value=>{
 if(!value)return '—';
 const text=String(value);
 if(/^(perm|permanent|навсегда|0)$/i.test(text))return 'Навсегда';
 const parsed=Date.parse(text);
 if(Number.isNaN(parsed))return text;
 return new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(new Date(parsed));
};
const typeText=value=>{const text=String(value||'').toLowerCase();if(text.includes('mute')||text.includes('мут'))return 'Мут';if(text.includes('ip'))return 'IP-бан';if(text.includes('warn')||text.includes('пред'))return 'Предупреждение';return 'Бан';};

function status(row){
 const until=pick(row,['expires','expires_at','until','expire','duration']);
 if(!until||/^(perm|permanent|навсегда|0)$/i.test(String(until)))return 'permanent';
 const time=Date.parse(until);
 if(Number.isNaN(time))return 'permanent';
 return time>Date.now()?'temp':'expired';
}

const groups=[['all','Все нарушители'],['active','Действующие'],['permanent','Бессрочные'],['expired','Истекшие']];
const inGroup=(row,group)=>group==='all'?true:group==='active'?status(row)!=='expired':status(row)===group;

function untilText(row){
 const raw=pick(row,['expires','expires_at','until','expire','duration']);
 if(!raw||/^(perm|permanent|навсегда|0)$/i.test(String(raw)))return 'Навсегда';
 return dateText(raw);
}

export default function BanList({rows=[],state='ok'}){
 const [filter,setFilter]=useState('all');
 const list=rows.filter(row=>inGroup(row,filter));
 return <main className="site-main lb-page">
  <header className="lb-hero"><h1>Бан-лист</h1><p>Игроки, которые нарушили правила сервера. Уважайте других и играйте честно.</p></header>
  <div className="lb-tabs" role="tablist">
   {groups.map(([id,name])=>
    <button key={id} className={filter===id?'active':''} onClick={()=>setFilter(id)} role="tab" aria-selected={filter===id}>{name}<span className="lb-count">{rows.filter(row=>inGroup(row,id)).length}</span></button>)}
  </div>
  {state==='not_configured'?<div className="lb-empty"><h2>База ещё не подключена</h2><p>Бан-лист включится сразу после подключения MySQL. Сайт уже готов читать таблицу блокировок.</p></div>
   :state==='error'?<div className="lb-empty"><h2>Не удалось прочитать бан-лист</h2><p>Проверь имя таблицы и права пользователя базы.</p></div>
   :<div className="lb-table">
    <div className="lb-row lb-head"><span>Нарушитель</span><span>Тип</span><span>Причина</span><span>Администратор</span><span>Дата</span><span>Срок</span></div>
    {list.length===0?<div className="lb-nobody">Здесь пока никого нет</div>:list.map((row,index)=>{
     const kind=status(row);
     return <div className="lb-row" key={row.id||row.uuid||index}>
      <span className="lb-player">{pick(row,['nickname','player','name','username','target'])}</span>
      <span><i className={'lb-type '+kind}>{typeText(pick(row,['type','ban_type','kind','scope']))}</i></span>
      <span className="lb-reason">{pick(row,['reason','banreason','comment','note'])}</span>
      <span>{pick(row,['admin','banned_by','staff','by'])}</span>
      <span>{dateText(pick(row,['date','banned_at','created_at','time','start']))}</span>
      <span className={kind==='expired'?'lb-muted':''}>{untilText(row)}</span>
     </div>;
    })}
   </div>}
 </main>;
}
