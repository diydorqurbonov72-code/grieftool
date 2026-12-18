import mysql from 'mysql2/promise';

const safeName=value=>/^[A-Za-z0-9_]{1,64}$/.test(String(value||''))?String(value):'';

export function mysqlConfigured(){
 return Boolean(process.env.MYSQL_HOST&&process.env.MYSQL_USER);
}

const pools=new Map();
function getPool(database){
 const key=database||'';
 if(pools.has(key))return pools.get(key);
 const pool=mysql.createPool({
  host:process.env.MYSQL_HOST,
  port:Number(process.env.MYSQL_PORT)||3306,
  user:process.env.MYSQL_USER,
  password:process.env.MYSQL_PASSWORD||'',
  database:database||undefined,
  connectionLimit:3,
  waitForConnections:true,
  connectTimeout:5000,
 });
 pools.set(key,pool);
 return pool;
}

function plain(row){
 const out={};
 for(const [key,value] of Object.entries(row)){
  if(Buffer.isBuffer(value))out[key]='';
  else if(value instanceof Date)out[key]=value.toISOString();
  else if(value!==null&&typeof value==='object')out[key]=JSON.stringify(value);
  else out[key]=value;
 }
 return out;
}

const likePattern=prefix=>prefix.replace(/([_%\\])/g,'\\$1')+'%';

async function resolveDatabase(kind){
 const explicit=safeName(process.env[kind==='tops'?'MYSQL_TOPS_DATABASE':'MYSQL_BANS_DATABASE']||process.env.MYSQL_DATABASE);
 if(explicit)return explicit;
 const prefix=safeName(process.env[kind==='tops'?'MYSQL_TOPS_PREFIX':'MYSQL_BANS_PREFIX']||(kind==='tops'?'ajlb_':'litebans_'));
 const [rows]=await getPool('').query(
  'SELECT table_schema AS db FROM information_schema.tables WHERE table_name LIKE ? ORDER BY table_schema LIMIT 1',
  [likePattern(prefix)]
 );
 return rows.length?String(rows[0].db):'';
}

function clean(text){
 return String(text||'')
  .replace(/\u00a7[0-9A-FK-ORX]/gi,'')
  .replace(/&#[0-9A-F]{6}/gi,'')
  .replace(/\s+/g,' ')
  .trim();
}

const boardTitles={
 kills:'Убийства',deaths:'Смерти',mob_kills:'Убийства мобов',player_kills:'Убийства игроков',
 money:'Баланс',balance:'Баланс',blocks_broken:'Сломано блоков',blocks_placed:'Поставлено блоков',
 playtime:'Время в игре',votes:'Голоса',gems:'Гемы',shards:'Шарды',
};
const boardTitle=key=>boardTitles[key.toLowerCase()]||key.replace(/[_-]+/g,' ');

export async function readBoards(limit=10){
 if(!mysqlConfigured())throw new Error('not_configured');
 const prefix=safeName(process.env.MYSQL_TOPS_PREFIX||'ajlb_');
 const db=await resolveDatabase('tops');
 if(!db)throw new Error('not_configured');
 const size=Math.max(1,Math.min(100,Number(limit)||10));
 const pool=getPool(db);
 const [tables]=await pool.query(
  'SELECT table_name AS name FROM information_schema.tables WHERE table_schema=? AND table_name LIKE ? ORDER BY table_name',
  [db,likePattern(prefix)]
 );
 const boards=[];
 for(const table of tables){
  const name=safeName(table.name);
  if(!name)continue;
  const [cols]=await pool.query(
   'SELECT column_name AS name FROM information_schema.columns WHERE table_schema=? AND table_name=?',
   [db,name]
  );
  const columns=cols.map(c=>String(c.name).toLowerCase());
  const nameColumn=['namecache','name','player','username','nickname'].find(c=>columns.includes(c));
  const valueColumn=['value','amount','total'].find(c=>columns.includes(c));
  if(!nameColumn||!valueColumn)continue;
  const [rows]=await pool.query(
   'SELECT `'+nameColumn+'` AS name, `'+valueColumn+'` AS value FROM `'+name+'` ORDER BY `'+valueColumn+'` DESC LIMIT '+size
  );
  const list=rows
   .map(row=>({name:clean(row.name)||'Игрок',value:Number(row.value)||0}))
   .filter(row=>row.value>0);
  if(!list.length)continue;
  const key=name.slice(prefix.length);
  boards.push({id:name,title:boardTitle(key),rows:list});
 }
 return boards;
}

async function latestNames(pool,historyTable){
 const map=new Map();
 try{
  const [rows]=await pool.query(
   'SELECT h.uuid AS uuid, h.name AS name FROM `'+historyTable+'` h '+
   'JOIN (SELECT uuid, MAX(id) AS id FROM `'+historyTable+'` GROUP BY uuid) last ON last.id=h.id'
  );
  for(const row of rows)map.set(String(row.uuid),clean(row.name));
 }catch{}
 return map;
}

const toIso=ms=>{
 const value=Number(ms);
 if(!Number.isFinite(value)||value<=0)return '';
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':date.toISOString();
};

export async function readBans(limit=300){
 if(!mysqlConfigured())throw new Error('not_configured');
 const prefix=safeName(process.env.MYSQL_BANS_PREFIX||'litebans_');
 const table=safeName(prefix+'bans');
 if(!table)throw new Error('bad_table');
 const history=safeName(prefix+'history');
 const db=await resolveDatabase('bans');
 if(!db)throw new Error('not_configured');
 const size=Math.max(1,Math.min(1000,Number(limit)||300));
 const pool=getPool(db);
 const [rows]=await pool.query(
  'SELECT id, uuid, ip, reason, banned_by_name, time, until, active, ipban, server_scope FROM `'+table+'` ORDER BY time DESC LIMIT '+size
 );
 const names=history?await latestNames(pool,history):new Map();
 const bit=value=>Buffer.isBuffer(value)?Boolean(value[0]):Number(value)===1;
 return rows.map(row=>{
  const id=String(row.id);
  const uuid=clean(row.uuid);
  const known=names.get(uuid);
  const nick=known||(!uuid||uuid.startsWith('#')?'Игрок':uuid);
  return {
   id:'ban-'+id,
   nickname:nick,
   type:bit(row.ipban)?'IP-бан':'Бан',
   reason:clean(row.reason)||'Без причины',
   admin:clean(row.banned_by_name)||'Консоль',
   date:toIso(row.time),
   expires:Number(row.until)>0?toIso(row.until):'perm',
   active:bit(row.active),
  };
 });
}
