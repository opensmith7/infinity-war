'use strict';

const floodStart=40, floodInterval=3, floodWidth=4, minimumFloodLand=37;
const floodCaps=new WeakMap();
let floodDepth=null, floodCap=Infinity, floodStoppedAt=null, lastFloodDepth=0, retreatRoutes=new Map();

function floodDepthAt(x,y,width,height){
  // Normalize the world-space radius in units of one hex width.
  const halfWidth=(width-.5)/2;
  const halfHeight=(height-1)*rowHeight/cellWidth/2;
  const dx=x+(y&1)*.5-halfWidth;
  const dy=y*rowHeight/cellWidth-halfHeight;
  return Math.hypot(halfWidth,halfHeight)-Math.hypot(dx,dy);
}

function firstFloodDepth(width,height){
  const outerRadius=Math.hypot((width-.5)/2,(height-1)*rowHeight/cellWidth/2);
  return outerRadius-campaignInteriorSize/2;
}

function floodCapFor(field){
  if(floodCaps.has(field))return floodCaps.get(field);
  const depths=[];
  const width=field[0].length, height=field.length;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(Number.isFinite(terrain[field[y][x]][2]))depths.push(floodDepthAt(x,y,width,height));
  }
  // The same seeded terrain produces the same final circle on reload.
  depths.sort((a,b)=>b-a);
  const cap=depths[Math.min(minimumFloodLand,depths.length)-1]??0;
  floodCaps.set(field,cap);
  return cap;
}

function prepareFlood(field){
  floodDepth=territoryVictory()?firstFloodDepth(columns,rows):null;
  floodCap=floodDepth===null?Infinity:floodCapFor(field);
  floodStoppedAt=null;
  lastFloodDepth=0;
  retreatRoutes.clear();
  for(const tile of tiles)tile.floodDepth=floodDepthAt(tile.x,tile.y,columns,rows);
}

function floodLimit(turn,depth=floodDepth,cap=floodCap,stoppedAt=floodStoppedAt){
  const appliedTurn=stoppedAt===null?turn:Math.min(turn,stoppedAt-1);
  if(depth===null||appliedTurn<floodStart)return 0;
  return Math.min(cap,depth+Math.floor((appliedTurn-floodStart)/floodInterval)*floodWidth);
}

function nextFloodTurn(){
  return round<floodStart?floodStart:floodStart+(1+Math.floor((round-floodStart)/floodInterval))*floodInterval;
}

function wouldEraseFloodHoldings(limit){
  for(const [tile,site] of propertyStates){
    if(site.owner&&!tile.flooded&&tile.floodDepth>=limit)return false;
  }
  return true;
}

function floodWarningLimit(){
  if(floodDepth===null||nextFloodTurn()-round>floodInterval)return 0;
  const next=floodLimit(nextFloodTurn());
  return next>lastFloodDepth&&!wouldEraseFloodHoldings(next)?next:0;
}

function floodRisk(tile){
  return !!tile&&!tile.flooded&&tile.floodDepth<floodWarningLimit();
}

function markFlooded(tile){
  tile.flooded=true;
  tile.key='w';
  tile.navigableRiver=false;
}

function restoreFlood(){
  lastFloodDepth=floodLimit(round);
  for(const tile of tiles)if(tile.floodDepth<lastFloodDepth)markFlooded(tile);
}

function advanceFlood(){
  if(floodDepth===null)return '';
  retreatRoutes.clear();
  const limit=floodLimit(round);
  if(limit<=lastFloodDepth)return '';
  if(wouldEraseFloodHoldings(limit)){
    floodStoppedAt=floodStart+Math.floor((round-floodStart)/floodInterval)*floodInterval;
    return '침수 종료 · 마지막 보유 거점 보호';
  }
  lastFloodDepth=limit;
  let sites=0;
  const flooded=tiles.filter(tile=>!tile.flooded&&tile.floodDepth<limit);
  for(const tile of flooded){
    markFlooded(tile);
    if(propertyStates.delete(tile))sites++;
    tileServices.delete(tile);
    fieldGear.delete(tile);
  }
  invalidateTerrain();
  const lost=units.filter(unit=>unit.tile.flooded);
  const losses=lost.reduce((sum,unit)=>sum+(isNeutralLamp(unit)?0:1+passengers(unit).length),0);
  units=units.filter(unit=>!unit.tile.flooded);
  if(selected&&!units.includes(selected))selected=null;
  for(const unit of lost)dropLostEquipment(unit);
  if(treasureTile?.flooded)placeTreasure(treasureTile);

  const survivors=activeFactions();
  const routed=units.filter(unit=>unit.side&&!survivors.includes(unit.side));
  units=units.filter(unit=>!routed.includes(unit));
  for(const unit of routed)dropLostEquipment(unit);
  for(const site of propertyStates.values()){
    if(site.capturer&&!units.includes(site.capturer)){site.capturer=null;site.progress=0;}
  }
  if([...lost,...routed].some(unit=>unit.type==='genie'||unit.cargo?.type==='genie'))placeNeutralLamp();
  const notice='침수 발생 · 거점 '+sites+'곳 · 유닛 '+losses+'기 파괴';
  fieldSound('flood');
  if(!survivors.length){
    phase='done';
    selected=null;
    message=notice+' · 모든 진영이 마지막 거점을 잃었습니다.';
    fieldSound('draw');
    showCampaignOutcome(null,message);
  }else if(!survivors.includes('blue')||survivors.length===1){
    finish(survivors[0],notice+(survivors.includes('blue')?' · 모든 상대 진영이 점령지를 잃었습니다.':' · 마지막 점령지를 잃었습니다.'));
  }
  return notice;
}

function retreatFromFlood(unit){
  if(unit.moved||isLamp(unit)||!floodRisk(unit.tile))return false;
  const options=[...reachable(unit).keys()];
  let destination=options.filter(tile=>!floodRisk(tile))
    .sort((a,b)=>b.floodDepth-a.floodDepth)[0];
  if(!destination){
    const key=domain(unit);
    if(!retreatRoutes.has(key)){
      const safe=tiles.filter(tile=>!tile.flooded&&!floodRisk(tile)&&Number.isFinite(movementCost(unit,tile)));
      retreatRoutes.set(key,stepsTo(unit,safe));
    }
    const route=retreatRoutes.get(key);
    const current=route.get(unit.tile)??Infinity;
    destination=options.filter(tile=>(route.get(tile)??Infinity)<current)
      .sort((a,b)=>route.get(a)-route.get(b))[0];
    destination??=options.filter(tile=>tile.floodDepth>unit.tile.floodDepth)
      .sort((a,b)=>b.floodDepth-a.floodDepth)[0];
  }
  if(!destination)return false;
  move(unit,destination);
  return true;
}

function renderFlood(){
  const warning=document.querySelector('#flood-warning');
  warning.hidden=floodDepth===null||round<floodStart-floodInterval;
  if(warning.hidden)return;
  warning.dataset.active=String(round>=floodStart);
  const label=round>=floodStart?'서든 데스 진행 중':'서든 데스 예고';
  const ended=phase==='done'||lastFloodDepth>=floodCap||floodStoppedAt!==null;
  const warningActive=!ended&&floodWarningLimit()>0;
  const countdown=warningActive?'다음 침수까지 '+(nextFloodTurn()-round)+'턴':'마지막 보유 거점 보호';
  const text=ended?'침수 종료':label+' · '+countdown;
  const fullWarning=document.querySelector('#flood-warning-full');
  const compactWarning=document.querySelector('#flood-warning-compact');
  const compact=warningActive?'침수 '+(nextFloodTurn()-round):'침수 끝';
  if(fullWarning.textContent!==text)fullWarning.textContent=text;
  if(compactWarning.textContent!==compact)compactWarning.textContent=compact;
  warning.title=text;
}

function drawFloodZone(ctx,left,top,right,bottom){
  if(floodDepth===null||round<floodStart-floodInterval)return;
  const warningLimit=floodWarningLimit();
  for(let y=Math.max(0,Math.floor((top-cellHeight)/rowHeight));y<=Math.min(rows-1,Math.ceil(bottom/rowHeight));y++){
    for(let x=Math.max(0,Math.floor(left/cellWidth)-2);x<=Math.min(columns-1,Math.ceil(right/cellWidth));x++){
      const tile=tiles[index(x,y)];
      if(tile.flooded||tile.floodDepth>=warningLimit)continue;
      const [px,py]=fieldPoint(tile);
      ctx.save();
      ctx.translate(px,py);
      tilePath(ctx);
      ctx.fillStyle='#ff932f20';
      ctx.fill();
      ctx.clip();
      ctx.beginPath();
      for(let offset=-cellHeight;offset<cellWidth;offset+=12){
        ctx.moveTo(offset,0);
        ctx.lineTo(offset+cellHeight,cellHeight);
      }
      ctx.lineWidth=2;
      ctx.strokeStyle='#ffc96654';
      ctx.stroke();
      ctx.restore();
    }
  }
}
