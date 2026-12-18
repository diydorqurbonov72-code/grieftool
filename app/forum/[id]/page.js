import SiteFrame from '../../../components/SiteFrame';
import Forum from '../../../components/Forum';
export const metadata = { title: 'Тема форума · GriefTool' };
export default async function ThreadPage({params}){
 const {id}=await params;
 return <SiteFrame><Forum threadId={id}/></SiteFrame>;
}
