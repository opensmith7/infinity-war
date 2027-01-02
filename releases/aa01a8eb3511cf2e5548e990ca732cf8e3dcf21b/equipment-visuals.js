'use strict';

const gearGlyphs=new Map([
  'lining','drive','sight','shield','coil','greaves','prism','bastion','wings','starblade'
].map((id,index)=>[id,index]));
const supplementalGearGlyphs=new Map(['skybow','bladewings'].map(id=>{
  const image=new Image();
  image.addEventListener('load',requestFieldFrame);
  image.src='media/equipment/'+id+'.svg';
  return [id,image];
}));
const gearAuras={
  prism:{index:0,width:57,height:39,foot:9},
  bastion:{index:1,width:54,height:26,foot:12},
  wings:{index:2,width:63,height:49,foot:8},
  skybow:{index:0,width:58,height:40,foot:9,filter:'hue-rotate(285deg)'},
  bladewings:{index:2,width:66,height:49,foot:8,filter:'hue-rotate(125deg)'},
  starblade:{index:3,width:60,height:43,foot:11}
};
const gearGlyphArt=new Image();
const gearAuraArt=new Image();
for(const [image,asset] of [[gearGlyphArt,fieldArtData.equipment],[gearAuraArt,fieldArtData.auras]]){
  image.addEventListener('load',requestFieldFrame);
  image.src=asset;
}

function drawGearGlyph(ctx,id,x,y,size){
  const alternate=supplementalGearGlyphs.get(id);
  if(alternate?.naturalWidth){
    ctx.drawImage(alternate,x,y,size,size);
    return;
  }
  const index=gearGlyphs.get(id);
  if(index===undefined||!gearGlyphArt.naturalWidth)return;
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(gearGlyphArt,index%5*80,Math.floor(index/5)*80,80,80,x,y,size,size);
  ctx.restore();
}

function drawGearAura(ctx,id,x,y,tick,opacity){
  const effect=gearAuras[id];
  if(!effect||!gearAuraArt.naturalWidth)return;
  const {index,width,height,foot}=effect;
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  if(effect.filter)ctx.filter=effect.filter;
  ctx.globalAlpha=(.76+Math.sin(tick)*.09)*opacity;
  ctx.drawImage(gearAuraArt,index%2*160,Math.floor(index/2)*128,160,128,
    x-width/2,y-height+foot,width,height);
  ctx.restore();
}
