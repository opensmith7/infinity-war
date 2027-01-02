'use strict';

const saveVersion = 1;
const resumeButton = document.querySelector('#resume-turn');
const saveNotice = document.querySelector('#save-notice');
const saveKey = (id,preset=null)=>'iron-front:turn:'+id+(preset?':'+preset:'');
const validRank = rank=>rank===undefined||(Number.isInteger(rank)&&rank>=0&&rank<rankNames.length);
const validAmount = amount=>Number.isSafeInteger(amount)&&amount>=0;
let saveWriteFailed = false;

function saveTurn(){
  if(mission.value==='random'){writeCampaign();return;}
  if(!treasury||phase!=='blue')return;
  clearAbandonedCaptures();
  const snapshot={
    version:saveVersion, mission:mission.value, round, squadOrders, elapsedMs:battleElapsedMs(),
    funds:{...treasury},
    services:[...tileServices].filter(([,usedRound])=>usedRound===round).map(([tile])=>index(tile.x,tile.y)),
    terrain:tiles.map(tile=>tile.key).join(''),
    units:units.map(unit=>({side:unit.side,type:unit.type,hp:unit.hp,capacity:unit.capacity,drainGrowth:unit.drainGrowth,deitySummon:unit.deitySummon,rank:unitRank(unit),squad:unit.squad??null,moved:unit.moved,fired:unit.fired,...(unit.ceoCompany==null?{}:{ceoCompany:unit.ceoCompany}),position:index(unit.tile.x,unit.tile.y)})),
    sites:[...propertyStates].map(([tile,property])=>({
      position:index(tile.x,tile.y), owner:property.owner, progress:property.progress,...(property.autoRecruit?{autoRecruit:{...property.autoRecruit}}:{})
    }))
  };
  const preset=challengeRun?.rules.preset;
  if(preset)snapshot.challenge={preset,result:challengeRun.result,contacts:challengeRun.contacts};
  try{
    localStorage.setItem(saveKey(mission.value,preset),JSON.stringify(snapshot));
    saveWriteFailed=false;
  }catch{
    saveWriteFailed=true;
  }
}

function validCapacity(unit){
  if(unit.capacity===undefined)return true;
  if(!canAbsorbType(unit.type)||!Number.isSafeInteger(unit.capacity))return false;
  if(isZombie(unit))return unit.capacity>0;
  const initial=types[unit.type].hp??10;
  return unit.capacity>initial&&unit.capacity%initial===0;
}

function validDrainGrowth(unit){
  return unit.drainGrowth===undefined||(unit.type==='vampire'&&validAmount(unit.drainGrowth)
    &&Number.isSafeInteger(types.vampire.hp+unit.drainGrowth));
}

function validDeitySummon(unit){
  return unit.deitySummon===undefined||(unit.deitySummon===true
    &&['infantry','michael','ceo','sentinel'].includes(unit.type));
}

function validCeoCompany(unit,terrain){
  if(unit.type!=='ceo'&&unit.type!=='sentinel')return unit.ceoCompany==null;
  if(unit.ceoCompany==null)return unit.type==='sentinel';
  return Number.isInteger(unit.ceoCompany)&&terrain[unit.ceoCompany]==='o';
}

function validSnapshot(snapshot,id,preset=null,config=missions[id],minimumRound=2){
  const original=config.field.join('');
  const sides=new Set(config.formation.map(([side])=>side));
  if(!snapshot||snapshot.version!==saveVersion||snapshot.mission!==id
    ||(snapshot.elapsedMs!==undefined&&!validAmount(snapshot.elapsedMs))
    ||!Number.isSafeInteger(snapshot.round+1)||snapshot.round<minimumRound
    ||[...sides].some(side=>!validAmount(snapshot.funds?.[side]))
    ||typeof snapshot.terrain!=='string'||snapshot.terrain.length!==original.length
    ||!validSquadOrders(snapshot.squadOrders,sides)
    ||!Array.isArray(snapshot.units)||snapshot.units.length>original.length
    ||!Array.isArray(snapshot.sites)||!validSavedChallenge(snapshot,preset,id))return false;
  const width=config.field[0].length;
  const submerged=new Set();
  const stoppedAt=snapshot.floodStoppedAt??null;
  if(stoppedAt!==null&&(id!=='random'||!Number.isSafeInteger(stoppedAt)||stoppedAt<floodStart
    ||stoppedAt>snapshot.round||(stoppedAt-floodStart)%floodInterval!==0))return false;
  const limit=id==='random'&&snapshot.round>=floodStart
    ?floodLimit(snapshot.round,firstFloodDepth(width,config.field.length),floodCapFor(config.field),stoppedAt):0;
  for(let i=0;i<original.length;i++){
    if(limit&&floodDepthAt(i%width,Math.floor(i/width),width,config.field.length)<limit){
      if(snapshot.terrain[i]!=='w')return false;
      submerged.add(i);
      continue;
    }
    if(snapshot.terrain[i]!==original[i]&&!(original[i]==='q'&&snapshot.terrain[i]==='=')
      &&!(original[i]==='c'&&snapshot.terrain[i]==='C'))return false;
  }
  const allowedTypes=new Set([...config.formation.map(([,type])=>type),...(config.topology?allRecruits:recruits).map(([type])=>type)]);
  if(id==='random')allowedTypes.add('genie');
  if(Object.values(config.signatureUnits??{}).includes('deity')){
    allowedTypes.add('michael');
    allowedTypes.add('dragon');
    allowedTypes.add('colossus');
  }
  if(Object.values(config.signatureUnits??{}).includes('colossus')){
    allowedTypes.add('wukong');
    allowedTypes.add('wukongClone');
  }
  if(Object.values(config.signatureUnits??{}).includes('dragon'))allowedTypes.add('dragonKnight');
  if(Object.values(config.signatureUnits??{}).includes('sentinel')){allowedTypes.add('teacher');allowedTypes.add('zombie');}
  const emissaryFaction=Object.values(config.signatureUnits??{}).includes('santa');
  if(emissaryFaction){
    allowedTypes.add('emissary');
    allowedTypes.add('vampire');
  }
  if(Object.values(config.signatureUnits??{}).includes('zherkan'))allowedTypes.add('ufo');
  if(original.includes('o')){allowedTypes.add('ceo');allowedTypes.add('sentinel');}
  const riverPositions=new Set(navigableRiverTiles(config.river).map(([x,y])=>y*config.field[0].length+x));
  const occupying=new Map(),summoned=new Set(),assigned=new Set();
  for(const unit of snapshot.units){
    if(!unit||(!sides.has(unit.side)&&!(id==='random'&&(isNeutralLamp(unit)||isNeutralZombie(unit))))||(!allowedTypes.has(unit.type)&&!isNeutralZombie(unit))||!validRank(unit.rank)||!validSquad(unit.squad,unit.side)||!validCapacity(unit)||!validDrainGrowth(unit)||!validDeitySummon(unit)||!Number.isSafeInteger(unit.hp)||unit.hp<1||unit.hp>maxHealth(unit)
      ||!Number.isInteger(unit.position)||unit.position<0||unit.position>=original.length
      ||submerged.has(unit.position)||occupying.has(unit.position)||!Number.isFinite(movementCost(unit,{key:snapshot.terrain[unit.position],navigableRiver:riverPositions.has(unit.position)})))return false;
    if(unit.carrierLaunchRound!=null&&(unit.carrierLaunchRound!==snapshot.round||id!=='random'))return false;
    if(['moved','fired'].some(key=>unit[key]!==undefined&&typeof unit[key]!=='boolean'))return false;
    if(!validCeoCompany(unit,original)||!validCargo(unit))return false;
    for(const member of [unit,...passengers(unit)]){
      if(!allowedTypes.has(member.type)&&!isNeutralZombie(member))return false;
      const origin=member.signatureOrigin??unit.side;
      if(member.signatureOrigin!=null&&(!emissaryFaction||!sides.has(origin)
        ||!types[member.type].signature||member.ceoCompany!=null))return false;
      if(types[member.type].signature&&member.ceoCompany==null){
        const homeType=config.signatureUnits?.[origin];
        if(member.type===homeType){
          if(assigned.has(origin))return false;
          assigned.add(origin);
        }else{
          if(homeType!=='deity'||!['dragon','colossus'].includes(member.type)||summoned.has(origin))return false;
          summoned.add(origin);
        }
      }
    }
    occupying.set(unit.position,unit);
  }
  const surviving=new Set(snapshot.units.filter(unit=>unit.side!==null).map(({side})=>side));
  const owners=new Set();
  const sitePositions=new Set();
  for(let i=0;i<original.length;i++)if(properties[original[i]]&&!submerged.has(i))sitePositions.add(i);
  if(snapshot.sites.length!==sitePositions.size)return false;
  if(snapshot.services!==undefined&&(!Array.isArray(snapshot.services)
    ||new Set(snapshot.services).size!==snapshot.services.length
    ||snapshot.services.some(position=>!sitePositions.has(position))))return false;
  for(const site of snapshot.sites){
    if(!site||!sitePositions.delete(site.position)||(!sides.has(site.owner)&&site.owner!==null)
      ||(site.progress!==0&&site.progress!==1))return false;
    if(site.owner)owners.add(site.owner);
    const source=properties[original[site.position]];
    if(site.autoRecruit!==undefined){
      const order=site.autoRecruit;
      const draws=savedBoosterDraws(snapshot);
      if(!order||site.owner!=='blue'||!validSquad(order.squad,'blue')
        ||(draws&&order.type!=='infantry'&&!draws.blue.includes(order.type))
        ||!productionOffers({...source,homeFaction:source.owner,owner:site.owner},config)
          .some(([type])=>type===order.type))return false;
    }
    if(id!=='random'&&source.headquarters&&site.owner!==source.owner&&sides.size===2)return false;
    const occupier=occupying.get(site.position);
    if(site.progress===1&&(!occupier||!capturers.has(occupier.type)||occupier.side===site.owner))return false;
  }
  if(id==='random')return owners.has('blue')&&owners.size>=2&&[...surviving].every(side=>owners.has(side));
  return surviving.has('blue')&&surviving.size>=2;
}

function validSavedChallenge(snapshot,preset,id){
  const saved=snapshot.challenge;
  if(!preset)return saved==null;
  const rules=challengeRules(preset,id);
  if(!rules||saved?.preset!==preset
    ||(saved.contacts!==null&&(!validAmount(saved.contacts)||saved.contacts>snapshot.terrain.length)))return false;
  if(saved.result===null)return true;
  const result=saved.result;
  if(!result||typeof result.achieved!=='boolean'||typeof result.bonus!=='boolean'
    ||!validAmount(result.secured)||result.secured>snapshot.sites.length
    ||!validAmount(result.turn)||result.turn<1||result.turn>snapshot.round
    ||result.achieved!==(result.secured>=rules.target&&result.turn<=rules.deadline))return false;
  const expected=challengeGrade(result.achieved,result.bonus);
  return result.grade===expected.grade&&result.score===expected.score;
}

function readTurn(preset=challengeRun?.rules.preset??null){
  if(!treasury)return {snapshot:null,note:''};
  try{
    const raw=localStorage.getItem(saveKey(mission.value,preset));
    if(!raw)return {snapshot:null,note:'다음 벡터 연합 턴이 시작될 때 자동 저장합니다.'};
    const snapshot=JSON.parse(raw);
    discardRetiredSquads(snapshot);
    if(validSnapshot(snapshot,mission.value,preset))return {snapshot,note:'저장된 벡터 연합 턴 T'+String(snapshot.round).padStart(2,'0')};
  }catch(error){
    if(error.name==='SecurityError')return {snapshot:null,note:'브라우저에서 로컬 저장을 사용할 수 없습니다.'};
  }
  return {snapshot:null,note:'저장 데이터가 손상되었거나 버전이 다릅니다. 새 작전은 플레이할 수 있습니다.'};
}

function renderSave(){
  if(mission.value==='random'){
    resumeButton.hidden=true;
    saveNotice.textContent='';
    return;
  }
  const {snapshot,note}=readTurn();
  resumeButton.hidden=!snapshot||!!challengeRun;
  resumeButton.disabled=phase==='red'||engagement.open;
  saveNotice.textContent=saveWriteFailed?'이 턴을 로컬에 저장하지 못했습니다. '+note:note;
}

function resumeSavedTurn(preset=null){
  if(phase==='red'||engagement.open)return;
  const {snapshot}=readTurn(preset);
  if(!snapshot){
    render();
    return;
  }
  reset(preset);
  round=snapshot.round;
  startBattleClock(snapshot.elapsedMs);
  restoreSquadOrders(snapshot.squadOrders);
  for(const side of factions)treasury[side]=Math.min(goldLimit,snapshot.funds[side]);
  for(let i=0;i<tiles.length;i++)tiles[i].key=snapshot.terrain[i];
  units=snapshot.units.map(({type,side,hp,capacity,drainGrowth,deitySummon,rank,squad,ceoCompany,position,moved=false,fired=false})=>({
    type,side,hp,capacity,drainGrowth,deitySummon,rank,squad,ceoCompany,tile:tiles[position],moved,fired,cargo:null
  }));
  for(const {position,owner,progress,autoRecruit} of snapshot.sites){
    const tile=tiles[position], property=propertyStates.get(tile);
    property.owner=owner;
    property.autoRecruit=autoRecruit;
    property.progress=progress;
    property.capturer=progress?at(tile):null;
  }
  for(const position of snapshot.services??[])tileServices.set(tiles[position],round);
  if(challengeRun){
    challengeRun.result=snapshot.challenge.result;
    challengeRun.contacts=snapshot.challenge.contacts;
  }
  cursor=own('blue')[0].tile;
  message='저장된 벡터 연합 턴을 이어서 플레이합니다.';
  render();
  showTile(cursor,true);
}
resumeButton.addEventListener('click',()=>resumeSavedTurn());
