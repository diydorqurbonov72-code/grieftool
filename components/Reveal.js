export default function Reveal({children,className='',delay=0,as:Tag='section',...props}){
 return <Tag className={className} {...props}>{children}</Tag>;
}
