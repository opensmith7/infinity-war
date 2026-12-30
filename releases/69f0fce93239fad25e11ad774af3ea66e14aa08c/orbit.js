'use strict';

const orbitalRange=4;
const orbitalRadius=2;
const orbitalDuration=2;
const orbitalCooldown=4;
const orbitalDeployments=new Map();
let orbitalAim=null;

function orbitalTiles(center,radius){
  const area=new Set([center]);
  let edge=[center];
  for(let step=0;step<radius;step++){
    const next=[];
    for(const tile of edge){
      for(const neighbor of tile.neighbors){
        if(area.has(neighbor))continue;
        area.add(neighbor);
        next.push(neighbor);
      }
    }
    edge=next;
  }
  return area;
}

function setOrbitalDeployment(side,tile,launched){
  orbitalDeployments.set(side,{tile,launched,area:orbitalTiles(tile,orbitalRadius)});
}

function orbitCovers(side,tile){
  const deployment=orbitalDeployments.get(side);
  return !!deployment&&round<deployment.launched+orbitalDuration&&deployment.area.has(tile);
}

const orbitalLockdownLabel='궤도 마비';

function orbitalLockdown(side,tile){
  if(!side||!tile)return false;
  for(const launcher of orbitalDeployments.keys()){
    if(launcher!==side&&orbitCovers(launcher,tile))return true;
  }
  return false;
}

const unitParalyzed=unit=>orbitalLockdown(unit?.side,unit?.tile);

function orbitalWait(side){
  const launched=orbitalDeployments.get(side)?.launched;
  return launched===undefined?0:Math.max(0,launched+orbitalCooldown-round);
}

function orbitalReady(unit){
  return unit?.type==='zherkan'&&unit.hp>0&&!unit.fired&&!unitParalyzed(unit)&&sideCanAct(unit.side)&&!orbitalWait(unit.side);
}

function aimingOrbital(){
  return !!orbitalAim&&orbitalAim===selected&&orbitalReady(selected);
}

function launchOrbital(unit,tile){
  if(!tile||!orbitalReady(unit)||distance(unit.tile,tile)>orbitalRange)return false;
  setOrbitalDeployment(unit.side,tile,round);
  orbitalDeployments.get(unit.side).flash=performance.now();
  unit.fired=true;
  message=sideNames[unit.side]+' · 궤도 개척 전개 · 범위 내 적 마비 · '+(tile.y+1)+'행 '+(tile.x+1)+'열 · 2턴';
  return true;
}

function aiLaunchOrbital(unit){
  if(!orbitalReady(unit))return false;
  const ground=own(unit.side).filter(ally=>domain(ally)==='land'&&distance(unit.tile,ally.tile)<=orbitalRange+orbitalRadius);
  const objectives=[...propertyStates].filter(([tile,site])=>site.owner!==unit.side
    &&!floodRisk(tile)&&distance(unit.tile,tile)<=orbitalRange+orbitalRadius);
  const enemies=opponents(unit.side).filter(enemy=>enemy.side&&!unitParalyzed(enemy));
  let best=null, bestScore=0;
  for(const tile of orbitalTiles(unit.tile,orbitalRange)){
    if(floodRisk(tile))continue;
    const nearby=ground.filter(ally=>distance(tile,ally.tile)<=orbitalRadius);
    const terrainBenefit=[...orbitalTiles(tile,orbitalRadius)].filter(point=>!point.flooded
      &&(point.key==='f'||point.key==='h')&&nearby.some(ally=>distance(ally.tile,point)<=1)).length;
    const sites=objectives.filter(([point])=>distance(tile,point)<=orbitalRadius);
    const lockdown=sites.reduce((total,[point,site])=>total+(site.owner&&!orbitalLockdown(site.owner,point)
      ?site.income+(site.workshop?5:2):0),0);
    const enemyCount=enemies.filter(enemy=>distance(tile,enemy.tile)<=orbitalRadius).length;
    const score=terrainBenefit*2+sites.length+lockdown+enemyCount*5;
    if(score>bestScore){best=tile;bestScore=score;}
  }
  return launchOrbital(unit,best);
}

function savedOrbitals(){
  return [...orbitalDeployments].filter(([,deployment])=>deployment.launched+orbitalCooldown>round)
    .map(([side,{tile,launched}])=>({side,position:index(tile.x,tile.y),launched}));
}

function validSavedOrbitals(records,config,turn){
  if(records===undefined)return true;
  if(!Array.isArray(records)||!Object.values(config.signatureUnits??{}).includes('zherkan'))return false;
  const size=config.field[0].length*config.field.length;
  const sides=new Set();
  for(const record of records){
    if(!record||!Object.hasOwn(config.signatureUnits,record.side)||sides.has(record.side)
      ||!Number.isInteger(record.position)||record.position<0||record.position>=size
      ||!Number.isSafeInteger(record.launched)||record.launched<1||record.launched>turn)return false;
    sides.add(record.side);
  }
  return true;
}

function drawOrbitalView(ctx,left,top,right,bottom,time){
  function hex(tile,fill,stroke){
    const [x,y]=fieldPoint(tile);
    if(x+cellWidth<left||x>right||y+cellHeight<top||y>bottom)return;
    ctx.save();
    ctx.translate(x,y);
    tilePath(ctx);
    ctx.fillStyle=fill;
    ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.3;ctx.stroke();}
    ctx.restore();
  }
  for(const [side,deployment] of orbitalDeployments){
    if(!orbitCovers(side,deployment.tile))continue;
    const color=sideInk[side]??'#7ae3cf';
    for(const tile of deployment.area)hex(tile,'#e6ba4d32','#f1c662c5');
    const [x,y]=fieldPoint(deployment.tile);
    const elapsed=time-(deployment.flash??-Infinity);
    if(!motionPreference.matches&&elapsed>=0&&elapsed<650){
      const progress=elapsed/650;
      ctx.save();
      ctx.globalAlpha=(1-progress)*.85;
      ctx.strokeStyle=color;
      ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.ellipse(x+28,y+35,12+progress*96,8+progress*76,0,0,2*Math.PI);
      ctx.stroke();
      ctx.restore();
      requestFieldFrame();
    }
  }
  if(!aimingOrbital())return;
  for(const tile of orbitalTiles(selected.tile,orbitalRange))hex(tile,'#61e9d222','#61e9d26e');
  const target=hoverTile??cursor;
  if(target&&distance(selected.tile,target)<=orbitalRange){
    for(const tile of orbitalTiles(target,orbitalRadius))hex(tile,'#eec76b36','#f5d778ba');
  }
}

function drawOrbitalLabels(ctx,left,top,right,bottom){
  for(const [side,deployment] of orbitalDeployments){
    if(!orbitCovers(side,deployment.tile))continue;
    const [x,y]=fieldPoint(deployment.tile);
    if(x+cellWidth<left||x>right||y+cellHeight<top||y>bottom)continue;
    tileBadge(ctx,'위성 · 마비 '+(deployment.launched+orbitalDuration-round),x+28,y+20,11,'#24312f','#ffdf9b');
  }
}
