'use client';
import {useState} from 'react';

const compact=n=>new Intl.NumberFormat('ru-RU',{notation:Math.abs(n)>=100000?'compact':undefined,maximumFractionDigits:Math.abs(n)>=100000?1:0}).format(n);

export default function TopsBoards({boards=[],state='ok'}){
 const [active,setActive]=useState('');
 const [limit,setLimit]=useState(10);
 const board=boards.find(b=>b.id===active)||boards[0];
 if(state!=='ok'||!board)return <>
  <div className="lb-empty lb-note">
   <h2>{state==='ok'?'Топы пока пустые':'Топы ещё не подключены'}</h2>
   <p>{state==='not_configured'?'База ещё не подключена. Топы появятся сразу после подключения MySQL.'
    :state==='error'?'Не удалось прочитать топы из базы. Проверь доступ к MySQL и префикс таблиц ajlb_.'
    :'На сервере ещё нет данных для топов. Они появятся, когда игроки начнут играть.'}</p>
  </div>
 </>;
 const rows=board.rows.slice(0,limit);
 return <>
  {boards.length>1&&<div className="lb-tabs top-tabs" role="tablist">
   {boards.map(b=><button key={b.id} className={b.id===board.id?'active':''} onClick={()=>{setActive(b.id);setLimit(10);}} role="tab" aria-selected={b.id===board.id}>{b.title}</button>)}
  </div>}
  <div className="top-boards">
   <section className="top-board">
    <h2>{board.title}</h2>
    <ol>{rows.map((row,index)=>{
     const rank=index+1;
     return <li key={row.name+index} className={'top-rank r'+Math.min(rank,4)}>
      <span className="top-num">{rank}</span>
      <span className="top-nick">{row.name}</span>
      <span className="top-value">{compact(row.value)}</span>
     </li>;
    })}</ol>
    {board.rows.length>limit&&<button className="button button-secondary top-more" onClick={()=>setLimit(limit+10)}>Показать ещё</button>}
   </section>
  </div>
 </>;
}
