'use strict';

const laboratory=new URLSearchParams(location.search).get('lab')==='1';
const campaignKey='iron-front:campaign:'+mapGeneratorVersion+':boosters-v1';
const titleScreen=document.querySelector('#title-screen');
const campaignLobby=document.querySelector('#campaign-lobby');
const lobbyForm=document.querySelector('#lobby-form');
const lobbyFactions=[...lobbyForm.querySelectorAll('.lobby-faction')];
const savedCampaignsPanel=document.querySelector('#campaign-saves');
const loadCampaignButton=document.querySelector('#load-campaign');
const campaignControls=document.querySelector('#campaign-controls');
const saveCampaignButton=document.querySelector('#campaign-save');
let campaignSeed=null, campaignSlots=defaultCampaignSetup, campaignAlienFaction=true;
let journalSource,journal;
const campaignConfigs=new Map();

function campaignConfig(seed,slots=defaultCampaignSetup,alienFaction=true){
  const key=seed+':'+alienFaction+':'+slots.join(',');
  if(!campaignConfigs.has(key)){
    campaignConfigs.set(key,generateCampaign(seed,slots,alienFaction));
    if(campaignConfigs.size>4)campaignConfigs.delete(campaignConfigs.keys().next().value);
  }
  return campaignConfigs.get(key);
}
let fromTitle=false;

function seedText(seed){
  return seed.toString(16).padStart(8,'0').toUpperCase();
}
function validateCampaign(record){
  if(!record||record.generator!==mapGeneratorVersion||!Number.isInteger(record.seed)||record.seed<0
    ||record.seed>0xffffffff||!record.snapshot)return false;
  const slots=record.slots===undefined?defaultCampaignSetup:record.slots;
  const {snapshot}=record;
  const alienFaction=snapshot.alienFaction===true;
  if(!validCampaignSetup(slots)||(!alienFaction&&slots.includes('zherkan'))
    ||(snapshot.alienFaction!==undefined&&!alienFaction))return false;
  const config=campaignConfig(record.seed,slots,alienFaction);
  if(!validSavedOrbitals(snapshot.orbitals,config,snapshot.round))return false;
  const purchases=snapshot.signaturePurchases;
  if(purchases!==undefined&&(!Array.isArray(purchases)||new Set(purchases).size!==purchases.length
    ||purchases.some(side=>typeof side!=='string'||!Object.hasOwn(config.signatureUnits,side))))return false;
  const draws=savedBoosterDraws(snapshot);
  if(draws!==undefined&&!validBoosterDraws(draws,config,snapshot.round))return false;
  if(snapshot.boosterBonuses!==undefined&&!validBoosterBonuses(snapshot.boosterBonuses,draws,snapshot.round))return false;
  if(record.original!==config.field.join('')
    ||!validSnapshot(snapshot,'random',null,config,1)||!Array.isArray(snapshot.services))return false;
  const propertyPositions=new Set(snapshot.sites.map(({position})=>position));
  if(!validEquipment(snapshot,propertyPositions))return false;
  if(snapshot.units.filter(unit=>unit.type==='genie').length>1
    ||(snapshot.round<floodStart&&!snapshot.units.some(unit=>unit.type==='genie')))return false;
  if(snapshot.units.some(unit=>typeof unit.moved!=='boolean'||typeof unit.fired!=='boolean'
    ||(unit.readyUntil!==null&&!validAmount(unit.readyUntil))
    ||(unit.revealedUntil!=null&&!validAmount(unit.revealedUntil))
    ||(isNeutralLamp(unit)&&(!unit.moved||!unit.fired||unit.lampUntil!=null||unit.squad!=null||unit.hp!==maxHealth(unit)||propertyPositions.has(unit.position)))
    ||(unit.lampUntil!=null&&(unit.type!=='genie'||!unit.moved||!unit.fired
      ||!validAmount(unit.lampUntil)||unit.lampUntil<snapshot.round||unit.lampUntil>snapshot.round+2))
    ||(unit.lampClaim!=null&&(!isLamp(unit)||!Object.hasOwn(snapshot.funds,unit.lampClaim.side)
      ||!config.signatureUnits?.[unit.lampClaim.side]||unit.lampClaim.side===unit.side
      ||!Number.isInteger(unit.lampClaim.count)||unit.lampClaim.count<1||unit.lampClaim.count>=lampClaimTarget(unit)))
    ||passengers(unit).some(cargo=>!validCeoCompany(cargo,record.original))))return false;
  if(!Number.isInteger(snapshot.cursor)||snapshot.cursor<0||snapshot.cursor>=snapshot.terrain.length)return false;
  return snapshot.selection===null||snapshot.units.some(unit=>unit.position===snapshot.selection&&unit.side==='blue');
}

function validCargo(unit){
  if(unit.reserveCargo!=null&&(unit.type!=='carrier'||!unit.cargo||!Array.isArray(unit.reserveCargo)
    ||unit.reserveCargo.length>=carrierCapacity))return false;
  return passengers(unit).every(cargo=>cargo&&canCarry(unit,cargo)&&validRank(cargo.rank)&&validSquad(cargo.squad,unit.side)&&validCapacity(cargo)&&validDrainGrowth(cargo)&&validDeitySummon(cargo)&&Number.isSafeInteger(cargo.hp)&&cargo.hp>=1&&cargo.hp<=maxHealth(cargo)
    &&(cargo.readyTurn==null||validAmount(cargo.readyTurn))
    &&(cargo.revealedUntil==null||validAmount(cargo.revealedUntil)));
}

function loadJournal(){
  try{
    const source=localStorage.getItem(campaignKey);
    if(journal&&journalSource===source)return journal;
    const raw=JSON.parse(source);
    discardRetiredSquads(raw?.current?.snapshot);
    discardRetiredSquads(raw?.previous?.snapshot);
    journal={
      current:validateCampaign(raw?.current)?raw.current:null,
      previous:validateCampaign(raw?.previous)?raw.previous:null
    };
    journalSource=source;
    return journal;
  }catch{
    return {current:null,previous:null};
  }
}
function campaignOptions(){
  const {current,previous}=loadJournal();
  return [['latest',current],['previous',previous]].filter(([,record])=>record)
    .map(([label,record])=>({label,record}));
}

const serializePassenger=cargo=>({type:cargo.type,hp:cargo.hp,...(cargo.deitySummon?{deitySummon:true}:{}),...(cargo.drainGrowth===undefined?{}:{drainGrowth:cargo.drainGrowth}),...(cargo.capacity==null?{}:{capacity:cargo.capacity}),gear:cargo.gear??null,rank:unitRank(cargo),squad:cargo.squad??null,readyTurn:cargo.readyTurn??null,...(cargo.ceoCompany==null?{}:{ceoCompany:cargo.ceoCompany}),...(cargo.signatureOrigin==null?{}:{signatureOrigin:cargo.signatureOrigin}),revealedUntil:cargo.revealedUntil??null});

function createCampaignRecord(){
  const orbitals=savedOrbitals();
  const snapshot={
    ...(campaignAlienFaction?{alienFaction:true}:{}),
    ...(floodStoppedAt===null?{}:{floodStoppedAt}),
    ...(orbitals.length?{orbitals}:{}),
    ...(signaturePurchases.size?{signaturePurchases:[...signaturePurchases]}:{}),
    ...(boosterDraws?{boosterDraws:structuredClone(boosterDraws),boosterBonuses:structuredClone(boosterBonuses)}:{}),
    version:saveVersion,mission:'random',round,squadOrders,elapsedMs:battleElapsedMs(),
    treasure:treasureTile?index(treasureTile.x,treasureTile.y):null,relics:[...foundRelics],
    droppedGear:[...fieldGear].map(([tile,id])=>({position:index(tile.x,tile.y),id})),
    funds:{...treasury},terrain:tiles.map(tile=>tile.key).join(''),
    units:units.map(unit=>({
      side:unit.side,type:unit.type,hp:unit.hp,...(unit.deitySummon?{deitySummon:true}:{}),...(unit.drainGrowth===undefined?{}:{drainGrowth:unit.drainGrowth}),...(unit.capacity==null?{}:{capacity:unit.capacity}),rank:unitRank(unit),squad:unit.squad??null,moved:unit.moved,fired:unit.fired,gear:unit.gear??null,
      readyUntil:unit.readyTurn??null,...(unit.signatureOrigin==null?{}:{signatureOrigin:unit.signatureOrigin}),...(unit.ceoCompany==null?{}:{ceoCompany:unit.ceoCompany}),position:index(unit.tile.x,unit.tile.y),
      revealedUntil:unit.revealedUntil??null,lampUntil:unit.lampUntil??null,lampClaim:unit.lampClaim??null,
      cargo:unit.cargo?serializePassenger(unit.cargo):null,
      ...(unit.reserveCargo?.length?{reserveCargo:unit.reserveCargo.map(serializePassenger)}:{}),
      ...(unit.carrierLaunchRound===round?{carrierLaunchRound:round}:{})
    })),
    sites:[...propertyStates].map(([tile,site])=>({
      position:index(tile.x,tile.y),owner:site.owner,progress:site.progress,...(site.autoRecruit?{autoRecruit:{...site.autoRecruit}}:{})
    })),
    services:[...tileServices].filter(([,usedRound])=>usedRound===round).map(([tile])=>index(tile.x,tile.y)),
    cursor:index(cursor.x,cursor.y),
    selection:selected?index(selected.tile.x,selected.tile.y):null
  };
  return {generator:mapGeneratorVersion,seed:campaignSeed,slots:[...campaignSlots],original:missions.random.field.join(''),snapshot};
}

function writeCampaign(manual=false){
  if(mission.value!=='random'||campaignSeed===null||phase!=='blue'||engagement.open||(equipmentPanel.open&&equipmentClose.hidden))return false;
  clearAbandonedCaptures();
  try{
    const {current,previous}=loadJournal();
    const record=createCampaignRecord();
    const last=current??previous;
    const backup=last?.seed===campaignSeed?previous:last;
    localStorage.setItem(campaignKey,JSON.stringify({current:record,previous:backup?.seed===record.seed?null:backup}));
    saveWriteFailed=false;
    if(manual)message='현재 명령까지 저장했습니다.';
    return true;
  }catch{
    saveWriteFailed=true;
    if(manual)message='브라우저 저장 공간을 사용할 수 없습니다.';
    return false;
  }
}

function startRandom(seed,snapshot=null,slots=defaultCampaignSetup,{boosters=!!savedBoosterDraws(snapshot)}={}){
  campaignAlienFaction=!snapshot||snapshot.alienFaction===true;
  missions.random=campaignConfig(seed,slots,campaignAlienFaction);
  campaignSeed=seed;
  campaignSlots=[...slots];
  campaignLobby.close();
  mission.value='random';
  titleScreen.close();
  savedCampaignsPanel.close();
  reset(null,{boosters,seedZombie:!snapshot});
  if(!snapshot){
    if(boosters)showBoosters();
    return;
  }
  if(boosters){
    boosterDraws=structuredClone(savedBoosterDraws(snapshot));
    boosterBonuses=snapshot.boosterBonuses?structuredClone(snapshot.boosterBonuses):defaultBoosterBonuses(boosterDraws);
  }
  round=snapshot.round;
  startBattleClock(snapshot.elapsedMs);
  for(const side of snapshot.signaturePurchases??[])signaturePurchases.add(side);
  for(const {side,position,launched} of snapshot.orbitals??[])setOrbitalDeployment(side,tiles[position],launched);
  treasureTile=tiles[snapshot.treasure];
  foundRelics=new Set(snapshot.relics.filter(id=>equipment[id].tier>=4));
  fieldGear=new Map(snapshot.droppedGear.map(({position,id})=>[tiles[position],id]));
  restoreSquadOrders(snapshot.squadOrders);
  for(const side of factions)treasury[side]=Math.min(goldLimit,snapshot.funds[side]);
  for(let i=0;i<tiles.length;i++)tiles[i].key=snapshot.terrain[i];
  floodStoppedAt=snapshot.floodStoppedAt??null;
  restoreFlood();
  for(const tile of propertyStates.keys())if(tile.flooded)propertyStates.delete(tile);
  invalidateTerrain();
  units=snapshot.units.map(saved=>({
    type:saved.type,side:saved.side,hp:saved.hp,capacity:saved.capacity,drainGrowth:saved.drainGrowth,deitySummon:saved.deitySummon,gear:saved.gear,rank:saved.rank,squad:saved.squad,ceoCompany:saved.ceoCompany,signatureOrigin:saved.signatureOrigin,tile:tiles[saved.position],
    moved:saved.moved,fired:saved.fired,readyTurn:saved.readyUntil??undefined,
    revealedUntil:saved.revealedUntil??undefined,lampUntil:saved.lampUntil??undefined,lampClaim:saved.lampClaim?{...saved.lampClaim}:undefined,cargo:saved.cargo?{...saved.cargo,side:saved.side}:null,
    reserveCargo:saved.reserveCargo?.map(cargo=>({...cargo,side:saved.side})),carrierLaunchRound:saved.carrierLaunchRound
  }));
  for(const saved of snapshot.sites){
    const tile=tiles[saved.position], property=propertyStates.get(tile);
    property.owner=saved.owner;
    property.autoRecruit=saved.autoRecruit;
    property.progress=saved.progress;
    property.capturer=saved.progress?at(tile):null;
  }
  for(const position of snapshot.services)tileServices.set(tiles[position],round);
  cursor=tiles[snapshot.cursor];
  selected=snapshot.selection===null?null:at(tiles[snapshot.selection]);
  inspecting=!!selected;
  message='저장된 작전을 이어갑니다.';
  if(headquartersRequired()){
    const survivors=activeFactions();
    const owners=new Set([...propertyStates.values()].map(site=>site.owner));
    for(const side of factions){
      if(!survivors.includes(side)&&(owners.has(side)||own(side).length)){
        eliminateFaction(side,survivors[0],'보유 본부가 없습니다.');
      }
    }
  }
  if(placeNeutralZombieIfAbsent())message+=' · 중립 좀비가 전장에 출현';
  resetMusicThreat();
  render();
  showTile(selected?.tile??cursor);
}

function showTitleScreen(){
  stopBattleClock();
  const choices=campaignOptions();
  loadCampaignButton.disabled=!choices.length;
  document.querySelector('#load-hint').textContent=choices.length?'':'저장 없음';
  if(!titleScreen.open){
    titleScreen.showModal();
    void refreshGameStartCounts();
  }
  syncMusic();
}

function useSavedGame({record}){
  startRandom(record.seed,record.snapshot,record.slots);
}

function showSavedGames(launchedFromTitle){
  const choices=campaignOptions();
  if(!choices.length){
    if(launchedFromTitle)showTitleScreen();
    return;
  }
  if(launchedFromTitle&&choices.length===1){
    useSavedGame(choices[0]);
    return;
  }
  fromTitle=launchedFromTitle;
  titleScreen.close();
  fieldManual.close();
  const list=document.querySelector('#campaign-slots');
  list.replaceChildren(...choices.map(option=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='engraved-button';
    const name=document.createElement('span'), detail=document.createElement('small');
    name.textContent=option.label==='latest'?'최근 작전':'보관된 이전 작전';
    const slots=option.record.slots??defaultCampaignSetup;
    const team=campaignConfig(option.record.seed,slots,option.record.snapshot.alienFaction===true).signatureUnits.blue;
    detail.textContent=signatureFactionNames[team]+' · '+slots.length+'파전 · T'+option.record.snapshot.round+' · '+seedText(option.record.seed);
    button.append(makeGlyph(option.label==='latest'?'order':'file'),name,detail);
    button.addEventListener('click',()=>{
      fromTitle=false;
      useSavedGame(option);
    });
    return button;
  }));
  savedCampaignsPanel.showModal();
}

function renderCampaignControls(){
  campaignControls.hidden=laboratory;
  if(laboratory)return;
  const active=mission.value==='random'&&campaignSeed!==null;
  saveCampaignButton.disabled=!active||phase!=='blue';
  document.querySelector('#return-title').disabled=(phase!=='blue'&&phase!=='done');
  document.querySelector('#campaign-load').disabled=(phase!=='blue'&&phase!=='done')||!campaignOptions().length;
  document.querySelector('#campaign-session').textContent=active?'시드 '+seedText(campaignSeed)
    +(saveWriteFailed?' · 저장 불가':''):'이전 방식의 작전';
}

function bootCampaign(){
  reset();
  if(!laboratory)showTitleScreen();
  document.documentElement.removeAttribute('data-booting');
}

titleScreen.addEventListener('cancel',event=>event.preventDefault());
savedCampaignsPanel.addEventListener('close',()=>{
  if(fromTitle){fromTitle=false;showTitleScreen();}
});
function refreshLobby(){
  const count=Number(lobbyForm.elements.players.value);
  for(const [i,select] of lobbyFactions.entries()){
    const inactive=i>=count;
    select.disabled=inactive;
    if(inactive)select.value='random';
    select.closest('li').classList.toggle('slot-closed',inactive);
    select.nextElementSibling.textContent=inactive?'닫힘':'';
    const portrait=select.previousElementSibling;
    if(portrait.dataset.unit!==select.value){
      portrait.dataset.unit=select.value;
      const illustration=unitIllustrations.get(select.value)?.image;
      if(illustration){
        const image=illustration.cloneNode();
        image.alt='';
        portrait.replaceChildren(image);
      }else portrait.textContent='?';
    }
  }
  const choices=lobbyFactions.slice(0,count).map(select=>select.value);
  for(const [i,select] of lobbyFactions.entries()){
    for(const option of select.options){
      option.disabled=option.value!=='random'&&choices.some((type,j)=>j!==i&&type===option.value);
    }
  }
}

for(const select of lobbyFactions){
  select.add(new Option('랜덤 진영','random'));
  for(const [type] of signatureRecruits)select.add(new Option(signatureFactionNames[type],type));
}
lobbyForm.addEventListener('change',refreshLobby);
document.querySelector('#new-campaign').addEventListener('click',()=>{
  lobbyForm.reset();
  refreshLobby();
  campaignLobby.showModal();
});
document.querySelector('#close-campaign-lobby').addEventListener('click',()=>campaignLobby.close());
lobbyForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!campaignLobby.open)return;
  const slots=lobbyFactions.filter(select=>!select.disabled).map(select=>select.value);
  if(!validCampaignSetup(slots))return;
  const {current,previous}=loadJournal();
  const taken=new Set([campaignSeed,current?.seed,previous?.seed]);
  const value=new Uint32Array(1);
  crypto.getRandomValues(value);
  while(taken.has(value[0]))value[0]=(value[0]+1)>>>0;
  startRandom(value[0],null,slots,{boosters:true});
  recordGameStart();
});
loadCampaignButton.addEventListener('click',()=>showSavedGames(true));
document.querySelector('#campaign-load').addEventListener('click',()=>showSavedGames(false));
document.querySelector('#return-title').addEventListener('click',()=>{
  if((phase!=='blue'&&phase!=='done'))return;
  fieldManual.close();
  showTitleScreen();
});
saveCampaignButton.addEventListener('click',()=>{
  writeCampaign(true);
  render();
  renderCampaignControls();
  document.querySelector('#campaign-session').textContent=message;
});
