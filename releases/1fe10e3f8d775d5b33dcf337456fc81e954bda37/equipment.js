'use strict';

const rarities=[
  ['커먼',35,'#c6cfd3'],['언커먼',27,'#8fdb9e'],['레어',20,'#88beff'],
  ['에픽',12,'#d0a4ff'],['유니크',5,'#ff9f81'],['레전더리',1,'#ffdc82']
];
const equipment={
  lining:{name:'완충 내피',tier:0,defense:1},
  drive:{name:'경량 구동기',tier:1,move:1},
  sight:{name:'흡수 코어',art:'siphon',tier:1,recovery:2},
  shield:{name:'반응 장갑',tier:2,defense:2},
  coil:{name:'과급 코일',tier:2,attack:2},
  greaves:{name:'질주 모듈',tier:2,move:2},
  prism:{name:'위상 프리즘',tier:3,attack:3,move:1},
  bastion:{name:'철벽 오브',tier:3,defense:3,move:1},
  wings:{name:'천공의 날개',tier:3,flight:true},
  skybow:{name:'폭풍궁',tier:3,airPower:4},
  bladewings:{name:'칼날 날개',tier:4,flight:true,airPower:6},
  starblade:{name:'별을 가르는 검',tier:5,attack:18}
};
const equipmentArt=id=>'media/equipment/'+(equipment[id]?.art??id)+'.webp';
const equipmentEffect=item=>item.flight||item.airPower?[
  item.flight?'지상·해상 유닛을 공중 유닛으로 전환':'',
  item.airPower?'대공 무장이 없으면 대공 위력 '+item.airPower:''
].filter(Boolean).join(' · '):item.recovery?'선공으로 격파 시 체력·병력 '+item.recovery+' 회복':[['attack','공격'],['defense','방어'],['move','이동']].filter(([key])=>item[key])
  .map(([key,label])=>label+' +'+item[key]).join(' · ');
const gearBonus=(unit,key)=>equipment[unit.gear]?.[key]??0;
const hasFlightGear=unit=>baseDomain(unit)!=='air'&&gearBonus(unit,'flight');
function gearChangeBlock(unit,id){
  if(Number.isFinite(movementCost({...unit,gear:id},unit.tile)))return '';
  return baseDomain(unit)==='sea'?'항해할 수 있는 물 위에서만 날개를 해제할 수 있습니다.'
    :'지상으로 돌아온 뒤 날개를 해제하세요.';
}
const unitMove=unit=>types[unit.type].move+gearBonus(unit,'move');
const equipmentPanel=document.querySelector('#equipment-panel');
const chestArt=new Image();
chestArt.onload=()=>requestFieldFrame();
chestArt.src='media/equipment/chest.svg';
const equipmentChoices=document.querySelector('#equipment-choices');
const equipmentClose=document.querySelector('#equipment-close');
const equipmentRevealTimes=[300,420,570,780,1050,1600];
const equipmentRevealSounds=['common','uncommon','rare','epic','unique','legendary'];
let equipmentReveal=null;
let treasureTile=null, foundRelics=new Set(), fieldGear=new Map();
equipmentPanel.addEventListener('cancel',event=>{
  if(equipmentClose.hidden||equipmentReveal)event.preventDefault();
});

function resetTreasure(){
  equipmentPanel.close();
  treasureTile=null;
  foundRelics=new Set();
  fieldGear=new Map();
  if(territoryVictory())placeTreasure();
}
function placeTreasure(previous=null){
  const occupied=new Set(units.map(unit=>unit.tile));
  const open=reachableCampaignLand().filter(tile=>tile!==previous&&!occupied.has(tile)&&!propertyStates.has(tile)&&!fieldGear.has(tile));
  treasureTile=open[Math.floor(Math.random()*open.length)]??null;
}
function rollEquipment(random=Math.random,minTier=0){
  const pools=rarities.map((_,tier)=>Object.keys(equipment)
    .filter(id=>tier>=minTier&&equipment[id].tier===tier&&!foundRelics.has(id)));
  const total=rarities.reduce((sum,[,weight],tier)=>sum+(pools[tier].length?weight:0),0);
  let roll=random()*total;
  for(const [tier,[,weight]] of rarities.entries()){
    if(!pools[tier].length)continue;
    if(roll<weight)return pools[tier][Math.floor(random()*pools[tier].length)];
    roll-=weight;
  }
}
function canOpenTreasure(unit){
  return !!unit&&unit.side===phase&&!isLamp(unit)&&!unit.fired&&!unitParalyzed(unit)
    &&(capturers.has(unit.type)||types[unit.type].signature===true);
}
function canClaimTreasure(unit,tile){
  return !!treasureTile&&tile===treasureTile&&canOpenTreasure(unit)&&distance(unit.tile,tile)<=1
    &&(!at(tile)||at(tile)===unit);
}
function dropGear(id,origin){
  if(!id)return;
  const occupied=new Set(units.map(unit=>unit.tile));
  const clear=tile=>tile!==treasureTile&&!fieldGear.has(tile);
  const open=tile=>clear(tile)&&!occupied.has(tile)&&!propertyStates.has(tile);
  const dry=tile=>Number.isFinite(movementCost({type:'infantry'},tile));
  const nearby=origin.neighbors.filter(tile=>open(tile)&&dry(tile));
  const remote=nearby.length?nearby:reachableCampaignLand().filter(open);
  const available=remote.length?remote:tiles.filter(tile=>clear(tile)&&dry(tile));
  const tile=available[Math.floor(Math.random()*available.length)];
  if(tile)fieldGear.set(tile,id);
  return tile;
}

function dropLostEquipment(unit){
  dropGear(unit.gear,unit.tile);
  for(const passenger of passengers(unit))dropGear(passenger.gear,unit.tile);
}

function claimTreasure(unit,tile){
  if(!canClaimTreasure(unit,tile))return false;
  const id=rollEquipment(Math.random,3);
  if(equipment[id].tier>=4)foundRelics.add(id);
  spendEquipmentAction(unit);
  placeTreasure(tile);
  if(unit.side==='blue'&&!automaticTurn)fieldSound('chest');
  receiveEquipment(unit,id,{treasure:true});
  return true;
}

function spendEquipmentAction(unit){
  unit.moved=unit.fired=true;
  restGenie(unit);
}

function canPickUpGear(unit,tile){
  return !!unit&&unit.side===phase&&!isLamp(unit)&&!unit.fired&&!unitParalyzed(unit)&&fieldGear.has(tile)
    &&distance(unit.tile,tile)<=1&&(!at(tile)||at(tile)===unit);
}

function pickUpGear(unit,tile){
  if(!canPickUpGear(unit,tile))return false;
  const id=fieldGear.get(tile);
  if(unit.side!=='blue'&&(gearChangeBlock(unit,id)||(unit.gear&&equipment[unit.gear].tier>=equipment[id].tier)))return false;
  fieldGear.delete(tile);
  spendEquipmentAction(unit);
  receiveEquipment(unit,id);
  return true;
}

function canGiveGear(from,to){
  return !!to&&from.side===to.side&&from.side===phase&&!from.fired&&!unitParalyzed(from)&&!isLamp(from)&&!isLamp(to)
    &&distance(from.tile,to.tile)===1&&!!from.gear&&!gearChangeBlock(from,null)&&!gearChangeBlock(to,from.gear);
}

function giveGear(from,to){
  if(!canGiveGear(from,to))return;
  const id=from.gear;
  delete from.gear;
  spendEquipmentAction(from);
  receiveEquipment(to,id);
  render();
}

function receiveEquipment(unit,id,{treasure=false}={}){
  const previous=unit.gear;
  const blocked=gearChangeBlock(unit,id);
  const notify=unit.side==='blue'&&!automaticTurn;
  if(notify){
    const tier=equipment[id].tier;
    fieldSound(treasure?'loot-'+equipmentRevealSounds[tier]
      :tier===5?'legendary':tier===4?'unique':tier===3?'epic':'item');
  }
  const choose=!!previous&&!blocked&&notify&&previous!==id;
  if(choose){
    showEquipment(id,'장착할 장비를 선택하세요. 나머지는 전장에 떨어집니다.',false,treasure);
    for(const [keep,discard] of [[id,previous],[previous,id]]){
      const item=equipment[keep];
      const button=equipmentButton(item.name+' 장착 · '+rarities[item.tier][0]+' · '+equipmentEffect(item),()=>{
        equipmentPanel.close();
        finishEquipmentChoice(unit,keep,discard);
        showEquipment(keep,'장착 완료 · '+equipment[discard].name+'을 전장에 떨어뜨렸습니다.');
        render();
      });
      equipmentChoices.append(button);
    }
    if(!equipmentReveal)equipmentChoices.firstElementChild.focus();
    return;
  }
  const replace=!blocked&&(!previous||equipment[id].tier>equipment[previous].tier);
  const keep=replace?id:previous;
  const discard=replace?previous:id;
  finishEquipmentChoice(unit,keep,discard);
  if(notify){
    showEquipment(id,replace?'장비 획득 · 자동 장착':(blocked?blocked+' ':'')+'장비를 전장에 떨어뜨렸습니다.',true,treasure);
  }
}

function finishEquipmentChoice(unit,keep,discard){
  if(keep)unit.gear=keep;
  dropGear(discard,unit.tile);
  message=sideNames[unit.side]+' · '+(keep?equipment[keep].name+' 장착':'장착 장비 없음')
    +(discard?' · '+equipment[discard].name+' 드랍':'');
}

function equipmentButton(label,onClick){
  const button=document.createElement('button');
  button.type='button';
  button.className='engraved-button';
  button.textContent=label;
  button.addEventListener('click',onClick);
  return button;
}

function setEquipmentRevealing(revealing){
  equipmentPanel.toggleAttribute('data-revealing',revealing);
  equipmentPanel.setAttribute('aria-labelledby',revealing?'equipment-reveal-status':'equipment-name');
  equipmentChoices.inert=revealing;
  equipmentClose.inert=revealing;
}

function showEquipment(id,notice='',dismissible=true,reveal=false){
  if(equipmentReveal)equipmentReveal.cancel();
  equipmentReveal=null;
  const animate=reveal&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  setEquipmentRevealing(animate);
  equipmentPanel.toggleAttribute('data-staged',animate);
  const item=equipment[id];
  equipmentPanel.dataset.rarity=item.tier;
  equipmentPanel.style.setProperty('--loot-color',rarities[item.tier][2]);
  document.querySelector('#equipment-tier').textContent=rarities[item.tier][0];
  const art=document.querySelector('#equipment-art');
  art.src=equipmentArt(id);
  art.parentElement.querySelector('.reward-foil')?.remove();
  const foil=rewardFoil(item.tier);
  if(foil)art.before(foil);
  document.querySelector('#equipment-name').textContent=item.name;
  document.querySelector('#equipment-effect').textContent=equipmentEffect(item);
  document.querySelector('#equipment-notice').textContent=notice;
  equipmentChoices.replaceChildren();
  equipmentClose.hidden=!dismissible;
  if(!equipmentPanel.open)equipmentPanel.showModal();
  if(!animate)return;
  const revealStatus='보물 상자 · 장비 확인 중…';
  const noticeAfterReveal=message;
  message=revealStatus;
  const hold=item.tier===5?.38:.12;
  const animation=art.animate([
    {opacity:0,transform:'scale(.94)'},
    {opacity:0,transform:'scale(.94)',offset:hold,easing:'ease-out'},
    {opacity:1,transform:'scale(1)'}
  ],{duration:equipmentRevealTimes[item.tier],fill:'both'});
  equipmentReveal=animation;
  animation.onfinish=()=>{
    if(equipmentReveal!==animation)return;
    equipmentReveal=null;
    animation.cancel();
    setEquipmentRevealing(false);
    if(equipmentPanel.open&&message===revealStatus){
      message=noticeAfterReveal;
      status.textContent=message;
    }
    if(equipmentPanel.open){
      (equipmentChoices.firstElementChild??equipmentClose.querySelector('button')).focus();
    }
  };
}

function renderEquipment(unit){
  const button=document.querySelector('#inspect-equipment');
  button.hidden=!unit?.gear;
  button.textContent=unit?.gear?equipment[unit.gear].name:'';
  button.onclick=unit?.gear?()=>showEquipment(unit.gear):null;
}

function validEquipment(snapshot,properties){
  if(!Array.isArray(snapshot.relics)||!Array.isArray(snapshot.droppedGear)
    ||new Set(snapshot.relics).size!==snapshot.relics.length
    ||snapshot.relics.some(id=>!Object.hasOwn(equipment,id)||equipment[id].tier<4&&id!=='wings'))return false;
  const position=snapshot.treasure;
  if(position!==null||snapshot.round<floodStart){
    if(!Number.isInteger(position)||position<0||position>=snapshot.terrain.length||properties.has(position)
      ||!Number.isFinite(movementCost({type:'infantry'},{key:snapshot.terrain[position]})))return false;
  }
  const items=[];
  const occupiedDrops=new Set([position]);
  for(const drop of snapshot.droppedGear){
    const location=drop?.position;
    if(!Number.isInteger(location)||location<0||location>=snapshot.terrain.length
      ||occupiedDrops.has(location)||!Number.isFinite(movementCost({type:'infantry'},{key:snapshot.terrain[location]})))return false;
    occupiedDrops.add(location);
    items.push(drop.id);
  }
  for(const unit of snapshot.units){
    if(unit.gear!=null)items.push(unit.gear);
    for(const passenger of passengers(unit))if(passenger.gear!=null)items.push(passenger.gear);
  }
  const equippedRelics=new Set();
  return items.every(id=>{
    if(typeof id!=='string'||!Object.hasOwn(equipment,id))return false;
    if(equipment[id].tier<4)return true;
    if(!snapshot.relics.includes(id)||equippedRelics.has(id))return false;
    equippedRelics.add(id);
    return true;
  });
}
