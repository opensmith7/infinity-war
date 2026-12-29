'use strict';

const cellWidth=56, cellHeight=70, rowHeight=52.5;
const tileCorners=[[28,0],[56,17.5],[56,52.5],[28,70],[0,52.5],[0,17.5]];
const landscapePalettes={
  '.':['#64764e','#697951','#607450','#667752'],
  f:['#3f624c','#43644b','#3d5e49','#48664c'],
  M:['#586667','#566264','#546466','#5a6867'],
  h:['#777659','#7b795a','#75785b','#7f7a60'],
  s:['#b08e5f','#b39161','#ad8b5d','#b79566'],
  v:['#80764e','#847950','#7c7550','#807651'],
  m:['#697871','#6c7972','#66756e','#6d7b74'],
  d:['#657876','#6b7b75','#607370','#697973'],
  a:['#6f7860','#717b64','#6b795e','#707b68'],
  p:['#71765a','#757659','#6f7356','#74795c'],
  o:['#657b72','#687e74','#627970','#6a8076'],
  i:['#65786d','#697c70','#637569','#6b7e73'],
  B:['#67795f','#697b63','#677861','#6d7e65'],
  J:['#537862','#587b65','#527760','#597e68'],
  Y:['#847850','#80754e','#7c714b','#887a56'],
  R:['#73735a','#79775f','#75765c','#78755b'],
  c:['#807755','#837b58','#817656','#887f5a'],
  C:['#316572','#376d78','#306475','#346c79'],
  l:['#315773','#335c78','#315973','#375e78'],
  '~':['#275768','#285a6a','#2a596b','#2b5c6c'],
  q:['#386d76','#396e75','#3a6e76','#3b7077'],
  w:['#23465f','#244962','#234760','#254a63'],
  '=':['#275768','#285a6a','#2a596b','#2b5c6c']
};
const waterKeys=new Set(['~','l','q','w','=','C']);
let landscape, landscapeSignature='';

function fieldPoint(tile){
  return [(tile.x+(tile.y&1)*.5)*cellWidth,tile.y*rowHeight];
}
function polygon(ctx,points,color){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}
function rectangle(ctx,color,x,y,width,height){
  ctx.fillStyle=color;
  ctx.fillRect(x,y,width,height);
}
function tilePath(ctx){
  ctx.beginPath();
  ctx.moveTo(...tileCorners[0]);
  for(const point of tileCorners.slice(1))ctx.lineTo(...point);
  ctx.closePath();
}
function pixelHash(x,y,n){
  const hash=((x*151+y*163+n*79+17)**2+n*29+y*7)%997;
  return hash<0?hash+997:hash;
}

const chunkSpan=448;
const terrainChunks=new Map();
let terrainRevision=0;

function invalidateTerrain(){
  landscapeSignature='';
  terrainRevision++;
  terrainChunks.clear();
}

function prepareLandscape(){
  landscape=largeField()?{}:document.createElement('canvas');
  landscape.width=(columns+(rows>1?.5:0))*cellWidth;
  landscape.height=Math.ceil(cellHeight+(rows-1)*rowHeight);
  invalidateTerrain();
}

function drawVisibleTerrain(ctx,left,top,right,bottom,scale){
  if(!largeField()){
    ctx.drawImage(landscape,0,0);
    return;
  }
  const stride=scale<.38?4:scale<.62?2:1;
  const span=chunkSpan*stride;
  const openOcean=mission.value==='random';
  const startColumn=openOcean?Math.floor(left/span):Math.max(0,Math.floor(left/span));
  const startRow=openOcean?Math.floor(top/span):Math.max(0,Math.floor(top/span));
  const endColumn=openOcean?Math.ceil(right/span):Math.min(Math.ceil(landscape.width/span),Math.ceil(right/span));
  const endRow=openOcean?Math.ceil(bottom/span):Math.min(Math.ceil(landscape.height/span),Math.ceil(bottom/span));
  for(let y=startRow;y<endRow;y++){
    for(let x=startColumn;x<endColumn;x++){
      const key=stride+':'+y+':'+x;
      const worldX=x*span, worldY=y*span;
      const width=openOcean?span:Math.min(span,landscape.width-worldX);
      const height=openOcean?span:Math.min(span,landscape.height-worldY);
      const chunk=terrainChunks.get(key)??paintTerrainChunk(worldX,worldY,width,height,stride,openOcean);
      terrainChunks.delete(key);
      terrainChunks.set(key,chunk);
      ctx.drawImage(chunk,worldX,worldY,width,height);
    }
  }
  const visibleCount=Math.max(0,endColumn-startColumn)*Math.max(0,endRow-startRow);
  while(terrainChunks.size>Math.max(24,visibleCount))terrainChunks.delete(terrainChunks.keys().next().value);
}

function paintTerrainChunk(x,y,width,height,stride,openOcean){
  const chunk=document.createElement('canvas');
  chunk.width=Math.ceil(width/stride);
  chunk.height=Math.ceil(height/stride);
  const ctx=chunk.getContext('2d');
  ctx.scale(chunk.width/width,chunk.height/height);
  ctx.translate(-x,-y);
  const visible=[];
  const firstRow=Math.floor((y-cellHeight)/rowHeight);
  const lastRow=Math.ceil((y+height)/rowHeight)+1;
  const firstCol=Math.floor(x/cellWidth)-2;
  const lastCol=Math.ceil((x+width)/cellWidth)+1;
  for(let row=openOcean?firstRow:Math.max(0,firstRow);row<(openOcean?lastRow:Math.min(rows,lastRow));row++){
    for(let col=openOcean?firstCol:Math.max(0,firstCol);col<(openOcean?lastCol:Math.min(columns,lastCol));col++){
      // Decorative ocean shares the hex grid, but never enters the gameplay tile array.
      const inBounds=col>=0&&col<columns&&row>=0&&row<rows;
      visible.push(inBounds?tiles[index(col,row)]:{x:col,y:row,key:'w',neighbors:[]});
    }
  }
  paintTerrainTiles(ctx,visible);
  return chunk;
}

function routeToNetwork(start,network){
  if(!network.size)return [];
  const costs=new Map([[start,0]]);
  const parents=new Map();
  const queue=[{tile:start,cost:0}];
  while(queue.length){
    queue.sort((a,b)=>b.cost-a.cost);
    const {tile,cost}=queue.pop();
    if(cost!==costs.get(tile))continue;
    if(network.has(tile)){
      const path=[tile];
      while(parents.has(path.at(-1)))path.push(parents.get(path.at(-1)));
      return path;
    }
    for(const next of tile.neighbors){
      if(!Number.isFinite(terrain[next.key][2]))continue;
      const nextCost=cost+({f:5,h:6,s:3,'=':1}[next.key]??2);
      if(nextCost>=(costs.get(next)??Infinity))continue;
      costs.set(next,nextCost);
      parents.set(next,tile);
      queue.push({tile:next,cost:nextCost});
    }
  }
  return [];
}

function roadNetwork(){
  const anchors=tiles.filter(tile=>'BRYJvpoim='.includes(tile.key));
  const network=new Set();
  const segments=new Map(tiles.map(tile=>[tile,new Set()]));
  for(const tile of anchors){
    const path=routeToNetwork(tile,network);
    network.add(tile);
    for(let i=1;i<path.length;i++){
      const a=path[i-1], b=path[i];
      segments.get(a).add(b);
      segments.get(b).add(a);
      network.add(a);
      network.add(b);
    }
  }
  for(const bridge of anchors.filter(tile=>tile.key==='=')){
    for(const bank of bridge.neighbors.filter(tile=>tile.y===bridge.y&&!waterKeys.has(tile.key))){
      segments.get(bridge).add(bank);
      segments.get(bank).add(bridge);
    }
  }
  return segments;
}

function shoreline(ctx,tile){
  const [x,y]=fieldPoint(tile);
  const water=waterKeys.has(tile.key);
  for(const neighbor of tile.neighbors){
    if(water===waterKeys.has(neighbor.key))continue;
    const [nx,ny]=fieldPoint(neighbor);
    const edge=nx===x+56?1:nx===x-56?4
      :ny>y?(nx>x?2:3):(nx>x?0:5);
    const a=tileCorners[edge], b=tileCorners[(edge+1)%6];
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle=water?'#57938d':tile.key==='s'?'#c4a571':'#415248';
    ctx.lineWidth=water?8:4;
    ctx.stroke();
    if(water){
      ctx.lineWidth=2;
      ctx.strokeStyle='#9cb9a0';
      ctx.stroke();
    }
  }
}

function drawGround(ctx,tile){
  const {x,y,key}=tile;
  const water=waterKeys.has(key);
  const colors=landscapePalettes[key];
  tilePath(ctx);
  ctx.fillStyle=colors[pixelHash(x,y,1)%colors.length];
  ctx.fill();
  ctx.save();
  ctx.clip();
  if(water){
    for(let i=0;i<14;i++){
      const dx=pixelHash(x,y,i+2)%58, dy=pixelHash(y,x,i+53)%69;
      const width=5+pixelHash(x,y,i+28)%18;
      rectangle(ctx,i%4===0?'#417e89':'#21495d',dx,dy,width,1);
      if(i%3===0){
        rectangle(ctx,'#5d9a9c',dx+3,dy-1,Math.max(2,width-8),1);
        rectangle(ctx,'#87acac',dx+6,dy-2,3,1);
      }
    }
    if(tile.navigableRiver){
      const [x0,y0]=fieldPoint(tile);
      ctx.strokeStyle='#77c3be60';
      ctx.lineWidth=1.2;
      ctx.setLineDash([5,4]);
      for(const next of tile.neighbors){
        if(!next.navigableRiver&&next.key!=='w')continue;
        const [nx,ny]=fieldPoint(next);
        ctx.beginPath();
        ctx.moveTo(28,35);
        ctx.lineTo(28+(nx-x0)*.5,35+(ny-y0)*.5);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      if(key==='='){
        const banks=tile.neighbors.filter(next=>!waterKeys.has(next.key));
        if(banks.length>=2){
          const [a,b]=banks.flatMap((first,i)=>banks.slice(i+1).map(second=>[first,second]))
            .reduce((best,pair)=>{
              const span=([first,last])=>Math.hypot(...fieldPoint(first).map((value,i)=>value-fieldPoint(last)[i]));
              return span(pair)>span(best)?pair:best;
            },[banks[0],banks[1]]);
          const edge=bank=>{
            const [bx,by]=fieldPoint(bank);
            return [28+bx-x0,35+by-y0];
          };
          const start=edge(a),end=edge(b);
          const offset=Math.hypot((start[0]+end[0])/2-28,(start[1]+end[1])/2-35);
          if(offset>8){
            drawRiverBridge(ctx,start,[28,35]);
            drawRiverBridge(ctx,[28,35],end);
          }else drawRiverBridge(ctx,start,end);
        }
      }
    }
    if(key==='q'){
      for(const [dx,dy] of [[15,36],[24,39],[33,36],[42,37]]){
        rectangle(ctx,'#254955',dx-1,dy+1,7,3);
        rectangle(ctx,'#879a79',dx,dy,5,2);
        rectangle(ctx,'#c1b589',dx,dy-1,3,1);
      }
    }

  }else{
    const seed=pixelHash(x,y,77);
    const patchX=11+seed%27,patchY=21+seed%18;
    if((key==='.'||key==='s')&&seed%5<2){
      polygon(ctx,[[patchX-12,patchY+3],[patchX-5,patchY-4],[patchX+8,patchY-5],[patchX+16,patchY+14],[patchX+3,patchY+16],[patchX-8,patchY+12]],
        key==='s'?'#dcaa6953':'#88945c58');
    }
    for(let i=0;i<23;i++){
      const dx=pixelHash(x,y,i+5)%56, dy=pixelHash(y,x,i+49)%70;
      const width=1+pixelHash(x,y,i+84)%5;
      const tint=i%4===0?'#cfbd795d':i%3===0?'#8c9965':'#344f3e6e';
      rectangle(ctx,tint,dx,dy,width,1);
      if(i%5===0)rectangle(ctx,tint,dx+2,dy-2,1,2);
    }
  }
  shoreline(ctx,tile);
  ctx.restore();
  ctx.strokeStyle=water?'#0e344235':'#263b284d';
  ctx.lineWidth=.7;
  ctx.stroke();
}

function drawRiverBridge(ctx,a,b){
  const [dx,dy]=[b[0]-a[0],b[1]-a[1]];
  const length=Math.hypot(dx,dy);
  const across=[-dy/length,dx/length];
  const at=(t,width,drop=0)=>[a[0]+dx*t+across[0]*width,a[1]+dy*t+across[1]*width+drop];
  for(const t of [.34,.66]){
    polygon(ctx,[at(t-.035,-5),at(t+.035,-5),at(t+.035,5,7),at(t-.035,5,7)],'#233e46');
    polygon(ctx,[at(t-.027,4),at(t+.027,4),at(t+.027,4,6),at(t-.027,4,6)],'#7e887a');
  }
  polygon(ctx,[at(0,-7),at(1,-7),at(1,7,3),at(0,7,3)],'#364a4e');
  polygon(ctx,[at(0,-7),at(1,-7),at(1,7),at(0,7)],'#aa9f78');
  polygon(ctx,[at(0,-5),at(1,-5),at(1,5),at(0,5)],'#5d6965');
  ctx.setLineDash([3,4]);
  ctx.strokeStyle='#ead7a1';
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(...at(0,0));
  ctx.lineTo(...at(1,0));
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRoad(ctx,a,b,bridge){
  ctx.lineCap='butt';
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.strokeStyle=bridge?'#183341':'#4e5944';
  ctx.lineWidth=bridge?16:12;
  ctx.stroke();
  ctx.strokeStyle=bridge?'#aa9f78':'#939179';
  ctx.lineWidth=bridge?12:8;
  ctx.stroke();
  ctx.strokeStyle=bridge?'#5d6965':'#5c665b';
  ctx.lineWidth=bridge?8:5;
  ctx.stroke();
  ctx.setLineDash([2,5]);
  ctx.strokeStyle=bridge?'#dfc791':'#a69b73';
  ctx.lineWidth=1;
  ctx.stroke();
  ctx.setLineDash([]);
}

function block(ctx,x,y,width,depth,height,colors){
  const [top,front,side,light]=colors;
  polygon(ctx,[[x+2,y+2],[x+width+10,y+2],[x+width+depth+9,y+depth+5],[x+7,y+depth+5]],'#172f3180');
  polygon(ctx,[[x,y-height],[x+width,y-height],[x+width+depth,y+depth-height],[x+depth,y+depth-height]],top);
  polygon(ctx,[[x+depth,y+depth-height],[x+width+depth,y+depth-height],[x+width+depth,y+depth],[x+depth,y+depth]],front);
  polygon(ctx,[[x,y-height],[x+depth,y+depth-height],[x+depth,y+depth],[x,y]],side);
  rectangle(ctx,light,x+depth+1,y+depth-height+1,width-2,1);
  rectangle(ctx,'#182f3260',x+depth,y+depth-2,width,2);
}

function gable(ctx,x,y,w,h,roof){
  block(ctx,x,y,w,5,h,['#b5ad84','#a18c64','#655c46','#e2c38e']);
  polygon(ctx,[[x-2,y-h+3],[x+3,y-h-4],[x+w-2,y-h-4],[x+w+7,y-h+7],[x+5,y-h+7]],roof);
  rectangle(ctx,'#ead09b',x+3,y-h-4,w-5,1);
  rectangle(ctx,'#534d3c',x+w-1,y+1,3,4);
  rectangle(ctx,'#eed0a7',x+8,y-1,2,2);
}

function pine(ctx,x,y,height){
  polygon(ctx,[[x-5,y-1],[x+1,y-1],[x+13,y+5],[x+6,y+8],[x-3,y+5]],'#203e3075');
  rectangle(ctx,'#705f43',x-1,y-4,3,7);
  for(let level=0;level<3;level++){
    const apex=y-height+level*4, spread=3+level*2;
    polygon(ctx,[[x,apex],[x+spread,apex+9],[x+spread-2,apex+11],[x-spread,apex+10]],'#254d3b');
    polygon(ctx,[[x,apex],[x-1,apex+8],[x-spread,apex+9]],level===0?'#a5b471':'#789752');
    rectangle(ctx,'#4e7747',x,apex+7,spread,2);
  }
}

function roadsideDetail(ctx,tile,connections){
  if(tile.key!=='.'||!connections?.size)return;
  const nearSettlement=tile.neighbors.some(next=>'BRYJvp'.includes(next.key));
  const seed=pixelHash(tile.x,tile.y,18);
  if(!nearSettlement||seed%3===0)return;
  const northWest=seed%2===0;
  const x=northWest?12:37;
  const y=northWest?26:49;
  polygon(ctx,[[x-4,y-5],[x+10,y-5],[x+14,y+4],[x+1,y+6],[x-4,y+3]],'#637b72');
  block(ctx,x,y,7,4,6,['#a4aca0','#667d78','#485e5b','#c4c8b1']);
  rectangle(ctx,'#243d43',x+7,y+1,3,2);
}

function drawLandmark(ctx,tile){
  const {key,x,y}=tile;
  if(key==='f'){
    for(const [dx,dy,n] of [[19,25,0],[31,25,1],[41,30,2],[12,36,3],[23,43,4],[37,46,5],[29,53,6]]){
      pine(ctx,dx+(pixelHash(x,y,n)%5)-2,dy,11+pixelHash(x,y,n+11)%8);
    }
  }
  if(key==='c'){
    for(let x=13;x<=41;x+=7){
      rectangle(ctx,'#4f5240',x,34,5,5);
      rectangle(ctx,'#ddbf77',x,34,4,2);
    }
  }
  if(key==='M'){
    const drift=pixelHash(tile.x,tile.y,39)%7;
    polygon(ctx,[[2,48],[15,27],[23,34],[34,13+drift],[49,34],[54,48],[35,58],[15,56]],'#33484d');
    polygon(ctx,[[9,46],[17,24],[24,34],[34,11+drift],[47,33],[52,45],[35,51],[19,52]],'#667a7a');
    polygon(ctx,[[16,27],[20,32],[16,45],[9,47]],'#a1a897');
    polygon(ctx,[[24,38],[34,11+drift],[46,32],[38,29],[33,32],[31,40]],'#aeb9b1');
    polygon(ctx,[[34,11+drift],[48,34],[52,45],[38,47],[39,34]],'#44585d');
    rectangle(ctx,'#c7cbbc',32,18+drift,4,2);
  }
  if(key==='h'){
    const variation=pixelHash(x,y,74)%3;
    ctx.save();
    if(variation===1){ctx.translate(5,8);ctx.scale(.88,.84);}
    if(variation===2){ctx.translate(-2,6);ctx.scale(1.05,.89);}
    polygon(ctx,[[5,45],[14,33],[31,28],[52,39],[47,50],[35,56],[14,54]],'#3e4b40');
    polygon(ctx,[[7,43],[13,35],[30,31],[47,40],[43,46],[35,49],[18,50]],'#a59a71');
    polygon(ctx,[[12,36],[13,26],[25,23],[33,16],[42,20],[46,32],[37,38],[28,36],[19,41]],'#777561');
    polygon(ctx,[[12,33],[19,26],[28,25],[33,16],[40,19],[42,24],[37,29],[30,30],[25,35]],'#c5b084');
    polygon(ctx,[[29,38],[39,34],[47,39],[43,46],[33,48],[23,47]],'#666959');
    for(const [dx,dy] of [[18,28],[30,24],[33,18],[11,44],[28,44]])rectangle(ctx,'#dfc491',dx,dy,4,1);
    rectangle(ctx,'#494e40',38,28,4,5);
    ctx.restore();
  }
  if(key==='i'){
    polygon(ctx,[[5,42],[21,32],[40,32],[52,44],[38,54],[15,51]],'#b4bcac94');
    block(ctx,10,39,26,8,8,['#cdd1c6','#81918a','#4d6662','#f2f1df']);
    polygon(ctx,[[12,15],[17,8],[34,8],[44,15],[44,37],[40,43],[20,43],[14,38]],'#2d514f');
    polygon(ctx,[[16,13],[20,10],[35,10],[42,15],[41,22],[37,24],[21,21]],'#7da6a0');
    polygon(ctx,[[17,17],[41,17],[43,22],[42,36],[38,41],[21,41],[17,36]],'#537e79');
    for(let y=19;y<=39;y+=3){
      const edge=y===19||y===39?2:0;
      polygon(ctx,[[17+edge,y-2],[22,y],[38,y],[43-edge,y-2],
        [42-edge,y],[38,y+1],[22,y+1],[17+edge,y-1]],'#e1e8de');
    }
    polygon(ctx,[[17,9],[20,7],[34,7],[41,12],[38,15],[23,15]],'#a6b7b2');
    for(let y=9;y<=13;y+=2)rectangle(ctx,'#33505f',22+(y-9),y,11,1);
    rectangle(ctx,'#bb654f',27,17,5,2);
    rectangle(ctx,'#2d4d4d',26,44,8,3);
  }
  if(key==='o'){
    polygon(ctx,[[5,43],[17,33],[38,31],[54,42],[42,54],[16,52]],'#b4bcacb0');
    block(ctx,9,39,27,9,8,['#d6dbd2','#7e9391','#4e6669','#e9eee0']);
    block(ctx,10,33,27,9,27,['#c4d0cd','#577a89','#354d60','#edf0df']);
    // The white frame wraps the glass facade and the open roof garden.
    polygon(ctx,[[14,7],[34,7],[40,13],[20,13]],'#324e58');
    polygon(ctx,[[18,9],[32,9],[37,12],[21,12]],'#6a865a');
    polygon(ctx,[[10,6],[37,6],[46,15],[44,16],[36,8],[12,8]],'#f0efe4');
    for(let x=19;x<=46;x+=4)rectangle(ctx,'#d5e2db',x,15,1,27);
    for(let y=15;y<=42;y+=4)rectangle(ctx,'#dbe7de',19,y,27,1);
    for(let x=10;x<19;x+=3)rectangle(ctx,'#a9bbc2',x,x-3,1,27);
    for(let y=11;y<=32;y+=5)polygon(ctx,[[10,y],[19,y+9],[19,y+10],[10,y+1]],'#8ca3ae');
    rectangle(ctx,'#263c4b',29,21,8,16);
    rectangle(ctx,'#a5bab6',30,29,7,2);
    rectangle(ctx,'#d8e0d4',28,21,1,16);
    rectangle(ctx,'#d8e0d4',37,21,1,16);
    rectangle(ctx,'#edf0df',19,41,27,2);
    rectangle(ctx,'#283e46',26,45,11,3);
    rectangle(ctx,'#b9a788',24,44,15,2);
  }
  if(key==='v'){
    polygon(ctx,[[9,33],[32,19],[43,35],[50,47],[37,54],[14,49]],'#ab92645e');
    gable(ctx,11,33,13,9,'#af734b');
    gable(ctx,30,39,10,11,'#728d78');
    gable(ctx,17,48,9,8,'#a48256');
    rectangle(ctx,'#5e654a',21,16,2,6);
    rectangle(ctx,'#dfbf7a',21,16,2,1);
  }
  if(key==='m'){
    polygon(ctx,[[3,43],[13,32],[40,31],[54,39],[48,53],[23,54],[10,50]],'#adbbac96');
    block(ctx,22,34,16,6,23,['#c2cacc','#87959c','#526574','#e7e8dc']);
    for(let y=20;y<38;y+=4){
      for(let x=29;x<43;x+=4)rectangle(ctx,'#435561',x,y,2,2);
    }
    block(ctx,6,37,34,7,15,['#aebec4','#577281','#364e5b','#dce3de']);
    rectangle(ctx,'#315672',13,35,34,8);
    for(let x=15;x<46;x+=3)rectangle(ctx,'#b4c7ca',x,30,1,5);
    rectangle(ctx,'#eac566',17,37,12,2);
    for(let x=17;x<45;x+=5)rectangle(ctx,'#e8b77b',x,41,3,3);
    rectangle(ctx,'#283c48',29,42,6,3);
    rectangle(ctx,'#849293',26,46,15,2);
  }
  if(key==='d'){
    polygon(ctx,[[6,46],[20,32],[44,35],[51,46],[36,53],[13,52]],'#4b6165');
    block(ctx,12,38,20,8,12,['#adad8d','#758b80','#4a6267','#e2c784']);
    for(let x=13;x<45;x+=7)rectangle(ctx,'#d1ad6a',x,46,4,2);
    rectangle(ctx,'#354c56',40,24,3,19);
    rectangle(ctx,'#ddbe7d',35,23,12,3);
  }
  if(key==='a'){
    polygon(ctx,[[7,43],[38,19],[49,26],[19,51]],'#384d50');
    for(let n=0;n<4;n++)rectangle(ctx,'#d8c17f',15+n*8,41-n*6,4,2);
    block(ctx,32,44,15,7,9,['#a5a88b','#718482','#4a6568','#d6c583']);
  }
  if(key==='p'){
    polygon(ctx,[[7,44],[15,25],[39,26],[49,43],[43,50],[13,50]],'#b0a57e69');
    block(ctx,11,35,27,9,15,['#9eaa94','#627f73','#435f53','#c9c8a7']);
    for(const dx of [14,19,24,29,34])rectangle(ctx,'#cad1af',dx,21,1,6);
    rectangle(ctx,'#e2b76d',18,30,23,2);
    for(let i=0;i<3;i++){
      rectangle(ctx,'#253f42',23+i*7,34,5,8);
      rectangle(ctx,'#b5a16c',23+i*7,35,5,1);
    }
    block(ctx,12,47,7,4,5,['#be9364','#7d7450','#455849','#e0bb76']);
  }
  if('BRYJ'.includes(key)){
    const light=sideInk[properties[key].owner];
    polygon(ctx,[[6,40],[15,26],[38,23],[52,36],[48,51],[16,53]],'#c1b08961');
    block(ctx,9,40,31,8,14,['#a0aaa0','#627f7c','#3d565c','#cdd2ae']);
    block(ctx,18,30,16,6,19,['#bdc6ac','#6a8a83','#476670','#e0dcaf']);
    rectangle(ctx,'#c3ceba',28,7,2,9);
    rectangle(ctx,light,30,7,9,4);
    rectangle(ctx,light,26,25,10,3);
    rectangle(ctx,'#304c59',31,35,8,10);
    rectangle(ctx,light,33,37,5,1);
  }
}

function renderLandscape(){
  if(largeField())return;
  const signature=tiles.map(tile=>tile.key).join('');
  if(signature===landscapeSignature)return;
  landscapeSignature=signature;
  const ctx=landscape.getContext('2d');
  ctx.clearRect(0,0,landscape.width,landscape.height);
  paintTerrainTiles(ctx,tiles,roadNetwork());
}

function paintTerrainTiles(ctx,ground,roads=new Map()){
  for(const tile of ground){
    ctx.save();
    ctx.translate(...fieldPoint(tile));
    drawGround(ctx,tile);
    ctx.restore();
  }
  for(const [tile,neighbors] of roads){
    if(!neighbors.size)continue;
    const [x,y]=fieldPoint(tile);
    ctx.save();
    ctx.translate(x,y);
    tilePath(ctx);
    ctx.clip();
    for(const neighbor of neighbors){
      const [nx,ny]=fieldPoint(neighbor);
      drawRoad(ctx,[28,35],[28+nx-x,35+ny-y],tile.key==='=');
    }
    ctx.restore();
  }
  for(const tile of ground){
    ctx.save();
    ctx.translate(...fieldPoint(tile));
    roadsideDetail(ctx,tile,roads.get(tile));
    drawLandmark(ctx,tile);
    ctx.restore();
  }
}

function drawTerrainPortrait(ctx,tile){
  ctx.save();
  ctx.translate(6,2);
  ctx.scale(.91,.86);
  drawGround(ctx,tile);
  drawLandmark(ctx,tile);
  ctx.restore();
}

function drawBattleScenery(tile){
  const canvas=document.querySelector('#battle-scenery');
  const ctx=canvas.getContext('2d');
  const {width,height}=canvas;
  const sea=waterKeys.has(tile.key);
  const sky=ctx.createLinearGradient(0,0,0,75);
  sky.addColorStop(0,'#233347');
  sky.addColorStop(.76,'#74888a');
  sky.addColorStop(1,'#cab393');
  rectangle(ctx,sky,0,0,width,height);
  for(const [depth,color] of [[0,'#6f8280'],[1,'#536e71'],[2,'#39575e']]){
    for(let x=0;x<width;x+=2){
      const offset=x+tile.x*4+depth*61;
      const ridge=45+depth*6+Math.round(Math.sin(offset/(28-depth*4))*7+Math.cos(offset/9)*4);
      rectangle(ctx,color,x,ridge,2,height-ridge);
    }
  }
  const ground=ctx.createLinearGradient(0,60,0,height);
  ground.addColorStop(0,sea?'#517a83':'#77775f');
  ground.addColorStop(.42,sea?'#365d71':'#4f695c');
  ground.addColorStop(1,sea?'#203e54':'#2d4940');
  rectangle(ctx,ground,0,61,width,height-61);
  if(tile.key==='s')rectangle(ctx,'#7a806b',0,53,width,31);
  if(!sea){
    polygon(ctx,[[0,118],[107,62],[169,62],[315,150],[0,150]],'#3f5552');
    polygon(ctx,[[0,133],[121,62],[144,62],[281,150],[0,150]],'#617474');
    for(const [x,y,w,h] of [[114,82,11,1],[97,98,18,2],[72,122,24,2]])rectangle(ctx,'#a2a89a',x,y,w,h);
  }
  for(let i=0;i<115;i++){
    const x=pixelHash(tile.x,tile.y,i+5)%width;
    const y=62+pixelHash(tile.y,tile.x,i+111)%(height-62);
    const length=2+Math.floor((y-50)/8)+pixelHash(tile.x,tile.y,i+55)%(sea?16:7);
    rectangle(ctx,sea?'#67929660':'#92a68747',x,y,length,1);
  }
  for(const [x,y] of [[19,52],[278,47]]){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(.68,.68);
    drawLandmark(ctx,tile);
    ctx.restore();
  }
}
