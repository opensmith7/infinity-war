'use strict';

const recruits = [
  ['infantry',4,'거점 점령'],['scout',5,'지상 은폐 탐지 · 3칸'],['antitank',6,'차량·거수 견제'],
  ['tank',8,'전선 돌파'],['artillery',9,'연속 간접 지원']
];
const theaterRecruits=[
  ['engineer',5,'가교 설치'],['mortar',6,'간접 지원'],['recovery',6,'차량·보병 회복'],
  ['apc',7,'지상 수송'],['rocket',10,'주변 지상 피해 3'],['antiair',8,'항공·비행 특수 유닛 견제'],
  ['fighter',8,'공중 요격'],['helicopter',8,'차량 견제'],['strike',10,'차량·수상함 공격'],['airlift',7,'공중 수송'],
  ['stealth',10,'은폐 제공권'],['tactical',10,'지상 폭격'],['heavy',14,'은폐 범위 폭격'],
  ['sewatch',8,'잠수함 탐지·공격'],['interceptor',9,'빠른 비행기 요격'],['drone',5,'은폐 탐지'],
  ['freighter',8,'일반 지상 유닛 수송'],['rescue',7,'아군 항공기 회복'],
  ['patrol',6,'연안 경비'],['landing',7,'해상 수송'],['destroyer',10,'수상 교전·대잠'],
  ['submarine',9,'잠항'],['carrier',12,'지상·공중 4부대 수송 · 탑승 부대 회복']
];
const allRecruits=[...recruits,...theaterRecruits];
const firstSignatureCost=100;
const repeatSignatureCost=500;
const goldLimit=500;
const deitySummonLimit=7;
const dragonKnightRecruit=['dragonKnight',40,'피격당 피해 1 · 적 격파 시 완전 회복'];
const wukongRecruit=['wukong',45,'공중 · 여의봉 1~2칸 · 지상 분신 소환'];
const ufoRecruit=['ufo',45,'공중 수송 · 거리 제한 없는 순간이동 · 아군 1기 탑승'];
const michaelRecruit=['michael',45,'공중 · 인접 지상·공중 공격 · 대상 계급에 따라 기본 위력 1~18'];
const zombieRecruit=['zombie',30,'감염 능력'];
const teacherRecruit=['teacher',30,'인접 아군을 한 계급 승급'];
const vampireRecruit=['vampire',30,'인접한 적의 현재 체력·병력 20% 흡혈 · 자신의 최대 체력 20% 회복 · 흡혈량이 대상 최대치의 10% 이상이면 공격력·최대 체력 +1'];
const emissaryRecruit=['emissary',24,'체력과 계급이 낮은 인접 적을 회유 · 특수 유닛 제외'];
const signatureRecruits=[
  ['dragon',firstSignatureCost,'1~2칸 공격 · 지상·해상 표적에 광역 피해'],
  ['colossus',firstSignatureCost,'강력한 인접 공격 · 지상·해상·공중 타격'],
  ['deity',firstSignatureCost,'체력 100 · 소환 유닛 최대 '+deitySummonLimit+'기 · 소환 실패 시 체력 -10'],
  ['sentinel',firstSignatureCost,'원거리 공격 · 점령 · 인접 아군 회복'],
  ['zherkan',firstSignatureCost,'궤도 개척 · 적 마비 · 같은 칸·인접 아군 생산비 50% 할인'],
  ['santa',firstSignatureCost,'공중 지원 · 인접 아군 공격 +20% · 턴 종료 회복 · 인접 적이 없으면 빈 장비 슬롯에 선물']
];
const capturers = new Set(['infantry','ceo','antitank','engineer','mortar','artillery','sentinel','wukongClone']);
const properties = {
  B:{name:'벡터 본부',owner:'blue',income:3,workshop:true, headquarters:true},
  R:{name:'베일 본부',owner:'red',income:3,workshop:true, headquarters:true},
  Y:{name:'노바 본부',owner:'gold',income:3,workshop:true,headquarters:true},
  J:{name:'오닉스 본부',owner:'jade',income:3,workshop:true,headquarters:true},
  m:{name:'쇼핑몰',income:1,captureLossRate:.2,marker:'▤'},
  d:{name:'항구',income:1,workshop:true,domain:'sea'},
  a:{name:'비행장',income:1,workshop:true,domain:'air'},
  v:{name:'마을',income:1},p:{name:'보급창',income:2,workshop:true},
  o:{name:'상장 회사',income:6,captureReplacement:'ceo',marker:'₲'},
  i:{name:'일반 회사',income:1,captureLossRate:.1,marker:'◆'}
};
const legacySideNames={blue:'벡터 연합',red:'베일 협약',gold:'노바 연맹',jade:'오닉스 평의회'};
const legacySideShort={blue:'벡터',red:'베일',gold:'노바',jade:'오닉스'};
const signatureFactionNames={dragon:'용',deity:'신',sentinel:'인간',colossus:'거수',santa:'요정',zherkan:'외계'};
let sideNames=legacySideNames,sideShort=legacySideShort;

function setFactionNames(assignments){
  sideNames=assignments?Object.fromEntries(Object.entries(assignments)
    .map(([side,type])=>[side,signatureFactionNames[type]])):legacySideNames;
  sideShort=assignments?sideNames:legacySideShort;
}
const sideInk={blue:'#a8ecf1',red:'#ffb29b',gold:'#f3d889',jade:'#9de4b6'};
const headquarters={blue:'B',red:'R',gold:'Y',jade:'J'};
const strategyPanel = document.querySelector('#strategy');
const propertyInfo = document.querySelector('#property-info');
const recruitMenu = document.querySelector('#recruit-menu');
const recruitButtons = document.querySelector('#recruit-buttons');
const autoRecruitType=document.querySelector('#auto-recruit-type');
const autoRecruitSquad=document.querySelector('#auto-recruit-squad');
const autoRecruitStatus=document.querySelector('#auto-recruit-status');
const repeatRecruit = document.querySelector('#repeat-recruit');
const creditBalance = document.querySelector('#credit-balance');
const findWorkshop = document.querySelector('#find-workshop');
const workshopCount = document.querySelector('#workshop-count');
const workshopArt = document.querySelector('#next-workshop-art').getContext('2d');
const tileServices = new Map();
const propertyStates = new Map();
const signaturePurchases = new Set();
let treasury = null, recentRecruit = null;

function resetEconomy(config){
  treasury=config?Object.fromEntries(factions.map(side=>[side,5])):null;
  recentRecruit=null;
  signaturePurchases.clear();
  propertyStates.clear();
  tileServices.clear();
  strategyPanel.hidden=!treasury;
  findWorkshop.hidden=!treasury;
  document.querySelector('#treasury-hud').hidden=!treasury;
  document.querySelector('#economy-help').hidden=!treasury;
  if(!treasury)return;
  const owners=new Map(config.map(([x,y,side])=>[index(x,y),side]));
  for(const tile of tiles){
    const property=properties[tile.key];
    if(!property)continue;
    const name=property.headquarters&&sideNames!==legacySideNames?sideNames[property.owner]+' 본부':property.name;
    propertyStates.set(tile,{...property,name,homeFaction:property.owner,
      owner:owners.get(index(tile.x,tile.y))??property.owner??null,capturer:null,progress:0});
  }
}

function income(side){
  let total=0;
  for(const [tile,property] of propertyStates)if(property.owner===side&&!orbitalLockdown(side,tile))total+=property.income;
  return total;
}

function collectIncome(side){
  if(treasury)treasury[side]=Math.min(goldLimit,treasury[side]+income(side));
}

function serviceUsed(tile){
  return tileServices.get(tile)===round;
}

function sideCanAct(side){
  return !!treasury&&phase===side&&!engagement.open;
}

function captureStatus(unit){
  if(!unit||!sideCanAct(unit.side)||!capturers.has(unit.type)||unit.fired||unitParalyzed(unit))return false;
  const property=propertyStates.get(unit.tile);
  return !!property&&property.owner!==unit.side;
}

function capture(unit){
  if(!captureStatus(unit))return false;
  const property=propertyStates.get(unit.tile);
  unit.fired=true;
  unit.moved=true;
  if(property.capturer!==unit)property.progress=0;
  property.capturer=unit;
  property.progress++;
  if(property.progress===2){
    secureProperty(property,unit.side);
  }else{
    message=sideNames[unit.side]+' '+property.name+' 점령 지시 · 이 부대가 버티면 다음 턴에 완료';
    if(unit.side==='blue')fieldSound('claim');
  }
  return true;
}

function captureLoss(property,unit){
  if(!property.captureLossRate||!unit)return 0;
  return Math.min(unit.hp-1,Math.max(1,Math.round(unit.hp*property.captureLossRate)));
}

function captureReplacement(property,unit){
  if(!property.captureReplacement||!unit||(unit.ceoCompany!=null&&unit.type==='sentinel'))return null;
  if(unit.type!=='ceo')return property.captureReplacement;
  return unit.ceoCompany!==index(unit.tile.x,unit.tile.y)?'sentinel':null;
}

function secureProperty(property,side){
  const defeated=property.owner;
  const unit=property.capturer;
  const loss=captureLoss(property,unit);
  const lossNotice=loss?' · '+types[unit.type].name+' '+(types[unit.type].hp?'체력 '+loss+' 피해':loss+'기 손실'):'';
  let replacementNotice='';
  if(unit){
    unit.hp-=loss;
    const replacement=captureReplacement(property,unit);
    if(replacement){
      replacementNotice=' · '+unitDisplayName(unit)+' → '+types[replacement].name+' '+(replacement==='sentinel'?'강화':'교체');
      const experience=earnedRanks(unit);
      if(replacement==='ceo')unit.ceoCompany=index(unit.tile.x,unit.tile.y);
      unit.type=replacement;
      delete unit.capacity;
      delete unit.drainGrowth;
      if(side==='blue')fieldSound(replacement==='sentinel'?'ceo-armored':'ceo-change');
      unit.rank=Math.min(startingRank(unit)+experience,rankNames.length-1);
      unit.hp=Math.min(unit.hp,maxHealth(unit));
    }
  }
  const effectNotice=lossNotice+replacementNotice;
  const notice=sideNames[side]+' '+property.name+' 확보 · 턴 수입 +'+property.income+' G'+effectNotice;
  if(defeated!==side)delete property.autoRecruit;
  property.owner=side;
  if(defeated==='blue'&&side!=='blue')fieldSound('territory-lost');
  property.capturer=null;
  property.progress=0;
  if(territoryVictory()){
    message=notice;
    if(defeated&&defeated!==side&&factionDefeated(defeated)){
      eliminateFaction(defeated,side,'마지막 '+(headquartersRequired()?'본부 ':'점령지 ')+property.name+' 상실');
    }
    return effectNotice;
  }
  if(property.headquarters&&defeated===property.homeFaction&&defeated!==side){
    if(factions.length===2)finish(side,'적 본부를 점령했습니다.');
    else if(factionDefeated(defeated))eliminateFaction(defeated,side,'본부를 잃고 남은 전투 부대가 없습니다.');
    else message=sideNames[side]+' '+property.name+' 확보 · '+sideNames[defeated]+' 잔존 부대는 전투를 계속합니다.';
  }
  else message=notice;
  return effectNotice;
}

function neutralizeDeitySite(side){
  const deity=own(side).find(unit=>unit.type==='deity'&&!unitParalyzed(unit));
  const property=propertyStates.get(deity?.tile);
  const formerOwner=property?.owner;
  if(!formerOwner||formerOwner===side)return '';

  delete property.autoRecruit;
  property.owner=null;
  property.capturer=null;
  property.progress=0;
  const notice=sideNames[side]+' · 신이 '+property.name+' 중립화';
  if(territoryVictory()&&factionDefeated(formerOwner)){
    eliminateFaction(formerOwner,side,'마지막 '+(headquartersRequired()?'본부 ':'점령지 ')+property.name+' 중립화');
    return phase==='done'?message:notice+' · '+message;
  }
  return notice;
}

function completeClaims(side){
  clearAbandonedCaptures();
  const claims=[...propertyStates.values()].filter(property=>property.capturer?.side===side&&!unitParalyzed(property.capturer));
  if(!claims.length)return '';
  const effects=[];
  const previousIncome=income(side);
  for(const property of claims){
    effects.push(secureProperty(property,side));
    if(phase==='done')return message;
  }
  return sideNames[side]+' 거점 '+claims.length+'곳 확보 · 수입 +'+(income(side)-previousIncome)+' G'+effects.join('');
}

function clearAbandonedCaptures(){
  for(const [tile,property] of propertyStates){
    if(property.capturer&&(at(tile)!==property.capturer||!capturers.has(property.capturer.type))){
      property.capturer=null;
      property.progress=0;
    }
  }
}

function hasProductionDiscount(tile){
  const site=propertyStates.get(tile);
  return !!site?.owner&&site.workshop&&units.some(unit=>
    unit.type==='zherkan'&&unit.side===site.owner&&unit.hp>0&&!unitParalyzed(unit)&&distance(unit.tile,tile)<=1);
}

function workshopOffers(tile){
  const site=propertyStates.get(tile);
  const offers=productionOffers(site,missions[mission.value]).filter(([type])=>hasUnitUnlock(site.owner,type));
  if(!offers.length)return offers;
  const discount=hasProductionDiscount(tile);
  return offers.map(([type,cost,role])=>{
    const price=types[type].signature&&signaturePurchases.has(site.owner)?repeatSignatureCost:cost;
    return [type,discount?Math.ceil(price/2):price,role];
  });
}

function productionOffers(site,config){
  if(!site?.workshop)return [];
  if(config.field[0].length<50)return recruits;
  const offers=allRecruits.filter(([type])=>domain({type})===(site.domain??'land'));
  const assigned=site.headquarters&&site.owner===site.homeFaction
    ?config.signatureUnits?.[site.owner]:null;
  if(assigned)offers.push(signatureRecruits.find(([type])=>type===assigned));
  offers.push(...(factionUniqueRecruits[assigned]??[]));
  return offers;
}

function launchTile(tile,type,adjacentOnly=false,avoidFlood=false){
  const fits=next=>(!avoidFlood||!floodRisk(next))&&!at(next)&&Number.isFinite(movementCost({type},next));
  if(!adjacentOnly&&baseDomain({type})!=='sea'&&fits(tile))return tile;
  return tile.neighbors.find(fits);
}

function signatureUnitInService(side,type){
  if(!types[type].signature)return null;
  return units.flatMap(unit=>[unit,...passengers(unit)]).find(member=>
    member?.type===type&&(member.signatureOrigin??member.side)===side&&member.ceoCompany==null);
}
const signatureInService=(side,type)=>!!signatureUnitInService(side,type);

const factionProductionLimit=30;
function factionUnitCount(side,matches=null){
  let count=0;
  for(const unit of units){
    for(const member of [unit,...passengers(unit)]){
      if(member.side===side&&(!matches||matches(member)))count++;
    }
  }
  return count;
}

function deitySummonCount(side){
  return factionUnitCount(side,unit=>unit.deitySummon===true);
}

function recruitStatus(side,tile,cost,type=workshopOffers(tile)[0]?.[0]){
  const property=propertyStates.get(tile);
  if(!sideCanAct(side)||property?.owner!==side||!property.workshop)return '아군 생산 거점을 선택하세요.';
  if(orbitalLockdown(side,tile))return orbitalLockdownLabel+' · 생산 불가';
  if(factionUnitCount(side)>=factionProductionLimit)return '진영 생산 한도 '+factionProductionLimit+'기에 도달했습니다.';
  if((side!=='blue'||automaticTurn)&&floodRisk(tile))return '다음 침수 구역입니다.';
  if(!type)return '이 거점에서 생산할 수 있는 유닛이 없습니다.';
  if(!hasUnitUnlock(side,type))return '부스트팩에서 해금해야 합니다.';
  if(signatureInService(side,type))return '배정된 특수 유닛이 이미 생존 중입니다.';
  if(!launchTile(tile,type,false,side!=='blue'||automaticTurn))return '유닛을 배치할 수 있는 빈 칸이 없습니다.';
  if(serviceUsed(tile))return '이번 턴에 이미 사용한 거점입니다.';
  if(treasury[side]<cost)return '잔액이 부족합니다.';
  return '';
}

function deployRecruit(side,type,tile,cost,squad=null){
  treasury[side]-=cost;
  if(types[type].signature)signaturePurchases.add(side);
  const produced={side,type,tile,hp:maxHealth({type}),rank:productionRank(side,type),moved:true,fired:true,cargo:null,squad};
  units.push(produced);
  return produced;
}

function recruit(side,tile,type){
  const offer=workshopOffers(tile).find(([key])=>key===type);
  if(!offer||recruitStatus(side,tile,offer[1],type)){
    if(side==='blue'&&!automaticTurn)fieldSound('denied');
    return false;
  }
  const produced=deployRecruit(side,type,launchTile(tile,type,false,side!=='blue'||automaticTurn),offer[1]);
  tileServices.set(tile,round);
  if(side==='blue')recentRecruit={type,round};
  message=sideNames[side]+' '+types[type].name+' 생산 · '+offer[1]+' G. 다음 턴부터 행동합니다.';
  return produced;
}

function runAutoRecruit(){
  let count=0, spent=0;
  const slots=factionProductionLimit-factionUnitCount('blue');
  for(const [tile,site] of propertyStates){
    if(count>=slots)break;
    if(site.owner!=='blue'||!site.autoRecruit||serviceUsed(tile)||floodRisk(tile)||orbitalLockdown('blue',tile))continue;
    const {type,squad}=site.autoRecruit;
    const offer=workshopOffers(tile).find(([key])=>key===type);
    if(!offer)continue;
    const cost=offer[1];
    if(treasury.blue<cost||signatureInService('blue',type))continue;
    const destination=launchTile(tile,type,true,true);
    if(!destination)continue;
    deployRecruit('blue',type,destination,cost,squad);
    tileServices.set(tile,round);
    count++;
    spent+=cost;
  }
  if(!count)return '';
  return '자동 생산 '+count+'기 · '+spent+' G 사용';
}

function updateAutoRecruit(){
  const site=propertyStates.get(cursor);
  if(!sideCanAct('blue')||site?.owner!=='blue'||!site.workshop||orbitalLockdown('blue',cursor))return;
  const type=autoRecruitType.value;
  if(workshopOffers(cursor).some(([key])=>key===type)){
    const squad=Number(autoRecruitSquad.value)||null;
    if(!validSquad(squad,'blue'))return;
    site.autoRecruit={type,squad};
  }else delete site.autoRecruit;
  renderEconomy();
}

function renderAutoRecruit(site,offers){
  const options=[['','사용 안 함'],...offers.map(([type,cost])=>[type,types[type].name+' · '+cost+' G'])];
  if(options.length!==autoRecruitType.length||options.some(([type,label],i)=>
    type!==autoRecruitType.options[i].value||label!==autoRecruitType.options[i].text)){
    autoRecruitType.replaceChildren(...options.map(([type,label])=>new Option(label,type)));
  }
  const order=site.autoRecruit;
  autoRecruitType.value=order?.type??'';
  autoRecruitSquad.value=order?.squad??0;
  autoRecruitType.disabled=!sideCanAct('blue')||orbitalLockdown('blue',cursor);
  autoRecruitSquad.disabled=!order||autoRecruitType.disabled;
  autoRecruitStatus.textContent=order&&factionUnitCount('blue')>=factionProductionLimit
    ?factionProductionLimit+'기 한도에 도달했습니다. 보유 수가 줄어들면 자동 생산을 재개합니다.'
    :order?'다음 아군 턴부터 빈 인접 칸에 턴당 1기를 생산합니다.'
    :'유닛을 선택하면 매 턴 수입을 받은 뒤 1기를 자동 생산합니다.';
}

function repairOffer(unit,from=unit?.tile){
  const amount=unit?Math.min(3,maxHealth(unit)-unit.hp):0;
  if(!unit||!sideCanAct(unit.side))return {amount,error:'아군 유닛의 행동 차례가 아닙니다.'};
  if(isZombie(unit))return {amount:0,error:'좀비는 회복할 수 없습니다.'};
  if(unitParalyzed(unit))return {amount,error:orbitalLockdownLabel+' · 회복 불가'};
  const naval=domain(unit)==='sea';
  const sites=naval?from.neighbors.filter(tile=>tile.key==='d'&&propertyStates.get(tile)?.owner===unit.side)
    :propertyStates.get(from)?.owner===unit.side?[from]:[];
  if(!sites.length)return {amount,error:naval?'아군 항구에 인접한 해상 유닛을 선택하세요.':'아군 거점에 있는 유닛을 선택하세요.'};
  if(!amount)return {amount,error:'이미 최대 체력입니다.'};
  const activeSites=sites.filter(tile=>!orbitalLockdown(unit.side,tile));
  if(!activeSites.length)return {amount,error:orbitalLockdownLabel+' · 시설 회복 불가'};
  const site=activeSites.find(tile=>!serviceUsed(tile));
  if(unit.fired||!site)return {amount,error:'이번 턴의 행동이나 거점 사용을 이미 마쳤습니다.'};
  if(treasury[unit.side]<amount)return {amount,error:'잔액이 부족합니다.'};
  return {amount,site,error:''};
}

function repairAtProperty(unit){
  const {amount,site,error}=repairOffer(unit);
  if(error)return false;
  treasury[unit.side]-=amount;
  tileServices.set(site,round);
  unit.hp+=amount;
  unit.moved=true;
  unit.fired=true;
  if(unit.side==='blue')fieldSound('repair');
  const recovery=(unit.type==='ceo'?'체력 ':'병력 ')+amount+' 회복';
  message=sideNames[unit.side]+' '+types[unit.type].name+' '+recovery+' · '+amount+' G';
  return true;
}

function propertyDescription(tile){
  const property=propertyStates.get(tile);
  if(!property)return '';
  const lockdown=orbitalLockdown(property.owner,tile);
  return [sideNames[property.owner]??'중립',property.name,property.owner?'보유 중':'미점령',
    lockdown?orbitalLockdownLabel+' · 수입·시설 정지':'턴당 '+property.income+' G',
    property.captureReplacement?'점령 유닛은 CEO로 교체 · CEO가 다른 상장 회사 점령 시 광휘 장갑병으로 강화'
      :property.captureLossRate?'점령 완료 시 현재 병력·체력 '+Math.round(property.captureLossRate*100)+'% 손실 (최소 1 생존)':'',
    property.autoRecruit?'자동 생산 · '+types[property.autoRecruit.type].name:'',
    property.progress?'점령 '+property.progress+'/2 ('+sideNames[property.capturer.side]+')':''].filter(Boolean).join(' · ');
}

function ownedWorkshops(side){
  return [...propertyStates].filter(([,property])=>property.owner===side&&property.workshop).map(([tile])=>tile);
}

function workshopReady(side,tile){
  return workshopOffers(tile).some(([type,cost])=>!recruitStatus(side,tile,cost,type));
}

function nextWorkshop(choices){
  return choices.length?choices[(choices.indexOf(cursor)+1)%choices.length]:null;
}

function renderFactionStrength(){
  document.querySelector('#faction-strength').replaceChildren(...factions.map(side=>{
    const reading=document.createElement('span');
    reading.style.color=sideInk[side];
    reading.textContent=sideShort[side]+' '+factionUnitCount(side)+'/'+factionProductionLimit;
    return reading;
  }));
}

function renderEconomy(){
  if(!treasury){propertyInfo.textContent='';return;}
  creditBalance.textContent=treasury.blue;
  let ownedSites=0;
  for(const property of propertyStates.values()){
    if(property.owner==='blue')ownedSites++;
  }
  document.querySelector('#own-site-count').textContent=ownedSites;
  document.querySelector('#own-unit-count').textContent=factionUnitCount('blue');
  document.querySelector('#own-unit-cap').textContent='/'+factionProductionLimit;
  creditBalance.title='보유 골드 상한 '+goldLimit+' G';
  document.querySelector('#production-balance').textContent=treasury.blue+' G';
  document.querySelector('#income-reading').textContent='+'+income('blue');
  const active=activeFactions();
  document.querySelector('#enemy-reading-value').replaceChildren(...factions.slice(1).map(side=>{
    const reading=document.createElement('span');
    reading.className=side;
    reading.textContent=sideShort[side]+' '+(active.includes(side)?treasury[side]+' G':'탈락');
    return reading;
  }));
  const workshops=ownedWorkshops('blue');
  const available=workshops.filter(tile=>workshopReady('blue',tile));
  document.querySelector('#supply-forecast').textContent='다음 수입 +'+income('blue')+' G · 지금 생산 가능 '+available.length+'/'+workshops.length+'곳';
  renderSave();
  document.querySelector('#enemy-credit').textContent=factions.slice(1).map(side=>sideNames[side]+' '+(active.includes(side)?treasury[side]+' G · 턴당 +'+income(side)+' G':'탈락')).join(' / ');
  const choices=available.length?available:workshops;
  const upcoming=nextWorkshop(choices);
  workshopCount.textContent=choices.length;
  workshopArt.clearRect(0,0,workshopArt.canvas.width,workshopArt.canvas.height);
  if(upcoming)drawLandmark(workshopArt,upcoming);
  findWorkshop.title=upcoming?'다음 증원 · '+propertyStates.get(upcoming).name:'다음 증원';
  findWorkshop.disabled=!sideCanAct('blue')||!workshops.length;
  const property=propertyStates.get(cursor);
  propertyInfo.textContent=propertyDescription(cursor);
  recruitMenu.hidden=property?.owner!=='blue'||!property.workshop;
  if(!recruitMenu.hidden){
    const offers=workshopOffers(cursor);
    renderAutoRecruit(property,offers);
    const note=(!workshopReady('blue',cursor)&&recruitStatus('blue',cursor,Math.min(...offers.map(([,cost])=>cost))))
      ||property.name+' · '+(property.domain==='sea'?'함정은 인접 해역에 진수합니다. · ':'')+'새 유닛은 다음 턴부터 행동합니다.';
    document.querySelector('#recruit-note').textContent=(hasProductionDiscount(cursor)?'제르칸 지원 · 생산비 50% 할인 · ':'')+note;
    const prices=new Map(offers.map(([type,cost])=>[type,cost]));
    for(const button of recruitButtons.children){
      const cost=prices.get(button.dataset.type);
      button.hidden=cost===undefined;
      if(button.hidden)continue;
      const error=recruitStatus('blue',cursor,cost,button.dataset.type);
      button.disabled=!!error;
      const rank=productionRank('blue',button.dataset.type);
      const summary=rank>startingRank({type:button.dataset.type})
        ? button.dataset.role+' · 생산 계급 '+rankNames[rank]:button.dataset.role;
      button.querySelector('.offer-name small').textContent=summary;
      button.querySelector('.offer-price').lastChild.nodeValue=String(cost);
      button.setAttribute('aria-label',types[button.dataset.type].name+' · '+cost+' G · '+summary);
      button.title=error||summary;
    }
  }
  const repeated=repeatWorkshop();
  repeatRecruit.hidden=!repeated||recruitMenu.hidden;
  if(repeated)document.querySelector('#repeat-recruit-label').textContent=types[recentRecruit.type].name+' 추가 생산 · '+repeated.cost+' G';
  renderOpeningOrders();
}

function initEconomy(){
  autoRecruitSquad.append(new Option('미배정','0'),
    ...squadNumbers.map(number=>new Option(number+'번 부대',number)));
  autoRecruitType.addEventListener('change',updateAutoRecruit);
  autoRecruitSquad.addEventListener('change',updateAutoRecruit);
  document.querySelector('#signature-cost').textContent='첫 구매 '+firstSignatureCost+' G, 이후 '+repeatSignatureCost+' G';
  for(const [type,cost,role] of [...allRecruits,...signatureRecruits,emissaryRecruit,vampireRecruit,teacherRecruit,zombieRecruit,dragonKnightRecruit,wukongRecruit,michaelRecruit,ufoRecruit]){
    const button=document.createElement('button');
    button.type='button';
    button.hidden=!recruits.some(([key])=>key===type);
    button.dataset.type=type;
    button.dataset.role=role;
    button.className='offer-tile';
    button.setAttribute('aria-label',types[type].name+' · '+cost+' G · '+role);
    const label=document.createElement('span');
    label.className='offer-name';
    const title=document.createElement('strong');
    title.textContent=types[type].name;
    const detail=document.createElement('small');
    detail.textContent=role;
    label.append(title,detail);
    const price=document.createElement('span');
    price.className='offer-price';
    price.append(makeGlyph('coin'),String(cost));
    button.append(unitArt(type),label,price);
    button.addEventListener('click',event=>{
      const produced=recruit('blue',cursor,type);
      if(produced){
        selected=produced;
        if(event.isTrusted)fieldSound('build');
      }else{
        const offer=workshopOffers(cursor).find(([key])=>key===type);
        if(offer)message=recruitStatus('blue',cursor,offer[1],type);
      }
      render();
    });
    recruitButtons.append(button);
  }
}

function repeatWorkshop(){
  if(!recentRecruit||recentRecruit.round!==round)return null;
  const origin=cursor;
  const workshops=ownedWorkshops('blue').sort((a,b)=>distance(a,origin)-distance(b,origin));
  for(const tile of workshops){
    const offer=workshopOffers(tile).find(([type])=>type===recentRecruit.type);
    if(offer&&!recruitStatus('blue',tile,offer[1],offer[0]))return {tile,cost:offer[1]};
  }
  return null;
}

repeatRecruit.addEventListener('click',event=>{
  const offer=repeatWorkshop();
  if(!offer)return;
  const {tile}=offer;
  const produced=recruit('blue',tile,recentRecruit.type);
  if(!produced)return;
  if(event.isTrusted)fieldSound('build');
  cursor=produced.tile;
  selected=produced;
  render();
  showTile(tile,true);
});

findWorkshop.addEventListener('click',()=>{
  if(!sideCanAct('blue'))return;
  fieldSound('command');
  const workshops=ownedWorkshops('blue');
  const available=workshops.filter(tile=>workshopReady('blue',tile));
  const upcoming=nextWorkshop(available.length?available:workshops);
  if(!upcoming)return;
  cursor=upcoming;
  selected=at(cursor)??null;
  inspecting=true;
  message='선택한 생산 거점의 명령을 확인하세요.';
  render();
  showTile(cursor,true);
  if(!recruitMenu.hidden)openGamePanel(productionPanel);
});

function strategyGoal(unit){
  if(!treasury||!capturers.has(unit.type))return null;
  const targets=[];
  for(const [tile,property] of propertyStates){
    const occupant=at(tile);
    if(property.owner!==unit.side&&(!occupant||occupant===unit))targets.push(tile);
  }
  return targets.length?stepsTo(unit,targets):null;
}

function campaignTerritoryOrder(unit,distances,orders,occupied){
  const capture=capturers.has(unit.type);
  const assignment=capture?orders?.claims:orders?.support;
  let best=null, priority=Infinity;
  for(const [tile,site] of propertyStates){
    if(site.owner===unit.side||(!capture&&!site.owner&&!orders?.claims.has(tile)))continue;
    const positions=capture?[tile]:tile.neighbors.filter(point=>!propertyStates.has(point));
    const available=positions.filter(point=>distances.has(point)&&(!occupied.has(point)||point===unit.tile));
    if(!available.length)continue;
    const travel=Math.min(...available.map(point=>distances.get(point)));
    const value=travel+(assignment?.get(tile)??0)*(capture?18:7)
      -(site.owner?5:0)-(site.headquarters?3:0)
      -(capture?(site.capturer===unit?100:0):(orders?.claims.has(tile)?6:0));
    if(value<priority){priority=value;best={target:tile,available};}
  }
  if(!best)return null;
  if(assignment)assignment.set(best.target,(assignment.get(best.target)??0)+1);
  return {target:best.target,route:stepsTo(unit,best.available),capture};
}

function strategyPositionScore(unit,tile,goal){
  if(!treasury)return 0;
  const property=propertyStates.get(tile);
  const opportunity=capturers.has(unit.type)&&property&&property.owner!==unit.side;
  const canRecover=unit.hp<=maxHealth(unit)-3&&!repairOffer(unit,tile).error;
  return (goal?Math.max(0,14-(goal.get(tile)??14)*3):0)
    +(opportunity?(property.capturer===unit?70:26):0)+(opportunity&&property.headquarters?20:0)+(canRecover?18:0);
}

function strategyAction(unit){
  return capture(unit)||(unit.hp<=maxHealth(unit)-3&&repairAtProperty(unit));
}

function theaterReinforcement(side,workshops){
  const forces=own(side);
  const enemy=opponents(side);
  const capturing=forces.filter(unit=>capturers.has(unit.type)).length;
  const captureTarget=Math.min(4,activeFactions().length);
  const domainCount={land:0,air:0,sea:0};
  const typeCount=new Map();
  for(const unit of forces){
    domainCount[domain(unit)]++;
    typeCount.set(unit.type,(typeCount.get(unit.type)??0)+1);
  }
  const home=bases.get(side);
  const signature=home&&workshopOffers(home).find(([type])=>types[type].signature);
  if(signature&&!forces.some(unit=>unit.type===signature[0]&&unit.ceoCompany==null)){
    if(!recruitStatus(side,home,signature[1],signature[0])){
      recruit(side,home,signature[0]);
      return;
    }
  }
  let best=null;
  for(const tile of workshops){
    for(const [type,cost] of workshopOffers(tile)){
      if(recruitStatus(side,tile,cost,type))continue;
      const candidate={type};
      const category=domain(candidate);
      const counter=enemy.reduce((total,target)=>{
        const power=targetPower(candidate,target);
        return total+(power?power+matchupBonus(candidate,target):0);
      },0)/Math.max(1,enemy.length);
      const balance=(category==='land'?4:2)-domainCount[category];
      const captureNeed=capturers.has(type)&&capturing<captureTarget?7:0;
      const score=balance*2.4+counter+captureNeed-(typeCount.get(type)??0)*3-cost*.12;
      if(!best||score>best.score)best={tile,type,score};
    }
  }
  if(best)recruit(side,best.tile,best.type);
}

function aiRecruit(side){
  if(factionUnitCount(side)>=factionProductionLimit)return;
  const hard=challengeRun?.rules.preset==='breakthrough';
  const workshops=ownedWorkshops(side);
  if(!workshops.length)return;
  const target=nearestEnemyBase(side,own(side)[0]?.tile??workshops[0]);
  if(target)workshops.sort((a,b)=>distance(a,target)-distance(b,target));
  if(largeField()){theaterReinforcement(side,workshops);return;}
  const armorCount=opponents(side).filter(unit=>types[unit.type].vehicle).length;
  const unsettled=[...propertyStates.values()].some(site=>site.owner===null);
  for(let count=0;count<(hard?2:1);count++){
    const forces=own(side);
    const captureCount=forces.filter(unit=>capturers.has(unit.type)).length;
    const interestedInCapture=round>=3&&captureCount<3&&unsettled;
    const favorArmor=armorCount>=2&&(!hard||forces.filter(unit=>unit.type==='antitank').length<2);
    const priority=captureCount<2||interestedInCapture?['infantry','antitank','scout']
      :favorArmor?['antitank','tank','infantry','scout']
      :['artillery','tank','scout','infantry'];
    const offer=priority.map(type=>[type,workshops.find(tile=>workshopOffers(tile)
      .some(([key,cost])=>key===type&&!recruitStatus(side,tile,cost,type)))])
      .find(([,tile])=>tile);
    const available=offer??workshops.flatMap(tile=>workshopOffers(tile)
      .filter(([type,cost])=>!recruitStatus(side,tile,cost,type)).map(([type])=>[type,tile]))[0];
    if(!available)return;
    recruit(side,available[1],available[0]);
  }
}

function renderOpeningOrders(){
  const panel=document.querySelector('#opening-orders');
  const list=document.querySelector('#opening-options');
  const goals=missions[mission.value].opening??[];
  const active=goals.map(([x,y,label])=>[tiles[index(x,y)],label])
    .filter(([tile])=>propertyStates.get(tile)?.owner!=='blue');
  panel.hidden=round>4||!active.length;
  if(panel.hidden)return;
  list.replaceChildren(...active.map(([tile,label])=>{
    const button=document.createElement('button');
    button.type='button';
    const property=propertyStates.get(tile);
    button.textContent=label+' · +'+property.income+' G';
    button.addEventListener('click',()=>{
      if(!sideCanAct('blue'))return;
      fieldSound('command');
      cursor=tile;
      selected=null;
      inspecting=true;
      challengeDossier.close();
      message=label+' · '+propertyDescription(tile);
      render(true);
      showTile(tile,true);
    });
    return button;
  }));
}
