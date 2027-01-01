'use strict';

const influenceColors={blue:'#5ad8ff',red:'#ff806a',gold:'#f3cc58',jade:'#6ce595'};
let influenceOwners=new Map();
let influenceRevision=0;
let influenceSignature='';

function refreshInfluence(){
  const owned=[...propertyStates].filter(([,site])=>site.owner);
  const signature=terrainRevision+':'+owned.map(([tile,site])=>index(tile.x,tile.y)+'='+site.owner).join(',');
  if(signature===influenceSignature)return;
  influenceSignature=signature;
  influenceRevision++;
  influenceOwners=new Map(owned.map(([tile,site])=>[tile,site.owner]));
}

function drawInfluence(ctx,left,top,right,bottom){
  for(const [tile,side] of influenceOwners){
    const [x,y]=fieldPoint(tile);
    if(x+cellWidth<left||x>right||y+cellHeight<top||y>bottom)continue;
    ctx.save();
    ctx.translate(x+1,y+1);
    ctx.scale((cellWidth-2)/cellWidth,(cellHeight-2)/cellHeight);
    tilePath(ctx);
    ctx.fillStyle=influenceColors[side];
    ctx.globalAlpha=.32;
    ctx.fill();
    ctx.strokeStyle=influenceColors[side];
    ctx.globalAlpha=.65;
    ctx.lineWidth=1.25;
    ctx.stroke();
    ctx.restore();
  }
}
