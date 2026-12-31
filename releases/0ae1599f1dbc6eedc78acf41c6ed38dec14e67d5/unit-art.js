'use strict';

const unitArtSize=512;
const unitArtCache=new Map();
const unitAllegianceColors={blue:'#74e8ff',red:'#ff8c80',gold:'#ffd063',jade:'#a6e78e'};
const unitFactionColors={blue:'#79b8cf',red:'#cb816c',gold:'#d2ac66',jade:'#84b893'};

function unitSprite(type,side){
  const artwork=unitIllustrations.get(type);
  const illustration=artwork?.image;
  const illustrated=Boolean(illustration?.complete&&illustration.naturalWidth);
  const key=type+'-'+side+(illustrated?'-illustrated':'');
  let source=unitArtCache.get(key);
  if(!source){
    const size=unitArtSize;
    const edge=size/128*1.5;
    source=document.createElement('canvas');
    source.width=source.height=size;
    const shape=document.createElement('canvas');
    shape.width=shape.height=size;
    const paint=shape.getContext('2d');
    if(illustrated){
      const width=size*artwork.width;
      const height=width*illustration.naturalHeight/illustration.naturalWidth;
      paint.imageSmoothingQuality='high';
      if(side!=='blue'){
        paint.translate(size,0);
        paint.scale(-1,1);
      }
      paint.drawImage(illustration,(size-width)/2,size*.82-height*artwork.foot,width,height);
      const factionColor=unitFactionColors[side]??'#a8aea1';
      paint.fillStyle=factionColor;
      if(artwork.accent){
        const [x,y,rx,ry,angle]=artwork.accent;
        paint.beginPath();
        paint.ellipse(size*x,size*y,size*rx,size*ry,angle,0,Math.PI*2);
        paint.fill();
      }
    }else{
      const fallback=['ceo','dragonKnight','wukong','wukongClone','michael'].includes(type)?'infantry':['ceo-armored','zherkan'].includes(type)?'sentinel':type==='ufo'?'fighter':type;
      paintUnit(paint,fallback,side);
      ditherUnitShading(paint,size,fallback,side);
    }
    // Clip the translucent faction color to the artwork's existing alpha.
    if(unitAllegianceColors[side]){
      paint.resetTransform();
      paint.globalCompositeOperation='source-atop';
      paint.globalAlpha=type==='genie-lamp'?.12:.30;
      paint.fillStyle=unitAllegianceColors[side];
      paint.fillRect(0,0,size,size);
    }
    const ctx=source.getContext('2d');
    // A narrow silhouette edge keeps dark details separate from the terrain.
    for(const [x,y] of [[-edge,0],[edge,0],[0,-edge],[0,edge]])ctx.drawImage(shape,x,y);
    ctx.globalCompositeOperation='source-in';
    ctx.fillStyle='#192723';
    ctx.fillRect(0,0,size,size);
    ctx.globalCompositeOperation='source-over';
    if(type==='deity'){
      ctx.globalCompositeOperation='destination-over';
      paintDeityAura(ctx,size,side);
      ctx.globalCompositeOperation='source-over';
    }
    ctx.drawImage(shape,0,0);
    unitArtCache.set(key,source);
  }
  return source;
}

function scaleDeitySilhouette(ctx){
  // Keep the feet planted while slimming the figure and its equipment.
  ctx.translate(32,51);
  ctx.scale(.82,.98);
  ctx.translate(-32,-51);
}

// Keep the light outside the outline and stipple passes so it stays translucent.
function paintDeityAura(ctx,size,side){
  ctx.save();
  ctx.scale(size/64,size/64);
  if(side!=='blue'){ctx.translate(64,0);ctx.scale(-1,1);}
  scaleDeitySilhouette(ctx);
  ctx.translate(29,32);
  const glow=ctx.createRadialGradient(0,0,1,0,0,24);
  glow.addColorStop(0,'rgba(255,229,154,.38)');
  glow.addColorStop(.55,'rgba(255,214,124,.26)');
  glow.addColorStop(.8,'rgba(233,169,79,.12)');
  glow.addColorStop(1,'rgba(233,169,79,0)');
  ctx.save();
  ctx.scale(.82,1.19);
  ctx.fillStyle=glow;
  ctx.fillRect(-24,-24,48,48);
  ctx.restore();

  const shimmer=ctx.createLinearGradient(0,-25,0,24);
  shimmer.addColorStop(0,'rgba(255,231,166,.15)');
  shimmer.addColorStop(.48,'rgba(255,221,143,.7)');
  shimmer.addColorStop(1,'rgba(255,196,113,0)');
  ctx.strokeStyle=shimmer;
  ctx.lineWidth=.72;
  ctx.stroke(new Path2D('M-11 23 Q-17 13 -15 2 Q-14 -9 -8 -18 M12 24 Q18 12 16 2 Q15 -8 8 -20'));

  for(const [x,y,radius] of [[-6,-22,.46],[6,-19,.34],[-10,-14,.51],[12,-11,.53],
    [-17,-3,.35],[14,-4,.62],[-14,5,.62],[17,6,.45],[-16,13,.49],[14,15,.41],[-10,19,.35]]){
    ctx.fillStyle='rgba(255,229,163,.8)';
    ctx.beginPath();
    ctx.moveTo(x,y-radius*1.6);
    ctx.lineTo(x+radius,y);
    ctx.lineTo(x,y+radius*1.6);
    ctx.lineTo(x-radius,y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Areas are centered on the local 64-unit artwork. Stretch each ellipse
// along the surface: upper panels catch light, recessed and lower panels shade.
const stippleSurfaces={
  dragon:{light:[32,24,13,12],shade:[34,37,16,12]},
  colossus:{light:[34,19,15,9],shade:[33,35,17,8]},
  deity:{light:[28,25,11,8],shade:[28,41,15,9]},
  santa:{light:[33,24,15,10],shade:[32,35,20,9]},

  sentinel:{light:[32,20,21,6],shade:[32,37,23,10]},
  // Front skirt, road wheels, engine deck, stabilizers and vehicle bodies.
  tank:{light:[31,27,13,4],shade:[34,39,17,4]},
  scout:{light:[36,29,9,3],shade:[27,37,14,3]},
  apc:{light:[24,29,12,3],shade:[34,38,17,3]},
  recovery:{light:[26,26,7,5],shade:[31,38,15,3]},
  rocket:{light:[29,26,10,3],shade:[30,32,12,3]},
  antiair:{light:[34,27,11,3],shade:[28,36,13,4]},
  artillery:{light:[37,27,9,3],shade:[30,37,10,4]},
  // Helmet and upper vest catch light. The pack, legs and gear sit below.
  infantry:{light:[28,15,5,4],shade:[30,33,5,6]},
  antitank:{light:[28,15,5,4],shade:[30,33,5,6]},
  engineer:{light:[28,15,5,4],shade:[32,35,6,5]},
  mortar:{light:[24,20,5,4],shade:[25,37,7,4]},
  // Keep the wings flat and pull each highlighted band along the airframe.
  fighter:{light:[36,28,14,3],shade:[24,37,11,5]},
  strike:{light:[31,27,12,4],shade:[24,40,9,6]},
  stealth:{light:[35,28,13,3],shade:[23,39,10,5]},
  tactical:{light:[33,25,14,4],shade:[30,37,13,6]},
  heavy:{light:[32,28,12,4],shade:[23,40,14,6]},
  sewatch:{light:[37,28,14,3],shade:[28,36,14,4]},
  interceptor:{light:[36,28,17,2.5],shade:[21,36,11,5]},
  drone:{light:[30,28,13,4],shade:[23,40,11,5]},
  freighter:{light:[37,28,16,3],shade:[31,34,15,3]},
  // Long light bands follow rounded shells and tapered tail booms.
  helicopter:{light:[36,27,13,3],shade:[32,33,16,4]},
  airlift:{light:[31,24,18,3],shade:[31,33,18,4]},
  rescue:{light:[37,25,13,4],shade:[29,34,15,4]},
  // Deck light is wide along the length. Hull shadows sit near the water.
  patrol:{light:[38,33,11,3],shade:[33,39,14,3]},
  landing:{light:[39,33,13,4],shade:[36,41,16,3]},
  destroyer:{light:[41,31,14,4],shade:[35,40,18,3]},
  submarine:{light:[36,34,17,2.5],shade:[32,39,17,3]},
  carrier:{light:[43,31,14,5],shade:[34,43,20,4]}
};

function surfaceWeight(x,y,[cx,cy,rx,ry]){
  return Math.max(0,1-((x-cx)/rx)**2-((y-cy)/ry)**2);
}

// Ordered dots are confined to continuous midtone surfaces. Outlines, glass,
// markings, and fine geometry keep their original contrast and antialiasing.
function ditherUnitShading(ctx,size,type,side){
  const bitmap=ctx.getImageData(0,0,size,size);
  const {data}=bitmap;
  const source=new Uint8ClampedArray(data);
  const pattern=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const dot=size/128;
  const spacing=dot*2;
  const surfaces=stippleSurfaces[type];
  const artScale=64/size;
  for(let y=dot;y<size-dot;y++){
    for(let x=dot;x<size-dot;x++){
      if(x%spacing>=dot||y%spacing>=dot)continue;
      const index=(y*size+x)*4;
      const red=source[index],green=source[index+1],blue=source[index+2];
      const tone=(red*3+green*6+blue)/10;
      if(source[index+3]!==255||tone<72||tone>174||Math.max(red,green,blue)-Math.min(red,green,blue)>42)continue;
      const neighbors=[index-dot*4,index+dot*4,index-dot*size*4,index+dot*size*4];
      if(!neighbors.every(other=>source[other+3]===255&&
        Math.abs(source[other]-red)+Math.abs(source[other+1]-green)+Math.abs(source[other+2]-blue)<30))continue;
      const row=Math.floor(y/spacing),column=Math.floor(x/spacing);
      const threshold=(pattern[(row%4)*4+column%4]+.5)/16;
      const darkness=(174-tone)/102;
      const artX=(Math.floor(x/spacing)*spacing+dot/2)*artScale;
      const artY=(Math.floor(y/spacing)*spacing+dot/2)*artScale;
      const localX=side==='blue'?artX:64-artX;
      const shade=surfaceWeight(localX,artY,surfaces.shade);
      const light=surfaceWeight(localX,artY,surfaces.light);
      const shadowCoverage=Math.min(.96,.08+darkness*.68+shade*.32-light*.12);
      const highlightCoverage=.1+light*.39*(1-darkness);
      let shift=0;
      if(threshold<shadowCoverage)shift=-10-darkness*12-shade*12;
      else if(threshold>1-highlightCoverage)shift=8+light*14;
      if(!shift)continue;
      data[index]=red+shift;
      data[index+1]=green+shift;
      data[index+2]=blue+shift;
    }
  }
  ctx.putImageData(bitmap,0,0);
}

function drawUnit(ctx,type,side){
  ctx.drawImage(unitSprite(type,side),0,0,ctx.canvas.width,ctx.canvas.height);
}

// Models use illustrative proportions, with a shared oblique camera and light.
const vehicleModels={
  tank:[46,24,6], scout:[36,17,7], apc:[44,20,9], recovery:[42,19,7],
  rocket:[43,18,6], antiair:[39,20,7]
};
const aircraftModels={
  fighter:[55,36,6, .10,.67], strike:[51,41,8, .19,.66],
  stealth:[53,43,7, .04,.68], tactical:[52,50,9, .19,.63],
  heavy:[52,57,0, .02,.60], sewatch:[54,47,10, .22,.66],
  interceptor:[59,31,5, .11,.70], drone:[42,53,4, .25,.55],
  freighter:[54,49,13, .24,.63]
};
const shipModels={
  patrol:[39,12,5],landing:[48,20,6],destroyer:[57,14,7],
  submarine:[51,11,5],carrier:[59,25,8]
};

function paintUnit(ctx,type,side){
  const ink=unitFactionColors[side]??'#a8aea1';
  const dark='#292e2c', steel='#666d65', light='#a3ab9d';
  const military=['#a5a589','#6a7356','#3f4938'];
  const naval=['#aeb8b5','#778788','#46565b'];
  const air=['#9ba6a6','#727e80','#414c51'];
  const pixelScale=ctx.canvas.width/64;
  ctx.scale(pixelScale,pixelScale);
  if(side!=='blue'){ctx.translate(64,0);ctx.scale(-1,1);}
  if(type==='deity')scaleDeitySilhouette(ctx);

  // More of the wing planform is visible from above at map scale.
  const depth=aircraftModels[type] ? .67 : .51;
  const project=([x,y,z])=>[32+x*.82-y*.37,38+y*depth-z*.78];
  function face(points,color,edge='#303a36'){
    ctx.beginPath();
    points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    if(edge){
      ctx.strokeStyle=edge;
      ctx.lineWidth=.42;
      ctx.lineJoin='round';
      ctx.stroke();
    }
  }

  function contour(start,segments,color){
    ctx.beginPath();
    ctx.moveTo(...project(start));
    for(const [control,end] of segments){
      ctx.quadraticCurveTo(...project(control),...project(end));
    }
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  }

  function metal(top,bottom,stops){
    const gradient=ctx.createLinearGradient(...project(top),...project(bottom));
    for(const [offset,color] of stops)gradient.addColorStop(offset,color);
    return gradient;
  }

  function stroke(points,color,width){
    ctx.beginPath();
    points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.lineCap='round';
    ctx.stroke();
  }

  function slab(x,y,z,length,width,height,colors,bevel=1){
    const front=x+length, near=y+width, top=z+height;
    const roof=[[x+bevel,y+bevel,top],[front-bevel,y+bevel,top],
      [front-bevel,near-bevel,top],[x+bevel,near-bevel,top]];
    face([[x,near,z],[front,near,z],roof[2],roof[3]],colors[2]);
    face([[front,near,z],[front,y,z],roof[1],roof[2]],colors[1]);
    face(roof,colors[0]);
    stroke(roof.slice(0,3),colors[0],.55);
  }

  function oval(point,radiusX,radiusY,color){
    const [x,y]=project(point);
    ctx.beginPath();
    ctx.ellipse(x,y,radiusX,radiusY,0,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }

  function vehicle(){
    const [length,width,height]=vehicleModels[type];
    const tracked=type==='tank';
    const edge=-length/2, flank=width/2;
    for(const row of [-flank,flank-3]){
      if(tracked){
        const front=edge+length,y=row+4.2;
        contour([edge+4,y,0],[
          [[edge-2,y,0],[edge,y,3]],[[edge,y,5],[edge+4,y,5.5]],
          [[0,y,5.6],[front-4,y,5.5]],[[front+1,y,5.5],[front,y,2]],
          [[front-1,y,0],[front-5,y,0]],[[0,y,-.15],[edge+4,y,0]]
        ],'#242926');
        for(let x=edge+3;x<=front-3;x+=2.3){
          stroke([[x,y,0],[x+.6,y,.9]],'#818476',.57);
        }
      }
      const wheels=tracked?7:type==='apc'?4:3;
      for(let i=0;i<wheels;i++){
        const x=edge+4+i*(length-8)/(wheels-1);
        oval([x,row+4,2.5],tracked?2.4:3.6,tracked?2.6:3.7,dark);
        oval([x,row+4,2.5],tracked?1.25:1.7,tracked?1.4:1.8,steel);
        if(tracked){
          oval([x,row+4.45,2.5],.62,.68,'#333934');
          stroke([[x-.8,row+4.4,3.9],[x+.65,row+4.4,4]],light,.45);
        }
      }
    }
    slab(edge,-flank,5,length,width,height,military,2.5);
    const roof=5+height;
    for(const y of [-flank+3,flank-3]){
      oval([edge+length-3,y,roof-.25],.92,.55,'#c4bba0');
      stroke([[edge+4,y,roof-.15],[edge+9,y,roof-.15]],military[1],.54);
    }
    if(type==='tank'){
      const turret=[[-10,-6,roof+5],[4,-7,roof+5],[9,-4,roof+4],[8,5,roof+4],[-4,7,roof+5],[-11,3,roof+5]];
      face([[-11,6,roof],[-4,9,roof],[10,6,roof],turret[3],turret[4],turret[5]],military[2]);
      face([turret[2],turret[3],[10,6,roof],[11,-5,roof]],military[1]);
      face(turret,military[0]);
      const turretArmor=metal([-6,-5,roof+5],[-6,6,roof+5],
        [[0,'#b4b29a'],[.40,'#8c977b'],[1,'#637057']]);
      face([[-9,-5,roof+5],[4,-6,roof+5],[7,-3,roof+4.4],
        [5,4.2,roof+4.6],[-4,6.3,roof+5],[-10,2.8,roof+5]],turretArmor,null);
      // Stowage and exhaust grilles break up the broad rear surfaces.
      slab(-13,4,roof+.3,5,4,3,['#a9a286','#88856e','#56614e'],.65);
      slab(-13,-7,roof+.3,5,3.5,3,['#a9a286','#88856e','#56614e'],.65);
      face([[-20,-6,roof+.05],[-13,-6,roof+.05],[-13,5,roof+.05],
        [-20,5,roof+.05]],'#455343');
      for(let x=-19.4;x<-13.1;x+=.8)stroke([[x,-5.5,roof+.12],[x,4.4,roof+.12]],'#84927f',.29);
      const armorY=flank-.2;
      for(let x=-19;x<16;x+=7){
        face([[x,armorY,5.2],[x+6.5,armorY,5.2],[x+6.5,armorY-1,8.4],[x,armorY-1,8.4]],'#58614d',null);
        stroke([[x,armorY-.9,8.35],[x+6.4,armorY-.9,8.35]],'#929785',.48);
      }
      stroke([turret[0],turret[1],turret[2]],'#a6a993',.52);
      stroke([[-10,5,roof+1],[-4,7,roof+1],[7,5.4,roof+1.1]],'#222b25',.56);
      oval([2,-2,roof+4.8],1.75,.94,'#444e40');
      oval([-6,0,roof+5],2.6,1.6,military[1]);
      oval([-6,0,roof+5.2],2.15,1.15,'#939c7e');
      oval([-5.6,.05,roof+5.22],1.62,.81,'#78836a');
      stroke([[-7.1,-.65,roof+5.3],[-4.5,-.65,roof+5.3]],'#bdc0a2',.3);
      stroke([[-8,-1,roof+5.2],[-5,-1,roof+5.2]],light,.44);
      for(const x of [-18,-16,-14])stroke([[x,-6,roof],[x,4,roof]],military[2],.48);
      stroke([[11,8,roof],[18,8,roof],[20,5,roof]],military[1],.58);
      stroke([[7,0,roof+3],[31,0,roof+3]],dark,2.2);
      stroke([[8,0,roof+3.5],[30,0,roof+3.5]],light,.65);
      stroke([[7,0,roof+3],[13,0,roof+3]],'#59614f',3.05);
      stroke([[27,0,roof+3],[30,0,roof+3]],'#757e6b',2.4);
      stroke([[-10,-3,roof+5],[-12,-4,roof+5],[-12,-4,roof+12]],dark,.46);
      for(const x of [-16,-9,-2,5,12])oval([x,armorY-.15,7.3],.32,.27,light);
      for(const x of [-19,-17.9,-16.8,-15.7,-14.6]){
        stroke([[x,-4,roof+.12],[x,2,roof+.12]],'#485344',.36);
      }
      stroke([[-6,3.5,roof+5],[-6,5,roof+5],[-3,5,roof+5]],'#56604d',.53);
      oval([5,-4,roof+4.7],.75,.51,'#323c33');
      stroke([[11,2,roof+.12],[15,2,roof+.12],[17,4,roof+.12],[12,4,roof+.12]],'#59634f',.48);
      for(let x=-18;x<=14;x+=7){
        stroke([[x+.5,armorY,5.85],[x+4.9,armorY,5.85]],'#394638',.27);
        for(const offset of [1,4.4])oval([x+offset,armorY-.43,7.8],.27,.22,'#b5b59d');
      }
      for(const y of [-4,-2,0,2]){
        stroke([[-19,y,roof+.22],[-14,y,roof+.22]],'#a4a58d',.31);
      }
      slab(-7,-2.1,roof+5,2.4,1.45,.55,[light,military[1],dark],.18);
      stroke([[13,0,roof+4],[14.3,0,roof+4]],'#a9ad99',.33);
      oval([7.1,0,roof+3],1.85,1.83,'#4e594d');
      oval([7.5,0,roof+3.1],1.22,1.16,'#81907a');
      stroke([[8,0,roof+3.75],[12.8,0,roof+3.75]],'#b1b6a2',.38);
      stroke([[29,0,roof+4],[29.6,0,roof+4]],'#383f36',.38);
    }else{
      const cab=type==='scout'?2:6;
      slab(cab,-flank+1,roof,11,width-2,4,military,1.5);
      face([[cab+11,-flank+3,roof+1],[cab+11,flank-3,roof+1],
        [cab+9,flank-3,roof+3.6],[cab+9,-flank+3,roof+3.6]],'#33484b');
      if(type==='rocket'){
        for(const y of [-6,-3,0,3,6])stroke([[-17,y,roof+2],[8,y,roof+9]],steel,2.1);
      }
      if(type==='antiair'){
        slab(-9,-5,roof,10,10,4,military);
        for(const y of [-3,3])stroke([[-4,y,roof+4],[22,y,roof+14]],steel,1.8);
      }
      stroke([[cab,flank-.3,roof],[cab+2,flank-.3,roof+3],[cab+8,flank-.3,roof+3]],'#43534b',.6);
      stroke([[cab+1,flank,roof-1],[cab+8,flank,roof-1]],military[2],.53);
      stroke([[cab+6,flank-.8,roof],[cab+6,flank-.8,roof+2.9]],'#9aa18a',.44);
      stroke([[cab+2,flank-.45,roof+.33],[cab+4,flank-.45,roof+.33]],light,.47);
      for(let x=edge+5;x<cab-2;x+=5)oval([x,flank-.22,roof-2.4],.33,.30,steel);
      const cabPaint=metal([cab,0,roof+4],[cab,flank,roof],
        [[0,'#a6aa91'],[.42,'#888f76'],[1,'#515d4a']]);
      face([[cab+1,-flank+3,roof+4],[cab+8,-flank+3,roof+4],
        [cab+8,flank-3,roof+4],[cab+1,flank-3,roof+4]],cabPaint,null);
      stroke([[cab+2,flank-2.8,roof+3.9],[cab+7,flank-2.8,roof+3.9]],'#c0bea5',.36);
      const bumper=edge+length-1;
      stroke([[bumper,flank-2,roof-3],[bumper,-flank+2,roof-3]],'#414a42',.92);
      oval([bumper+.2,flank-3,roof-2.75],.64,.41,'#d1c5a0');
      if(type==='recovery'){
        slab(-18,-6,roof,14,12,2,military,1);
        stroke([[-15,0,roof],[-14,0,roof+12],[4,0,roof+12],[4,0,roof+7]],steel,1.9);
        stroke([[-15,2,roof+2],[-9,2,roof+10]],light,.62);
        stroke([[4,0,roof+7],[3,0,roof+5],[1,0,roof+6]],dark,.72);
        face([[-14,.9,roof+10],[-13,.9,roof+12],[3,.9,roof+12],[1,.9,roof+10]],'#979581');
        oval([-14,1.1,roof+10.8],.62,.64,'#3e4a40');
        for(const y of [-5,-3,-1])stroke([[-17,y,roof+2.05],[-10,y,roof+2.05]],'#586458',.3);
      }
      if(type==='apc'){
        slab(-17,-6,roof,19,12,2,military);
        stroke([[-15,-3,roof+2],[-2,-3,roof+2],[-2,4,roof+2],[-15,4,roof+2],[-15,-3,roof+2]],dark,.55);
        for(const x of [-13,-9,-5])stroke([[x,flank-.4,roof-2],[x+1.5,flank-.4,roof-2]],light,.6);
        face([[-17,flank,roof-2],[-5,flank,roof-2],[-3,flank-.72,roof+1],[-16,flank-.72,roof+1]],'#697661');
        for(const x of [-14,-10,-6])oval([x,flank-.47,roof-.62],.74,.39,'#424f47');
      }
      if(type==='scout'){
        stroke([[-13,-5,roof],[-16,-5,roof+13]],dark,.65);
        oval([-11,flank-1,roof+1],2.55,1.7,dark);
        oval([-11,flank-1,roof+1],1.3,.84,steel);
        stroke([[17,-4,roof-1],[17,4,roof-1]],'#9b9f83',.55);
        for(const x of [-2,0,2])stroke([[x,-4.5,roof+.08],[x,-1,roof+.08]],'#4e604f',.33);
        stroke([[-6,flank-.62,roof-1.05],[1,flank-.62,roof-1.05]],'#a0a68d',.38);
        oval([-12,flank-.58,roof+1.15],.59,.37,'#a9ad96');
      }
      if(type==='rocket'){
        for(const y of [-6,-3,0,3,6])oval([8,y,roof+9],.87,.69,dark);
        stroke([[-10,-7,roof+5],[-10,7,roof+5]],light,.72);
        face([[-16,-6.7,roof+2.95],[6,-6.7,roof+9.42],[6,6.7,roof+9.42],
          [-16,6.7,roof+2.95]],'#68766a',null);
        for(const y of [-6,-3,0,3,6]){
          stroke([[-15,y,roof+3.28],[6.4,y,roof+9.63]],'#9ba898',.47);
          oval([7.65,y,roof+9.1],.74,.48,'#303c37');
        }
      }
      if(type==='antiair'){
        oval([-8,-4,roof+5],2.2,1.1,'#2e3937');
        stroke([[5,-3,roof+7],[5,3,roof+7]],light,.6);
        face([[-11,-4,roof+5],[-7,-4,roof+5],[-6,-4,roof+9],[-11,-4,roof+8]],'#929b83');
        stroke([[-10,-4.3,roof+7.3],[-7,-4.3,roof+7.3]],'#475450',.51);
        for(const y of [-3,3])stroke([[13,y,roof+11.1],[19,y,roof+13.4]],'#b4baab',.33);
      }
    }
    stroke([[edge+6,flank-.5,roof-2],[edge+12,flank-.5,roof-2]],ink,1.25);
  }

  function plane(){
    const [length,span,beam,root,tip]=aircraftModels[type];
    const aft=-length/2,nose=length/2,z=8;
    const wingRoot=aft+length*tip, wingTip=aft+length*root;
    const sweep=type==='heavy'||type==='stealth';
    const colors=sweep?['#777f80','#50595c','#333d40']:air;
    const wingMaterial=metal([wingRoot,-span*.18,z],[wingTip,span*.36,z],
      [[0,sweep?'#818a88':'#b0b9b3'],[.62,colors[0]],[1,colors[1]]]);
    for(const sign of [-1,1]){
      const edge=sign*span/2;
      const wing=[[wingRoot,0,z],[wingTip,edge,z-.6],[wingTip-length*.1,edge,z-.6],
        [aft+length*.14,edge*.43,z],[aft,0,z]];
      face(wing,sign<0?wingMaterial:colors[1]);
      stroke(wing.slice(0,3),colors[0],.55);
      stroke([[wingTip-length*.08,edge*.93,z],[aft+length*.15,edge*.43,z],
        [aft+length*.26,edge*.22,z]],'#465357',.57);
      oval([wingTip-length*.035,edge*.98,z],.76,.45,sign<0?'#a78375':'#9bb49d');
      stroke([[wingRoot-length*.08,edge*.11,z+.05],[wingTip-length*.02,edge*.82,z-.42]],colors[0],.36);
      if(type==='fighter'||type==='strike'||type==='interceptor'){
        stroke([[wingRoot-6,edge*.23,z+.08],[wingRoot-11,edge*.35,z+.03]],'#4c5b5a',.66);
      }else if(sweep){
        stroke([[wingRoot-8,edge*.32,z+.08],[wingTip-3,edge*.77,z-.35]],'#6b7776',.58);
      }
      if(type==='strike'||type==='interceptor'){
        const pod=wingTip+length*.13,y=sign*span*.28;
        stroke([[pod-5,y,z-.85],[pod+5,y,z-.85]],colors[2],1.6);
        stroke([[pod-3,y,z-.25],[pod+4,y,z-.25]],light,.4);
      }
      stroke([[wingTip-length*.05,edge*.88,z],[wingTip-length*.12,edge*.88,z]],ink,1.05);
      const joint=wingTip+length*.12;
      stroke([[joint,edge*.63,z],[joint-2,edge*.61,z],[joint-2,edge*.51,z]],colors[2],.48);
      stroke([[wingRoot-3,edge*.1,z],[wingRoot-7,edge*.23,z],[joint,edge*.63,z]],colors[0],.36);
      if(!sweep && type!=='drone'){
        face([[aft+12,sign*beam*.8,z],[aft,sign*span*.28,z],[aft-1,sign*span*.19,z],[aft+4,0,z]],colors[2]);
        if(['tactical','sewatch','freighter'].includes(type)){
          slab(wingRoot-12,sign*span*.23-2,z-1,14,4,3,air,1);
          const engineY=sign*span*.23;
          oval([wingRoot+2,engineY,z+.7],1.35,.94,'#374448');
          stroke([[wingRoot-8,engineY,z+2],[wingRoot-2,engineY,z+2]],light,.45);
          stroke([[wingRoot-11,engineY-1.2,z+1],[wingRoot-11,engineY+1.2,z+1]],colors[2],.61);
          if(type!=='tactical'){
            stroke([[wingRoot+3,engineY-3.4,z+.8],[wingRoot+3,engineY+3.4,z+.8]],'#465653',.65);
          }
        }
      }
    }
    const w=Math.max(1,beam/2);
    face([[aft,0,z],[aft+9,-w,z],[nose-10,-w,z],[nose,0,z],[nose-10,w,z],[aft+4,w,z],[aft+9,0,z+3]],colors[2]);
    face([[aft,0,z],[aft+13,-w*.64,z+3],[nose-10,-w*.7,z+4],[nose,0,z],
      [nose-10,w*.65,z+3],[aft+9,w*.48,z+3]],colors[0]);
    stroke([[aft+10,0,z+3],[nose-10,0,z+4],[nose,0,z]],light,.45);
    if(type!=='drone'){
      face([[nose-19,-w*.48,z+4],[nose-11,-w*.5,z+4],[nose-7,0,z+3],
        [nose-12,w*.48,z+4],[nose-19,w*.28,z+4]],'#31474e');
      stroke([[nose-17,-w*.28,z+4.25],[nose-12,-w*.29,z+4.25]],'#a2b6b7',.53);
      if(w>=3)stroke([[nose-14,-w*.32,z+4.33],[nose-15,w*.34,z+4.3]],'#5d747a',.48);
    }else oval([nose-9,0,z+4],1.5,1.2,'#344c50');
    if(type==='fighter'||type==='interceptor'){
      for(const y of [-w*.64,w*.64])stroke([[aft+3,y,z+.6],[aft+11,y,z+1.6]],'#4f5e62',1.15);
      const inlet=type==='interceptor'?nose-24:nose-20;
      face([[inlet,-w*.75,z+2.55],[inlet+4,-w*.72,z+2.55],
        [inlet+3,-w*.25,z+2.85],[inlet-.5,-w*.25,z+2.8]],'#34464b',null);
    }else if(type==='stealth'||type==='heavy'){
      for(const sign of [-1,1]){
        stroke([[wingRoot-4,sign*3,z+1],[wingRoot-13,sign*7,z],[wingRoot-15,sign*11,z]],'#333e42',.78);
        const split=type==='heavy'?wingRoot-10:wingRoot-3;
        stroke([[split,sign*2,z+.7],[split-4,sign*6,z+.14],[split-9,sign*8,z+.13]],'#a1a79b',.34);
      }
    }else if(type==='freighter'||type==='sewatch'){
      const lineY=w*.68;
      stroke([[nose-27,lineY,z+2],[nose-22,lineY,z+2],[nose-22,lineY,z+.6]],'#53656b',.58);
      if(type==='sewatch')oval([nose-23,0,z+3.9],2.35,1.22,'#87968f');
      if(type==='sewatch'){
        oval([nose-25,w*.27,z+4.1],1.5,.63,'#b2bab0');
      }else{
        for(const x of [nose-27,nose-24,nose-21])oval([x,w*.47,z+3],.53,.33,'#48595c');
        stroke([[aft+13,w*.51,z+2.6],[aft+20,w*.55,z+2.8]],'#c0c5b6',.5);
      }
    }else if(type==='drone'){
      oval([nose-10,w*.42,z+2],1.3,.9,'#242f35');
      stroke([[aft+5,0,z+2],[aft+11,0,z+2]],light,.6);
      oval([nose-12,w*.44,z+2.3],1.15,.74,'#849989');
      oval([nose-11.75,w*.44,z+2.4],.6,.44,'#2d464b');
    }else{
      stroke([[wingRoot-8,w*.55,z+2],[wingRoot+4,w*.55,z+2]],'#515e62',.8);
      if(type==='tactical'){
        for(const x of [wingRoot-7,wingRoot-4,wingRoot-1])
          stroke([[x,-w*.41,z+3.2],[x,w*.37,z+3.2]],'#708381',.46);
      }
    }
    if(!sweep && type!=='drone'){
      face([[aft,0,z],[aft,0,z+10],[aft+5,0,z+9],[aft+15,0,z+2]],colors[1]);
    }
  }

  function helicopter(){
    const attack=type==='helicopter', tandem=type==='airlift';
    const width=attack?8:13;
    const rear=attack?-8:-18, near=width/2;
    const roof=attack?14:17;
    if(!tandem){
      const tailFinish=metal([-19,0,14],[-19,1,10],[[0,'#a0a79f'],[.48,'#6f7b77'],[1,'#414d4d']]);
      contour([rear+3,near*.6,8],[
        [[-16,near*.3,10],[-25,1.6,12]],
        [[-28,1.6,13],[-26,0,15]],
        [[-17,-1,14],[rear+4,-near*.4,13]],
        [[rear+5,near*.6,11],[rear+3,near*.6,8]]
      ],tailFinish);
      face([[-26,1,13],[-29,1,21],[-25,1,20],[-20,1,13]],air[1]);
      stroke([[-28,1.2,19],[-25,1.2,18]],ink,.95);
      stroke([[-25,-3,16],[-25,4,16]],dark,.55);
      oval([-25,1.1,16],.75,.64,light);
    }
    const skin=metal([5,0,roof],[5,near,7],
      [[0,'#a5aca5'],[.25,'#818d88'],[.65,'#556366'],[1,'#333c3f']]);
    contour([rear,0,10],[
      [[rear-2,-near,roof-1],[rear+8,-near*.85,roof]],
      [[13,-near*.82,roof+1],[20,-near*.50,roof-1]],
      [[26,0,roof-3],[24,near*.3,9]],
      [[20,near*.95,6],[12,near,7]],
      [[rear+3,near,7],[rear,0,10]]
    ],skin);
    contour([22,near*.3,10],[
      [[19,near*.9,11],[13,near*.84,roof-.7]],
      [[14,0,roof+2],[18,-near*.45,roof]],
      [[23,-near*.36,roof-1],[22,near*.3,10]]
    ],'#2b434b');
    stroke([[17,-near*.34,roof],[15,near*.25,roof],[16,near*.72,roof-1.6]],'#8faaa8',.56);
    stroke([[19,near*.59,11],[12,near*.89,9],[rear+4,near*.82,8.7]],'#35464a',.62);
    stroke([[rear+4,near*.77,9.4],[rear+9,near*.94,9.5],[rear+12,near*.95,9.5]],'#9aa59c',.39);
    for(let x=rear+7;x<rear+15;x+=2){
      stroke([[x,near*.86,11.9],[x+.5,near*.9,10.7]],'#4a595a',.46);
    }
    stroke([[10,near*.91,10.1],[10,near*.85,12.1]],'#485759',.48);
    if(attack){
      contour([-6,near*.84,11],[
        [[-6,near*.88,15],[1,near*.9,15.5]],
        [[7,near*.95,15.4],[8,near,12.3]],
        [[2,near*1.16,11],[-6,near*.84,11]]
      ],'#717c75');
      stroke([[-4,near,13],[-1,near,13]],dark,1);
      stroke([[1,near*.87,14.8],[4,near*.9,14.8],[6,near*.91,13.7]],light,.55);
      oval([20,near*.47,8.45],1.07,.64,'#273439');
      for(const x of [-3,-2.3,-1.6,-.9]){
        stroke([[x,near*.95,13.6],[x+.25,near,12.8]],'#394743',.26);
      }
      stroke([[rear+1,near*.64,9.5],[-1,near*.97,9.05],[6,near,8.65]],'#9ba9a2',.31);
      stroke([[14.5,near*.68,roof-.6],[18,near*.78,11.5]],'#7c9598',.34);
      stroke([[-18,2.35,11.4],[-18,1.7,13.7]],'#414f4c',.25);
      stroke([[-24,1.75,13.2],[-22,1.6,14.1]],'#a7b1a6',.27);
      oval([19,near*.69,9.55],.36,.26,'#b3a78f');
      const nacelle=metal([-1,near,16],[-1,near*1.55,10.5],
        [[0,'#abafa1'],[.32,'#838f84'],[.7,'#596964'],[1,'#354341']]);
      contour([-9,near*.88,11],[
        [[-9,near,14.2],[-4,near,15.6]],
        [[0,near,16.6],[6,near*.86,14.9]],
        [[6.5,near*1.51,11.5],[2,near*1.43,10.8]],
        [[-5,near*1.41,10.2],[-9,near*.88,11]]
      ],nacelle);
      contour([-8.4,near*1.13,12],[
        [[-6.8,near*1.43,11.8],[-5.8,near*1.29,13.1]],
        [[-6.9,near*1.12,13.8],[-8.4,near*1.13,12]]
      ],'#303e3f');
      for(let x=-3;x<=1;x+=.8)stroke([[x,near*1.27,13.4],[x+.2,near*1.38,12.3]],'#445652',.31);
      stroke([[1.5,near*1.2,13.65],[5,near*1.05,13.7]],'#b4bdb0',.39);
      // Curved glazing includes a broad reflection and two separate panes.
      contour([14.1,near*.65,roof-.4],[
        [[15.8,near*.71,roof+.45],[17.4,near*.4,roof+.68]],
        [[19.9,near*.37,roof-.5],[20.9,near*.53,roof-1.7]],
        [[18.8,near*.54,roof-.9],[17,near*.58,roof-.2]],
        [[15.6,near*.62,roof+.13],[14.1,near*.65,roof-.4]]
      ],'#819f9e');
      stroke([[17,-near*.33,roof],[16.7,near*.29,roof],[17.4,near*.74,roof-1.65]],'#4f6767',.55);
    }else{
      stroke([[-7,near*.94,8.8],[-7,near*.91,13],[3,near*.91,13],[3,near*.94,9]],'#465650',.65);
      if(tandem){
        for(const x of [-10,-5,0,5,10])oval([x,near*.88,12],.84,.66,'#2c4248');
        for(const x of [-10,-5,0,5,10])stroke([[x-.45,near*.91,12.45],[x+.25,near*.91,12.45]],'#9eaaa2',.34);
        stroke([[-16,near*.63,10],[-14,near*.86,8.66],[-10,near*.92,7.9]],'#a9b4a6',.48);
        slab(-15,-2.4,roof-1,6,4.8,3.55,air,1);
      }else{
        stroke([[-3,near*1.01,9.5],[-3,near*1.01,6],[0,near*1.01,5.6]],'#b39b78',.67);
        face([[-7,near*.93,12.9],[-1,near*.97,12.85],[-1,near,10.4],[-7,near,10.38]],'#516a70',null);
        stroke([[-6.5,near*.95,12.7],[-2,near*.98,12.64]],'#a0b1ac',.39);
        stroke([[-5,near*1.02,7],[6,near*1.02,7]],'#777e68',.55);
      }
    }
    for(const y of [-width*.45,width*.45]){
      stroke([[0,y,6],[16,y,6]],dark,1.35);
      stroke([[4,y,6],[6,y,9]],steel,.75);
      if(attack)slab(0,y-2,8,11,4,2,air,0);
    }
    if(type==='rescue'){
      stroke([[3,width/2,13],[9,width/2,13]],'#b28c73',1.4);
      stroke([[6,width/2,11],[6,width/2,15]],'#b28c73',1.4);
    }else stroke([[6,width/2,11],[11,width/2,11]],ink,1.3);
    for(const x of tandem?[-14,16]:[2]){
      const span=tandem?16:24;
      stroke([[x,0,15],[x,0,21]],steel,1.3);
      face([[x-span,-2,21],[x+span,0,21],[x+span,1.5,21],[x-span,-.7,21]],dark);
      face([[x-6,-span,21],[x+7,span,21],[x+5,span,21],[x-8,-span,21]],steel);
      stroke([[x-span,-1.8,21],[x-4,-.75,21]],'#939c96',.68);
      stroke([[x+4,.2,21],[x+span,.2,21]],'#939c96',.68);
      oval([x,0,21],1.4,.8,light);
      stroke([[x-3,0,20.5],[x+3,0,20.5]],'#4a5752',.52);
      oval([x,0,21.2],.62,.41,dark);
    }
  }

  function ship(){
    const [length,width,height]=shipModels[type];
    const bow=length/2,stern=-bow,edge=width/2;
    const blunt=type==='landing'||type==='carrier';
    const deck=[[stern,-edge*.8,height],[bow-11,-edge,height],[bow,blunt?-edge*.62:0,height],
      ...(blunt?[[bow,edge*.62,height]]:[]),[bow-11,edge,height],[stern,edge*.8,height]];
    const fore=blunt?3:2;
    const topside=metal([0,edge,height],[0,edge*.8,0],
      [[0,'#a1aaa5'],[.21,'#788784'],[.76,'#485b60'],[1,'#343f42']]);
    const bowEdge=blunt?edge*.62:0;
    contour([bow,bowEdge,height],[
      [[bow-7,edge,height],[bow-15,edge,height]],
      [[stern*.5,edge,height],[stern,edge*.8,height]],
      [[stern,edge*.75,height*.4],[stern+3,edge*.63,0]],
      [[0,edge*.81,0],[bow-12,edge*.71,0]],
      [[bow-3,edge*.51,0],[bow,bowEdge,height]]
    ],topside);
    contour([stern,-edge*.8,height],[
      [[bow-16,-edge*1.12,height],[bow,blunt?-bowEdge:0,height]],
      [[bow+.8,0,height],[bow,bowEdge,height]],
      [[bow-13,edge*1.14,height],[stern,edge*.8,height]],
      [[stern-1,0,height],[stern,-edge*.8,height]]
    ],type==='submarine'?'#858e89':'#aab4b0');
    stroke(deck.slice(fore),'#bcc4b7',.54);
    stroke([[stern+4,edge*.72,1.3],[0,edge*.81,1.3],[bow-14,edge*.73,1.35],
      [bow-6,edge*.56,2.4]],'#776350',.62);
    stroke([[stern+5,edge*.72,2.5],[stern+15,edge*.82,2.5],
      [bow-17,edge*.87,2.5]],'#8b9993',.36);
    for(const x of [stern+8,0,bow-13]){
      stroke([[x,edge*.87,height-1.25],[x+1.25,edge*.87,height-1.25]],'#44595d',.45);
    }
    if(type!=='submarine'){
      for(let x=stern+4;x<bow-11;x+=5){
        stroke([[x,edge*.83,height],[x,edge*.83,height+1.15]],'#556360',.45);
      }
      stroke([[stern+4,edge*.83,height+1.15],[bow-12,edge*.83,height+1.15]],'#b2b8ab',.39);
    }
    if(type==='carrier'){
      face([[stern,-edge,height],[bow-1,-edge*.7,height],[bow,edge*.6,height],[stern,edge,height]],'#58645f');
      for(let x=stern+4;x<bow-5;x+=6)stroke([[x,-1,height],[x+3,-1,height]],'#c7c3aa',.65);
      stroke([[stern+3,edge*.62,height],[bow-4,edge*.62,height]],'#a1a08c',.55);
      for(const x of [stern+7,bow-9]){
        oval([x,edge*.17,height+.13],.62,.35,'#c4be9a');
        stroke([[x,-edge*.48,height],[x,edge*.51,height]],'#c4beb0',.49);
        stroke([[x+1.6,-edge*.48,height],[x+1.6,edge*.51,height]],'#c4beb0',.49);
      }
    }
    const house=type==='landing'?stern+4:type==='carrier'?-7:-11;
    const houseWidth=type==='carrier'?5:width*.6;
    const houseY=type==='carrier'?-edge:-houseWidth/2;
    const towerHeight=type==='submarine'?4:type==='destroyer'?8:6;
    slab(house,houseY,height,13,houseWidth,towerHeight,naval,1.2);
    stroke([[house+12,houseY+1,height+towerHeight-1],[house+12,houseY+houseWidth-1,height+towerHeight-1]],'#364b55',1);
    for(let y=houseY+2.4;y<houseY+houseWidth-1;y+=1.75){
      stroke([[house+12,y,height+towerHeight-1.6],[house+12,y,height+towerHeight-.5]],'#829794',.43);
    }
    if(type!=='submarine'){
      stroke([[house+3,houseY+houseWidth*.68,height+towerHeight+.05],
        [house+8,houseY+houseWidth*.68,height+towerHeight+.05]],'#c1c8bd',.5);
    }
    if(type!=='landing'){
      stroke([[house+4,houseY+houseWidth/2,height+towerHeight],[house+4,houseY+houseWidth/2,height+towerHeight+7]],steel,.85);
    }
    if(type==='patrol'||type==='destroyer'){
      slab(bow-15,-2,height,6,4,2.5,naval);
      stroke([[bow-11,0,height+2],[bow-5,0,height+2]],dark,1);
    }
    if(type==='landing'){
      stroke([[bow-4,-edge*.52,height],[bow-4,edge*.52,height]],steel,1.35);
      stroke([[stern+18,-edge*.58,height],[bow-5,-edge*.58,height]],naval[2],.55);
      stroke([[stern+18,edge*.58,height],[bow-5,edge*.58,height]],naval[2],.55);
    }
    stroke([[stern+5,edge*.75,height-2],[stern+10,edge*.78,height-2]],ink,1.15);
    if(type==='patrol'){
      oval([stern+6,0,height+.45],2.35,1.4,'#73776c');
      stroke([[stern+4,0,height+.55],[stern+8,0,height+.55]],light,.54);
      for(const y of [-edge*.48,edge*.48]){
        stroke([[stern+9,y,height+.12],[stern+14,y,height+.12]],'#627970',.33);
        oval([bow-9,y*.6,height+.1],.44,.25,'#425154');
      }
      stroke([[house+1,houseY+1,height+towerHeight+.12],
        [house+10,houseY+1,height+towerHeight+.12]],'#c1c8bd',.32);
      for(const x of [house+3,house+5,house+7]){
        stroke([[x,houseY+houseWidth+.08,height+towerHeight-2.4],
          [x+1,houseY+houseWidth+.08,height+towerHeight-2.4]],'#334b53',.53);
      }
      stroke([[bow-10,edge*.53,height-.43],[bow-6,edge*.35,height-.65]],'#d2d2ba',.29);
      const roof=height+towerHeight;
      const cabinGlass=metal([0,houseY+houseWidth,roof],[0,houseY+houseWidth,roof-3.5],
        [[0,'#8caaa9'],[.42,'#48686d'],[1,'#293b44']]);
      face([[house+2,houseY+houseWidth-.04,roof-.9],[house+11,houseY+houseWidth-.04,roof-.9],
        [house+12,houseY+houseWidth+.05,roof-3.1],[house+2,houseY+houseWidth+.05,roof-3.1]],cabinGlass,null);
      for(const x of [house+4,house+7,house+10]){
        stroke([[x,houseY+houseWidth-.05,roof-.9],[x+.3,houseY+houseWidth+.08,roof-3.15]],'#acb7a9',.4);
      }
      slab(stern+5,-edge*.49,height,5.7,edge*.98,1.3,['#a49d82','#7c8374','#58695e'],.46);
      for(const y of [-edge*.39,edge*.39]){
        stroke([[stern+5,y,height+1.35],[stern+10.3,y,height+1.35]],'#c6c2ab',.35);
      }
      contour([bow-12,edge*.72,height-1],[
        [[bow-7,edge*.61,height-.6],[bow-1,edge*.16,height-.5]],
        [[bow-8,edge*.48,height-1.55],[bow-12,edge*.68,height-1.75]],
        [[bow-13,edge*.69,height-1.5],[bow-12,edge*.72,height-1]]
      ],'#a9b6ae');
    }
    if(type==='submarine'){
      stroke([[bow-13,-edge*.51,height],[bow-13,edge*.51,height]],'#4d6265',.52);
      oval([bow-10,0,height+.1],1.45,.85,'#536467');
      stroke([[house+4,0,height+towerHeight+5],[house+7,0,height+towerHeight+5]],light,.48);
      const shell=metal([0,-edge*.3,height],[0,edge*.76,height-2],
        [[0,'#a5aba2'],[.44,'#747f7b'],[1,'#465b5f']]);
      contour([stern+4,0,height+.12],[
        [[stern+12,-edge*.58,height+.08],[bow-4,0,height+.09]],
        [[bow-13,edge*.63,height+.1],[stern+4,0,height+.12]]
      ],shell);
      slab(house+1,houseY+.72,height+.25,8.6,houseWidth-1.2,towerHeight-.4,naval,.73);
    }
    if(type==='destroyer'){
      for(const x of [house+15,house+18,house+21]){
        stroke([[x,-2,height+.2],[x,2,height+.2]],'#566769',.72);
      }
      stroke([[house+1,-1,height+towerHeight+4],[house+7,0,height+towerHeight+4]],light,.56);
      slab(house+11,-2.5,height,4.7,5,1.7,naval,.55);
      for(const y of [-1.45,0,1.45])oval([house+13,y,height+1.75],.43,.31,'#455853');
      stroke([[bow-9,edge*.41,height+.07],[bow-5,edge*.24,height+.07]],'#c6cac0',.38);
    }
    if(type==='landing'){
      for(const y of [-edge*.34,0,edge*.34]){
        stroke([[bow-4,y,height],[bow-.5,y,height-.6]],'#687c7c',.49);
        stroke([[bow-3.5,y+.52,height-.02],[bow-1.2,y+.52,height-.36]],'#c0c5b1',.3);
      }
    }
  }

  function crew(){
    const kneel=type==='mortar', x=kneel?-9:-4;
    const hip=kneel?8:14;
    const frontKnee=x+(kneel?6:4);
    const frontFoot=x+(kneel?4:2.5);
    const knee=kneel?5.5:7;
    const rearKnee=x-(kneel?1.5:4);
    const rearFoot=x-(kneel?7:6);

    // Separating the near and far trouser legs makes the stance readable.
    stroke([[x-2,-2,hip],[rearKnee,-2.5,knee],[rearFoot,-2.5,2]],'#344237',3.55);
    stroke([[x-2.2,-2,hip-.4],[rearKnee-.5,-2.4,knee+.4],[rearFoot-.6,-2.4,3]],'#66745d',1.3);
    stroke([[rearFoot-1.1,-2.5,1.3],[rearFoot+2.6,-2.5,1.17]],'#303a33',2.05);
    const trousers=metal([x+1,2,hip],[frontFoot,3,1],
      [[0,'#899273'],[.41,'#737f62'],[.59,'#434f41'],[.72,'#69765e'],[1,'#414d3d']]);
    contour([x-1.2,2,hip],[
      [[x+2.2,2.75,hip+.28],[x+3.75,3,hip-.8]],
      [[frontKnee+2.6,3,knee+2],[frontKnee+1.5,3,knee-.65]],
      [[frontFoot+1.65,3,2.8],[frontFoot+.95,3,1.25]],
      [[frontFoot-.6,3,.8],[frontFoot-1.65,3,1.7]],
      [[frontFoot-1.65,3,4],[frontKnee-1.6,3,knee-.25]],
      [[x+.6,3,hip-2.3],[x-1.2,2,hip]]
    ],trousers);
    stroke([[x+1.6,3.05,hip-.85],[frontKnee+.65,3.05,knee+1.6]],'#a2a88a',.65);
    stroke([[frontKnee-1,3.1,knee+.25],[frontKnee+1.1,3.1,knee-.15]],'#3d4a3e',.58);
    stroke([[frontKnee-.3,3.1,knee-.85],[frontFoot-.4,3.1,2.45]],'#9da385',.55);
    stroke([[frontFoot-.7,3.1,1.75],[frontFoot+2.5,3.1,1.25]],'#333b35',2.15);
    stroke([[frontFoot+1,3.32,1.7],[frontFoot+2.5,3.32,1.4]],'#87907f',.44);

    slab(x-4,-3,hip,7,6,9,military,1);
    slab(x-6,-2,hip+2,3,5,6,military,0);
    const helmet=hip+13.2;
    oval([x+.86,1.03,helmet-2.1],2.16,2.09,'#a58061');
    oval([x+1.65,1.45,helmet-2.02],1.15,1.1,'#c5a083');
    const shell=metal([x,-.1,helmet+3.7],[x,1.5,helmet-.5],
      [[0,'#b0b498'],[.38,'#869578'],[.82,'#53664e'],[1,'#36473c']]);
    contour([x-3.35,1.45,helmet-.12],[
      [[x-4.2,1.25,helmet+2.25],[x-1.8,1.03,helmet+3.6]],
      [[x+1,1.02,helmet+4.6],[x+3.15,1.1,helmet+2.3]],
      [[x+3.85,1.3,helmet+1.6],[x+4,1.5,helmet+.8]],
      [[x+1.1,1.62,helmet+.42],[x-.3,1.6,helmet+.26]],
      [[x-1.6,1.6,helmet-1.08],[x-3.35,1.45,helmet-.12]]
    ],shell);
    stroke([[x-3.2,1.5,helmet-.15],[x-.8,1.61,helmet+.01],
      [x+1.15,1.7,helmet+.59],[x+4.1,1.68,helmet+.7]],'#273c32',.72);
    stroke([[x-1.5,1.61,helmet-.15],[x-.5,1.62,helmet-2.7],
      [x+1.7,1.6,helmet-3.23]],'#3f4b3a',.5);
    stroke([[x+1.2,1.74,helmet-.13],[x+2.4,1.74,helmet-.19]],'#715d46',.46);
    stroke([[x,3,hip+7],[x+4,4,hip+5],[x+8,2,hip+6]],military[0],2.1);
    stroke([[x,3,hip+8],[x+2,4,hip+7]],ink,1.15);
    stroke([[x-3,2,hip+8],[x-1,3,hip+2],[x+2,3,hip+1]],'#a0a28d',.54);
    for(const pouch of [x-2,x,x+2])stroke([[pouch,3.2,hip+1],[pouch,3.2,hip+3.1]],'#4e5946',.65);
    stroke([[x-4,1,hip+7],[x-3,2,hip+6],[x-4,2,hip+3]],'#4a5446',.53);
    const fabric=metal([x,0,hip+9],[x,3,hip],
      [[0,'#a3a58b'],[.28,'#828970'],[1,'#4a5947']]);
    face([[x-2,3.15,hip+8],[x+1.75,3.15,hip+7],[x+1.25,3.25,hip+3.5],
      [x-2,3.26,hip+3.5]],fabric,null);
    stroke([[x-1.4,3.32,hip+7.4],[x-.5,3.32,hip+4]],'#b5ad8e',.39);
    if(kneel){
      slab(5,1,0,8,6,1,military,0);
      stroke([[9,3,1],[17,3,19]],steel,2.25);
      stroke([[11,3,2],[12,6,12]],dark,1);
      stroke([[14,3,14],[15,3,16]],light,.8);
      stroke([[8,5,1],[12,5,1]],light,.45);
      oval([17,3,19.05],.89,.66,'#a1aca0');
      oval([17.17,3,19.1],.48,.4,'#303b36');
    }else if(type==='engineer'){
      slab(4,3,0,11,7,6,military,1);
      stroke([[6,4,6],[11,4,6]],ink,.95);
      stroke([[6,9,4.6],[10,9,4.6]],light,.62);
      stroke([[8,5,6.2],[8,7,6.2],[11,7,6.2],[11,5,6.2]],dark,.52);
      for(const x of [5.5,12.5])stroke([[x,9.1,1],[x,9.1,5.2]],'#9da488',.47);
    }else{
      const launcher=type==='antitank';
      const hold=hip+(launcher?10:7);
      stroke([[x-3,-1,hold],[x+(launcher?23:16),1,hold+1]],dark,launcher?2.65:1.45);
      stroke([[x+4,0,hold+.5],[x+13,0,hold+1]],steel,.6);
      if(launcher)stroke([[x+18,1,hold+1],[x+20,1,hold+1]],light,1.45);
      else stroke([[x+5,1,hold],[x+6,1,hold-2]],dark,.92);
      if(launcher){
        oval([x+22.8,1,hold+1],.63,.7,'#a3a690');
        oval([x+23.1,1,hold+1],.35,.42,'#333e36');
      }else stroke([[x+2,1,hold+.67],[x+5,1,hold+.67]],'#a4ad99',.36);
    }
  }

  function dragon(){
    const bone='#c5b08b', edge='#342b2a';
    function fill(path,color,outline=edge){
      const shape=new Path2D(path);
      ctx.fillStyle=color;
      ctx.fill(shape);
      if(outline){
        ctx.lineJoin='round';
        ctx.lineWidth=.43;
        ctx.strokeStyle=outline;
        ctx.stroke(shape);
      }
    }
    function line(path,color,width){
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.lineCap='round';
      ctx.lineJoin='round';
      ctx.stroke(new Path2D(path));
    }
    function tint(x,y,toX,toY,colors){
      const gradient=ctx.createLinearGradient(x,y,toX,toY);
      colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
      return gradient;
    }
    function grain(path,[left,top,right,bottom],lights,shadows,scales){
      ctx.save();
      ctx.clip(new Path2D(path));
      for(let row=0,y=top;y<bottom;row++,y+=scales ? .71 : .56){
        for(let col=0,x=left;x<right;col++,x+=scales ? .89 : .67){
          const speck=(row*97+col*59+row*col*13)%31;
          if(speck<5)continue;
          const px=x+(row%2)*.38+(speck%3)*.085;
          const py=y+(speck%5)*.068;
          if(scales){
            fill(`M${px} ${py} q.22 -.22 .52 -.1 l-.13 .29 -.31 .11 Z`,shadows,null);
            line(`M${px+.04} ${py-.02} l.27 -.09`,lights,.14);
          }else{
            ctx.fillStyle=speck%3===0?shadows:lights;
            ctx.fillRect(px,py,speck%4===0?.24:.13,.13);
          }
        }
      }
      ctx.restore();
    }
    const hide=tint(27,14,40,44,['#b0a080','#817258','#453b33']);
    const sail=tint(15,8,36,34,['#ac7961','#77504a','#443135']);
    const farSail=tint(48,7,41,34,['#8e675b','#654749','#3a3034']);
    const horn=tint(26,5,35,17,['#ddc9a3','#aa9270','#625340']);

    // Keep both wing membranes visible, with the right wing foreshortened.
    const rightWing='M37 29 Q43 16 58 6 Q55 12 56 17 Q57 20 61 22 Q53 21 50 25 L53 31 Q46 28 43 31 L44 35 Z';
    fill(rightWing,farSail);
    grain(rightWing,[37,7,61,35],'#d3ad8758','#3928315d',false);
    line('M37 31 Q45 15 58 6 M49 15 Q53 19 61 22 M45 20 Q48 24 53 31 M42 26 L44 35','#4b3636',1.05);
    line('M40 26 Q47 13 57 7 M49 16 Q53 19 58 21 M46 22 Q48 25 51 29','#ab8770',.59);

    const leftWing='M29 30 Q22 18 5 5 Q9 13 8 17 Q7 20 2 23 Q12 21 15 25 Q17 28 12 34 Q21 30 24 33 L23 38 Q28 35 31 34 Z';
    fill(leftWing,sail);
    fill('M6 7 Q16 14 23 24 L28 32 Q23 30 20 29 Q16 24 12 21 L6 22 Q12 16 6 7Z','#92604f',null);
    grain(leftWing,[3,7,31,38],'#d9ac885f','#41262b58',false);
    line('M30 33 Q21 16 5 5 M16 16 Q13 20 2 23 M20 21 Q18 27 12 34 M25 28 Q25 33 23 38','#4e3836',1.18);
    line('M28 30 Q20 16 6 6 M16 17 Q14 20 6 22 M21 22 Q19 27 15 31 M26 29 L24 35','#bd9679',.63);
    line('M9 11 Q12 16 10 19 M19 21 Q19 24 17 26 M23 25 Q23 29 22 31 M54 12 Q54 16 55 18','#d2a48080',.37);
    fill('M6 7 Q2.4 6.9 2 2.5 L7.8 6 Z M57 8 Q60 6.5 61 3.5 L56 7 Z',horn);

    // Slim the anatomy around the chest axis while keeping the wings spread.
    ctx.save();
    ctx.translate(33,0);
    ctx.scale(.79,1);
    ctx.translate(-33,0);

    // Tuck the tail behind the hips and curl its tip above the feet.
    ctx.save();
    ctx.translate(33,39);
    ctx.scale(.78,.77);
    ctx.translate(-33,-39);
    const tail='M33 37 Q43 38 47 43 Q52 47 57 43 Q60 41 60 38 Q63 44 58 48 Q51 53 45 48 Q40 44 32 44 Z';
    fill(tail,hide);
    grain(tail,[33,38,61,50],'#ceae8160','#43372d60',true);
    line('M41 41 Q46 42 50 46 Q56 49 59 43','#aa9070',.73);
    fill('M58.5 43 L58 39 L61 35.8 L61.8 40.1 L60.5 43 Z',horn);
    line('M49 44 L48 46.5 M52 46 L52 49 M56 46 L57 48','#4d3d32',.55);

    ctx.restore();

    const farLeg='M35 34 Q41 33 43 38 L41 44 L41.5 47 L45.4 48 L45 50 L37 50 L35 47 L36 43 L33 39Z';
    const nearLeg='M25 33 Q31 32 32 38 Q32 42 28 45 L27.5 48 L30.5 49 L30 51 L21 51 L20 48 L23 43 Q21 39 25 33Z';
    fill(farLeg,tint(35,33,44,51,['#998469','#605145','#403630']));
    grain(farLeg,[34,34,46,50],'#bea7806a','#47372c66',true);
    fill(nearLeg,hide);
    grain(nearLeg,[20,33,32,51],'#cdb28b75','#43352d66',true);
    line('M25 36 Q29 35 28.5 39 L24 46 L23 48 M39 37 Q42 38 39 43 L39 47','#b49a7c',.65);
    fill('M22 49 L24 48.7 L23 51.4 L21 51.4Z M26 49 L28 49 L28 51.3 L26 51.4Z M28 49 L30 49 L31.2 51.2 L29.2 51.4Z M38 48.6 L40 48.4 L40 50.4 L38 50.5Z M41.5 48.4 L43.5 48.4 L45 50.4 L42.6 50.5Z',bone);

    // The neck arcs out of the shoulders and narrows before the jaw.
    const torso='M25 35 Q24 29 28 26 Q31 23 30 19 Q30 15 34 12 L39 13 Q35 17 36.5 21 Q36 24 38 27 Q41 31 39 35 Q36 41 31 42 Q26 41 25 35Z';
    fill(torso,hide);
    grain(torso,[24,12,41,42],'#d5b28b68','#40342964',true);
    const belly='M35.5 15 L38.2 15.6 Q35.8 20 37 24 Q39.1 27 37.8 32 Q36.7 37 33.2 39 Q30 38 30.6 34 Q33 30 33.6 25 Q34.4 21 33.8 18Z';
    fill(belly,tint(35,16,34,40,['#ceba93','#a08a66','#605044']));
    grain(belly,[30,16,39,39],'#dbc39a75','#5644365c',false);
    line('M34.1 19.8 Q35.1 20.5 36.5 20.2 M34 22.2 Q35.2 23 36.7 22.6 M33.6 24.6 Q35.1 25.6 37.2 25.1 M33 27.5 Q35.1 28.6 38 27.8 M32.1 30.4 Q34.4 31.7 37.8 30.7 M31 33.7 Q33.7 35 36.6 34.1 M30.9 36.4 Q33 37.25 34.9 36.7','#685341',.55);
    for(const [x,y] of [[31,17],[30,20],[30,23],[28.5,26]]){
      fill(`M${x} ${y} l-2.9 -2.2 1.2 3.4Z`,horn);
    }

    const leftArm='M27 25 Q30 25 30 28 L27.7 31.5 L28.5 34 L26 36 L23.5 34 L23.4 31Z';
    const rightArm='M38 25 Q41 24 42 27 L43.5 30 L41 34 L38.6 33 L40 30 L37.8 28Z';
    fill(leftArm,hide);
    fill(rightArm,tint(38,25,43,34,['#a18b6c','#675543','#514137']));
    grain(leftArm,[23,25,30,36],'#d4b78b7d','#40352960',true);
    line('M27 26 L24.8 31 L25.8 33 M39 26 L41.7 30 L40.5 32','#bd9f7c',.6);
    fill('M24.6 33 L25.9 34.5 L24.6 36.5 L23.9 35.7Z M26.5 33.6 L28 34.4 L27 36.8 L26 36.6Z M39 32 L40 33.5 L38.5 35 L38 34Z M41 31.8 L42 33 L41 35 L40.2 34.3Z',bone);

    // A long forehead and low skull continue the line of the narrow neck.
    ctx.save();
    ctx.translate(35,21);
    ctx.scale(1.05,.72);
    ctx.translate(-32,-24);
    fill('M29 14 Q24 11 22 5 Q25 8 29.8 10.2 L32 13 Z M35.8 12.6 Q39 9.8 38.8 5.6 Q42 8 39.8 12.5 L38 14.4Z',horn);
    line('M23.8 7.9 Q26.4 10.5 29.8 12.2 M39.6 7.9 Q39.8 10.5 38.1 12.8','#e2c49c',.57);
    line('M25.1 9.6 L26.2 9.2 M27.2 11.4 L28.4 10.7 M39 10.4 L40.1 10.7','#77604e',.48);
    const skull='M27.8 15.5 L29.6 12.9 L33 11.6 L36.5 12 L39 14 L40 17 L39.5 21 L37 23 L33 23.5 L30.1 21.6 L28 19.3 Z';
    fill(skull,tint(29,12,38,23,['#b6a384','#92765a','#58463a']));
    fill('M29 13 L31.2 11.8 L33 10.4 L34.7 10.9 L36.6 12.8 L34.3 13.7 L32.5 12.8 L30.8 14Z','#b39a77',null);
    fill('M27.4 17.2 L29.3 17.4 L30.6 19 L30 20.7 L28.3 19.6Z M38.6 16.9 L39.8 16.4 L39.3 20.1 L38.2 21.1 L37.7 19.4Z','#6c523f',null);
    grain(skull,[27,12,40,23],'#e0ba8d72','#5140356c',true);
    fill('M29 14.6 L32.2 14.4 L34 16.8 L30.6 16.95 Z M35.7 16.5 L36.7 14.65 L39 15.1 L38.8 16.8 Z','#352824',null);
    fill('M29.8 15.2 L32.1 15.5 L33 16.35 L31.2 16.05 Z M36.3 16.35 L37 15.45 L38.55 15.25 L38 16.05 Z','#f0ba64',null);
    line('M31.4 15.52 L31.48 16.2 M37.65 15.55 L37.63 16.16','#2a211f',.37);
    line('M29 14.65 L31.3 13.55 L34.1 15.23 M36 15.05 L37.6 13.85 L39 14.4','#c5a482',.74);
    // A raised nasal ridge, hooked tip and broken jawline read as reptilian.
    fill('M29.9 18.5 L32.8 17.7 L37.9 18.2 L40.4 19.2 L38.8 21.3 L35.7 23.3 L32.2 23 L29.6 21.3 Z','#352622');
    fill('M30 20.4 L32.4 21.9 L35.7 22.1 L38.4 20.9 L37.4 22.6 L35.6 23.7 L32.5 23.3 L30.3 22 Z','#7f644c');
    fill('M31.5 20.65 L32.8 20.95 L32.7 22.05 Z M36.85 20.25 L38.2 19.65 L37.45 21.3 Z',bone,null);
    fill('M32.7 14.65 L34.8 14.3 L36.25 15.5 L36.9 17 L39.6 17.8 L40.4 19.1 L39.05 20.3 L36.6 20.35 L34.75 21 L32.3 20.2 L31.7 18.6 Z',
      tint(33,15,37,21,['#bc9d77','#957455','#5d4537']));
    fill('M34.7 15 L35.7 15.8 L36.2 17.55 L39.3 18.2 L39.7 19 L37.9 18.75 L35 18.4 L33.8 19.1 L33.3 18.4 Z','#c2a17b',null);
    fill('M35.2 18.8 L36.05 18.55 L36.5 19.05 L35.5 19.3 Z M38.2 18.9 L39 18.8 L39.25 19.15 L38.55 19.45 Z','#412b24',null);
    line('M28 17.5 L29.55 19 L29.95 20.4 M29.3 17.3 L31 18.65 M32.1 22.5 L34.3 23','#c5a482',.45);
    ctx.restore();
    line('M26 27 L27.8 25.5',ink,.89);
    ctx.restore();
  }

  function colossus(){
    const moss=['#9ca284','#687764','#3f5147'];
    const basalt=['#a6ada0','#65786c','#3b4e49'];
    const darkBasalt=['#7c8f82','#58655c','#34453e'];
    contour([-31,6,2],[
      [[-22,5,8],[-18,3,11]],[[-14,2,18],[-7,1,19]],[[-2,4,12],[-11,5,8]],
      [[-17,7,4],[-23,7,2.5]],[[-29,8,1],[-31,6,2]]
    ],darkBasalt[1]);
    for(const [x,y,z] of [[-25,5,5],[-21,4,7],[-17,3,11],[-13,2,14],[-9,1,17]]){
      face([[x-2,y,z],[x,y,z+2],[x+3,y,z+1],[x+1,y+2,z-1]],basalt[0]);
      stroke([[x,y,z+1.7],[x+2.4,y,z+.95]],'#d0c7a8',.37);
    }
    for(const [x,y,z,w,d,h] of [[-12,-5,0,10,8,5],[-10,-5,4,9,7,8],[-8,-5,10,10,8,8],
      [1,3,0,12,8,5],[1,3,4,9,8,8],[-1,2,10,11,9,9]]){
      slab(x,y,z,w,d,h,moss,1.65);
      face([[x+.6,y+d,z+1],[x+w-1.5,y+d,z+.8],[x+w-1.7,y+d-.65,z+h-1],[x+2.5,y+d-.72,z+h-.4]],darkBasalt[1],null);
      stroke([[x+2,y+d-.05,z+h-.9],[x+w*.55,y+d-.02,z+h*.5],[x+w*.75,y+d,z+1]],'#44574b',.48);
    }
    const stone=metal([0,-4,28],[0,7,14],[[0,'#b3b59b'],[.5,'#788776'],[1,'#4b6155']]);
    contour([-10,5,13],[
      [[-15,0,18],[-10,-4,25]],[[-5,-6,30],[2,-4,30]],
      [[10,-2,28],[13,5,24]],[[13,8,18],[6,9,15]],[[-4,8,11],[-10,5,13]]
    ],stone);
    const mineral=metal([0,-2,27],[0,7,17],[[0,'#c1bd9f'],[.48,'#899685'],[1,'#4b6159']]);
    face([[-10,2.2,24],[-6,-.6,28],[-.5,.2,28.7],[1.5,4.5,25.9],
      [-1.15,6.15,22.55],[-7.2,5.55,21.7]],mineral);
    face([[-8.8,6,20.8],[-3.5,7.2,21.55],[1.55,7.5,19.35],
      [-.7,7.7,16],[-6.4,6.6,15.9]],'#657b6e');
    stroke([[-9.2,2.55,23.95],[-6.17,.06,27.1],[-2.2,.62,27.8]],'#d0c8ab',.64);
    stroke([[-8.1,6.15,20.15],[-5.2,6.77,18.65],[-2.2,7.31,19.18]],'#3e5149',.62);
    stroke([[-8.08,6.27,19.7],[-5.23,6.83,18.16],[-2.25,7.38,18.73]],'#92a392',.37);
    for(const [x,y,z] of [[-7,5,23],[-4,6.8,20],[-2,6.4,24.5],[0,7,18]]){
      stroke([[x,y,z],[x+.9,y+.05,z+.2],[x+1.4,y+.12,z-.25]],'#a9b29b',.42);
    }
    for(const [x,z,height] of [[-10,23,5],[-7,28,6],[-3,29,5],[1,29,4]]){
      face([[x-2,-2,z],[x-1,-3,z+height],[x+2,-2,z+2],[x+3,0,z]],basalt[0]);
      stroke([[x-1,-3,z+height-.4],[x+1.55,-2,z+2]],'#cbc9a5',.52);
    }
    for(const [x,y,z,w,d,h] of [[7,-6,23,9,7,7],[8,-4,27,9,9,7],
      [4,6,19,9,8,8],[9,8,15,9,7,7],[14,8,13,8,7,6]]){
      slab(x,y,z,w,d,h,basalt,1.7);
      stroke([[x+1.7,y+d-.12,z+h-1],[x+w*.6,y+d-.1,z+h*.55],[x+w*.4,y+d,z+1]],'#405a50',.58);
      stroke([[x+w*.46,y+d,z+h*.55],[x+w*.76,y+d,z+h*.46]],'#b4bdac',.38);
    }
    stroke([[5,6,24],[2,7,21],[7,8,18],[4,8,16]],'#364d46',1.3);
    stroke([[5,6.05,24],[2,7.05,21],[7,8.05,18],[4,8.05,16]],ink,.55);
    stroke([[2.1,7.1,21],[1.5,7.35,19.66],[.8,7.51,19.35]],ink,.51);
    stroke([[7,8.1,18],[8.8,8.22,17.9],[10.3,8.48,16.85]],ink,.42);
    stroke([[3.2,6.7,23.12],[2.55,6.85,22.06]],'#c1cbb2',.49);
    stroke([[15.5,9.55,17.2],[18,11,17.55],[20,11.85,16.7]],'#b1bbab',.48);
    for(const x of [15.4,17.45,19.5])stroke([[x,14.35,14.83],[x+.48,14.45,14.14]],'#3f5350',.58);
    stroke([[13,4.5,30.8],[16.5,4.5,30.1]],'#30443e',1.75);
    stroke([[13.3,4.68,30.8],[16.1,4.69,30.25]],ink,.8);
    stroke([[14,3.7,27.2],[19,3.2,26.9]],'#394d44',.58);
    for(const x of [14.6,16.3,18])stroke([[x,3.55,27],[x+.2,3.55,26.35]],'#c1c2a6',.44);
  }

  function deity(){
    // Carry the title figure's gold trim and deep hood into a frontal pose.
    const bronze=metalColor(15,6,46,46,['#f5d99c','#b59156','#775435']);
    const velvet=metalColor(18,24,40,47,['#9690ae','#60566f','#302c43']);
    const shade=metalColor(22,24,48,48,['#726883','#41394f','#242637']);
    const linen=metalColor(22,20,39,29,['#f1dac0','#ae917e','#605066']);
    function metalColor(x,y,endX,endY,colors){
      const gradient=ctx.createLinearGradient(x,y,endX,endY);
      colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
      return gradient;
    }
    function shape(path,fill){
      ctx.fillStyle=fill;
      ctx.fill(new Path2D(path));
    }
    function line(path,color,width){
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.lineJoin='round';
      ctx.lineCap='round';
      ctx.stroke(new Path2D(path));
    }

    // Turn the face and shoulder line slightly toward the staff.
    // The two coat panels part below the waist so the stance reads at field scale.
    shape('M24 34 L29 37 L27 46 L26 51 L20 51 L20 49 L22 47Z','#302937');
    shape('M29 36 L34 34 L35 46 L38 49 L38 51 L32 51 L31 47Z','#373041');
    line('M24 43 L23 48 L21 49 M33 43 L34 48 L36 49','#95889d',.71);
    shape('M23 24 Q30 20 35 22.5 L38 26 L35 32.5 L34 38 L38 47 Q35 49 31 47 L29 39 L27 47 Q22 50 17 47 Q22 40 23 34 L21 27Z',velvet);
    shape('M23 26 Q26 30 26 34 Q25 43 19 47 Q22 48 25 46 Q29 39 29 31Z',shade);
    shape('M32 27 Q31 34 31 37 L34 46 L37 47 L33 37 L34 30Z',shade);
    line('M19 47 Q23 49 27 46 M31 46 Q35 49 38 47',bronze,.9);
    line('M22 46 Q26 42 27 37 M34 46 L31 37','#b4a5bd',.62);
    shape('M23 24 L20.5 25 Q17 27 16 34 L18 39 L22 37 L20 33 L23 28Z',velvet);
    line('M20 25 Q18 29 18 34 L19 36','#a598af',.68);
    shape('M17.5 36.5 L21 35.5 L22 38 L18.4 39.3Z',bronze);
    shape('M18.6 39 L21.5 38 L22 40.4 L20.8 42 L19.2 41.5Z',linen);
    shape('M35 22.5 Q38 22 40 29 L45 26 L47 28 L42 34 Q40 36 38 34 L34 28Z',velvet);
    line('M36 25 Q39 29 40 32 Q42 32 44 29','#b3a0b0',.69);
    line('M43 27 L45 30',bronze,.95);

    shape('M22 21 Q23 18 23.8 15.5 Q26 12.8 30 12 Q33.5 12.8 34.2 15.5 Q35 18 36 21 L33 24 L25 24Z',velvet);
    shape('M25.5 20 Q26.3 16.4 30.5 14.5 Q33.5 16.5 34 19.8 L32.5 22.6 L30 23.8 L27 22.7Z','#302633');
    shape('M27.3 18.3 L30.5 16.8 L33 18 L32.8 19.1 L33.6 20.15 L32.6 20.45 L32 22.15 L30.4 22.8 L28.4 22.1 L27.4 20.7Z',linen);
    shape('M27.3 18.3 L30.5 16.8 L33 18 L32.8 19.05 L31.8 18.9 L31.2 19.45 L29.3 19 L27.4 19.6Z','#473744');
    line('M28.6 19.45 L29.8 19.3 M32 19.25 L32.55 19.25','#ead4bc',.38);
    line('M31.3 19.55 L31.25 20.5 L32 20.45 M30.2 21.5 L31.6 21.45','#74535a',.38);
    line('M24.8 20.6 Q26.2 16 30.5 14.5 Q33.7 16 34.5 20.2',bronze,.76);
    shape('M23.8 21.8 Q27 23.8 30.5 24.3 Q33 23.3 34.5 21 L37 23.5 Q34.8 26 30.2 27 Q25 26.5 21.8 24.7Z',linen);
    line('M22.5 24.6 Q26 26 30.2 27 Q34 25.5 36.4 23.6',bronze,.74);
    shape('M27.3 27.1 L30.2 25.4 L33 26.8 L30.2 29.1Z',bronze);
    shape('M28.5 27.1 L30.2 26.2 L31.8 26.9 L30.2 28.1Z',ink);
    line('M24 34 Q29 36 34 34',bronze,.78);

    line('M47 48 L48 16','#49322b',2.4);
    line('M46.7 47 L47.7 16',bronze,1.1);
    shape('M48 10 L51.4 14.4 L48 18.8 L44.6 14.6Z',bronze);
    shape('M48 11.35 L50.45 14.5 L48 17.35 L45.75 14.7Z','#25495a');
    shape('M48 11.35 L48.6 14.6 L48 17.35 L45.75 14.7Z','#6aaab1');
    shape('M48 11.35 L49.35 14.05 L47.3 15.35Z','#c4e4d7');
    line('M46.55 18.4 L49.35 18.4 M46 37 L48.5 37 M45.5 45 L48 45','#caa572',.8);
    shape('M45.5 27 Q46 25 48.5 26 L49 28.5 L47 30 L45.5 29Z',linen);

    // Sparse embroidery broken into dots along the seams and curved hem.
    for(const [x,y] of [[20,47],[22,47.2],[24,46.9],[26,46],[32,46],[34,47],[36,47.2],
      [25.5,39],[25,41],[24,43],[32.9,39],[33.5,41],[34.2,43]]){
      shape('M'+x+' '+(y-.65)+' l.53 .65 -.53 .65 -.53 -.65Z','#c3a779');
    }
  }

  function sentinel(){
    // Three-quarter pose with open gaps between each limb and the body.
    const outline='#25383d';
    const shadow='#445e65';
    const steel='#789598';
    const shell='#c9ccb5';
    const edge='#e0dfc5';
    const amber='#d2a15d';
    const lamp='#cdf8e4';
    const toModel=([x,y])=>{
      const facing=x<32?.74:.94;
      const screenX=32+(x-32)*facing*.9+(31-y)*.065;
      const screenY=32+(y-32)*.9+(32-x)*.045;
      return [(screenX-32)/.82,0,(38-screenY)/.78];
    };
    const finishes={
      [shell]:['#e4e3ca','#c4c9b5','#8d9b92'],
      [steel]:['#afc2bb','#7e989b','#536d75'],
      [shadow]:['#758b8b','#4d676e','#344b54']
    };
    function armor(points,color){
      const model=points.map(toModel);
      const finish=finishes[color];
      const rows=points.map(([,y])=>y);
      const top=toModel([32,Math.min(...rows)]);
      const base=toModel([32,Math.max(...rows)]);
      face(model,finish?metal(top,base,[[0,finish[0]],[.42,finish[1]],[1,finish[2]]]):color,outline);
    }
    const seam=(points,color,width)=>stroke(points.map(toModel),color,width);
    const joint=(x,y,r)=>{
      oval(toModel([x,y]),r,r,outline);
      oval(toModel([x-.23,y-.24]),r*.63,r*.63,'#576e73');
      oval(toModel([x,y]),r*.28,r*.29,'#9aa9a0');
    };
    const rivet=(x,y)=>oval(toModel([x,y]),.25,.24,'#d1d5bb');

    // The mounts tuck behind the shoulders, with barrels above them.
    armor([[19,16],[23,13],[26,15],[25,22],[20,23],[17,20]],shadow);
    armor([[38,15],[41,13],[45,16],[47,20],[44,23],[39,22]],shadow);
    armor([[17.6,15.8],[15.5,8.1],[18.55,7.15],[21.72,14.2],[22.3,17.9],[19.3,18.9]],steel);
    armor([[41.1,15.1],[44.2,7.4],[47.3,8.65],[45.42,16.85],[43.69,18.82],[40.57,17.83]],steel);
    armor([[15.05,8.75],[14.25,6.32],[17.94,5.12],[19.08,7.63]],shadow);
    armor([[43.69,7.59],[44.72,5.18],[48.27,6.64],[47.47,9.09]],shadow);
    seam([[15.15,6.44],[17.76,5.57]],edge,.54);
    seam([[45.3,5.75],[47.78,6.77]],edge,.54);
    seam([[17.61,10.9],[18.96,10.45]],ink,.72);
    seam([[44.51,10.53],[45.9,11.08]],ink,.72);
    seam([[16.02,8.91],[18.8,15.13],[20.36,16.24]],edge,.42);
    seam([[44.54,8.64],[42.18,15.02],[43.45,16.8]],edge,.44);
    seam([[16.97,12.18],[19.79,11.22]],outline,.86);
    seam([[42.69,11.31],[46.03,12.58]],outline,.86);
    seam([[18.1,13.8],[20.33,13.02]],'#a6b7ad',.47);
    seam([[42.37,13.05],[45.03,14.05]],'#a6b7ad',.47);
    seam([[14.7,7],[17.15,6.17]],'#1f2d33',.62);
    seam([[45.03,6.68],[47.57,7.55]],'#1f2d33',.62);

    joint(26,36,3);
    joint(38,36,3);
    armor([[23,36],[29,36],[29,43],[27,47],[22,46],[21,42]],steel);
    armor([[35,36],[41,36],[43,42],[42,46],[37,47],[35,43]],steel);
    seam([[24,37],[23,42],[24,44]],shell,.85);
    seam([[40,37],[41,42],[40,44]],shell,.85);
    seam([[25.5,36.75],[25.1,39.6],[26.3,41],[27,44.3]],'#415d64',.49);
    seam([[38.55,36.75],[39.05,39.6],[37.82,41],[37.08,44.3]],'#415d64',.49);
    rivet(24.1,38.05);
    rivet(39.6,38.05);
    joint(24.5,45.5,2.1);
    joint(39.5,45.5,2.1);
    armor([[21,46],[28,47],[28,51],[26,52],[20,51],[19,49]],shell);
    armor([[36,47],[43,46],[45,49],[44,51],[38,52],[36,51]],shell);
    armor([[20,51],[27,52],[27,56],[18,56],[17,54]],shadow);
    armor([[37,52],[44,51],[47,54],[46,56],[37,56]],shadow);
    seam([[20.4,49.05],[22.2,47.15],[26.9,47.95]],edge,.61);
    seam([[37.05,47.95],[41.85,47.15],[43.65,49.05]],edge,.61);
    seam([[21.41,50.44],[25.62,50.98],[27.2,50.16]],shadow,.61);
    seam([[36.82,50.16],[38.36,50.98],[42.66,50.44]],shadow,.61);
    seam([[18.52,55.4],[25.75,55.4]],'#263c43',.55);
    seam([[38.35,55.4],[45.43,55.4]],'#263c43',.55);
    seam([[19,54],[24,54]],amber,1.1);
    seam([[40,54],[45,54]],amber,1.1);
    seam([[21,56.5],[21,59]],ink,.94);
    seam([[43,56.5],[43,59]],ink,.94);

    armor([[27,30],[37,30],[39,34],[37,37],[27,37],[25,34]],outline);
    seam([[27,32.25],[37,32.25]],steel,.7);
    seam([[27.5,34.2],[36.5,34.2]],steel,.57);
    armor([[22,18],[27,15.6],[37,15.6],[42,18],[39,24.8],[38,28.6],
      [34,31],[30,31],[26,28.6],[25,24.8]],shell);
    armor([[23.6,18.55],[27.5,17],[36.5,17],[40.4,18.55],[37.4,23.3],
      [34.7,27.5],[29.3,27.5],[26.6,23.3]],steel);
    seam([[25.55,19.5],[28.2,17.65],[35.8,17.65],[38.4,19.5]],edge,.85);
    armor([[28.5,21.35],[34.7,21.35],[36.1,23.15],[32,26.55],[27.8,23.15]],outline);
    seam([[29.5,22.35],[34.5,22.35],[32,24.55]],ink,1.55);
    seam([[26.6,26.6],[29.1,29],[34.9,29],[37.4,26.6]],shadow,.69);
    armor([[25.68,20.33],[28.28,18.83],[29.38,19.73],[27.5,22.13],[26.8,21.6]],'#617e81');
    armor([[34.69,19.74],[35.69,18.83],[38.43,20.34],[37.26,21.68],[36.43,22.1]],'#617e81');
    seam([[26.61,20.23],[28.14,19.42]],'#b5c5b8',.37);
    seam([[35.82,19.42],[37.4,20.23]],'#b5c5b8',.37);
    seam([[30.22,22.51],[33.63,22.51],[32,23.89]],lamp,.5);
    seam([[29.45,26.59],[32,27.27],[34.46,26.56]],'#abc1b9',.38);
    rivet(26.7,27.23);
    rivet(37.28,27.23);

    joint(14,26,3);
    joint(50,26,3);
    armor([[10,18],[14,15],[21,16],[23,19],[21,23],[15,24],[10,22]],steel);
    armor([[43,16],[50,15],[54,18],[54,22],[49,24],[43,23],[41,19]],shell);
    seam([[12,18.4],[14.8,16.35],[19.65,17.1]],edge,.78);
    seam([[44.35,17.1],[49.2,16.35],[52,18.4]],edge,.78);
    seam([[12,20.35],[18.25,21.4]],amber,.85);
    seam([[45.75,21.4],[52,20.35]],amber,.85);
    seam([[11.12,21.68],[14.93,23],[20.74,22.25]],'#455e68',.61);
    seam([[43.29,22.25],[49.1,23],[52.88,21.68]],'#455e68',.61);
    seam([[13.5,18.8],[15.25,17.74],[18.2,18.2]],'#90aaa7',.49);
    seam([[45.8,18.2],[48.75,17.74],[50.5,18.8]],'#869d96',.49);
    rivet(12.56,19.4);
    rivet(51.44,19.4);
    armor([[10,26],[16,26],[17.2,28.4],[16.4,32.7],[14.2,34],[9.4,33.1],[8.7,29.5]],shadow);
    armor([[48,26],[54,26],[55.3,29.5],[54.6,33.1],[49.8,34],[47.6,32.7],[46.8,28.4]],steel);
    armor([[9.5,32.3],[16,32.3],[16.6,34.6],[14.4,37.2],[9.6,36.4],[8.4,34.4]],shadow);
    armor([[48,32.3],[54.5,32.3],[55.6,34.4],[54.4,36.4],[49.6,37.2],[47.4,34.6]],shadow);
    seam([[10.1,27.8],[9.55,30],[10.1,31.8]],edge,.76);
    seam([[53.9,27.8],[54.45,30],[53.9,31.8]],edge,.76);
    seam([[10.9,31],[14.45,31]],ink,.96);
    seam([[49.55,31],[53.1,31]],ink,.96);
    seam([[11.12,27],[14.76,27],[15.88,28.5]],'#a9bbb4',.52);
    seam([[48.12,28.5],[49.24,27],[52.88,27]],'#bacac0',.52);
    seam([[10.08,33.67],[12.74,34.13],[15.29,33.82]],'#a8bbb3',.44);
    seam([[48.71,33.82],[51.26,34.13],[53.92,33.67]],'#a8bbb3',.44);
    for(const x of [10.22,11.85,13.48,49.78,51.41,53.04])
      seam([[x,35],[x+.63,35.23]],'#283f48',.5);

    armor([[29,13.9],[35,13.9],[36,17],[28,17]],outline);
    armor([[28.25,7.2],[31,5.45],[34,5.45],[36.6,7.7],[37,12],[35.4,15.4],
      [29,15.4],[27.2,12]],shell);
    armor([[28.1,8.3],[30.45,9.75],[30.1,14.7],[28.45,13.4],[27.85,11.6]],steel);
    armor([[30.9,10.05],[34.8,9.47],[36.8,10.22],[37.12,11.66],[35.3,12.55],
      [31.2,12.35]],outline);
    seam([[31.65,10.85],[35.65,10.41],[36.35,10.7]],lamp,1.05);
    seam([[32,13.85],[35.5,13.6]],shadow,.65);
    seam([[29.6,7.3],[31,6.65],[34.2,6.75]],edge,.62);
    seam([[30.48,7.85],[31.44,7.14],[34.13,7.22],[35.69,8.56]],'#9caaa0',.47);
    seam([[29.18,9.52],[29.05,11.71],[29.9,13.52]],'#4d656d',.46);
    seam([[32.25,11.55],[34.7,11.29]],'#719c94',.43);
    seam([[31.96,14.46],[34.42,14.39]],'#7c8e85',.45);
    rivet(29.18,11.72);
  }

  function santa(){
    const shade=metal([0,0,20],[0,0,4],[[0,'#d8a36f'],[.48,'#a16548'],[1,'#59362b']]);
    // Trailing legs and a raised neck make the airborne reindeer readable at map zoom.
    stroke([[-8,3,9],[-17,4,3],[-23,4,3]],'#54382b',3);
    stroke([[9,-3,9],[16,-3,3],[22,-3,5]],'#593b2d',3);
    stroke([[-7,-3,10],[-16,-3,5],[-21,-3,6]],'#88553a',2.7);
    stroke([[9,3,10],[15,4,5],[22,4,7]],'#aa7650',2.8);
    oval([-2,0,12],13,5.2,shade);
    stroke([[-11,0,13],[-17,0,16]],'#b47a51',2.6);
    stroke([[8,0,12],[14,0,21]],shade,7);
    oval([17,0,21],5.2,3.1,shade);
    oval([22,0,20],2,1.8,'#ff4b46');
    oval([22,0,21],.65,.55,'#ffe3a1');
    oval([17,3,22],.6,.72,'#231a15');
    for(const y of [-3,3]){
      stroke([[14,y,22],[10,y,30],[11,y,38]],'#c8ac80',1.5);
      stroke([[11,y,30],[5,y,36]],'#d7bd8e',1.25);
      stroke([[10,y,34],[14,y,39]],'#d7bd8e',1.2);
    }

    oval([-11,0,17],5.4,4.2,'#485b4b');
    stroke([[-13,0,20],[-8,0,19]],'#d5a966',1.2);
    stroke([[1,4,16],[4,4,10],[0,4,7]],'#772634',4);
    oval([0,0,21],5.3,6,'#a42a3d');
    stroke([[0,2,20],[5,3,18],[12,3,18]],'#c8424a',2.7);
    stroke([[6,3,18],[15,0,20]],'#e5bf79',.75);
    oval([2,0,29],3.7,4,'#dba582');
    oval([4,0,27],3.7,2.6,'#f4e6cf');
    stroke([[-2,0,31],[3,0,32]],'#fff0d7',2);
    stroke([[-2,0,32],[-4,0,36],[-8,0,35]],'#d4414b',2.7);
    oval([-8,0,35],1.4,1.5,'#fff1d4');
  }

  const specialArt={dragon,colossus,deity,sentinel,santa}[type];
  if(specialArt)specialArt();
  else if(vehicleModels[type])vehicle();
  else if(aircraftModels[type])plane();
  else if(shipModels[type])ship();
  else if(type==='helicopter'||type==='airlift'||type==='rescue')helicopter();
  else if(type==='artillery'){
    stroke([[-17,-7,1],[2,0,6],[-16,8,1]],military[2],2.3);
    oval([-1,-6,4],3.6,4,dark);
    oval([-1,6,4],3.6,4,dark);
    slab(-5,-4,5,11,8,6,military,1);
    stroke([[0,0,10],[23,0,18]],steel,2.3);
    stroke([[20,0,17],[24,0,18]],dark,2.6);
    stroke([[-4,3,10],[0,3,10]],ink,1.1);
    for(const y of [-6,6])oval([-1,y+.4,4],1.65,1.7,steel);
    stroke([[-14,7,1.4],[-6,3,3.6],[0,1,5.5]],light,.52);
    stroke([[2,0,10.8],[9,0,13.1]],light,.65);
    slab(-3,-2.7,9.2,4,5.4,2.05,military,.52);
    oval([-1,6.8,4],1.15,1.23,'#505e50');
    oval([-1,6.9,4],.42,.46,'#a9b09b');
    stroke([[-3,2,10.4],[0,2,10.4],[3,2,9.3]],'#424f41',.63);
    stroke([[-10,4,2.3],[-9,3.55,3.3]],'#b4b8a2',.62);
  }else crew();
}
