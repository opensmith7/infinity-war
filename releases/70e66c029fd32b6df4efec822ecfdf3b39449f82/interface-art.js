'use strict';

// The interface glyphs use a common 18-pixel grid and four ink values.
const iconInk={edge:'#133037',shade:'#668b85',light:'#c4e0cb',gold:'#e3bd70',hot:'#e9ead2'};
const glyphs={
  coin:(r,p)=>{p([[5,3],[13,3],[16,6],[16,12],[13,15],[5,15],[2,12],[2,6]],'edge');p([[5,4],[13,4],[15,6],[15,11],[12,14],[5,14],[3,11],[3,6]],'gold');r(6,6,6,1,'hot');r(5,7,2,4,'shade');r(11,7,2,4,'shade');r(7,11,4,1,'hot');r(8,7,2,3,'edge');},
  crest:(r,p)=>{p([[4,2],[14,2],[16,4],[15,11],[9,16],[3,11],[2,4]],'shade');p([[5,4],[13,4],[14,5],[13,10],[9,14],[5,10],[4,5]],'edge');r(8,5,2,6,'gold');r(6,7,6,2,'light');},
  flag:(r,p)=>{r(4,2,2,13,'light');p([[6,3],[15,3],[12,6],[15,9],[6,9]],'gold');r(2,15,8,1,'shade');},
  chevron:(r,p)=>p([[3,6],[15,6],[9,13]],'light'),
  clock:(r,p)=>{p([[5,2],[13,2],[16,5],[16,13],[13,16],[5,16],[2,13],[2,5]],'shade');p([[5,4],[13,4],[14,5],[14,13],[13,14],[5,14],[4,13],[4,5]],'edge');r(8,5,2,5,'light');r(9,9,3,2,'gold');},
  maximize:r=>{
    for(const y of [2,14])for(const x of [2,11])r(x,y,5,2,'light');
    for(const x of [2,14])for(const y of [2,11])r(x,y,2,5,'light');
  },
  restore:r=>{
    r(6,2,10,2,'shade');r(14,2,2,10,'shade');
    r(2,6,10,10,'light');r(4,8,6,6,'edge');
  },
  roster:(r)=>{r(2,3,14,12,'shade');r(3,4,12,10,'edge');for(const y of [5,8,11]){r(4,y,2,2,'gold');r(8,y,6,1,'light');}},
  normal:(r)=>{r(7,3,3,12,'light');r(5,5,2,2,'shade');r(5,14,7,1,'gold');},
  fast:(r,p)=>{p([[2,4],[8,9],[2,14],[2,11],[5,9],[2,7]],'shade');p([[8,4],[15,9],[8,14],[8,11],[11,9],[8,7]],'gold');},
  sound:(r,p)=>{p([[2,6],[5,6],[9,3],[9,15],[5,12],[2,12]],'light');r(12,6,2,6,'shade');r(15,4,1,10,'gold');},
  mute:(r,p)=>{p([[2,6],[5,6],[9,3],[9,15],[5,12],[2,12]],'shade');for(let n=0;n<5;n++){r(11+n,6+n,1,1,'gold');r(15-n,6+n,1,1,'gold');}},
  gear:(r,p)=>{p([[7,2],[11,2],[12,5],[15,4],[17,7],[15,10],[16,13],[13,15],[10,14],[8,17],[5,15],[5,12],[2,11],[2,7],[5,6],[5,3]],'shade');r(6,6,7,7,'edge');r(8,8,3,3,'gold');},
  minus:r=>{r(3,8,12,2,'light');r(4,10,10,1,'shade');},
  plus:r=>{r(8,3,2,12,'light');r(3,8,12,2,'light');r(8,8,2,2,'gold');},
  locate:(r,p)=>{p([[9,2],[16,9],[9,16],[2,9]],'shade');p([[9,5],[13,9],[9,13],[5,9]],'edge');r(8,7,2,4,'gold');r(7,8,4,2,'light');},
  close:r=>{for(let n=0;n<9;n++){r(4+n,4+n,2,2,'light');r(12-n,4+n,2,2,'light');}},
  inspect:(r,p)=>{p([[2,6],[8,2],[15,6],[15,11],[8,15],[2,11]],'shade');p([[4,7],[8,4],[13,7],[13,10],[8,13],[4,10]],'edge');r(7,7,3,3,'gold');},
  move:(r,p)=>{p([[2,7],[10,7],[10,3],[16,9],[10,15],[10,11],[2,11]],'shade');p([[4,8],[11,8],[11,5],[15,9],[11,13],[11,10],[4,10]],'light');},
  target:r=>{r(4,4,10,10,'shade');r(6,6,6,6,'edge');r(8,2,2,5,'light');r(8,11,2,5,'light');r(2,8,5,2,'light');r(11,8,5,2,'light');r(8,8,2,2,'gold');},
  forge:(r,p)=>{p([[2,7],[9,7],[9,4],[12,6],[12,3],[15,3],[15,15],[2,15]],'shade');r(4,9,9,5,'edge');for(const x of [5,8,11])r(x,10,2,2,'gold');},
  repair:r=>{r(7,3,4,12,'light');r(3,7,12,4,'light');r(7,7,4,4,'gold');},
  health:(r,p)=>p([[2,5],[5,3],[9,6],[13,3],[16,5],[16,9],[9,15],[2,9]],'light'),
  bolt:(r,p)=>p([[10,1],[5,9],[9,9],[7,17],[14,7],[10,7]],'gold'),
  next:(r,p)=>{p([[2,3],[8,9],[2,15],[2,11],[5,9],[2,7]],'shade');p([[7,3],[13,9],[7,15],[7,11],[10,9],[7,7]],'light');r(15,4,2,10,'gold');},
  order:(r,p)=>{p([[2,8],[8,2],[8,5],[14,5],[16,7],[16,12],[13,15],[7,15],[7,12],[13,12],[13,8],[8,8],[8,12]],'gold');r(3,7,3,2,'hot');},
  file:r=>{r(3,4,12,11,'shade');r(4,3,5,2,'gold');r(5,6,8,7,'edge');r(6,7,6,1,'light');r(6,10,5,1,'light');},
  shield:(r,p)=>{p([[3,3],[15,3],[15,9],[12,13],[9,16],[6,13],[3,9]],'shade');p([[5,5],[13,5],[13,9],[9,13],[5,9]],'edge');r(8,6,2,5,'gold');},
  star:(r,p)=>p([[9,1],[11,6],[16,6],[12,10],[14,15],[9,12],[4,15],[6,10],[2,6],[7,6]],'gold'),
  clash:(r)=>{for(let n=0;n<10;n++){r(4+n,3+n,2,2,'light');r(13-n,3+n,2,2,'gold');}r(3,12,4,2,'shade');r(12,12,4,2,'shade');}
};

function paintGlyph(canvas,name){
  const ctx=canvas.getContext('2d');
  canvas.width=canvas.height=18;
  const rect=(x,y,w,h,tint)=>{
    ctx.fillStyle=iconInk[tint];
    ctx.fillRect(x,y,w,h);
  };
  const poly=(points,tint)=>{
    ctx.fillStyle=iconInk[tint];
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  };
  glyphs[name](rect,poly);
}

function makeGlyph(name){
  const canvas=document.createElement('canvas');
  canvas.className='glyph';
  canvas.setAttribute('aria-hidden','true');
  paintGlyph(canvas,name);
  return canvas;
}
for(const placeholder of document.querySelectorAll('[data-glyph]')){
  placeholder.replaceChildren(makeGlyph(placeholder.dataset.glyph));
}

function unitArt(type,side='blue'){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=unitArtSize;
  canvas.className='unit-art';
  canvas.setAttribute('aria-hidden','true');
  drawUnit(canvas.getContext('2d'),type,side);
  return canvas;
}

function operationArt(field){
  const canvas=document.createElement('canvas');
  const cols=field[0].length, rows=field.length;
  canvas.width=cols*5+3;
  canvas.height=rows*5+2;
  canvas.className='operation-art';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#10252d';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  field.forEach((row,y)=>Array.from(row).forEach((key,x)=>{
    const left=x*5+(y%2)*2, top=y*5;
    ctx.fillStyle=landscapePalettes[key][(x+y)%4];
    ctx.fillRect(left,top,5,5);
    if(key==='B'||key==='R'||key==='p'||key==='v'||key==='='){
      ctx.fillStyle=key==='B'?'#a1efed':key==='R'?'#f8a98d':'#e0c289';
      ctx.fillRect(left+1,top+1,3,2);
    }
  }));
  return canvas;
}

const rankInsigniaSprites=new Map();
const rankInsigniaArt=new Image();
rankInsigniaArt.addEventListener('load',()=>{
  rankInsigniaSprites.clear();
  const badge=document.querySelector('#selection-rank');
  const label=badge?.getAttribute('aria-label');
  if(label)drawRankInsignia(badge,rankNames.indexOf(label));
  if(typeof requestFieldFrame==='function')requestFieldFrame();
});
rankInsigniaArt.src=fieldArtData.ranks;

function drawOfficerInsignia(ctx,count,fieldGrade){
  // Keep the original metal frame and replace only the emblem panel.
  const panel=ctx.createRadialGradient(27,20,2,32,26,30);
  panel.addColorStop(0,'#253c56');
  panel.addColorStop(1,'#101b29');
  polygon(ctx,[[13,8],[51,8],[56,13],[56,39],[51,44],[13,44],[8,39],[8,13]],panel);

  const radius=count===1?15:count===2?11:7.6;
  const spacing=count===3?15.8:24;
  const metal=ctx.createLinearGradient(0,26-radius,0,26+radius);
  for(const [offset,color] of (fieldGrade
    ?[[0,'#fff1b7'],[.43,'#f6d078'],[.52,'#dbad54'],[1,'#a7712d']]
    :[[0,'#f8ffff'],[.43,'#d5e8ed'],[.52,'#a4bbc7'],[1,'#6d8999']])){
    metal.addColorStop(offset,color);
  }

  for(let i=0;i<count;i++){
    const x=32+(i-(count-1)/2)*spacing;
    // Deep gaps between the rays keep their outline distinct from diamonds.
    const points=Array.from({length:fieldGrade?32:4},(_,index)=>{
      const angle=-Math.PI/2+index*Math.PI/(fieldGrade?16:2);
      const distance=fieldGrade&&index%2?radius*.68:radius;
      return [x+Math.cos(angle)*distance*(fieldGrade?1:.77),26+Math.sin(angle)*distance];
    });
    polygon(ctx,points,metal);
    if(!fieldGrade){
      polygon(ctx,[[x,26-radius],[x,26],[x-radius*.77,26]],'#e4f5fa');
      polygon(ctx,[[x,26],[x+radius*.77,26],[x,26+radius]],'#8da9b7');
    }
  }
}

function rankInsignia(rank){
  if(rankInsigniaSprites.has(rank))return rankInsigniaSprites.get(rank);
  const canvas=document.createElement('canvas');
  canvas.width=64;
  canvas.height=52;
  if(rankInsigniaArt.naturalWidth){
    const ctx=canvas.getContext('2d');
    ctx.drawImage(rankInsigniaArt,rank%6*64,Math.floor(rank/6)*52,64,52,0,0,64,52);
    if(rank>=7&&rank<=12)drawOfficerInsignia(ctx,(rank-7)%3+1,rank>=10);
    rankInsigniaSprites.set(rank,canvas);
  }
  return canvas;
}

function drawRankInsignia(canvas,rank){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(rankInsignia(rank),0,0,canvas.width,canvas.height);
}

function rewardFoil(level){
  if(!level)return null;
  const foil=document.createElement('span');
  foil.className=level===5?'reward-foil celestial-foil':'reward-foil';
  foil.dataset.foil=level;
  foil.setAttribute('aria-hidden','true');
  return foil;
}
