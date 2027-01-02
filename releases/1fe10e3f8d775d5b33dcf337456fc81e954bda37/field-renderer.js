'use strict';

const surface=document.querySelector('#tactical-canvas');
const surfaceContext=surface.getContext('2d');
const trajectories=new Map();
const summonEffects=new Map();
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let scene=[], focusTile=null, hoverTile=null, frameID=0, idleTimer=0;
const idleInterval=125;

function cameraView(){
  const board=viewport.getBoundingClientRect();
  const world=map.getBoundingClientRect();
  return {
    left:world.left-board.left-viewport.clientLeft,
    top:world.top-board.top-viewport.clientTop,
    scaleX:world.width/landscape.width,
    scaleY:world.height/landscape.height,
    width:viewport.clientWidth,height:viewport.clientHeight
  };
}

function screenToWorld(x,y,view=cameraView()){
  return [(x-view.left)/view.scaleX,(y-view.top)/view.scaleY];
}

function worldToScreen(x,y,view=cameraView()){
  return [view.left+x*view.scaleX,view.top+y*view.scaleY];
}

function centerWorld(x,y,pivotX=viewport.clientWidth/2,pivotY=viewport.clientHeight/2){
  const [left,top]=worldToScreen(x,y);
  viewport.scrollBy(left-pivotX,top-pivotY);
}

function tileAtWorld(x,y){
  if(!landscape||x<0||y<0||x>=landscape.width||y>=landscape.height)return null;
  const last=Math.min(rows-1,Math.floor(y/rowHeight));
  for(let row=last;row>=Math.max(0,last-1);row--){
    const localY=y-row*rowHeight;
    if(localY>cellHeight)continue;
    const stagger=(row%2)*cellWidth/2;
    const col=Math.floor((x-stagger)/cellWidth);
    if(col<0||col>=columns)continue;
    const localX=x-stagger-col*cellWidth;
    const corner=Math.max(0,cellHeight/4-Math.min(localY,cellHeight-localY));
    const inset=corner*cellWidth/(cellHeight/2);
    if(localX>=inset&&localX<=cellWidth-inset)return tiles[index(col,row)];
  }
  return null;
}

function tileAtScreen(x,y){
  return tileAtWorld(...screenToWorld(x,y));
}

function cameraFootprint(){
  const view=cameraView();
  const [left,top]=screenToWorld(0,0,view);
  const [right,bottom]=screenToWorld(view.width,view.height,view);
  const x=Math.max(0,left)/landscape.width, y=Math.max(0,top)/landscape.height;
  return {
    x,y,width:Math.max(0,Math.min(1,right/landscape.width)-x),
    height:Math.max(0,Math.min(1,bottom/landscape.height)-y)
  };
}

function resetField(){
  resetFieldInput();
  scene=[];
  focusTile=null;
  hoverTile=null;
  trajectories.clear();
  summonEffects.clear();
  surface.classList.add('pannable');
  requestFieldFrame();
}

function updateField(entries){
  scene=entries;
  requestFieldFrame();
}

function requestFieldFrame(){
  if(!frameID)frameID=requestAnimationFrame(paintField);
}

function moveOnField(unit,path){
  if(motionPreference.matches||path.length<2)return;
  trajectories.set(unit,{start:performance.now(),duration:Math.min(380,92*(path.length-1)),points:path.map(fieldPoint)});
  requestFieldFrame();
}

function fieldMovementRemaining(){
  const now=performance.now();
  let remaining=0;
  for(const {start,duration} of trajectories.values()){
    remaining=Math.max(remaining,start+duration-now);
  }
  return remaining;
}

function summonOnField(unit){
  summonEffects.set(unit,{start:performance.now(),duration:motionPreference.matches||fastPlay()?330:660});
  if(unit.side==='blue')fieldSound('summon');
  requestFieldFrame();
}

function drawSummon(ctx,entry,x,y,time){
  const effect=summonEffects.get(entry.unit);
  if(!effect)return 1;
  const still=motionPreference.matches;
  const elapsed=Math.max(0,(time-effect.start)/effect.duration);
  if(elapsed>=1)return 1;
  const rise=still?.48:Math.min(1,elapsed*2.5);
  const opacity=still?.68:Math.min(1,(1-elapsed)*3);
  const cx=x+cellWidth/2,cy=y+44;
  const tint=types[entry.unit.type].signature?'#ffe7a1':'#b5e8ee';
  ctx.save();
  ctx.strokeStyle=tint;
  ctx.fillStyle=tint;
  ctx.lineWidth=1.2;
  ctx.globalAlpha=opacity*.55;
  ctx.beginPath();
  ctx.ellipse(cx,cy,10+rise*13,4+rise*5,0,0,Math.PI*2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx,cy,6+rise*10,2+rise*4,0,0,Math.PI*2);
  ctx.stroke();
  ctx.globalAlpha=opacity*.23;
  for(let i=0;i<5;i++){
    const offset=i*5-10;
    const height=(20+((i*11)%16))*rise;
    ctx.fillRect(cx+offset,cy-height,2,height);
  }
  ctx.globalAlpha=opacity*.9;
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5;
    const px=cx+Math.cos(angle)*(8+rise*14);
    const py=cy+Math.sin(angle)*7-((i*17)%23)*rise;
    ctx.fillRect(Math.round(px),Math.round(py),i%3===0?2:1,i%3===0?2:1);
  }
  ctx.restore();
  return still?1:Math.min(1,.18+elapsed*2);
}

function remainingMotion(unit){
  const animation=trajectories.get(unit);
  return animation?Math.max(0,animation.start+animation.duration-performance.now()):0;
}

function piecePosition(entry,time){
  const animation=trajectories.get(entry.unit);
  if(!animation)return fieldPoint(entry.tile);
  const progress=(time-animation.start)/animation.duration;
  if(progress>=1||motionPreference.matches){
    trajectories.delete(entry.unit);
    return fieldPoint(entry.tile);
  }
  const step=Math.max(0,progress*(animation.points.length-1)), from=Math.floor(step), mix=step-from;
  const [x,y]=animation.points[from], [nextX,nextY]=animation.points[from+1];
  return [x+(nextX-x)*mix,y+(nextY-y)*mix];
}

function drawTileOrders(ctx,entry){
  const {tile,selected,moving,attacking,support}=entry;
  const focused=focusTile===tile;
  const color=selected||focused?'#ffe39d':attacking?'#ffc1a5':moving?'#a1ded8':support?'#9aebec':'';
  if(!color&&hoverTile!==tile)return;
  const [x,y]=fieldPoint(tile);
  ctx.save();
  ctx.translate(x+.95,y+1.05);
  ctx.scale((cellWidth-1.9)/cellWidth,(cellHeight-2.1)/cellHeight);
  tilePath(ctx);
  ctx.fillStyle=selected||focused?'#ffce7442':attacking?'#e9645359':moving||support?'#8fdfdf37':'#bdebf127';
  ctx.fill();
  if(color){
    ctx.strokeStyle=color;
    ctx.lineWidth=selected||focused?1.9:1.1;
    ctx.globalAlpha=selected||focused||attacking?1:.75;
    ctx.stroke();
  }
  ctx.restore();
}

function idlePose(entry,time,animate){
  if(!entry.actionable||!animate||trajectories.has(entry.unit))return 0;
  // Stagger nearby pieces so an entire formation does not bounce in unison.
  const {x,y}=entry.tile;
  const beat=(Math.floor(time/idleInterval)+x*3+y*5)%16;
  const crest=Math.max(0,3-Math.abs(beat-5));
  return Math.min(domain(entry.unit)==='air'?3:1,crest);
}

function drawPiece(ctx,entry,x,y,pose,opacity=1,gearPhase=0){
  const {unit,done,property}=entry;
  const airborne=domain(unit)==='air'&&!isLamp(unit), afloat=domain(unit)==='sea';
  const lift=(property?7:0)+(airborne?4:0);
  const ground=y+(airborne?47:41)-lift;
  const radius=isBasicInfantry(unit)?6:airborne?16:afloat?20:15;
  ctx.beginPath();
  ctx.ellipse(x+cellWidth/2,ground,radius,airborne?3:4,0,0,Math.PI*2);
  ctx.fillStyle=afloat?'#162d3b80':airborne?'#15282055':'#14231b8a';
  ctx.fill();
  drawGearAura(ctx,unit.gear,x+cellWidth/2,ground+1,gearPhase,opacity);
  ctx.save();
  ctx.globalAlpha=(done&&!isLamp(unit) ? .73 : 1)*opacity;
  ctx.drawImage(unitSprite(unitSpriteType(unit),unit.side),x-6,y-3-lift-pose,68,68);
  ctx.restore();
}

function tileBadge(ctx,text,x,y,size,background,color,insignia=null,gear=null){
  ctx.font='bold '+size+'px ui-monospace, system-ui, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const height=size+3;
  const iconHeight=height-2;
  const iconWidth=insignia?iconHeight*insignia.width/insignia.height:0;
  const iconSpace=insignia?Math.ceil(iconWidth)+2:0;
  const gearSize=size+1;
  const gearSpace=gear?gearSize+2:0;
  const width=Math.ceil(ctx.measureText(text).width)+4+iconSpace+gearSpace;
  const left=Math.round(x-width/2), top=Math.round(y-height/2);
  if(insignia){
    ctx.beginPath();
    ctx.roundRect(left,top,width,height,2);
    ctx.fillStyle=background;
    ctx.fill();
  }else rectangle(ctx,background,left,top,width,height);
  ctx.fillStyle=color;
  if(insignia)ctx.drawImage(insignia,left+2,top+1,iconWidth,iconHeight);
  ctx.fillText(text,Math.round(x+(iconSpace-gearSpace)/2),Math.round(y+.3));
  if(gear)drawGearGlyph(ctx,gear,left+width-gearSize-2,top+1,gearSize);
  return width;
}

function drawOrdersAndStatus(ctx,entry,view,[pieceX,pieceY],pose){
  const [x,y]=fieldPoint(entry.tile);
  const labelSize=Math.max(9,Math.min(16,13/view.scaleX));
  if(entry.treasure&&chestArt.naturalWidth){
    const size=entry.unit?21:33;
    ctx.drawImage(chestArt,x+28-size/2+(entry.unit?15:0),y+35-size/2,size,size);
  }
  if(entry.dropped){
    const color=rarities[equipment[entry.dropped].tier][2];
    polygon(ctx,[[x+28,y+21],[x+39,y+32],[x+28,y+43],[x+17,y+32]],'#172335');
    polygon(ctx,[[x+28,y+24],[x+36,y+32],[x+28,y+40],[x+20,y+32]],color);
    polygon(ctx,[[x+28,y+27],[x+32,y+32],[x+28,y+37],[x+24,y+32]],'#fff4df');
  }
  if(entry.marker&&!entry.treasure&&!entry.dropped)tileBadge(ctx,gameText(entry.marker),x+28,y+11,labelSize+1,'#163546','#e5fff5');
  if(entry.forecast){
    const {defenderLoss,attackerLoss}=entry.forecast;
    const tint=defenderLoss>attackerLoss?['#154b40','#e7ffdb']
      :defenderLoss===attackerLoss?['#514421','#fff1b5']:['#67372e','#ffe4dc'];
    tileBadge(ctx,defenderLoss+'/'+attackerLoss,pieceX+28,pieceY+10,labelSize+2,...tint);
  }
  if(entry.unit){
    const {unit,done,property}=entry;
    const type=types[unit.type];
    const unitMark=gameLanguage==='ko'?type.mark??type.name[0]:gameText(type.name).slice(0,gameLanguage==='en'?2:1);
    const mark=unitParalyzed(unit)?'⏸':isLamp(unit)?'◈':hasFlightGear(unit)?'▲':done?'✓':unitMark;
    const badgeX=pieceX+28, badgeY=pieceY+(property?44:55);
    const strength=unit.type==='ceo'?unit.hp+'/'+maxHealth(unit):unit.hp;
    const width=tileBadge(ctx,mark+' '+strength,badgeX,badgeY,unit.gear?labelSize*.83:labelSize,
      (unitAllegianceColors[unit.side]??'#eee3b0')+'80','#14232a',rankInsignia(unitRank(unit)),unit.gear);
    if(entry.actionable){
      const x=badgeX+width/2+(unit.gear?-2:5), y=badgeY-(unit.gear?9:0);
      polygon(ctx,[[x,y-4],[x+4,y],[x,y+4],[x-4,y]],'#102338');
      polygon(ctx,[[x,y-2],[x+2,y],[x,y+2],[x-2,y]],pose?'#eafde4':'#82d6b7');
    }
  }
  if(entry.property){
    const site=entry.property;
    const color=sideInk[site.owner]??'#c2cec8';
    const locked=orbitalLockdown(site.owner,entry.tile);
    const text=locked?'⏸':site.progress?'⚑ '+site.progress+'/2':(site.marker??(!site.owner?'○':entry.readyWorkshop?'⚑+':'⚑'));
    tileBadge(ctx,text,x+28,y+60,labelSize,locked?'#713b21':site.progress?'#624429':'#152c3cea',color);
  }
}

function paintField(time){
  frameID=0;
  clearTimeout(idleTimer);
  idleTimer=0;
  if(!landscape||!scene.length)return;
  const view=cameraView();
  if(!view.width||!view.height||!view.scaleX||!view.scaleY)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const width=Math.round(view.width*ratio), height=Math.round(view.height*ratio);
  if(surface.width!==width||surface.height!==height){
    surface.width=width;
    surface.height=height;
  }
  surface.style.width=view.width+'px';
  surface.style.height=view.height+'px';
  const ctx=surfaceContext;
  ctx.setTransform(width/view.width,0,0,height/view.height,0,0);
  ctx.clearRect(0,0,view.width,view.height);
  const haze=ctx.createRadialGradient(view.width*.5,view.height*.45,0,view.width*.5,view.height*.45,Math.max(view.width,view.height)*.78);
  haze.addColorStop(0,'#233e4b');
  haze.addColorStop(1,'#091c2d');
  ctx.fillStyle=haze;
  ctx.fillRect(0,0,view.width,view.height);
  ctx.imageSmoothingEnabled=false;
  ctx.save();
  ctx.translate(view.left,view.top);
  ctx.scale(view.scaleX,view.scaleY);
  const [left,top]=screenToWorld(0,0,view), [right,bottom]=screenToWorld(view.width,view.height,view);
  drawVisibleTerrain(ctx,left,top,right,bottom,view.scaleX);
  if(influenceOwners.size)drawInfluence(ctx,left,top,right,bottom);
  drawFloodZone(ctx,left,top,right,bottom);
  drawOrbitalView(ctx,left,top,right,bottom,time);
  if(hoverTile&&largeField()&&!scene.some(entry=>entry.tile===hoverTile))drawTileOrders(ctx,{tile:hoverTile});
  const drawing=[];
  const animateIdle=!motionPreference.matches&&!document.hidden&&!document.querySelector('dialog[open]');
  for(const entry of scene){
    const [x,y]=fieldPoint(entry.tile);
    const position=entry.unit?piecePosition(entry,time):[x,y];
    if(x+cellWidth<left||x>right||y+cellHeight<top||y>bottom){
      if(!entry.unit||position[0]+cellWidth<left||position[0]>right||position[1]+cellHeight<top||position[1]>bottom)continue;
    }
    drawTileOrders(ctx,entry);
    drawing.push([entry,position,idlePose(entry,time,animateIdle)]);
  }
  const gearPhase=animateIdle?Math.floor(time/idleInterval)*.24:0;
  for(const [entry,[x,y],pose] of drawing){
    if(entry.unit)drawPiece(ctx,entry,x,y,pose,drawSummon(ctx,entry,x,y,time),gearPhase);
  }
  for(const [entry,position,pose] of drawing)drawOrdersAndStatus(ctx,entry,view,position,pose);
  drawOrbitalLabels(ctx,left,top,right,bottom);
  ctx.restore();
  for(const [unit,animation] of trajectories){
    if(motionPreference.matches||time>=animation.start+animation.duration)trajectories.delete(unit);
  }
  for(const [unit,effect] of summonEffects){
    if(time>=effect.start+effect.duration)summonEffects.delete(unit);
  }
  if(trajectories.size||summonEffects.size)requestFieldFrame();
  else if(animateIdle&&drawing.some(([entry])=>entry.actionable||gearAuras[entry.unit?.gear])){
    idleTimer=setTimeout(requestFieldFrame,idleInterval-time%idleInterval);
  }
}

function onTileFocus(tile){
  focusTile=tile;
  previewTarget(tile);
  requestFieldFrame();
}
function onTileBlur(tile){
  if(focusTile===tile)focusTile=null;
  clearTargetPreview();
  requestFieldFrame();
}

viewport.addEventListener('scroll',requestFieldFrame,{passive:true});
new ResizeObserver(requestFieldFrame).observe(viewport);
motionPreference.addEventListener('change',requestFieldFrame);

document.addEventListener('visibilitychange',requestFieldFrame);
document.addEventListener('close',requestFieldFrame,true);

document.addEventListener('game-language-change',()=>requestFieldFrame());
