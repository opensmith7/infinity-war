'use strict';

const boosterPackSize=5;
const boosterDeliveryInterval=5;
const dailyUnlockMinimum=5;
const dailyMixedUnits=3;
const dailyUnitWeights=[89,10,1];
const dailyGearWeights=[550,280,120,40,8,2];
const dailyGearId=card=>card.startsWith('gear:')?card.slice(5):null;
const rewardName=card=>types[card]?.name??equipment[dailyGearId(card)]?.name;
const boosterTiers=[
  {label:'일반',weight:75,style:'regular',revealDuration:420},
  {label:'고유',weight:20,style:'unique',foil:2,revealDuration:720},
  {label:'특수',weight:5,style:'signature',foil:5,revealDuration:1120}
];
const boosterWeight=boosterTiers.reduce((sum,tier)=>sum+tier.weight,0);
const factionUniqueRecruits={
  dragon:[dragonKnightRecruit],deity:[michaelRecruit],colossus:[wukongRecruit],sentinel:[teacherRecruit,zombieRecruit],santa:[emissaryRecruit,vampireRecruit],zherkan:[ufoRecruit]
};
const boosterPanel=document.querySelector('#boosters');
const boosterButton=document.querySelector('#boosters-open');
const boosterDraw=document.querySelector('#booster-draw');
const boosterDrawAll=document.querySelector('#booster-draw-all');
const boosterCard=document.querySelector('#booster-card');
const boosterBonusPanel=document.querySelector('#booster-bonus');
const boosterBonusCards=document.querySelector('#booster-bonus-cards');
const boosterBonusOpen=document.querySelector('#booster-bonus-open');
const boosterBonusRetry=document.querySelector('#booster-bonus-retry');
const boosterBonusSkip=document.querySelector('#booster-bonus-skip');
const boosterBonusNote=document.querySelector('#booster-bonus-note');
const boosterBonusSquadSetting=document.querySelector('#booster-bonus-squad-setting');
const boosterBonusSquad=document.querySelector('#booster-bonus-squad');
const boosterBonusSquadKey='infinity-war-bonus-squad';
let defaultBonusSquad=null;
try{
  const saved=Number(localStorage.getItem(boosterBonusSquadKey));
  if(validSquad(saved,'blue'))defaultBonusSquad=saved;
}catch{}
boosterBonusSquad.append(...Array.from(unitSquad.options,option=>option.cloneNode(true)));
boosterBonusSquad.value=defaultBonusSquad??0;
boosterBonusSquad.addEventListener('change',()=>{
  const squad=Number(boosterBonusSquad.value);
  defaultBonusSquad=validSquad(squad,'blue')?squad:null;
  try{localStorage.setItem(boosterBonusSquadKey,String(defaultBonusSquad??0));}catch{}
});
const boosterChoices=[...boosterBonusCards.querySelectorAll('button')];
let boosterDraws=null, boosterBonuses=null, pickingBoosterBonus=false, revealingBoosterBonus=false;
let packOpening=null, bulkOpening=null;

function boosterPools(signature){
  return [
    allRecruits,
    factionUniqueRecruits[signature]??[],
    signatureRecruits.filter(([type])=>type===signature)
  ].map(pool=>pool.map(([type])=>type));
}

function resetBoosters(enabled){
  boosterPanel.close();
  boosterDraws=enabled?Object.fromEntries(factions.map(side=>[side,[]])):null;
  boosterBonuses=enabled?defaultBoosterBonuses(boosterDraws):null;
  pickingBoosterBonus=false;
  revealingBoosterBonus=false;
  packOpening=null;
  bulkOpening=null;
  delete boosterBonusCards.dataset.revealing;
  for(const choice of boosterChoices)clearBonusFlip(choice);
  showBoosterCard(null);
}

function boosterAllowance(turn){
  return boosterPackSize*(1+Math.floor(turn/boosterDeliveryInterval));
}
const boosterDeliveryTurn=turn=>turn===1||turn%boosterDeliveryInterval===0;

function remainingBoosters(side,turn=round){
  const drawn=boosterDraws?.[side];
  if(!drawn)return 0;
  return Math.max(0,boosterAllowance(turn)-drawn.length);
}

function hasUnitUnlock(side,type){
  return !boosterDraws||type==='infantry'||boosterDraws[side]?.includes(type);
}

function unlockedCards(draws){
  return [...new Set(['infantry',...draws])];
}

function productionRank(side,type){
  const base=startingRank({type});
  if(isZombie({type}))return base;
  const copies=boosterDraws?.[side]?.filter(card=>card===type).length??0;
  const bonus=Math.max(0,copies-(type==='infantry'?0:1));
  return Math.min(base+bonus,rankNames.length-1);
}

function savedBoosterDraws(snapshot){
  return snapshot?.boosterDraws===undefined?snapshot?.boosterUnlocks:snapshot.boosterDraws;
}

function validBoosterDraws(draws,config,turn){
  if(!draws||Object.keys(draws).length!==Object.keys(config.signatureUnits).length)return false;
  return Object.entries(config.signatureUnits).every(([side,signature])=>{
    const cards=draws[side];
    const pool=boosterPools(signature).flat();
    return Array.isArray(cards)&&cards.length<=boosterAllowance(turn)
      &&cards.every(type=>pool.includes(type));
  });
}

function openingGuaranteedTier(side,drawn,pools){
  if(drawn.length>=boosterPackSize)return null;
  const roll=seededRandom(campaignSeed^Math.imul(factions.indexOf(side)+1,0x4b813343));
  // Reserve distinct positions so one missing rarity cannot block the other.
  const special=roll(boosterPackSize);
  const other=roll(boosterPackSize-1);
  const unique=other>=special?other+1:other;
  if(drawn.length>=special&&!pools[2].some(type=>drawn.includes(type))&&pools[2].length)return 2;
  if(drawn.length>=unique&&!pools[1].some(type=>drawn.includes(type))&&pools[1].length)return 1;
  return null;
}

function takeBooster(side,random){
  if(remainingBoosters(side)<=0||pendingBoosterBonus(side))return null;
  const drawn=boosterDraws[side];
  const signature=missions.random.signatureUnits[side];
  const pools=boosterPools(signature);
  // A saved campaign always yields the same next card for this faction.
  const roll=random??seededRandom(campaignSeed^Math.imul(factions.indexOf(side)+1,0x6c8e9cf5)
    ^Math.imul(drawn.length+1,0x9e3779b9));
  let tier=openingGuaranteedTier(side,drawn,pools), preferDuplicate=false;
  if(tier===null){
    let ticket=roll(boosterWeight);
    const rolledTier=boosterTiers.findIndex(candidate=>(ticket-=candidate.weight)<0);
    // A faction without a unique card uses the regular pool for those rolls.
    tier=pools[rolledTier].length?rolledTier:0;
    preferDuplicate=roll(100)<20;
  }
  const preferred=pools[tier].filter(type=>hasUnitUnlock(side,type)===preferDuplicate);
  const eligible=preferred.length?preferred:pools[tier];
  const type=eligible[roll(eligible.length)];
  const duplicate=hasUnitUnlock(side,type);
  const before=productionRank(side,type);
  drawn.push(type);
  const rank=productionRank(side,type);
  return {type,tier,duplicate,rank,promoted:rank>before};
}

function defaultBoosterBonuses(draws){
  return Object.fromEntries(Object.entries(draws).map(([side,cards])=>
    [side,{claimed:Math.floor(cards.length/boosterPackSize),choice:null}]));
}

function validBoosterBonuses(bonuses,draws,turn){
  if(!bonuses||!draws||Object.keys(bonuses).length!==Object.keys(draws).length)return false;
  return Object.entries(draws).every(([side,cards])=>{
    const bonus=bonuses[side];
    const complete=Math.floor(cards.length/boosterPackSize);
    if(!bonus||!Number.isInteger(bonus.claimed)||bonus.claimed<0||bonus.claimed>complete)return false;
    if(cards.length>(bonus.claimed+1)*boosterPackSize)return false;
    const daily=bonus.daily;
    if(daily!==undefined){
      if(!daily||!Number.isInteger(daily.turn)||daily.turn<1||daily.turn>turn
        ||!Array.isArray(daily.cards)||daily.cards.length!==boosterPackSize
        ||daily.cards.some(card=>typeof card!=='string'||(dailyGearId(card)!==null
          ?!Object.hasOwn(equipment,dailyGearId(card)):card!=='infantry'&&!cards.includes(card)))
        ||typeof daily.done!=='boolean'||(daily.choice!==null&&(!Number.isInteger(daily.choice)
          ||daily.choice<0||daily.choice>=boosterPackSize||daily.done)))return false;
      const unitCount=daily.cards.filter(card=>dailyGearId(card)===null).length;
      if(unitCount!==0&&(unitCount!==dailyMixedUnits||unlockedCards(cards).length<dailyUnlockMinimum))return false;
    }
    return bonus.choice===null||(bonus.claimed<complete&&Number.isInteger(bonus.choice)
      &&bonus.choice>=0&&bonus.choice<boosterPackSize);
  });
}

function drawDailyCard(pools,weights,roll){
  let ticket=roll(weights.reduce((sum,weight,i)=>sum+(pools[i].length?weight:0),0));
  const tier=weights.findIndex((weight,i)=>pools[i].length&&(ticket-=weight)<0);
  return pools[tier][roll(pools[tier].length)];
}

function pendingDailyBonus(side){
  if(boosterDeliveryTurn(round))return null;
  const bonus=boosterBonuses?.[side];
  if(!bonus)return null;
  const cards=unlockedCards(boosterDraws[side]);
  const unitCount=cards.length>=dailyUnlockMinimum?dailyMixedUnits:0;
  const daily=bonus.daily;
  const upgrade=unitCount>0&&!daily?.done&&daily?.choice===null&&daily.cards.every(card=>dailyGearId(card)!==null);
  if(daily?.turn!==round||upgrade){
    const roll=seededRandom(campaignSeed^Math.imul(factions.indexOf(side)+1,0x63d83595)^Math.imul(round,0x9e3779b9));
    const unitsByTier=boosterPools(missions.random.signatureUnits[side]).map(pool=>pool.filter(type=>cards.includes(type)));
    const gearByTier=rarities.map((_,tier)=>Object.keys(equipment)
      .filter(id=>equipment[id].tier===tier&&!foundRelics.has(id)));
    const hand=[
      ...Array.from({length:unitCount},()=>drawDailyCard(unitsByTier,dailyUnitWeights,roll)),
      ...Array.from({length:boosterPackSize-unitCount},()=>'gear:'+drawDailyCard(gearByTier,dailyGearWeights,roll))
    ];
    for(let i=hand.length-1;i>0;i--){
      const j=roll(i+1);
      [hand[i],hand[j]]=[hand[j],hand[i]];
    }
    bonus.daily={turn:round,cards:hand,choice:null,done:false};
  }
  return bonus.daily.done?null:bonus.daily;
}

function pendingReward(side){
  if(boosterBonuses?.[side]?.daily?.choice!=null){
    const daily=pendingDailyBonus(side);
    if(daily?.choice!=null)return daily;
  }
  return pendingBoosterBonus(side)??pendingDailyBonus(side);
}

function rewardCards(side,bonus){
  return bonus.cards??shuffledBoosterBonus(side);
}

function pendingBoosterBonus(side){
  const bonus=boosterBonuses?.[side];
  return bonus&&boosterDraws[side].length>=(bonus.claimed+1)*boosterPackSize?bonus:null;
}

function shuffledBoosterBonus(side){
  const start=boosterBonuses[side].claimed*boosterPackSize;
  const cards=boosterDraws[side].slice(start,start+boosterPackSize);
  const roll=seededRandom(campaignSeed^Math.imul(factions.indexOf(side)+1,0x1b873593)
    ^Math.imul(start+1,0x85ebca6b));
  for(let i=cards.length-1;i>0;i--){
    const j=roll(i+1);
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}

function boosterBonusDestination(side,type){
  const existing=signatureUnitInService(side,type);
  if(existing?.side===side)return {existing};
  if(factionUnitCount(side)>=factionProductionLimit)return {error:'유닛 한도에 도달했습니다. 아군 유닛 수를 줄여 주세요.'};
  if(existing)return {error:'같은 특수 유닛이 이미 전장에 있습니다.'};
  const headquarters=bases.get(side);
  const ownedHome=propertyStates.get(headquarters)?.owner===side&&!orbitalLockdown(side,headquarters);
  const sea=baseDomain({type})==='sea';
  const workshops=ownedWorkshops(side).filter(tile=>!orbitalLockdown(side,tile)&&(!sea||propertyStates.get(tile).domain==='sea'))
    .sort((a,b)=>distance(a,headquarters)-distance(b,headquarters));
  const canLaunchAtHome=ownedHome&&(!sea||headquarters.neighbors.some(tile=>Number.isFinite(movementCost({type},tile))));
  const site=canLaunchAtHome?headquarters:workshops[0];
  if(!site)return {error:sea?'함정을 배치할 아군 항구를 확보하세요.':'증원 유닛을 배치할 아군 생산 거점을 확보하세요.'};
  const tile=launchTile(site,type,false,side!=='blue'||automaticTurn||autoProgress);
  return tile?{tile,site}:{error:propertyStates.get(site).name+' 주변에 배치할 빈칸을 확보하세요.'};
}

function rewardDestination(side,card,target=null){
  const id=dailyGearId(card);
  if(!id)return boosterBonusDestination(side,card);
  if(foundRelics.has(id))return {error:'이미 다른 곳에서 획득한 장비입니다.'};
  const candidates=own(side).filter(unit=>unit.gear!==id&&!isLamp(unit)
    &&!unitParalyzed(unit)&&!gearChangeBlock(unit,id));
  const unequipped=candidates.filter(unit=>!unit.gear);
  const automated=side!=='blue'||automaticTurn||autoProgress;
  const eligible=unequipped.length?unequipped:automated
    ?candidates.filter(unit=>equipment[id].tier>equipment[unit.gear].tier)
    :candidates;
  const origin=bases.get(side);
  const recipient=target?(eligible.includes(target)?target:null)
    :eligible.reduce((nearest,unit)=>!nearest||distance(unit.tile,origin)<distance(nearest.tile,origin)?unit:nearest,null);
  return recipient?{recipient,id,eligible}:{error:'이 장비를 장착하거나 교체할 수 있는 아군 유닛이 없습니다.'};
}

function claimBoosterBonus(side,index,bonus=pendingBoosterBonus(side),target=null){
  if(!bonus||!Number.isInteger(index)||index<0||index>=boosterPackSize)return null;
  if(bonus.choice!==null&&bonus.choice!==index)return null;
  const type=rewardCards(side,bonus)[index];
  const {tile,site,error,existing,recipient,id}=rewardDestination(side,type,target);
  if(!bonus.cards||!error)bonus.choice=index;
  if(error)return {type,error};
  if(recipient){
    const replaced=recipient.gear;
    finishEquipmentChoice(recipient,id,replaced);
    if(equipment[id].tier>=4)foundRelics.add(id);
    finishBoosterBonus(bonus);
    return {type,unit:recipient,id,replaced};
  }
  if(existing){
    const before=unitRank(existing);
    const rank=Math.min(before+1,rankNames.length-1);
    existing.rank=rank;
    finishBoosterBonus(bonus);
    return {type,unit:existing,rank,promoted:rank>before};
  }
  const unit=deployRecruit(side,type,tile,0,side==='blue'?defaultBonusSquad:null);
  finishBoosterBonus(bonus);
  return {type,unit,site};
}

function finishBoosterBonus(bonus){
  if(bonus.cards)bonus.done=true;
  else bonus.claimed++;
  bonus.choice=null;
}

function openFactionBoosters(side){
  // Retry a blocked reward even when there are no packs left this turn.
  while(boosterDraws){
    const pending=pendingBoosterBonus(side);
    if(pending){
      const reward=claimBoosterBonus(side,pending.choice??0);
      if(!reward?.unit)break;
    }else if(!takeBooster(side))break;
  }
  const daily=pendingDailyBonus(side);
  if(!daily)return;
  const choice=daily.choice??daily.cards.findIndex(type=>!rewardDestination(side,type).error);
  if(choice>=0)claimBoosterBonus(side,choice,daily);
}

function renderBoosterBonus(){
  if(revealingBoosterBonus)return;
  const bonus=pendingReward('blue');
  const choosing=!!bonus&&pickingBoosterBonus;
  const retry=choosing&&bonus.choice!==null;
  const daily=!!bonus?.cards;
  document.querySelector('#booster-bonus-heading').textContent=daily?'이번 턴 무료 보상':'보너스 증원';
  document.querySelector('#booster-bonus-open-label').textContent=daily?'이번 턴 무료 보상':'보너스 카드 펼치기';
  boosterBonusPanel.hidden=!choosing;
  boosterBonusOpen.hidden=!bonus||choosing;
  boosterBonusOpen.disabled=!!packOpening||!!bulkOpening;
  boosterCard.hidden=choosing;
  boosterDraw.hidden=choosing||!!pendingBoosterBonus('blue');
  boosterDrawAll.hidden=boosterDraw.hidden;
  boosterBonusCards.hidden=!choosing||retry;
  boosterBonusRetry.hidden=!retry;
  boosterBonusSquadSetting.hidden=!choosing||(retry?!!dailyGearId(rewardCards('blue',bonus)[bonus.choice])
    :daily&&bonus.cards.every(dailyGearId));
  boosterBonusSkip.disabled=!choosing;
  if(!choosing)return;
  if(retry){
    const type=rewardCards('blue',bonus)[bonus.choice];
    const {error}=rewardDestination('blue',type);
    boosterBonusNote.textContent=rewardName(type)+' · '+(error
      ?error+' 창을 닫고 정리한 뒤 다시 열거나 보너스를 포기할 수 있습니다.'
      :'지금 받을 수 있습니다.');
    boosterBonusRetry.textContent=dailyGearId(type)?'장착할 아군 선택':'선택한 유닛 배치';
    boosterBonusRetry.disabled=!!error;
  }else{
    boosterBonusNote.textContent=daily
      ?'뒤집힌 다섯 장 중 한 장을 뽑으세요. 장비가 나오면 장착할 아군을 선택할 수 있습니다.'
      :'다섯 장 중 한 장을 뒤집으세요. 선택한 유닛이 무료로 배치됩니다.';
    for(const [index,button] of boosterChoices.entries()){
      clearBonusFlip(button);
      button.removeAttribute('title');
      button.setAttribute('aria-label','보너스 카드 '+(index+1)+'번');
    }
  }
}

function renderBoosters(){
  const remaining=remainingBoosters('blue');
  boosterButton.hidden=!boosterDraws;
  boosterButton.disabled=phase!=='blue'||turnRunning||autoProgress;
  document.querySelector('#booster-count').textContent=remaining;
  const hasBonus=!!pendingReward('blue');
  boosterButton.classList.toggle('bonus-ready',hasBonus);
  boosterButton.title=hasBonus?'부스트팩 · 보너스 배치 대기':'부스트팩';
  document.querySelector('#booster-title-count').textContent=remaining+'팩';
  if(boosterCard.dataset.tier==='sealed')document.querySelector('#booster-tier').textContent=remaining?'미개봉':'개봉할 팩 없음';
  const next=boosterDeliveryInterval*(Math.floor(round/boosterDeliveryInterval)+1);
  const unlocked=boosterDraws?unlockedCards(boosterDraws.blue):[];
  const progress=unlocked.length<dailyUnlockMinimum?' · 무료 보상에 유닛 추가 '+unlocked.length+'/'+dailyUnlockMinimum:'';
  document.querySelector('#booster-schedule').textContent='다음 보급 '+next+'턴 · 5팩'+progress;
  boosterDraw.disabled=!!bulkOpening||!remaining||!!pendingBoosterBonus('blue');
  boosterDrawAll.disabled=boosterDraw.disabled||!!packOpening;
  document.querySelector('#booster-draw-all-label').textContent=bulkOpening?'연속 개봉 중':'한 번에 개봉';
  boosterDraw.setAttribute('aria-disabled',String(!!packOpening));
  boosterDraw.setAttribute('aria-busy',String(!!packOpening));
  renderBoosterBonus();
  document.querySelector('#booster-collection').textContent=unlocked.map(type=>{
    const rank=productionRank('blue',type);
    return types[type].name+(rank>startingRank({type})?' ('+rankNames[rank]+')':'');
  }).join(' · ');
}

function showBoosterCard(card,delivery=null){
  const art=document.querySelector('#booster-art');
  const tier=document.querySelector('#booster-tier');
  const name=document.querySelector('#booster-unit');
  const detail=document.querySelector('#booster-detail');
  const award=document.querySelector('#booster-award');
  const rank=document.querySelector('#booster-rank');
  const wasSealed=boosterCard.dataset.tier==='sealed';
  boosterCard.classList.remove('is-flipping');
  for(const animation of boosterCard.getAnimations({subtree:true}))animation.cancel();
  boosterCard.dataset.tier=card?boosterTiers[card.tier].style:'sealed';
  const type=card?.type;
  const image=unitIllustrations.get(type)?.image?.cloneNode();
  if(image)image.alt='';
  const foil=card?rewardFoil(boosterTiers[card.tier].foil):null;
  art.replaceChildren(...[foil,image].filter(Boolean));
  tier.textContent=card?sideNames.blue+' · '+boosterTiers[card.tier].label+' 카드':'미개봉';
  name.textContent=card?types[type].name:'';
  const facility=card&&(card.tier?'본부':{air:'비행장',sea:'항구',land:'본부·보급창'}[domain({type})]);
  const result=!card?'':card.promoted?'promotion':card.duplicate?(isZombie(card)?'duplicate':'maximum'):delivery?'delivery':'unlock';
  boosterCard.dataset.result=result;
  award.hidden=!result;
  award.textContent={promotion:delivery?'특수 유닛 승급':'생산 계급 승급',maximum:'최고 계급',duplicate:'중복 카드',unlock:'신규 유닛 해금',delivery:'보너스 유닛 배치'}[result]??'';
  detail.hidden=!delivery&&result!=='unlock';
  detail.textContent=delivery??(result==='unlock'?facility+'에서 생산 가능':'');
  rank.hidden=!card?.duplicate||isZombie(card);
  rank.replaceChildren();
  if(card?.duplicate&&!isZombie(card)){
    const insignia=document.createElement('canvas');
    insignia.width=64;
    insignia.height=52;
    insignia.setAttribute('aria-hidden','true');
    drawRankInsignia(insignia,card.rank);
    const text=document.createElement('span');
    text.textContent=card.promoted?rankNames[card.rank-1]+' → '+rankNames[card.rank]:rankNames[card.rank];
    rank.append(insignia,text);
  }
  if(!card||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  const duration=boosterTiers[card.tier].revealDuration;
  const keyframes=wasSealed?[
    {transform:'perspective(760px) rotateY(0deg)'},
    {transform:'perspective(760px) rotateY(-90deg)',offset:.5},
    {transform:'perspective(760px) rotateY(0deg)'}
  ]:[
    {opacity:.08,transform:'scale(.95)',filter:'brightness(.7)'},
    {opacity:.36,transform:'scale(.98)',filter:'brightness(.85)',offset:.46},
    {opacity:1,transform:'none',filter:'none'}
  ];
  if(wasSealed&&!delivery){
    boosterCard.style.setProperty('--booster-reveal-time',duration+'ms');
    boosterCard.classList.add('is-flipping');
  }
  const opening=delivery?null:boosterCard.animate(keyframes,{duration,easing:'ease-in-out'});
  if(wasSealed&&opening)opening.onfinish=()=>boosterCard.classList.remove('is-flipping');
  if(result==='maximum'||result==='duplicate')return opening;
  const delay=delivery?0:duration*.52;
  if(foil)document.querySelector('#booster-burst').animate([
    {opacity:0,transform:'scale(.64) rotate(-10deg)'},
    {opacity:1,transform:'scale(.98) rotate(0deg)',offset:.23},
    {opacity:0,transform:'scale(1.2) rotate(8deg)'}
  ],{delay,duration:700,easing:'ease-out'});
  award.animate([
    {opacity:.35,transform:'translateY(6px) scale(.9)'},
    {opacity:1,transform:'translateY(0) scale(1.04)',offset:.68},
    {opacity:1,transform:'none'}
  ],{delay,duration:390,easing:'ease-out'});
  return opening;
}

function showBoosters(){
  if(!boosterDraws||phase!=='blue'||turnRunning||autoProgress)return;
  if(!boosterPanel.open)pickingBoosterBonus=pendingReward('blue')?.choice!=null||!!pendingBoosterBonus('blue')
    ||(!remainingBoosters('blue')&&!!pendingDailyBonus('blue'));
  renderBoosters();
  if(!boosterPanel.open){
    boosterPanel.showModal();
    if(pickingBoosterBonus&&!boosterBonusCards.hidden){
      fanBoosterBonus();
      (boosterChoices.find(choice=>!choice.disabled)??boosterBonusSkip).focus();
    }else if(pickingBoosterBonus&&!boosterBonusRetry.disabled)boosterBonusRetry.focus();
  }
}

function clearBonusFlip(button){
  for(const animation of button.getAnimations({subtree:true}))animation.cancel();
  delete button.dataset.revealTier;
  button.querySelector('.booster-bonus-face')?.remove();
  button.disabled=false;
}

function fanBoosterBonus(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const width=boosterChoices[0].offsetWidth;
  for(const [index,button] of boosterChoices.entries()){
    button.animate([
      {opacity:0,transform:'translateX('+((2-index)*width*.42)+'px) rotate('+((index-2)*5)+'deg)'},
      {opacity:1,transform:'none'}
    ],{duration:250,delay:index*35,easing:'ease-out'});
  }
}

async function revealBoosterBonus(index,type,tier){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||boosterBonusCards.hidden)return;
  const item=equipment[dailyGearId(type)];
  const {style,revealDuration}=item
    ?{style:item.tier===5?'signature':item.tier>=3?'unique':'regular',revealDuration:equipmentRevealTimes[item.tier]}
    :boosterTiers[tier];
  const button=boosterChoices[index];
  for(const choice of boosterChoices){
    clearBonusFlip(choice);
    choice.disabled=true;
  }
  boosterBonusCards.dataset.revealing='true';
  button.dataset.revealTier=style;
  const face=item?dailyGearFace(type,item):boosterBonusFace(type,tier);
  button.append(face);

  const flip=button.animate([
    {transform:'perspective(600px) rotateY(0deg)'},
    {transform:'perspective(600px) rotateY(-90deg) scale(1.12)',offset:.55},
    {transform:'perspective(600px) rotateY(0deg) scale(1.13)'}
  ],{duration:revealDuration,easing:'ease-in-out',fill:'forwards'});
  const turn=face.animate([
    {opacity:0},{opacity:0,offset:.54},{opacity:1,offset:.55},{opacity:1}
  ],{duration:revealDuration,fill:'forwards'});
  await Promise.allSettled([flip.finished,turn.finished]);
  delete boosterBonusCards.dataset.revealing;
  for(const choice of boosterChoices)clearBonusFlip(choice);
}

function boosterTier(type){
  return boosterPools(missions.random.signatureUnits.blue).findIndex(pool=>pool.includes(type));
}

function boosterBonusFace(type,tier){
  const face=document.createElement('div');
  face.className='booster-bonus-face';
  const foil=rewardFoil(boosterTiers[tier].foil);
  if(foil)face.append(foil);
  const image=unitIllustrations.get(type)?.image?.cloneNode();
  if(image){image.alt='';face.append(image);}
  const label=document.createElement('strong');
  label.textContent=types[type].name;
  face.append(label);
  return face;
}

function dailyGearFace(card,item){
  const face=document.createElement('div');
  face.className='booster-bonus-face';
  const image=new Image();
  image.src=equipmentArt(dailyGearId(card));
  image.alt='';
  const label=document.createElement('strong');
  label.style.color=rarities[item.tier][2];
  label.textContent=item.name+' · '+rarities[item.tier][0];
  face.append(image,label);
  return face;
}

async function resolvePlayerBoosterBonus(index){
  if(!boosterPanel.open||!pickingBoosterBonus||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return;
  const bonus=pendingReward('blue');
  const card=bonus&&rewardCards('blue',bonus)[index];
  if(!card||(bonus.choice!==null&&bonus.choice!==index))return;
  if(bonus.cards&&bonus.choice===null){
    const current=generation;
    bonus.choice=index;
    writeCampaign();
    revealingBoosterBonus=true;
    boosterBonusSkip.disabled=true;
    await revealBoosterBonus(index,card,dailyGearId(card)?null:boosterTier(card));
    if(current!==generation)return;
    revealingBoosterBonus=false;
    renderBoosters();
    if(!boosterPanel.open)return;
  }
  if(dailyGearId(card)){
    const {eligible,id}=rewardDestination('blue',card);
    if(!eligible){
      boosterBonusSkip.focus();
      return;
    }
    boosterPanel.close();
    pickingBoosterBonus=false;
    showEquipment(id,eligible[0].gear
      ?'장비를 교체할 아군을 선택하세요. 기존 장비는 전장에 떨어집니다.'
      :'장비를 받을 아군 유닛을 선택하세요.');
    for(const unit of eligible){
      const label=unitDisplayName(unit)+' · '+rankName(unit)+' · '+(unit.tile.y+1)+'행 '+(unit.tile.x+1)+'열'
        +(unit.gear?' · '+equipment[unit.gear].name+' 교체':'');
      equipmentChoices.append(equipmentButton(label,()=>{
        const reward=claimBoosterBonus('blue',index,bonus,unit);
        if(!reward?.id){
          equipmentPanel.close();
          showBoosters();
          return;
        }
        const item=equipment[id];
        message=unitDisplayName(unit)+' · '+item.name+' 장착'
          +(reward.replaced?' · '+equipment[reward.replaced].name+' 드랍':'');
        writeCampaign();
        render();
        fieldSound('loot-'+equipmentRevealSounds[item.tier]);
        showEquipment(id,message);
      }));
    }
    equipmentChoices.append(equipmentButton('장비 포기',()=>{
      equipmentPanel.close();
      forfeitPlayerBonus(bonus);
    }));
    equipmentChoices.firstElementChild.focus();
    return;
  }
  const reward=claimBoosterBonus('blue',index,bonus);
  if(!reward)return;
  if(reward.error){
    writeCampaign();
    render();
    boosterBonusSkip.focus();
    return;
  }
  pickingBoosterBonus=false;
  const tier=boosterTier(reward.type);
  const current=generation;
  revealingBoosterBonus=true;
  boosterBonusCards.hidden=false;
  boosterBonusRetry.hidden=true;
  boosterBonusSkip.disabled=true;
  const detail=reward.site?propertyStates.get(reward.site).name+' · 다음 턴부터 행동'
    :reward.promoted?'전장 특수 유닛 승급 · '+rankNames[reward.rank-1]+' → '+rankNames[reward.rank]
    :'전장 특수 유닛 · 최고 계급';
  writeCampaign();
  message=types[reward.type].name+' · '+(reward.site?'보너스 배치 완료':detail);
  fieldSound(reward.promoted?'booster-special-promotion':tier===2?'booster-special':'booster-unlock');
  if(!bonus.cards)await revealBoosterBonus(index,reward.type,tier);
  if(current!==generation)return;
  revealingBoosterBonus=false;
  showBoosterCard({type:reward.type,tier,duplicate:!reward.site,promoted:reward.promoted,rank:reward.rank},detail);
  render();
  if(bulkOpening){resumeBulkOpening();return;}
  if(boosterPanel.open){
    (boosterDraw.disabled?document.querySelector('#boosters-close'):boosterDraw).focus();
  }
}

function chooseBoosterBonus(){
  pickingBoosterBonus=true;
  renderBoosterBonus();
  fanBoosterBonus();
  (boosterChoices.find(choice=>!choice.disabled)??boosterBonusSkip).focus();
}

boosterButton.addEventListener('click',showBoosters);
boosterBonusOpen.addEventListener('click',chooseBoosterBonus);
boosterBonusCards.addEventListener('click',event=>{
  const button=event.target.closest('button[data-choice]');
  if(button)resolvePlayerBoosterBonus(Number(button.dataset.choice));
});
boosterBonusRetry.addEventListener('click',()=>{
  const bonus=pendingReward('blue');
  if(bonus?.choice!=null)resolvePlayerBoosterBonus(bonus.choice);
});
function forfeitPlayerBonus(bonus){
  finishBoosterBonus(bonus);
  pickingBoosterBonus=false;
  const hasRewards=remainingBoosters('blue')>0||!!pendingReward('blue');
  message=bonus.cards?'이번 턴 무료 보상을 포기했습니다.':'보너스 증원을 포기했습니다.';
  writeCampaign();
  if(!hasRewards)boosterPanel.close();
  render();
  if(bulkOpening&&boosterPanel.open){resumeBulkOpening();return;}
  if(hasRewards){
    if(!boosterPanel.open)showBoosters();
    if(!boosterDraw.hidden&&!boosterDraw.disabled)boosterDraw.focus();
    else if(!boosterBonusOpen.hidden)boosterBonusOpen.focus();
  }
}

boosterBonusSkip.addEventListener('click',()=>{
  if(!boosterPanel.open||!pickingBoosterBonus||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return;
  const bonus=pendingReward('blue');
  if(bonus)forfeitPlayerBonus(bonus);
});
async function openBoosterPack(){
  if(!boosterPanel.open||packOpening||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return false;
  const card=takeBooster('blue');
  if(!card)return false;
  fieldSound(card.tier===2?(card.promoted?'booster-special-promotion':'booster-special')
    :card.promoted?'booster-promotion':card.duplicate?'command':'booster-unlock');
  const opening=showBoosterCard(card);
  packOpening=opening;
  writeCampaign();
  render();
  if(opening){
    await opening.finished.catch(()=>{});
    if(packOpening!==opening)return false;
    packOpening=null;
    renderBoosters();
  }
  return true;
}

async function resumeBulkOpening(){
  const run=bulkOpening;
  if(!run)return;
  while(bulkOpening===run&&boosterPanel.open){
    if(pendingBoosterBonus('blue')){
      chooseBoosterBonus();
      return;
    }
    if(!await openBoosterPack())break;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)await new Promise(resolve=>setTimeout(resolve,180));
  }
  if(bulkOpening!==run)return;
  bulkOpening=null;
  renderBoosters();
  if(boosterPanel.open)(boosterBonusOpen.hidden?document.querySelector('#boosters-close'):boosterBonusOpen).focus();
}

boosterPanel.addEventListener('close',()=>{
  if(!boosterPanel.open)bulkOpening=null;
});
boosterDrawAll.addEventListener('click',()=>{
  if(bulkOpening||boosterDrawAll.disabled||!boosterPanel.open)return;
  bulkOpening=Symbol();
  resumeBulkOpening();
});
boosterDraw.addEventListener('click',async()=>{
  if(bulkOpening||!await openBoosterPack()||!boosterPanel.open)return;
  if(!boosterBonusOpen.hidden)boosterBonusOpen.focus();
  else if(boosterDraw.disabled)document.querySelector('#boosters-close').focus();
});
