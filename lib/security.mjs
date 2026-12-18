import {createHash} from 'node:crypto';
import {isIP} from 'node:net';
const windows=new Map();
export function requestBudget(req,now=Date.now()) {
 const ip=process.env.TRUST_PROXY==='true'?req.headers.get('x-grieftool-client-ip'):'';
 const trusted=isIP(ip||'')?ip:'shared';
 const key=createHash('sha256').update(trusted).digest('hex');
 const current=windows.get(key);
 if(windows.size>10000)for(const [id,row] of windows)if(row.until<now)windows.delete(id);
 if(!current||current.until<now){if(windows.size>=12000)return false;windows.set(key,{count:1,until:now+60000});return true;}
 return ++current.count<=(trusted==='shared'?1200:300);
}
export async function readBody(req,max=262144,timeout=10000) {
 if(Number(req.headers.get('content-length')||0)>max)throw Object.assign(Error('Запрос слишком большой'),{status:413});
 const reader=req.body?.getReader();if(!reader)return Buffer.alloc(0);
 const chunks=[];let size=0,timer;
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{reader.cancel().catch(()=>{});reject(Object.assign(Error('Истекло время загрузки'),{status:408}));},timeout);});
 try{return await Promise.race([(async()=>{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Object.assign(Error('Запрос слишком большой'),{status:413});}chunks.push(value);}return Buffer.concat(chunks);})(),deadline]);}
 finally{clearTimeout(timer);reader.releaseLock();}
}
const localHost=(host)=>/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
const privateHost=(host)=>{
 if(!host)return true;if(localHost(host))return true;
 const ip=host.replace(/^\[|\]$/g,'').replace(/:\d+$/,'');
 return /^(10\.|127\.|192\.168\.|169\.254\.)/.test(ip)||/^172\.(1[6-9]|2\d|3[01])\./.test(ip)||ip==='::1'||!ip.includes('.');
};
export function siteOrigin(req) {
 const proto=(req.headers.get('x-forwarded-proto')||'').split(',')[0].trim()||'https';
 const configured=String(process.env.APP_ORIGIN||'').replace(/\/+$/,'');
 if(configured&&!privateHost(hostname(configured)))return configured;
 for(const raw of [req.headers.get('x-forwarded-host'),req.headers.get('host')]){
  const host=(raw||'').split(',')[0].trim();
  if(host&&!privateHost(host))return proto+'://'+host;
 }
 const ownHost=String(req.headers.get('host')||'').split(',')[0].trim();
 if(configured&&localHost(ownHost))return configured;
 return 'https://grieftool.fun';
}
const hostname=(value)=>{try{return new URL(value.includes('://')?value:'https://'+value).hostname.replace(/^www\./,'').toLowerCase();}catch{return '';}};
export function originAllowed(req) {
 const origin=req.headers.get('origin');if(!origin)return false;
 const name=hostname(origin);if(!name)return false;
 const hosts=[req.headers.get('host'),req.headers.get('x-forwarded-host')];
 try{hosts.push(new URL(req.url).host);}catch{}
 const clean=hosts.filter(Boolean).map(host=>String(host).split(',')[0].trim());
 if(clean.some(host=>hostname(host)===name))return true;
 const extra=String(process.env.ALLOWED_ORIGINS||'').split(',').map(value=>hostname(value.trim())).filter(Boolean);
 if(extra.includes(name))return true;
 return clean.length>0&&clean.every(host=>{const h=hostname(host);return !h||!h.includes('.')||localHost(host);});
}
export function safeError(error) {
 if(error instanceof SyntaxError)return {message:'Некорректный JSON',status:400};
 if(error.code||error instanceof TypeError)return {message:'Не удалось обработать запрос',status:500};
 return {message:error.message||'Ошибка сервера',status:error.status||400};
}
