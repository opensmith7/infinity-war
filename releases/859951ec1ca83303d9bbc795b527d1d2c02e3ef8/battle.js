'use strict';

const engagement = document.querySelector('#engagement');
const battleField = document.querySelector('#battle-field');
const battleReport = document.querySelector('#battle-report');
const battleClose = document.querySelector('#battle-close-label');
const battlePhase = document.querySelector('#battle-phase');
const battlePhaseLabels = { ready:'대치', firing:'선공', counter:'반격', firstCounter:'선제 반격', reflect:'피해 반사', result:'결과' };

function setBattlePhase(stage){
  battleField.dataset.stage=stage;
  engagement.dataset.stage=stage;
  battlePhase.textContent=battlePhaseLabels[stage];
}

const battleMotion = matchMedia('(prefers-reduced-motion: reduce)');

const battleIllustrations=new Map();
for(const type of ['dragon','colossus','deity','sentinel','santa','emissary','vampire','zombie','teacher','dragonKnight','wukong','wukongClone','michael','zherkan','ufo']){
  const image=new Image();
  image.src='media/battle-'+type+'.webp';
  battleIllustrations.set(type,image);
}

const spriteFootprints=new WeakMap();
const illustratedFootprints={
  colossus:[.60,.87,.57],
  deity:[.49,.93,.46],
  teacher:[.51,.99,.46],
  dragonKnight:[.59,.98,.72],
  wukongClone:[.50,.98,.60]
};

function spriteFootprint(sprite){
  if(spriteFootprints.has(sprite))return spriteFootprints.get(sprite);
  const size=sprite.width;
  const {data}=sprite.getContext('2d').getImageData(0,0,size,size);
  for(let y=size-1;y>=0;y--){
    let left=size,right=0;
    // Sample a band near the lowest opaque pixel so both feet contribute to the shadow.
    for(let row=y;row>=Math.max(0,y-12);row--){
      for(let x=0;x<size;x++){
        if(data[(row*size+x)*4+3]<180)continue;
        left=Math.min(left,x);
        right=Math.max(right,x);
      }
      if(row===y&&left===size)break;
    }
    if(left===size)continue;
    const footprint=[(left+right)/(2*size),y/size,Math.max(.24,(right-left)/size)];
    spriteFootprints.set(sprite,footprint);
    return footprint;
  }
  return null;
}

function paintBattleModel(canvas,unit,illustration,attacking){
  const ctx=canvas.getContext('2d');
  const sprite=unitSprite(unitSpriteType(unit),unit.side);
  const grounded=domain(unit)==='land'||isLamp(unit);
  const paint=(source,width,height,footprint)=>{
    const x=(canvas.width-width)/2;
    let y=canvas.height-height;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(footprint){
      const [footX,footY,spread]=footprint;
      const floor=canvas.height*.94;
      y=floor-footY*height;
      ctx.save();
      ctx.translate(x+footX*width,floor);
      ctx.scale(Math.max(1,width*spread*.65),Math.max(1,height*.036));
      const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'#080b10db');
      shadow.addColorStop(.56,'#080b10a8');
      shadow.addColorStop(1,'#080b1000');
      ctx.fillStyle=shadow;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    ctx.drawImage(source,x,y,width,height);
  };
  paint(sprite,canvas.width,canvas.height,grounded?spriteFootprint(sprite):null);
  if(!illustration)return;
  const paintIllustration=()=>{
    if(!illustration.naturalWidth)return;
    const scale=Math.min(canvas.width/illustration.naturalWidth,canvas.height/illustration.naturalHeight);
    paint(illustration,illustration.naturalWidth*scale,illustration.naturalHeight*scale,
      grounded?illustratedFootprints[unit.type]:null);
    canvas.classList.add('illustrated-model');
    // The Dragon Knight illustration is drawn looking left.
    canvas.classList.toggle('reverse',unit.type==='dragonKnight'?attacking:!attacking);
  };
  if(illustration.complete)paintIllustration();
  else illustration.addEventListener('load',paintIllustration,{once:true});
}

function battleFormation(unit,id,attacking){
  const prefix=attacking?'#attacker-':'#defender-';
  const name=document.querySelector(prefix+'name');
  const health=document.querySelector(prefix+'health');
  const damage=document.querySelector(prefix+'damage');
  const strength=document.querySelector(prefix+'strength');
  const formation=document.querySelector(id);
  const faction=unitFactionName(unit);
  name.textContent=unitDisplayName(unit);
  document.querySelector(prefix+'identity').textContent=faction+' · '+rankName(unit);
  damage.hidden=true;
  name.className='engagement-name '+unit.side;
  const single=Boolean(types[unit.type].hp);
  const healthLabel=hp=>single?'체력 '+hp+'/'+maxHealth(unit):unit.capacity?hp+'/'+maxHealth(unit)+'기':hp+'기';
  const update=hp=>{
    health.textContent=healthLabel(hp);
    strength.style.setProperty('--filled',hp/maxHealth(unit)*100+'%');
  };
  const facingRight=unit.side==='blue';
  const layer=isLamp(unit)?'land':domain(unit);
  formation.dataset.domain=layer;
  formation.parentElement.dataset.domain=layer;
  formation.classList.toggle('signature-formation',single);
  formation.dataset.modelSize=types[unit.type].signature?'signature'
    :['emissary','vampire','genie','zombie','teacher','dragonKnight','wukong','michael','ufo'].includes(unit.type)?'faction':'standard';
  const models=Array.from({length:single?1:Math.min(10,unit.hp)},()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=unitArtSize;
    if(facingRight!==attacking)canvas.classList.add('reverse');
    paintBattleModel(canvas,unit,battleIllustrations.get(unitSpriteType(unit)),attacking);
    return canvas;
  });
  formation.replaceChildren(...models);
  update(unit.hp);
  strength.classList.toggle('hostile',unit.side!=='blue');
  strength.style.setProperty('--hostile-gauge',sideInk[unit.side]);
  const showLoss=loss=>{
    if(!loss)return;
    damage.textContent='−'+loss+(single?' 체력':'기');
    damage.hidden=false;
  };
  return {models,single,update,healthLabel,showLoss};
}

function showEngagement({attacker,defender,attackerLoss,defenderLoss,splashLoss,recovery=0,defenderRecovery=0,reason,promotions=[],infected=[],attackerInfected=false,defenderInfected=false,firstCounterLoss=0,reflectedLoss=0}){
  const offense=battleFormation(attacker,'#attacking-formation',true);
  const defense=battleFormation(defender,'#defending-formation',false);
  const initial='교전 시작 · 공격측 '+offense.healthLabel(attacker.hp)+' / 방어측 '+defense.healthLabel(defender.hp);
  const lossLabel=(formation,before,loss)=>formation.single
    ?'체력 '+loss+' 피해 · '+formation.healthLabel(before-loss)
    :loss+'기 손실 · '+(before-loss)+'기 잔존';
  const result='공격측 '+lossLabel(offense,attacker.hp,attackerLoss)+' / 방어측 '+lossLabel(defense,defender.hp,defenderLoss)
    +(firstCounterLoss?' · 선제 반격 '+firstCounterLoss:'')
    +(reflectedLoss?' · 피해 반사 '+reflectedLoss:'')
    +(splashLoss?' · 인접 적 '+splashLoss+' 피해':'')
    +killRecoveryReport(attacker,defender,recovery,defenderRecovery);
  const justification=reason?'반격 없음 · '+reason.replace(/\.$/,''):'';
  const reduced=battleMotion.matches;
  const events=[];
  const schedule=(callback,at)=>events.push({callback,at});
  const startDelay=320, impactDelay=350, casualtyInterval=65, hitDuration=230;
  const volleyDuration=570;

  let rate=battleSpeed, anchor=performance.now(), elapsed=0, frame=0;
  const playhead=()=>elapsed+(performance.now()-anchor)*rate;
  function useSpeed(){
    elapsed=playhead();
    anchor=performance.now();
    rate=battleSpeed;
    for(const model of [...offense.models,...defense.models]){
      for(const animation of model.getAnimations())animation.updatePlaybackRate(rate);
    }
  }

  function showHit(model){
    model.classList.add('hit');
    for(const animation of model.getAnimations())animation.updatePlaybackRate(rate);
  }

  function cue(shooter,target,from,to,reverse){
    const effect=specialVolley(shooter,target)||'tracer';
    showBattleEffect(effect,from,to,reverse,reduced,playhead,volleyDuration);
    battleSound(shooter.type,effect);
  }

  function playVolley(shooter,target,from,formation,loss,stage,report,at,earlierLoss=0){
    const before=target.hp-earlierLoss;
    schedule(()=>{
      setBattlePhase(stage);
      cue(shooter,target,from,formation,stage!=='firing');
      battleReport.textContent=stage==='firing'?(firstCounterLoss?'공격측 공격':'공격측 선공'):'방어측 '+battlePhaseLabels[stage];
      if(stage==='firing'&&firstCounterLoss)battlePhase.textContent='공격';
    },at);
    schedule(()=>{battleReport.textContent=report;},at+impactDelay);

    if(formation.single||target.hp>formation.models.length){
      schedule(()=>{
        if(loss){
          fieldSound(loss===before?'collapse':'impact');
          showHit(formation.models[0]);
        }
        setSurvivors(formation,target.hp,earlierLoss+loss);
      },at+impactDelay);
      return at+volleyDuration+160;
    }
    formation.models.slice(before-loss,before).reverse().forEach((model,index)=>{
      const impact=at+impactDelay+index*casualtyInterval;
      schedule(()=>{
        if(index===0){
          fieldSound(loss===before?'wreck':'impact');
          formation.showLoss(loss);
        }
        showHit(model);
      },impact);
      schedule(()=>{
        model.classList.add('destroyed');
        formation.update(before-index-1);
      },impact+hitDuration);
    });
    return at+Math.max(volleyDuration,impactDelay+hitDuration+Math.max(0,loss-1)*casualtyInterval)+160;
  }

  function setSurvivors(formation,before,loss){
    const remaining=before-loss;
    if(formation.single){
      formation.models[0].classList.toggle('destroyed',remaining===0);
    }else{
      const survivors=Math.ceil(remaining/before*formation.models.length);
      for(const model of formation.models.slice(survivors))model.classList.add('destroyed');
    }
    formation.showLoss(loss);
    formation.update(remaining);
  }

  document.querySelector('#battle-location').textContent=terrainName(defender.tile);
  drawBattleScenery(defender.tile);
  battleField.dataset.backdrop=waterKeys.has(defender.tile.key)||defender.tile.key==='d'?'sea':'land';
  clearBattleEffect();
  setBattlePhase('ready');
  battleReport.textContent=initial;
  battleClose.textContent='건너뛰기';
  engagement.showModal();
  syncMusic();

  return new Promise(resolve=>{
    let resultTimer;
    battleSpeedButton.addEventListener('battle-speed-change',useSpeed);
    engagement.addEventListener('close',()=>{
      clearTimeout(resultTimer);
      cancelAnimationFrame(frame);
      battleSpeedButton.removeEventListener('battle-speed-change',useSpeed);
      clearBattleEffect();
      syncMusic();
      resolve();
    },{once:true});

    const settle=()=>{
      if(promotions.length)fieldSound('promotion');
      if(attackerInfected)battleFormation({type:'zombie',side:null,hp:types.zombie.hp},'#attacking-formation',true);
      else if(recovery)battleFormation({...attacker,hp:attacker.hp-attackerLoss+recovery},'#attacking-formation',true);
      else setSurvivors(offense,attacker.hp,attackerLoss);
      if(defenderInfected)battleFormation({type:'zombie',side:null,hp:types.zombie.hp},'#defending-formation',false);
      else if(defenderRecovery)battleFormation({...defender,hp:defender.hp-defenderLoss+defenderRecovery},'#defending-formation',false);
      else setSurvivors(defense,defender.hp,defenderLoss);
      battleReport.textContent=[result,justification,...promotions,...infected].filter(Boolean).join(' · ');
      clearBattleEffect();
      setBattlePhase('result');
      battleClose.textContent='전장으로';
      resultTimer=setTimeout(()=>engagement.close(),1250);
    };

    const afterDefense=firstCounterLoss
      ?playVolley(defender,attacker,defense,offense,firstCounterLoss,'firstCounter','선제 반격 · 공격측 '+lossLabel(offense,attacker.hp,firstCounterLoss),startDelay)
      :startDelay;
    const afterFirst=firstCounterLoss===attacker.hp?afterDefense:playVolley(attacker,defender,offense,defense,defenderLoss,'firing',(firstCounterLoss?'공격':'선공')+' · 방어측 '+lossLabel(defense,defender.hp,defenderLoss),afterDefense);
    const afterCounter=reflectedLoss
      ?playVolley(defender,attacker,defense,offense,reflectedLoss,'reflect','피해 반사 · 공격측 '+lossLabel(offense,attacker.hp-firstCounterLoss,reflectedLoss),afterFirst,firstCounterLoss)
      :attackerLoss&&!firstCounterLoss
      ?playVolley(defender,attacker,defense,offense,attackerLoss,'counter','방어측 '+defense.healthLabel(defender.hp-defenderLoss)+' 반격 · 공격측 '+lossLabel(offense,attacker.hp,attackerLoss),afterFirst)
      :afterFirst;
    schedule(settle,afterCounter);
    events.sort((a,b)=>a.at-b.at);

    let next=0;
    function advance(){
      if(!engagement.open)return;
      const now=playhead();
      while(next<events.length&&events[next].at<=now)events[next++].callback();
      if(next<events.length)frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
  });
}
