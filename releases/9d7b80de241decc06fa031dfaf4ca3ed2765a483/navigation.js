'use strict';

const viewport = document.querySelector('#board-viewport');
const mapTools = document.querySelector('#map-tools');
const overview = document.querySelector('#overview');
const overviewCanvas = overview.querySelector('canvas');
const overviewContext = overviewCanvas.getContext('2d');
const zoomOut = document.querySelector('#zoom-out');
const zoomIn = document.querySelector('#zoom-in');
const nextUnit = document.querySelector('#next-unit');
const nextUnitArt = document.querySelector('#next-unit-art').getContext('2d');
const locateUnit = document.querySelector('#locate-unit');
const zoomLevels = [44,58,76,94];
const theaterZoom = [16,28,44,58,76,94];
const cameraLevels=()=>largeField()?theaterZoom:zoomLevels;
let zoomIndex = 1;

let lastArenaWidth=0,lastArenaHeight=0,overviewFloodLimit=0;

function resetNavigation(){
  zoomIndex=largeField()?3:1;
  resizeMap();
  viewport.scrollTo(0,0);
  if(largeField()||viewport.clientWidth<1000){
    const base=tiles.find(tile=>tile.key==='B');
    if(base){
      const [x,y]=fieldPoint(base);
      frameWorld(x+cellWidth*1.4,y+cellHeight*.5);
    }
  }else frameWorld(landscape.width*.5,landscape.height*.5);
}

function frameWorld(x,y){
  const view=cameraView();
  const [left,top]=worldToScreen(x,y,view);
  function axis(point,fraction,size,origin,extent){
    if(extent<=size)return origin+(extent-size)/2;
    const edge=12;
    const delta=point-size*fraction;
    return Math.min(origin+extent-size+edge,Math.max(origin-edge,delta));
  }
  viewport.scrollBy(
    axis(left,.45,view.width,view.left,landscape.width*view.scaleX),
    axis(top,view.height<480?.41:.48,view.height,view.top,landscape.height*view.scaleY)
  );
}

function showTile(tile,center=false){
  if(!tile)return;
  const view=cameraView();
  const [x,y]=fieldPoint(tile);
  const [left,top]=worldToScreen(x,y,view);
  const [right,bottom]=worldToScreen(x+cellWidth,y+cellHeight,view);
  if(center||left<6||right>view.width-6||top<94||bottom>view.height-75){
    frameWorld(x+cellWidth/2,y+cellHeight/2);
  }
}

function readyUnits(){
  if(phase!=='blue')return [];
  const enemies=opponents('blue');
  return own('blue').filter(unit=>
    (!unit.moved&&reachable(unit).size>0)||enemies.some(enemy=>canAttack(unit,enemy))
    ||canClaimTreasure(unit,treasureTile)||[unit.tile,...unit.tile.neighbors].some(tile=>canPickUpGear(unit,tile))||captureStatus(unit)||wukongCloneTile(unit)||orbitalReady(unit)||!repairOffer(unit).error||landingTiles(unit).length>0
    ||absorptionTargets(unit).length>0
    ||unit.tile.neighbors.some(tile=>supportAction(unit,tile)||canBoard(unit,at(tile))||canClaimLamp(unit,at(tile))));
}

function nextReadyUnit(ready){
  return ready[(ready.indexOf(selected)+1)%ready.length];
}

function selectNext(){
  const ready=readyUnits();
  if(!ready.length||engagement.open)return;
  fieldSound('command');
  selected=nextReadyUnit(ready);
  cursor=selected.tile;
  message=types[selected.type].name+' 선택 · 행동 가능한 아군 '+ready.length+'개 부대';
  render(true);
  showTile(cursor);
}

function resizeMap(){
  const width=viewport.clientWidth, height=viewport.clientHeight;
  lastArenaWidth=width;
  lastArenaHeight=height;
  const aspect=landscape.width/landscape.height;
  const fit=width<740?height*.80*aspect
    :columns<=10?Math.min(width*.99,height*.99*aspect):Math.max(width*.98,height*.97*aspect);
  const minimum=(columns+(rows>1?.5:0))*54;
  const base=Math.max(fit,minimum);
  map.style.width=Math.round(base*cameraLevels()[zoomIndex]/58)+'px';
  viewport.style.setProperty('--camera-pad-x',Math.ceil(width*.22)+'px');
  viewport.style.setProperty('--camera-pad-y',Math.ceil(height*.20)+'px');
}

function resizeArena(){
  if(typeof landscape==='undefined'||!landscape||!lastArenaWidth||!lastArenaHeight)return;
  const [x,y]=screenToWorld(lastArenaWidth/2,lastArenaHeight/2);
  const turned=(lastArenaWidth>lastArenaHeight)!==(viewport.clientWidth>viewport.clientHeight);
  resizeMap();
  const anchor=selected?.tile??(turned?cursor:null);
  if(anchor)showTile(anchor,true);
  else frameWorld(x,y);
  paintOverview();
  requestFieldFrame();
  positionContextMenu();
}

function changeZoom(step,pivotX=viewport.clientWidth/2,pivotY=viewport.clientHeight/2){
  const next=Math.min(cameraLevels().length-1,Math.max(0,zoomIndex+step));
  if(next===zoomIndex)return;
  const [x,y]=screenToWorld(pivotX,pivotY);
  zoomIndex=next;
  resizeMap();
  centerWorld(x,y,pivotX,pivotY);
  requestFieldFrame();
  renderNavigation();
  positionContextMenu();
}

const overviewTerrain=document.createElement('canvas');
let overviewRevision=-1,overviewInfluenceRevision=-1;

function overviewProjection(){
  const width=overviewCanvas.width, height=overviewCanvas.height;
  const fit=Math.min((width-4)/landscape.width,(height-4)/landscape.height);
  const scaleX=territoryVictory()?fit:(width-4)/landscape.width;
  const scaleY=territoryVictory()?fit:(height-4)/landscape.height;
  return {scaleX,scaleY,left:(width-landscape.width*scaleX)/2,top:(height-landscape.height*scaleY)/2};
}

function paintOverview(){
  if(mapTools.hidden||!tiles.length)return;
  const ctx=overviewContext, width=overviewCanvas.width, height=overviewCanvas.height;
  const {scaleX,scaleY,left,top}=overviewProjection();
  const miniWidth=cellWidth*scaleX, miniHeight=cellHeight*scaleY;
  const point=tile=>{
    const [x,y]=fieldPoint(tile);
    return [left+x*scaleX,top+y*scaleY];
  };
  const warningLimit=floodWarningLimit();
  if(overviewRevision!==terrainRevision||overviewInfluenceRevision!==influenceRevision||overviewFloodLimit!==warningLimit){
    overviewFloodLimit=warningLimit;
    overviewRevision=terrainRevision;
    overviewInfluenceRevision=influenceRevision;
    overviewTerrain.width=width;
    overviewTerrain.height=height;
    const terrainContext=overviewTerrain.getContext('2d');
    rectangle(terrainContext,'#16221c',0,0,width,height);
    for(const tile of tiles){
      const [x,y]=point(tile);
      rectangle(terrainContext,landscapePalettes[tile.key][0],x,y,Math.max(1,miniWidth),Math.max(1,miniHeight*.76));
      const side=influenceOwners.get(tile);
      if(side){
        terrainContext.globalAlpha=.48;
        rectangle(terrainContext,influenceColors[side],x,y,Math.max(1,miniWidth),Math.max(1,miniHeight*.76));
        terrainContext.globalAlpha=1;
      }
      if(!tile.flooded&&tile.floodDepth<warningLimit){
        rectangle(terrainContext,'#ffac5480',x,y,Math.max(1,miniWidth),Math.max(1,miniHeight*.76));
      }
    }
  }
  ctx.drawImage(overviewTerrain,0,0);
  for(const [tile,property] of propertyStates){
    const [x,y]=point(tile);
    const color=sideInk[property.owner]??'#a7ad91';
    const size=largeField()?(property.headquarters?3:1):miniWidth*.58;
    rectangle(ctx,color,x+miniWidth*.21,y+miniHeight*.22,size,largeField()?size:miniHeight*.37);
    if(!largeField()&&property.workshop&&workshopReady('blue',tile)){
      ctx.strokeStyle='#ffe198';
      ctx.strokeRect(x+1,y+1,miniWidth-2,miniHeight*.7-2);
    }
  }
  for(const unit of units){
    if(!visible(unit,'blue'))continue;
    const [x,y]=point(unit.tile);
    rectangle(ctx,sideInk[unit.side]??'#eee3b0',x+miniWidth*.29,y+miniHeight*.29,Math.max(1,miniWidth*.42),Math.max(1,miniHeight*.29));
  }
  for(const tile of fieldGear.keys()){
    const [x,y]=point(tile);
    rectangle(ctx,'#e1b8ff',x,y,2.5,2.5);
  }
  if(treasureTile){
    const [x,y]=point(treasureTile);
    const cx=x+miniWidth/2, cy=y+miniHeight/2;
    polygon(ctx,[[cx,cy-4],[cx+4,cy],[cx,cy+4],[cx-4,cy]],'#182431');
    polygon(ctx,[[cx,cy-2],[cx+2,cy],[cx,cy+2],[cx-2,cy]],'#ffd579');
  }
  const [x,y]=point(cursor);
  ctx.strokeStyle='#ffe198';
  ctx.strokeRect(x,y,Math.max(2,miniWidth),Math.max(2,miniHeight*.75));
  const view=cameraFootprint();
  ctx.strokeStyle='#fff3c0';
  const mapWidth=landscape.width*scaleX, mapHeight=landscape.height*scaleY;
  ctx.strokeRect(left+view.x*mapWidth,top+view.y*mapHeight,view.width*mapWidth,view.height*mapHeight);
}

function renderNavigation(ready=readyUnits()){
  const available=ready.length;
  nextUnit.disabled=!available;
  const upcoming=nextReadyUnit(ready);
  nextUnitArt.clearRect(0,0,nextUnitArt.canvas.width,nextUnitArt.canvas.height);
  drawUnit(nextUnitArt,upcoming?unitSpriteType(upcoming):'infantry','blue');
  document.querySelector('#ready-count').textContent=available;
  document.querySelector('#zoom-level').textContent=Math.round(cameraLevels()[zoomIndex]/58*100)+'%';
  zoomOut.disabled=zoomIndex===0;
  zoomIn.disabled=zoomIndex===cameraLevels().length-1;
  document.querySelector('#map-coordinates').textContent=columns+'×'+rows+' · '+(cursor.y+1)+'행 '+(cursor.x+1)+'열';
  paintOverview();
}

zoomOut.addEventListener('click',()=>{fieldSound('command');changeZoom(-1)});
zoomIn.addEventListener('click',()=>{fieldSound('command');changeZoom(1)});
nextUnit.addEventListener('click',selectNext);
function locateSelection(){
  fieldSound('command');
  cursor=selected?.tile??cursor;
  render(true);
  showTile(cursor,true);
}
locateUnit.addEventListener('click',locateSelection);
viewport.addEventListener('scroll',paintOverview,{passive:true});
new ResizeObserver(resizeArena).observe(viewport);
window.visualViewport?.addEventListener('resize',resizeArena);
overview.addEventListener('click',event=>{
  fieldSound('command');
  if(event.detail===0){
    showTile(cursor,true);
    return;
  }
  const rect=overviewCanvas.getBoundingClientRect();
  const {scaleX,scaleY,left,top}=overviewProjection();
  const x=((event.clientX-rect.left)/rect.width*overviewCanvas.width-left)/scaleX;
  const y=((event.clientY-rect.top)/rect.height*overviewCanvas.height-top)/scaleY;
  centerWorld(Math.max(0,Math.min(landscape.width,x)),Math.max(0,Math.min(landscape.height,y)));
});
document.addEventListener('keydown',event=>{
  if(delegating||document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey||event.repeat
    ||event.target.closest('input,textarea,select,[contenteditable]'))return;
  if(event.code==='KeyN')selectNext();
  if(event.code==='KeyV')locateSelection();
});
