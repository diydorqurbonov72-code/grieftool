const textures = {
 emerald: 'emerald.png', diamond: 'diamond.png', amethyst: 'amethyst_shard.png',
 crown: 'golden_helmet.png', coin: 'gold_ingot.png', key: 'trial_key.png',
 pickaxe: 'diamond_pickaxe.png', shield: 'totem_of_undying.png',
};
export default function PixelArt({type='diamond',className='',label='',src=''}) {
 const file=textures[type]||textures.diamond;
 return <img className={'pixel-art '+(src?'custom-product-image ':'minecraft-item ')+className}
  src={src||'/images/minecraft/'+file}
  width={256} height={256} alt={label} aria-hidden={label?undefined:true}
  loading="lazy" decoding="async" draggable={false}/>;
}
