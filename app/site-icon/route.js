import {get} from '../../lib/store.mjs';
export const dynamic='force-dynamic';
export function GET(req) {
 const url=get('settings','appearance')?.faviconUrl||get('settings','appearance')?.logoUrl||'/favicon-default.png';
 const location=url.startsWith('/')?url:new URL(url,req.url).href;
 return new Response(null,{status:302,headers:{Location:location,'Cache-Control':'no-store'}});
}
