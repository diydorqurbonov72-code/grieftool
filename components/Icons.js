const icons = {
 arrow:<><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
 chevron:<path d="m6 9 6 6 6-6"/>,
 copy:<><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></>,
 crown:<><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8Z"/><path d="M5 19h14"/></>,
 coin:<><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.6-.9-1.7-1.5-3-1.5-1.7 0-3 1-3 2.3 0 1.4 1.3 1.9 3 2.2 1.7.3 3 .8 3 2.2 0 1.4-1.3 2.3-3 2.3-1.3 0-2.5-.6-3-1.5"/><path d="M12 6v2M12 16v2"/></>,
 key:<><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l2.5 2.5M14 9l2 2"/></>,
 sword:<><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/></>,
 flame:<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5-3.5-6.5C14 7.5 13 5.5 13 3c-2 1.5-4 4-4 7-1-.5-1.5-1.5-1.5-2.5C6 9 5 11.5 5 14c0 4.5 3 8 7 8Z"/>,
 shield:<><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
 telegram:<><path d="M21 4 3 11l6 2.5L11 20l3-5 6-9"/><path d="m9 13.5 12-9.5"/></>,
 discord:<><path d="M8 17c-2-1-3.5-3-3.5-5.5C4.5 8 6 5.5 8.5 5l1 1.5c1.6-.5 3.4-.5 5 0L15.5 5c2.5.5 4 3 4 6.5 0 2.5-1.5 4.5-3.5 5.5l-1-2c-1.8.7-3.8.7-5.6 0l-1 2Z"/><circle cx="9.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="1.2" fill="currentColor" stroke="none"/></>,
 vk:<><rect x="3" y="5" width="18" height="14" rx="4"/><path d="M7 9c.5 3 2 5 4 5v-5m0 2.5c.8-1 1.5-2 2-3m0 0c.5 2 1.7 3.5 3.5 4"/></>,
 help:<><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></>,
 rules:<><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></>,
 close:<><path d="M6 6l12 12M18 6 6 18"/></>,
 check:<path d="m4 12 5 5L20 6"/>,
 plus:<><path d="M12 5v14M5 12h14"/></>,
 logout:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></>,
 chart:<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
 box:<><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,
 settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></>,
 search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
 lock:<><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>,
 menu:<><path d="M4 7h16M4 12h16M4 17h16"/></>,
 gift:<><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/><path d="M12 8C10.5 5 7 4.5 7 6.5S10 8 12 8Zm0 0c1.5-3 5-3.5 5-1.5S14 8 12 8Z"/></>,
 leaf:<><path d="M20 4C10 4 5 9 5 16c0 2 1 4 1 4s2-8 12-12"/><path d="M6 20c0-6 4-11 10-12"/></>,
 snow:<><path d="M12 2v20M4 6l16 12M20 6 4 18"/></>,
 rain:<><path d="M7 15a5 5 0 0 1 .7-9.9 6 6 0 0 1 11.4 1.9A4 4 0 0 1 18 15"/><path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2"/></>,
 circle:<circle cx="12" cy="12" r="8"/>,
 cart:<><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20.5 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></>,
 trash:<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></>,
 users:<><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 5a3.5 3.5 0 0 1 0 6.8M18 14.5c2.2.7 4 2.6 4 5.5"/></>,
 forum:<><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1Z"/><path d="M8 10h8M8 13h5"/></>,
 star:<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z"/>,
 info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".9" fill="currentColor" stroke="none"/></>,
 refresh:<><path d="M20 11a8 8 0 0 0-14.5-3M4 13a8 8 0 0 0 14.5 3"/><path d="M20 4v7h-7M4 20v-7h7"/></>,
 login:<><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/></>,
 sparkle:<><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></>,
 pin:<><path d="M12 17v5"/><path d="M5 17h14l-2-5V5H7v7l-2 5Z"/></>,
};
export default function Icon({name,size=20,className='',style,...props}) {
 return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
  className={'game-icon icon-'+(icons[name]?name:'box')+(className?' '+className:'')}
  style={{width:size,height:size,flexShrink:0,...style}} aria-hidden="true" focusable="false" {...props}>
  {icons[name]||icons.box}
 </svg>;
}
