'use strict';

const fieldPointers=new Map();
let gesture=null, wheelZoomAt=-Infinity;

function resetFieldInput(){
  for(const id of fieldPointers.keys())if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
  fieldPointers.clear();
  gesture=null;
}
function eventPoint(event){
  const bounds=surface.getBoundingClientRect();
  return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
}
function startPan(point,dragging=false){
  return {mode:dragging?'drag':'tap',start:point,left:viewport.scrollLeft,top:viewport.scrollTop};
}
function pinchGeometry(){
  const [first,second]=fieldPointers.values();
  return {x:(first.x+second.x)/2,y:(first.y+second.y)/2,gap:Math.hypot(first.x-second.x,first.y-second.y)};
}
function pointToTile(point){
  return tileAtScreen(point.x,point.y);
}

surface.addEventListener('pointerdown',event=>{
  if(event.button!==0||engagement.open||fieldManual.open)return;
  const point=eventPoint(event);
  fieldPointers.set(event.pointerId,point);
  surface.setPointerCapture(event.pointerId);
  if(fieldPointers.size===1)gesture=startPan(point);
  else if(fieldPointers.size===2&&surface.classList.contains('pannable'))gesture={mode:'pinch',...pinchGeometry()};
});

surface.addEventListener('pointermove',event=>{
  const point=eventPoint(event);
  if(!fieldPointers.has(event.pointerId)){
    const tile=pointToTile(point);
    if(hoverTile!==tile){
      hoverTile=tile;
      if(tile)previewTarget(tile);
      else clearTargetPreview();
      requestFieldFrame();
    }
    return;
  }
  fieldPointers.set(event.pointerId,point);
  if(!gesture||!surface.classList.contains('pannable'))return;
  if(gesture.mode==='pinch'){
    const next=pinchGeometry();
    viewport.scrollBy(gesture.x-next.x,gesture.y-next.y);
    const ratio=next.gap/Math.max(1,gesture.gap);
    if(ratio>1.23||ratio<.81){
      changeZoom(ratio>1?1:-1,next.x,next.y);
      gesture.gap=next.gap;
    }
    gesture.x=next.x;
    gesture.y=next.y;
    return;
  }
  const dx=point.x-gesture.start.x, dy=point.y-gesture.start.y;
  if(gesture.mode==='tap'&&Math.hypot(dx,dy)<8)return;
  gesture.mode='drag';
  viewport.scrollTo(gesture.left-dx,gesture.top-dy);
});

function releasePointer(event){
  if(!fieldPointers.has(event.pointerId))return;
  const point=eventPoint(event);
  const tile=pointToTile(point);
  const tap=event.type==='pointerup'&&fieldPointers.size===1&&gesture?.mode==='tap'
    &&Math.hypot(point.x-gesture.start.x,point.y-gesture.start.y)<8;
  fieldPointers.delete(event.pointerId);
  if(!fieldPointers.size)gesture=null;
  else if(fieldPointers.size===1)gesture=startPan(fieldPointers.values().next().value,true);
  if(tap&&tile)dispatchTileAction(tile,event.isTrusted);
}
surface.addEventListener('pointerup',releasePointer);
surface.addEventListener('pointercancel',releasePointer);
surface.addEventListener('lostpointercapture',releasePointer);
surface.addEventListener('pointerleave',()=>{
  hoverTile=null;
  clearTargetPreview();
  requestFieldFrame();
});

surface.addEventListener('wheel',event=>{
  if(!surface.classList.contains('pannable'))return;
  event.preventDefault();
  const now=performance.now();
  if(!event.deltaY||now-wheelZoomAt<110)return;
  const point=eventPoint(event);
  changeZoom(event.deltaY<0?1:-1,point.x,point.y);
  wheelZoomAt=now;
},{passive:false});

// A map pan invalidates the tile previously under a stationary pointer.
viewport.addEventListener('scroll',()=>{
  hoverTile=null;
  clearTargetPreview();
},{passive:true});
