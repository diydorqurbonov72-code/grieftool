'use client';

const labels={
 nickname:'Игрок', player:'Игрок', name:'Игрок', username:'Игрок', uuid:'UUID', rank:'Ранг',
 kills:'Убийств', deaths:'Смертей', kd:'K/D', balance:'Баланс', money:'Монеты', coins:'Монеты',
 playtime:'Время в игре', time:'Время', hours:'Часы', blocks:'Блоков', votes:'Голосов',
 level:'Уровень', score:'Очки', wins:'Побед', losses:'Поражений',
 reason:'Причина', admin:'Кто выдал', banreason:'Причина', banned_by:'Кто выдал',
 created_at:'Дата', date:'Дата', banned_at:'Дата', expires:'До', expires_at:'До', until:'До', active:'Активен',
};

const format=(key,value)=>{
 if(value===null||value===undefined||value==='')return '—';
 if(typeof value==='boolean')return value?'Да':'Нет';
 if(typeof value==='number')return new Intl.NumberFormat('ru-RU').format(value);
 if(/^\d{4}-\d{2}-\d{2}T/.test(String(value)))return new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(new Date(value));
 const text=String(value);
 return text.length>90?text.slice(0,90)+'…':text;
};

export default function DataTable({rows,columns}){
 const keys=columns||Object.keys(rows[0]||{});
 if(!rows.length)return null;
 return <div className="data-table-wrap"><table className="data-table">
  <thead><tr>{keys.map(key=><th key={key}>{labels[key]||key}</th>)}</tr></thead>
  <tbody>{rows.map((row,index)=><tr key={row.id||row.uuid||index}>{keys.map(key=><td key={key} data-label={labels[key]||key}>{format(key,row[key])}</td>)}</tr>)}</tbody>
 </table></div>;
}
