import SiteFrame from '../../components/SiteFrame';
import TopsBoards from '../../components/TopsBoards';
import {readBoards} from '../../lib/mysql.mjs';
export const dynamic='force-dynamic';
export const metadata={title:'Топы игроков · GriefTool',description:'Топы игроков Minecraft-сервера GriefTool.'};
export default async function TopsPage(){
 let boards=[],state='ok';
 try{boards=await readBoards(10);}catch(e){state=e.message==='not_configured'?'not_configured':'error';}
 return <SiteFrame><main className="site-main lb-page">
  <header className="lb-hero"><h1>🏆 ТОПЫ игроков сервера</h1>
   <p>Добро пожаловать в раздел ТОПЫ — здесь собраны лучшие из лучших! Следите за лидерами сервера, вдохновляйтесь их достижениями и стремитесь попасть в списки самых сильных, умелых и уважаемых игроков нашего сервера.</p>
   <p>Станьте легендой — займите своё место в истории сервера!</p>
  </header>
  <TopsBoards boards={boards} state={state}/>
 </main></SiteFrame>;
}
