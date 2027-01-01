'use strict';

const mapGeneratorVersion=20;
const campaignInteriorSize=50;
function seededRandom(seed){
  let current=Math.imul(seed^0x7af92091,0x85ebca6b)>>>0;
  return limit=>{
    current=(Math.imul(1664525,current)+1013904223)>>>0;
    return Math.floor(current/4294967296*limit);
  };
}

function generatedNeighbors(x,y,width,height){
  const diagonal=y%2?1:-1;
  return [[x-1,y],[x+1,y],[x,y-1],[x+diagonal,y-1],[x,y+1],[x+diagonal,y+1]]
    .filter(([col,row])=>col>=0&&col<width&&row>=0&&row<height);
}

const campaignTopologies=['plains','woodlands','highlands','basin','lakes'];
const topologyNames={plains:'초원 지대',woodlands:'삼림 지대',highlands:'산악 지대',basin:'내륙 분지',lakes:'호수 지대'};

const defaultCampaignSetup=Object.freeze(['random','random','random','random']);
function validCampaignSetup(slots){
  if(!Array.isArray(slots)||slots.length<2||slots.length>4)return false;
  const picks=slots.filter(type=>type!=='random');
  return slots.every(type=>typeof type==='string'&&(type==='random'||Object.hasOwn(signatureFactionNames,type)))
    &&new Set(picks).size===picks.length;
}

function generateCampaign(seed,slots=defaultCampaignSetup,alienFaction=true){
  if(!validCampaignSetup(slots))throw Error('Invalid campaign setup');
  for(let attempt=0;attempt<12;attempt++){
    const candidate=buildCampaign((seed+Math.imul(attempt,0x9e3779b9))>>>0,slots,alienFaction);
    if(candidate)return candidate;
  }
  throw Error('Could not generate an accessible campaign');
}

function buildCampaign(seed,slots,alienFaction){
  const size=100, interior=campaignInteriorSize, margin=(size-interior)/2;
  const random=seededRandom(seed);
  const assignmentRandom=seededRandom(seed^0xa8d31b73);
  const pool=signatureRecruits.map(([type])=>type).filter(type=>!slots.includes(type)&&(alienFaction||type!=='zherkan'));
  const signatureUnits=Object.fromEntries(Object.keys(headquarters).slice(0,slots.length)
    .map((side,i)=>[side,slots[i]==='random'?pool.splice(assignmentRandom(pool.length),1)[0]:slots[i]]));
  const lakeRandom=seededRandom(seed^0x54ca89b3);
  const riverRandom=seededRandom(seed^0x6c718b21);
  const lakeCount=lakeRandom(4);
  const lakeBasins=Array.from({length:lakeCount},(_,i)=>({
    x:24+i*23+lakeRandom(15),y:23+lakeRandom(55),
    width:7+lakeRandom(11),height:8+lakeRandom(11)
  }));
  const topology=campaignTopologies[random(campaignTopologies.length)];
  const noise=Array.from({length:21},()=>Array.from({length:21},()=>random(1000)/1000));
  const mix=(a,b,t)=>a+(b-a)*t;
  function sample(x,y,period){
    const col=x/period,row=y/period;
    const i=Math.floor(col),j=Math.floor(row);
    const smooth=t=>t*t*(3-2*t);
    const tx=smooth(col-i),ty=smooth(row-j);
    return mix(mix(noise[j][i],noise[j][i+1],tx),mix(noise[j+1][i],noise[j+1][i+1],tx),ty);
  }
  const edge=interior-1;
  const perimeter=Array.from({length:edge*4},(_,i)=>{
    if(i<edge)return [margin+i,margin];
    if(i<edge*2)return [margin+edge,margin+i-edge];
    if(i<edge*3)return [margin+edge*3-i,margin+edge];
    return [margin,margin+edge*4-i];
  });
  const grid=Array.from({length:size},()=>Array(size).fill('w'));
  const formation=[],occupied=new Set(),regions=[];
  const position=(x,y)=>y*size+x;
  const near=(x,y)=>generatedNeighbors(x,y,size,size);
  const read=([x,y])=>grid[y][x];
  function write([x,y],key){grid[y][x]=key;}

  const dominantBay=random(4);
  const bayCenter=12+random(26);
  const phase=Array.from({length:4},()=>random(64)/10);
  const depthLimit=topology==='basin'?15:topology==='lakes'?8:12;
  const cornerCuts=Array.from({length:4},(_,corner)=>
    (topology==='plains'?9:topology==='highlands'&&corner%2===0?15:3)+random(6));
  function indent(distance,side){
    const shelf=2+2.5*Math.sin(distance/8+phase[side])+1.4*Math.sin(distance/3.8+phase[(side+1)%4]);
    const mainBay=side===dominantBay?depthLimit*Math.max(0,1-((distance-bayCenter)/13)**2):0;
    const secondBay=topology==='woodlands'&&side===(dominantBay+2)%4
      ?9*Math.max(0,1-((distance-(49-bayCenter))/11)**2):0;
    return Math.max(0,Math.round(shelf+mainBay+secondBay));
  }

  for(let row=0;row<interior;row++)for(let col=0;col<interior;col++){
    const x=col*2+.5,y=row*2+.5;
    const depth=Math.min(row-indent(col,0),edge-col-indent(row,1),
      edge-row-indent(col,2),col-indent(row,3));
    const corner=Math.min(row+col-cornerCuts[0],row+edge-col-cornerCuts[1],
      edge-row+edge-col-cornerCuts[2],edge-row+col-cornerCuts[3]);
    if(depth<0||corner<0)continue;
    const biome=sample(x,y,14)*.78+sample(99-x,99-y,6)*.22;
    const forest=topology==='woodlands'?.55:.66;
    const lake=depth>=5&&lakeBasins.some(basin=>
      Math.hypot((x-basin.x)/basin.width,(y-basin.y)/basin.height)
        <1+(sample(x,y,6)-.5)*.24);
    write([margin+col,margin+row],lake?'l':biome>forest?'f':'.');
  }

  // Walk a one-hex channel from inland to the first open-water tile.
  const direction=riverRandom(4);
  const riverPhase=riverRandom(64)/10;
  const headwater=15+riverRandom(18);
  const riverStart=17+riverRandom(8);
  const amplitude=2+riverRandom(5);
  const bendLength=4+riverRandom(7);
  function traceRiver(direction){
    function riverPoint(col,row){
      const oriented=direction===0?[col,row]:direction===1?[edge-row,col]
        :direction===2?[edge-col,edge-row]:[row,edge-col];
      return oriented.map(value=>margin+value);
    }
    const tiles=[];
    let row=headwater;
    for(let col=riverStart;col<=edge;col++){
      const first=riverPoint(col,row);
      if(read(first)==='w')return {tiles,mouth:first};
      tiles.push(first);
      const meander=headwater+Math.round(amplitude*Math.sin((col-riverStart)/bendLength+riverPhase));
      if(row!==meander){
        row+=Math.sign(meander-row);
        const bend=riverPoint(col,row);
        if(read(bend)==='w')return {tiles,mouth:bend};
        tiles.push(bend);
      }
    }
    return {tiles,mouth:riverPoint(edge+1,row)};
  }
  const routes=Array.from({length:4},(_,offset)=>traceRiver((direction+offset)%4));
  const {tiles:river,mouth}=routes.find(route=>route.tiles.length>=12)
    ??routes.reduce((longest,route)=>route.tiles.length>longest.tiles.length?route:longest);
  const riverCells=new Set(river.map(tile=>position(...tile)));
  const branches=[];
  const branchCount=riverRandom(3);
  const joins=river.slice(3,-4);
  for(let branch=0;branch<branchCount&&joins.length;branch++){
    const start=riverRandom(joins.length);
    for(let attempt=0;attempt<joins.length;attempt++){
      const join=joins[(start+attempt)%joins.length];
      const nodes=[{tile:join,parent:null,depth:0}];
      const visited=new Set([position(...join)]);
      let tip=null;
      for(const node of nodes){
        if(node.depth>=8+branch){
          tip=node;
          break;
        }
        for(const next of near(...node.tile)){
          const id=position(...next);
          if(visited.has(id)||riverCells.has(id)||!'.fh'.includes(read(next)))continue;
          if(node.depth&&near(...next).some(tile=>riverCells.has(position(...tile))))continue;
          visited.add(id);
          nodes.push({tile:next,parent:node,depth:node.depth+1});
        }
      }
      if(!tip)continue;
      const stream=[];
      for(let node=tip;node.parent;node=node.parent)stream.push(node.tile);
      branches.push({tiles:stream,join});
      for(const tile of stream)riverCells.add(position(...tile));
      break;
    }
  }
  const channels=[river,...branches.map(branch=>branch.tiles)];
  const crossings=channels.flatMap(channel=>channel.slice(2,-2).filter(tile=>{
    const banks=near(...tile).filter(next=>!riverCells.has(position(...next))&&'.fh'.includes(read(next)));
    return banks.some(bank=>banks.some(other=>other!==bank&&!near(...bank)
      .some(next=>position(...next)===position(...other))));
  }));
  const noBridges=riverRandom(3)===0;
  for(const channel of channels)for(const tile of channel)write(tile,'~');
  for(let i=0;i<crossings.length;i+=5){
    write(crossings[i],noBridges||i%2?'q':'=');
  }

  // Trim isolated slivers so every land deployment has an inland route.
  const ground=[];
  for(let y=margin;y<margin+interior;y++)for(let x=margin;x<margin+interior;x++){
    if('.fh=q'.includes(grid[y][x]))ground.push([x,y]);
  }
  const seen=new Set();
  const components=[];
  for(const tile of ground){
    const id=position(...tile);
    if(seen.has(id))continue;
    const component=[tile];
    seen.add(id);
    for(const current of component)for(const next of near(...current)){
      const key=position(...next);
      if(seen.has(key)||!'.fh=q'.includes(read(next)))continue;
      seen.add(key);
      component.push(next);
    }
    components.push(component);
  }
  components.sort((a,b)=>b.length-a.length);
  for(const component of components.slice(1)){
    const water=component.some(tile=>near(...tile).some(next=>read(next)==='w'))?'w':'l';
    for(const tile of component)write(tile,riverCells.has(position(...tile))?'~':water);
  }

  const coast=[];
  for(let y=margin;y<margin+interior;y++)for(let x=margin;x<margin+interior;x++){
    if('.fh'.includes(grid[y][x])&&near(x,y).some(next=>read(next)==='w'))coast.push([x,y]);
  }

  // Fleet deployment is separate from who actually owns each starting region.
  function shuffle(items){
    for(let i=items.length-1;i>0;i--){
      const j=random(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  const sides=shuffle(Object.keys(headquarters)).filter(side=>Object.hasOwn(signatureUnits,side));
  const coastalSides=sides.length===2?[sides[0],null,sides[1],null]:[...sides,...Array(4-sides.length).fill(null)];
  const inlandSides=shuffle(Array.from({length:6},(_,i)=>sides[i%sides.length]));
  const assignment=[...coastalSides,...inlandSides];
  const primary=new Map(sides.map(side=>{
    const slots=assignment.flatMap((owner,i)=>owner===side?[i]:[]);
    return [side,slots[random(slots.length)]];
  }));
  const rotation=random(perimeter.length);
  const mainland=[];
  const interiorGoals=[];
  for(let y=margin+7;y<margin+interior-7;y++){
    for(let x=margin+7;x<margin+interior-7;x++)mainland.push([x,y]);
  }
  for(const y of [margin+12,margin+35])for(const x of [margin+11,margin+25,margin+38]){
    interiorGoals.push([x+random(9)-4,y+random(9)-4]);
  }
  shuffle(interiorGoals);
  for(let slot=0;slot<10;slot++){
    const side=assignment[slot];
    const coastal=slot<4;
    const home=primary.get(side)===slot;
    const aim=coastal?perimeter[(rotation+slot*edge+random(9))%perimeter.length]:interiorGoals[slot-4];
    const candidates=[...(coastal?coast:mainland)].sort(([ax,ay],[bx,by])=>
      Math.hypot(ax-aim[0],ay-aim[1])-Math.hypot(bx-aim[0],by-aim[1]));
    let openingSite;
    for(const candidate of candidates){
      if(!'.fh'.includes(read(candidate))||occupied.has(position(...candidate))
        ||regions.some(({center:[x,y]})=>Math.hypot(candidate[0]-x,candidate[1]-y)<8))continue;
      const shore=near(...candidate).filter(next=>read(next)==='w'&&!occupied.has(position(...next)));
      if(coastal&&!shore.length)continue;
      const grounds=[],visited=new Set([position(...candidate)]);
      const search=[[...candidate,0]];
      for(const [gx,gy,depth] of search){
        if(depth===4)continue;
        for(const next of near(gx,gy)){
          const id=position(...next);
          if(visited.has(id)||occupied.has(id)||!'.fh'.includes(read(next)))continue;
          visited.add(id);
          grounds.push(next);
          search.push([...next,depth+1]);
        }
      }
      if(grounds.length<(home?17:6))continue;
      openingSite={center:candidate,shore,grounds};
      break;
    }
    if(!openingSite)return null;
    const {center,shore,grounds}=openingSite;
    const place=(location,key)=>{
      write(location,key);
      occupied.add(position(...location));
    };
    const waterfront=near(...center).some(next=>!occupied.has(position(...next))
      &&('wl'.includes(read(next))||riverCells.has(position(...next))));
    const dock=coastal||waterfront?center:null;
    if(dock)place(dock,'d');
    const available=dock?grounds:[center,...grounds];
    const [seat,airfield,depot]=available;
    place(seat,home?headquarters[side]:'v');
    place(airfield,'a');
    place(depot,'p');
    regions.push({center,seat,port:dock,airfield,depot,side:home?side:null,headquarters:home?seat:null});
    if(home){
      const reservedSteps=new Set();
      const signature=signatureUnits[side];
      const airborne=domain({type:signature})==='air';
      const land=airborne?['infantry','scout','tank','engineer']:['infantry','scout','tank','engineer',signature];
      const air=airborne?['fighter','helicopter',signature]:['fighter','helicopter'];
      for(const type of land){
        const site=available.find(candidate=>!occupied.has(position(...candidate))
          &&!reservedSteps.has(position(...candidate))&&near(...candidate).some(next=>
            Number.isFinite(movementCost({type}, {key:read(next)}))&&!occupied.has(position(...next))));
        if(!site)return null;
        const exit=near(...site).find(next=>Number.isFinite(movementCost({type}, {key:read(next)}))&&!occupied.has(position(...next)));
        reservedSteps.add(position(...exit));
        place(site,'.');
        formation.push([side,type,...site]);
      }
      for(const type of air){
        const site=available.find(candidate=>!occupied.has(position(...candidate))
          &&!reservedSteps.has(position(...candidate)));
        if(!site)return null;
        place(site,'.');
        formation.push([side,type,...site]);
      }
    }
    if(!coastal||!side)continue;
    const beach=available.find(next=>!occupied.has(position(...next))&&near(...next).some(water=>read(water)==='w'));
    if(beach)place(beach,'s');
    const waterSeen=new Set(shore.map(next=>position(...next)));
    const search=[...shore], sailing=[];
    for(const [sx,sy] of search){
      if(sailing.length>=2)break;
      for(const next of near(sx,sy)){
        const id=position(...next);
        if(read(next)!=='w'||waterSeen.has(id))continue;
        waterSeen.add(id);
        search.push(next);
        if(!occupied.has(id))sailing.push(next);
      }
    }
    if(sailing.length<2)return null;
    for(const next of sailing.slice(0,2))occupied.add(position(...next));
    formation.push([side,'patrol',...sailing[0]],[side,'landing',...sailing[1],'infantry']);
  }

  const owners=regions.filter(region=>region.headquarters).flatMap(({side,headquarters,seat,airfield,depot,port})=>
    [headquarters?null:seat,airfield,depot,port].filter(Boolean).map(site=>[...site,side]));
  const outposts=[];
  const regionalCenters=regions.map(({center})=>center);
  const dryFree=([x,y])=>'.fh'.includes(grid[y][x])&&!occupied.has(position(x,y));
  const away=(site,points,gap)=>points.every(point=>Math.hypot(site[0]-point[0],site[1]-point[1])>=gap);
  function placeOutpost(key,candidates,goal,outpostGap=5){
    const choice=candidates.reduce((best,current)=>{
      if(!dryFree(current)||!away(current,regionalCenters,7)||!away(current,outposts.map(entry=>entry.site),outpostGap))return best;
      const distance=Math.hypot(current[0]-goal[0],current[1]-goal[1]);
      return !best||distance<best.distance?{current,distance}:best;
    },null);
    if(!choice)return false;
    write(choice.current,key);
    outposts.push({key,site:choice.current});
    return true;
  }
  const openCoast=coast.filter(site=>near(...site).some(next=>read(next)==='w'&&!occupied.has(position(...next))));
  for(let i=0;i<4;i++){
    const goal=perimeter[(rotation+i*edge+Math.floor(edge/2))%perimeter.length];
    if(!placeOutpost('d',openCoast,goal))return null;
  }
  const inlandSites=[];
  for(let y=margin+6;y<margin+interior-6;y++){
    for(let x=margin+6;x<margin+interior-6;x++)inlandSites.push([x,y]);
  }
  for(const y of [margin+13,margin+34])for(const x of [margin+12,margin+25,margin+37]){
    if(!placeOutpost('a',inlandSites,[x+random(5)-2,y+random(5)-2]))return null;
    if(!placeOutpost('p',inlandSites,[x+random(5)-2,y+7+random(5)-2]))return null;
  }

  for(let y=2;y<size-2;y++)for(let x=2;x<size-2;x++){
    if(!'.fh'.includes(grid[y][x])||occupied.has(position(x,y)))continue;
    if(near(x,y).some(next=>read(next)==='w')){
      if(random(4)!==0)grid[y][x]='s';
    }else if(random(46)===0){
      const nearby=owners.some(([ox,oy])=>Math.hypot(x-ox,y-oy)<6);
      if(!nearby)grid[y][x]='v';
    }
  }
  const standable=tile=>!['M','w','~','l'].includes(read(tile));
  const facilitySites=outposts.map(({site})=>site);
  function canKeepPeak(tile){
    const adjacent=near(...tile).filter(standable);
    if(adjacent.length<2)return false;
    const queue=[adjacent[0]];
    const seen=new Set([position(...adjacent[0])]);
    const pending=new Set(adjacent.slice(1).map(next=>position(...next)));
    for(const node of queue){
      for(const next of near(...node)){
        const id=position(...next);
        if(seen.has(id)||!standable(next))continue;
        seen.add(id);
        pending.delete(id);
        queue.push(next);
      }
      if(!pending.size)return true;
    }
    return false;
  }
  const ridgeSite=site=>dryFree(site)&&read(site)!=='h'
    &&away(site,regionalCenters,6)&&away(site,facilitySites,2);
  function placePeak(site){
    write(site,'M');
    if(canKeepPeak(site))return true;
    write(site,'h');
    return false;
  }
  const ridgeCount=topology==='highlands'?4:3;
  for(let ridge=0;ridge<ridgeCount;ridge++){
    const startX=margin+12+random(26),startY=margin+12+random(26);
    const angle=(random(8)+.5)*Math.PI/4;
    const length=10+random(9);
    for(let step=0;step<length;step++){
      const offset=step-(length-1)/2;
      const bend=1.7*Math.sin(step/3+ridge);
      const site=[Math.round(startX+Math.cos(angle)*offset-Math.sin(angle)*bend),
        Math.round(startY+Math.sin(angle)*offset+Math.cos(angle)*bend)];
      if(!ridgeSite(site))continue;
      if(step%5<2){
        write(site,'h');
        continue;
      }
      placePeak(site);
    }
  }
  if(!grid.some(row=>row.includes('M'))){
    inlandSites.filter(ridgeSite).some(placePeak);
  }
  if(!grid.some(row=>row.includes('h'))){
    const peak=inlandSites.find(site=>read(site)==='M');
    const lookout=(peak?near(...peak):[]).find(ridgeSite)??inlandSites.find(ridgeSite);
    if(lookout)write(lookout,'h');
  }
  // Mark the shortest buildable gap from each lake to open or planned water.
  const lakeSeen=new Set();
  const canals=[];
  const usableForCanal=tile=>'.fhs'.includes(read(tile))&&!occupied.has(position(...tile));
  for(let y=margin;y<margin+interior;y++)for(let x=margin;x<margin+interior;x++){
    const id=position(x,y);
    if(grid[y][x]!=='l'||lakeSeen.has(id))continue;
    const lake=[[x,y]];
    lakeSeen.add(id);
    for(const tile of lake)for(const next of near(...tile)){
      const key=position(...next);
      if(read(next)!=='l'||lakeSeen.has(key))continue;
      lakeSeen.add(key);
      lake.push(next);
    }
    const queue=lake.map(tile=>({tile,previous:null}));
    const visited=new Set(lake.map(tile=>position(...tile)));
    let outlet;
    for(const node of queue){
      if(near(...node.tile).some(next=>read(next)==='w'||read(next)==='c'||riverCells.has(position(...next)))){
        outlet=node;
        break;
      }
      for(const next of near(...node.tile)){
        const key=position(...next);
        if(visited.has(key)||!usableForCanal(next))continue;
        visited.add(key);
        queue.push({tile:next,previous:node});
      }
    }
    const path=[];
    for(let node=outlet;node?.previous;node=node.previous){
      write(node.tile,'c');
      path.push(node.tile);
    }
    if(path.length)canals.push(path);
  }
  const companyRandom=seededRandom(seed^0x2713088d);
  for(const y of [margin+14,margin+35])for(const x of [margin+14,margin+35]){
    if(!placeOutpost('o',inlandSites,[x+companyRandom(11)-5,y+companyRandom(11)-5]))return null;
  }
  const officeRandom=seededRandom(seed^0x5f402ea1);
  for(const [x,y] of [[25,10],[10,25],[40,25],[25,40]]){
    if(!placeOutpost('i',inlandSites,[margin+x+officeRandom(9)-4,margin+y+officeRandom(9)-4]))return null;
  }
  const islandRandom=seededRandom(seed^0xb7a25d43);
  const islandCenters=[[11,11],[35,11],[60,11],[86,11],[88,34],[88,59],[88,85],
    [64,88],[39,88],[12,88],[11,62],[11,34]];
  for(let i=islandCenters.length-1;i>0;i--){
    const other=islandRandom(i+1);
    [islandCenters[i],islandCenters[other]]=[islandCenters[other],islandCenters[i]];
  }
  const islands=[];
  const islandCount=5+islandRandom(5);
  const largeCount=2+islandRandom(3);
  for(const [i,[anchorX,anchorY]] of islandCenters.slice(0,islandCount).entries()){
    const large=i<largeCount;
    const cx=anchorX+islandRandom(5)-2,cy=anchorY+islandRandom(5)-2;
    const radius=(large?5:2.6)+islandRandom(18)/10;
    const aspect=.76+islandRandom(46)/100;
    const angle=islandRandom(60)/10;
    function fits([x,y]){
      if(x<2||x>=size-2||y<2||y>=size-2||read([x,y])!=='w'||occupied.has(position(x,y)))return false;
      const dx=x-cx,dy=y-cy;
      const contour=1+.16*Math.sin(3*Math.atan2(dy,dx)+angle);
      return Math.hypot(dx/radius,dy/(radius*aspect))<=contour;
    }
    const area=[[cx,cy]];
    const footprint=new Set([position(cx,cy)]);
    for(const tile of area)for(const next of near(...tile)){
      const id=position(...next);
      if(footprint.has(id)||!fits(next))continue;
      footprint.add(id);
      area.push(next);
    }
    const coast=area.filter(tile=>near(...tile).some(next=>!footprint.has(position(...next))));
    for(const tile of area)write(tile,islandRandom(5)===0?'f':'.');
    for(const tile of coast)write(tile,'s');
    const port=coast[islandRandom(coast.length)];
    write(port,'d');
    let depot=null,village=null;
    if(large){
      depot=area[0];
      write(depot,'p');
      village=area.find(tile=>tile!==depot&&!coast.includes(tile));
      write(village,'v');
    }
    islands.push({large,tiles:area,port,depot,village});
  }

  const mallRandom=seededRandom(seed^0x38d19d37);
  for(const [x,y] of [[17,9],[39,17],[9,34],[33,40]]){
    if(!placeOutpost('m',inlandSites,[margin+x+mallRandom(9)-4,margin+y+mallRandom(9)-4],3))return null;
  }

  const formationOrder=['infantry','scout','tank','engineer','fighter','helicopter','patrol','landing',...signatureRecruits.map(([type])=>type)];
  formation.sort((a,b)=>['blue','red','gold','jade'].indexOf(a[0])-['blue','red','gold','jade'].indexOf(b[0])
    ||formationOrder.indexOf(a[1])-formationOrder.indexOf(b[1]));
  return {field:grid.map(row=>row.join('')),economy:owners,formation,signatureUnits,topology,regions,outposts,canals,islands,river:{tiles:river,mouth,branches}};
}

function navigableRiverTiles(river){
  return river?[...river.tiles,...river.branches.flatMap(branch=>branch.tiles)]:[];
}
