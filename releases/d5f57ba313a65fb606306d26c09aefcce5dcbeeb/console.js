'use strict';

const gameVersion=document.querySelector('meta[name="infinity-war-version"]')?.content;
if(gameVersion){
  const releaseDate=document.querySelector('meta[name="infinity-war-release-date"]')?.content;
  const shortVersion=gameVersion.slice(0,12);
  const versionLabel=releaseDate?releaseDate+' ('+shortVersion+')':shortVersion;
  for(const label of document.querySelectorAll('[data-game-version]')){
    label.textContent=versionLabel;
    label.title=gameVersion;
  }
}

const fieldManual=document.querySelector('#field-manual');
const portrait=document.querySelector('#unit-portrait');
const selectedUnitArt=document.querySelector('#selected-unit-art');
const selectedUnitImage=selectedUnitArt.querySelector('img');
const selectedUnitCaption=selectedUnitArt.querySelector('figcaption');
const disbandButton=document.querySelector('#disband-open');
const disbandPanel=document.querySelector('#disband-panel');
let pendingDisband=null;

disbandButton.addEventListener('click',()=>{
  const unit=selected;
  if(!canDisband(unit))return;
  pendingDisband=unit;
  document.querySelector('#disband-note').textContent=unitDisplayName(unit)+' 부대를 영구 제거할까요?'
    +(unit.gear?' · 장비는 지도에 떨어집니다.':'');
  disbandPanel.showModal();
});
disbandPanel.querySelector('form').addEventListener('submit',event=>{
  const unit=pendingDisband;
  pendingDisband=null;
  if(event.submitter?.value!=='disband')return;
  event.preventDefault();
  disbandPanel.close();
  if(unit===selected&&canDisband(unit))disbandUnit(unit);
});
disbandPanel.addEventListener('close',()=>{pendingDisband=null;});

function renderSelectedUnitArt(unit){
  const type=unit?unitSpriteType(unit):'';
  const illustration=unitIllustrations.get(type);
  selectedUnitArt.hidden=phase==='done'||!illustration;
  if(!illustration)return;
  if(selectedUnitImage.dataset.type!==type){
    selectedUnitImage.dataset.type=type;
    selectedUnitImage.src=illustration.image.src;
  }
  selectedUnitCaption.textContent=unitDisplayName(unit);
  selectedUnitArt.style.setProperty('--unit-art-accent',sideInk[unit.side]??'#d5ba80');
}
const selectionRank=document.querySelector('#selection-rank');
const selectionName=document.querySelector('#selection-name');
const selectionBrief=document.querySelector('#selection-brief');
const selectionHealth=document.querySelector('#selection-health');
const selectionActions=document.querySelector('#selection-actions');
const selectionCoordinates=document.querySelector('#selection-coordinates');
const unitHealth=document.querySelector('#unit-health');
const recentEvents=document.querySelector('#recent-events');
const targetPreview=document.querySelector('#target-preview');
const quickAction=document.querySelector('#quick-action');
const unitStats=document.querySelector('#unit-stats');
const roster=document.querySelector('#unit-roster');
let dispatchLog=[];
let rosterSignature='';

const inspectionContent=document.querySelector('.inspection-content');
const inspectionNotices=inspectionContent.querySelectorAll(
  '#disband-open,#inspect-equipment,#unit-squad-setting,#attack-profile,#unit-role,#attack-legend,#target-preview,#property-info'
);
let visibleInspectionDetails=new Set();

function followNewInspectionDetails(){
  const details=new Set();
  for(const node of inspectionNotices){
    if(!node.offsetParent||!node.textContent.trim())continue;
    const content=node.id==='unit-squad-setting'?'':node.textContent.trim();
    details.add(node.id+':'+content);
  }
  for(const label of unitStats.querySelectorAll('dt')){
    if(label.offsetParent)details.add('stat:'+label.textContent);
  }
  if([...details].some(detail=>!visibleInspectionDetails.has(detail))){
    inspectionContent.scrollTop=inspectionContent.scrollHeight;
  }
  visibleInspectionDetails=details;
}

new MutationObserver(followNewInspectionDetails).observe(inspectionContent.closest('dialog'),{
  subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']
});


const fullscreenControls=Array.from(document.querySelectorAll('#fullscreen-toggle, #title-fullscreen-toggle'),button=>({
  button,status:document.getElementById(button.getAttribute('aria-describedby'))
}));

function syncFullscreenButtons(){
  const active=Boolean(document.fullscreenElement);
  const supported=document.fullscreenEnabled
    &&typeof document.documentElement.requestFullscreen==='function'
    &&typeof document.exitFullscreen==='function';
  const label=active?'화면 복귀':'전체 화면';
  for(const {button,status} of fullscreenControls){
    button.setAttribute('aria-label',label);
    paintGlyph(button.querySelector('canvas'),active?'restore':'maximize');
    button.disabled=!supported&&!active;
    status.textContent=button.disabled?'이 브라우저에서는 전체 화면을 사용할 수 없습니다.':'';
    button.title=status.textContent||label;
  }
}

syncFullscreenButtons();
document.addEventListener('fullscreenchange',syncFullscreenButtons);
for(const {button,status} of fullscreenControls)button.addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement){
      await document.exitFullscreen();
    }else{
      const title=button.closest('#title-screen');
      await document.documentElement.requestFullscreen();
      // Put the title dialog above the newly fullscreen document in the top layer.
      if(title?.open&&document.fullscreenElement){
        title.close();
        title.showModal();
        button.focus({preventScroll:true});
      }
    }
  }catch{
    syncFullscreenButtons();
    status.textContent='화면 모드를 전환할 수 없습니다.';
  }
});

document.querySelector('#help-open').addEventListener('click',()=>{
  renderCampaignControls();
  fieldSound('command');
  fieldManual.showModal();
  fieldManual.scrollTop=0;
});
function resetConsole(){
  dispatchLog=[];
  rosterSignature='';
  clearTargetPreview();
}
function clearTargetPreview(){
  targetPreview.hidden=true;
}
function previewTarget(tile){
  if(aimingOrbital()){
    targetPreview.textContent=distance(selected.tile,tile)<=orbitalRange
      ?'궤도 개척 · 선택하면 이 칸 중심으로 반경 2칸에 위성을 전개합니다.'
      :'궤도 개척 · 제르칸으로부터 4칸 안을 선택하세요.';
    targetPreview.hidden=false;
    return;
  }
  if(canTeleportTo(selected,tile)&&!canClaimTreasure(selected,tile)&&!canPickUpGear(selected,tile)){
    targetPreview.textContent=landingTiles(selected).includes(tile)?'UFO · 탑승 유닛 하차':'UFO · 이 칸으로 순간이동';
    targetPreview.hidden=false;
    return;
  }
  if(fieldGear.has(tile)&&!at(tile)){
    const item=equipment[fieldGear.get(tile)];
    targetPreview.textContent=item.name+' · '+equipmentEffect(item)+(canPickUpGear(selected,tile)?' · 클릭하여 줍기':'');
    targetPreview.hidden=false;
    return;
  }
  if(tile===treasureTile){
    targetPreview.textContent=canClaimTreasure(selected,tile)?'보물 상자 열기 · 클릭하여 장비 획득':'보물 상자 · 점령 가능한 유닛이나 특수 유닛이 인접해야 합니다.';
    targetPreview.hidden=false;
    if(!at(tile)||canClaimTreasure(selected,tile))return;
  }
  const target=at(tile);
  if(!selected||!target||phase!=='blue'||target.side===selected.side||!visible(target,selected.side)){
    clearTargetPreview();
    return;
  }
  if(canClaimLamp(selected,target)){
    targetPreview.textContent='램프 점령 '+lampClaimLabel(target)+' · 클릭하여 시도';
    targetPreview.hidden=false;
    return;
  }
  const blocked=attackStatus(selected,target);
  if(blocked)targetPreview.textContent=unitDisplayName(target)+' · '+blocked;
  else{
    const {defenderLoss,attackerLoss,firstCounterLoss,reflectedLoss}=exchange(selected,target);
    targetPreview.textContent=unitDisplayName(target)+' · 주는 피해 '+defenderLoss+' · 받는 피해 '+attackerLoss;
    if(firstCounterLoss)targetPreview.textContent+=' · 선제 반격 '+firstCounterLoss;
    if(reflectedLoss)targetPreview.textContent+=' · 피해 반사 '+reflectedLoss;
    if(defenderLoss===target.hp)targetPreview.textContent+=' · 격파 예상';
    const advantage=matchupBonus(selected,target);
    if(advantage)targetPreview.textContent+=' · 상성 +'+advantage;
  }
  const judgment=judgmentLabel(selected,target);
  if(judgment)targetPreview.textContent+=' · '+judgment;
  if(supportAction(selected,tile)==='흡혈')targetPreview.textContent+=' · '+describeVampireDrain(selected,target);
  targetPreview.hidden=false;
}
function statField(label,value){
  const row=document.createElement('div');
  const term=document.createElement('dt');
  const answer=document.createElement('dd');
  term.textContent=label;
  answer.textContent=value;
  const icons={'이동력':'move','사거리':'target','태세':'bolt','소환':'crest','궤도':'locate','병과':'move','계급':'star','고지 공격':'target','고지 방어':'shield','방어':'shield','이동 비용':'move','턴 수입':'coin'};
  row.append(makeGlyph(icons[label]),term,answer);
  return row;
}

function renderRoster(ready){
  const army=own('blue');
  const signature=army.map(unit=>[unitSpriteType(unit),unit.tile.x,unit.tile.y,unit.hp,unitRank(unit),unit.squad,ready.includes(unit),unit===selected].join(',')).join('|')+phase;
  if(signature===rosterSignature)return;
  rosterSignature=signature;
  document.querySelector('#roster-total').textContent=army.length+'기';
  const formerFocus=roster.contains(document.activeElement)?document.activeElement.dataset.position:null;
  const scroll=roster.scrollTop;
  const rows=army.map(unit=>{
    const available=ready.includes(unit);
    const position=index(unit.tile.x,unit.tile.y);
    const button=document.createElement('button');
    button.type='button';
    button.className='roster-row';
    button.dataset.position=position;
    button.disabled=phase!=='blue';
    button.setAttribute('aria-pressed',String(unit===selected));
    const icon=unitArt(unitSpriteType(unit),unit.side);
    const name=document.createElement('span');
    name.className='roster-name';
    name.textContent=unitDisplayName(unit)+' · '+rankName(unit)+(unit.squad?' · '+unit.squad+'번 부대':'');
    const hp=document.createElement('span');
    hp.className='roster-hp';
    const line=document.createElement('span');
    line.className='segment-track';
    line.style.setProperty('--filled',unit.hp/maxHealth(unit)*100+'%');
    line.setAttribute('aria-hidden','true');
    const amount=document.createElement('span');
    amount.textContent=unit.hp+'/'+maxHealth(unit);
    hp.append(line,amount);
    const state=document.createElement('span');
    state.className=available?'roster-state available':'roster-state';
    state.textContent=isLamp(unit)?'휴면':available?'가능':phase==='blue'?'종료':'대기';
    const strengthLabel=unit.type==='ceo'?'체력 ':'병력 ';
    button.setAttribute('aria-label',name.textContent+' · '+strengthLabel+hp.textContent+' · '+(available?'행동 가능':phase==='blue'?'행동 종료':'대기'));
    button.append(icon,name,hp,state);
    button.addEventListener('click',()=>{
      if(phase!=='blue'||engagement.open)return;
      selected=unit;
      cursor=unit.tile;
      message=unitDisplayName(unit)+' 선택';
      fieldSound('command');
      rosterPanel.close();
      render(true);
      showTile(cursor);
    });
    return button;
  });
  roster.replaceChildren(...rows);
  roster.scrollTop=scroll;
  if(formerFocus!==null)rows.find(row=>row.dataset.position===formerFocus)?.focus({preventScroll:true});
}

function renderConsole(ready,inspected){
  document.querySelector('.field-hud').dataset.phase=phase;
  const tile=inspected?.tile??cursor;
  const property=propertyStates.get(tile);
  selectionCoordinates.textContent=inspected&&inspected.side!=='blue'?unitFactionName(inspected)
    :(tile.y+1)+'행 '+(tile.x+1)+'열';
  selectionName.textContent=inspected?unitDisplayName(inspected):fieldGear.has(tile)?equipment[fieldGear.get(tile)].name:tile===treasureTile?'보물 상자':property?.name??terrain[tile.key][0];
  document.querySelector('#unit-dialog-name').textContent=selectionName.textContent;
  selectionBrief.hidden=phase!=='blue'||(!inspected&&!inspecting);
  selectionHealth.hidden=!inspected;
  selectionHealth.textContent=inspected?inspected.hp+'/'+maxHealth(inspected):'';
  selectionActions.hidden=true;
  if(inspected&&!selectionBrief.hidden){
    const wait=orbitalWait(inspected.side);
    const state=unitParalyzed(inspected)?'궤도 마비'
      :isLamp(inspected)?'램프 상태'
      :(inspected.readyTurn??0)>round?'재장전 중'
      :inspected.side==='blue'?[!inspected.moved&&'이동',!inspected.fired&&'공격·지원'].filter(Boolean).join(' · '):'';
    const additional=inspected.side==='blue'
      ?[(inspected.type==='carrier'?carrierManifest(inspected):inspected.cargo&&'탑승 '+unitDisplayName(inspected.cargo)),
        inspected.type==='zherkan'&&wait>0&&'위성 '+wait+'턴',
        inspected.type==='deity'&&'소환 '+deitySummonCount(inspected.side)+'/'+deitySummonLimit+'기'].filter(Boolean):[];
    const actionText=state||(inspected.side==='blue'?'행동 완료':unitFactionName(inspected));
    selectionActions.textContent=[actionText,...additional].filter(Boolean).join(' · ');
    selectionActions.hidden=!selectionActions.textContent;
  }
  selectionRank.hidden=!inspected;
  if(inspected){
    const label=rankName(inspected);
    if(selectionRank.dataset.rankLabel!==label){
      selectionRank.dataset.rankLabel=label;
      drawRankInsignia(selectionRank,unitRank(inspected));
      selectionRank.setAttribute('aria-label',label);
      selectionRank.title=label;
    }
  }
  unitHealth.hidden=!inspected;
  unitHealth.max=inspected?maxHealth(inspected):10;
  unitHealth.value=inspected?.hp??0;
  if(portrait.width!==unitArtSize)portrait.width=portrait.height=unitArtSize;
  const ctx=portrait.getContext('2d');
  ctx.clearRect(0,0,portrait.width,portrait.height);
  document.querySelector('#gauge-readings').hidden=!inspected;
  if(inspected){
    ctx.save();
    const offset=-20*unitArtSize/256;
    ctx.translate(offset,offset);
    ctx.scale(1.16,1.16);
    drawUnit(ctx,unitSpriteType(inspected),inspected.side);
    ctx.restore();
    document.querySelector('#strength-track').style.setProperty('--filled',inspected.hp/maxHealth(inspected)*100+'%');
    document.querySelector('#strength-value').textContent=inspected.hp+'/'+maxHealth(inspected);
    document.querySelector('#action-readout').hidden=inspected.side!=='blue';
    const track=document.querySelector('#action-track');
    const paralyzed=unitParalyzed(inspected);
    const tokens=[!paralyzed&&!inspected.moved,!paralyzed&&!inspected.fired&&(inspected.readyTurn??0)<=round];
    tokens.forEach((available,index)=>track.children[index].classList.toggle('charged',available));
    const remaining=tokens.filter(Boolean).length;
    track.setAttribute('aria-valuenow',remaining);
    document.querySelector('#action-value').textContent=remaining+'/2';
    const type=types[inspected.type];
    const range=type.min?(type.min===type.max?type.min:type.min+'–'+type.max):'—';
    unitStats.replaceChildren(statField('이동력',inspected.type==='ufo'?'무제한 순간이동':unitMove(inspected)),
      ...(hasFlightGear(inspected)?[statField('병과','공중 · 천공의 날개')]:[]),statField('사거리',range),statField('태세',paralyzed?orbitalLockdownLabel:isNeutralLamp(inspected)?'중립 · 한 번 점령':isNeutralZombie(inspected)?'중립':isLamp(inspected)?'램프 휴면':inspected.side!=='blue'?'적군':ready.includes(inspected)?'행동 가능':'대기'),
      statField('계급',rankName(inspected)),
      ...(inspected.type==='zherkan'?[statField('궤도',orbitalWait(inspected.side)?orbitalWait(inspected.side)+'턴 후 재사용':'발사 준비')]:[]),
      ...(inspected.type==='deity'?[statField('소환',deitySummonCount(inspected.side)+'/'+deitySummonLimit+'기')]:[]),
      ...(elevationBonus(inspected,inspected.tile)?[statField('고지 공격','+1'),statField('고지 방어','+'+terrainDefense(inspected.tile))]:[]));
  }else{
    ctx.save();
    ctx.scale(4,4);
    drawTerrainPortrait(ctx,tile);
    ctx.restore();
    const stats=[statField('방어', '+'+terrainDefense(tile)),statField('이동 비용', Number.isFinite(terrain[tile.key][2])?terrain[tile.key][2]:'—')];
    if(property)stats.push(statField('턴 수입','+'+property.income+' G'));
    unitStats.replaceChildren(...stats);
  }
  renderSelectedUnitArt(inspected);
  disbandButton.hidden=phase!=='blue'||inspected?.side!=='blue';
  disbandButton.disabled=!canDisband(inspected);
  disbandButton.title=inspected?.cargo?'탑승 유닛을 먼저 내리세요.':'이 유닛을 제거해 생산 한도를 확보합니다.';
  renderEquipment(inspected);
  renderSquadAssignment(inspected);
  renderRoster(ready);
  previewTarget(cursor);
  if(dispatchLog[0]!==message){
    dispatchLog=[message,...dispatchLog].slice(0,3);
    recentEvents.replaceChildren(...dispatchLog.slice(1).map(line=>{
      const item=document.createElement('li');
      item.textContent=line;
      return item;
    }));
  }
}
