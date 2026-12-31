'use strict';

const boosterPackSize=5;
const boosterTiers=[
  {label:'일반',weight:75,style:'regular',revealDuration:420},
  {label:'고유',weight:20,style:'unique',foil:2,revealDuration:720},
  {label:'특수',weight:5,style:'signature',foil:5,revealDuration:1120}
];
const boosterWeight=boosterTiers.reduce((sum,tier)=>sum+tier.weight,0);
const factionUniqueRecruits={
  dragon:[dragonKnightRecruit],deity:[michaelRecruit],colossus:[wukongRecruit],sentinel:[teacherRecruit],santa:[emissaryRecruit,vampireRecruit],zherkan:[ufoRecruit]
};
const boosterPanel=document.querySelector('#boosters');
const boosterButton=document.querySelector('#boosters-open');
const boosterDraw=document.querySelector('#booster-draw');
const boosterCard=document.querySelector('#booster-card');
const boosterBonusPanel=document.querySelector('#booster-bonus');
const boosterBonusCards=document.querySelector('#booster-bonus-cards');
const boosterBonusOpen=document.querySelector('#booster-bonus-open');
const boosterBonusRetry=document.querySelector('#booster-bonus-retry');
const boosterBonusSkip=document.querySelector('#booster-bonus-skip');
const boosterBonusNote=document.querySelector('#booster-bonus-note');
const boosterChoices=[...boosterBonusCards.querySelectorAll('button')];
let boosterDraws=null, boosterBonuses=null, pickingBoosterBonus=false, revealingBoosterBonus=false;
let packOpening=null;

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
  delete boosterBonusCards.dataset.revealing;
  for(const choice of boosterChoices)clearBonusFlip(choice);
  showBoosterCard(null);
}

function boosterAllowance(turn){
  return boosterPackSize*(1+Math.floor(turn/5));
}

function remainingBoosters(side,turn=round){
  const drawn=boosterDraws?.[side];
  if(!drawn)return 0;
  return Math.max(0,boosterAllowance(turn)-drawn.length);
}

function hasUnitUnlock(side,type){
  return !boosterDraws||type==='infantry'||boosterDraws[side]?.includes(type);
}

function productionRank(side,type){
  const base=startingRank({type});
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

function validBoosterBonuses(bonuses,draws){
  if(!bonuses||!draws||Object.keys(bonuses).length!==Object.keys(draws).length)return false;
  return Object.entries(draws).every(([side,cards])=>{
    const bonus=bonuses[side];
    const complete=Math.floor(cards.length/boosterPackSize);
    if(!bonus||!Number.isInteger(bonus.claimed)||bonus.claimed<0||bonus.claimed>complete)return false;
    if(cards.length>(bonus.claimed+1)*boosterPackSize)return false;
    return bonus.choice===null||(bonus.claimed<complete&&Number.isInteger(bonus.choice)
      &&bonus.choice>=0&&bonus.choice<boosterPackSize);
  });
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
  if(factionUnitCount(side)>=factionProductionLimit)return {error:'유닛 한도에 도달했습니다. 아군 유닛 수를 줄여 주세요.'};
  if(signatureInService(side,type))return {error:'같은 특수 유닛이 이미 전장에 있습니다.'};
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

function claimBoosterBonus(side,index){
  const bonus=pendingBoosterBonus(side);
  if(!bonus||!Number.isInteger(index)||index<0||index>=boosterPackSize)return null;
  if(bonus.choice!==null&&bonus.choice!==index)return null;
  bonus.choice=index;
  const type=shuffledBoosterBonus(side)[index];
  const {tile,site,error}=boosterBonusDestination(side,type);
  if(error)return {type,error};
  const unit=deployRecruit(side,type,tile,0);
  finishBoosterBonus(bonus);
  return {type,unit,site};
}

function finishBoosterBonus(bonus){
  bonus.claimed++;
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
}

function renderBoosterBonus(){
  if(revealingBoosterBonus)return;
  const bonus=pendingBoosterBonus('blue');
  const choosing=!!bonus&&pickingBoosterBonus;
  const retry=choosing&&bonus.choice!==null;
  boosterBonusPanel.hidden=!choosing;
  boosterBonusOpen.hidden=!bonus||choosing;
  boosterBonusOpen.disabled=!!packOpening;
  boosterCard.hidden=choosing;
  boosterDraw.hidden=!!bonus;
  boosterBonusCards.hidden=!choosing||retry;
  boosterBonusRetry.hidden=!retry;
  boosterBonusSkip.disabled=!choosing;
  if(!choosing)return;
  if(retry){
    const type=shuffledBoosterBonus('blue')[bonus.choice];
    const {error}=boosterBonusDestination('blue',type);
    boosterBonusNote.textContent=types[type].name+' · '+(error??'지금 배치할 수 있습니다.');
    boosterBonusRetry.disabled=!!error;
  }else{
    boosterBonusNote.textContent='다섯 장 중 한 장을 뒤집으세요. 선택한 유닛이 무료로 배치됩니다.';
  }
}

function renderBoosters(){
  const remaining=remainingBoosters('blue');
  boosterButton.hidden=!boosterDraws;
  boosterButton.disabled=phase!=='blue'||turnRunning||autoProgress;
  document.querySelector('#booster-count').textContent=remaining;
  const hasBonus=!!pendingBoosterBonus('blue');
  boosterButton.classList.toggle('bonus-ready',hasBonus);
  boosterButton.title=hasBonus?'부스트팩 · 보너스 배치 대기':'부스트팩';
  document.querySelector('#booster-title-count').textContent=remaining+'팩';
  if(boosterCard.dataset.tier==='sealed')document.querySelector('#booster-tier').textContent=remaining?'미개봉':'개봉할 팩 없음';
  const next=5*(Math.floor(round/5)+1);
  document.querySelector('#booster-schedule').textContent='다음 보급 '+next+'턴 · 5팩';
  boosterDraw.disabled=!remaining||!!pendingBoosterBonus('blue');
  boosterDraw.setAttribute('aria-disabled',String(!!packOpening));
  boosterDraw.setAttribute('aria-busy',String(!!packOpening));
  renderBoosterBonus();
  document.querySelector('#booster-collection').textContent=boosterDraws
    ?[...new Set(['infantry',...boosterDraws.blue])].map(type=>{
      const rank=productionRank('blue',type);
      return types[type].name+(rank>startingRank({type})?' ('+rankNames[rank]+')':'');
    }).join(' · '):'';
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
  const result=!card?'':delivery?'delivery':card.promoted?'promotion':card.duplicate?'maximum':'unlock';
  boosterCard.dataset.result=result;
  award.hidden=!result;
  award.textContent={promotion:'생산 계급 승급',maximum:'최고 계급',unlock:'신규 유닛 해금',delivery:'보너스 유닛 배치'}[result]??'';
  detail.hidden=result!=='unlock'&&result!=='delivery';
  detail.textContent=delivery??(result==='unlock'?facility+'에서 생산 가능':'');
  rank.hidden=!card?.duplicate;
  rank.replaceChildren();
  if(card?.duplicate){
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
  if(result==='maximum')return opening;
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
  if(!boosterPanel.open)pickingBoosterBonus=!!pendingBoosterBonus('blue');
  renderBoosters();
  if(!boosterPanel.open){
    boosterPanel.showModal();
    if(pickingBoosterBonus&&!boosterBonusCards.hidden){
      fanBoosterBonus();
      boosterChoices[0].focus();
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
  const {style,revealDuration}=boosterTiers[tier];
  const button=boosterChoices[index];
  for(const choice of boosterChoices){
    clearBonusFlip(choice);
    choice.disabled=true;
  }
  boosterBonusCards.dataset.revealing='true';
  button.dataset.revealTier=style;
  const face=document.createElement('div');
  face.className='booster-bonus-face';
  const foil=rewardFoil(boosterTiers[tier].foil);
  if(foil)face.append(foil);
  const image=unitIllustrations.get(type)?.image?.cloneNode();
  if(image){image.alt='';face.append(image);}
  const label=document.createElement('strong');
  label.textContent=types[type].name;
  face.append(label);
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

async function resolvePlayerBoosterBonus(index){
  if(!boosterPanel.open||!pickingBoosterBonus||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return;
  const reward=claimBoosterBonus('blue',index);
  if(!reward)return;
  pickingBoosterBonus=false;
  if(reward.error){
    boosterPanel.close();
    message=types[reward.type].name+' 배치 대기 · '+reward.error+' 자리를 비운 뒤 부스트팩을 다시 여세요.';
    writeCampaign();
    render();
    return;
  }

  const tier=boosterPools(missions.random.signatureUnits.blue).findIndex(pool=>pool.includes(reward.type));
  const current=generation;
  revealingBoosterBonus=true;
  boosterBonusCards.hidden=false;
  boosterBonusRetry.hidden=true;
  boosterBonusSkip.disabled=true;
  const location=propertyStates.get(reward.site).name;
  writeCampaign();
  message=types[reward.type].name+' · 보너스 배치 완료';
  fieldSound(tier===2?'booster-special':'booster-unlock');
  await revealBoosterBonus(index,reward.type,tier);
  if(current!==generation)return;
  revealingBoosterBonus=false;
  showBoosterCard({type:reward.type,tier},location+' · 다음 턴부터 행동');
  render();
  if(boosterPanel.open){
    (boosterDraw.disabled?document.querySelector('#boosters-close'):boosterDraw).focus();
  }
}

boosterButton.addEventListener('click',showBoosters);
boosterBonusOpen.addEventListener('click',()=>{
  pickingBoosterBonus=true;
  renderBoosterBonus();
  fanBoosterBonus();
  boosterChoices[0].focus();
});
boosterBonusCards.addEventListener('click',event=>{
  const button=event.target.closest('button[data-choice]');
  if(button)resolvePlayerBoosterBonus(Number(button.dataset.choice));
});
boosterBonusRetry.addEventListener('click',()=>{
  const bonus=pendingBoosterBonus('blue');
  if(bonus?.choice!=null)resolvePlayerBoosterBonus(bonus.choice);
});
boosterBonusSkip.addEventListener('click',()=>{
  if(!boosterPanel.open||!pickingBoosterBonus||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return;
  const bonus=pendingBoosterBonus('blue');
  if(!bonus)return;
  finishBoosterBonus(bonus);
  pickingBoosterBonus=false;
  message='보너스 증원을 포기했습니다. 다음 팩을 개봉할 수 있습니다.';
  writeCampaign();
  render();
  (boosterDraw.disabled?document.querySelector('#boosters-close'):boosterDraw).focus();
});
boosterDraw.addEventListener('click',async()=>{
  if(!boosterPanel.open||packOpening||revealingBoosterBonus||phase!=='blue'||turnRunning||autoProgress)return;
  const card=takeBooster('blue');
  if(!card)return;
  fieldSound(card.tier===2?(card.promoted?'booster-special-promotion':'booster-special')
    :card.promoted?'booster-promotion':card.duplicate?'command':'booster-unlock');
  const opening=showBoosterCard(card);
  packOpening=opening;
  writeCampaign();
  render();
  if(opening){
    await opening.finished.catch(()=>{});
    if(packOpening!==opening)return;
    packOpening=null;
    renderBoosters();
  }
  if(!boosterPanel.open)return;
  if(!boosterBonusOpen.hidden)boosterBonusOpen.focus();
  else if(boosterDraw.disabled)document.querySelector('#boosters-close').focus();
});
