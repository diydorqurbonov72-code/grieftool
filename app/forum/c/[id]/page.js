import SiteFrame from '../../../../components/SiteFrame';
import Forum from '../../../../components/Forum';
export const metadata = { title: 'Раздел форума · GriefTool' };
export default async function CategoryPage({params}){
 const {id}=await params;
 return <SiteFrame><Forum categoryId={id}/></SiteFrame>;
}
