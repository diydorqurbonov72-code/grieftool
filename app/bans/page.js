import SiteFrame from '../../components/SiteFrame';
import BanList from '../../components/BanList';
import {readBans} from '../../lib/mysql.mjs';
export const dynamic='force-dynamic';
export const metadata={title:'Бан-лист · GriefTool',description:'Список заблокированных игроков Minecraft-сервера GriefTool.'};
export default async function BansPage(){
 let rows=[],state='ok';
 try{rows=await readBans(300);}catch(e){state=e.message==='not_configured'?'not_configured':'error';}
 return <SiteFrame><BanList rows={rows} state={state}/></SiteFrame>;
}
