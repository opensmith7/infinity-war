'use strict';

const campaignOutcome=document.querySelector('#campaign-outcome');
const operationsPanel=document.querySelector('#operations');
const rosterPanel=document.querySelector('#roster-panel');
const productionPanel=document.querySelector('#production');
const challengeDossier=document.querySelector('#challenge-dossier');
const unitInspector=document.querySelector('#unit-inspector');
const inspectToggle=document.querySelector('#inspect-toggle');
const contextMenu=document.querySelector('#context-menu');
const contextAllies=document.querySelector('#context-allies');
const contextProduction=document.querySelector('#context-production');
const contextAttack=document.querySelector('#context-attack');
const contextAbility=document.querySelector('#context-ability');
const contextAttackLabel=contextAttack.lastElementChild;
contextAttack.addEventListener('click',event=>dispatchTileAction(cursor,event.isTrusted,'attack'));
contextAbility.addEventListener('click',event=>dispatchTileAction(cursor,event.isTrusted,contextAbility.dataset.choice));
const contextAbilityLabel=document.querySelector('#context-ability-label');
const missionTitles={
  valley:['01','잿빛 협곡'],coast:['02','백파 해협'],ridge:['03','철교 고지'],
  fleet:['04','너울 군도'],strategy:['05','황금 분지'],highlands:['06','안개 고원']
};
let inspecting=false;

const fieldTabs=[...document.querySelectorAll('#field-tabs [role="tab"]')];
function selectFieldTab(active){
  for(const tab of fieldTabs){
    const selected=tab===active;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
  }
}

for(const [index,tab] of fieldTabs.entries()){
  tab.addEventListener('click',()=>selectFieldTab(tab));
  tab.addEventListener('keydown',event=>{
    const last=fieldTabs.length-1;
    const next={ArrowLeft:(index+last)%fieldTabs.length,ArrowRight:(index+1)%fieldTabs.length,Home:0,End:last}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    selectFieldTab(fieldTabs[next]);
    fieldTabs[next].focus();
  });
}
const compactHud=matchMedia('(max-width:740px), (max-height:450px), (pointer:coarse) and (max-width:950px)');
for(const [id,name] of [
  ['field-hud-toggle','전황'],['camera-hud-toggle','지도와 설정']
]){
  const button=document.getElementById(id);
  const panel=button.closest('[data-hud-panel]');
  let override=null;
  function sync(){
    const expanded=override??!compactHud.matches;
    const focused=document.activeElement;
    panel.dataset.collapsed=String(!expanded);
    if(!expanded&&id==='field-hud-toggle')selectFieldTab(fieldTabs[0]);
    const label=name+(expanded?' 접기':' 펼치기');
    button.setAttribute('aria-expanded',String(expanded));
    button.setAttribute('aria-label',label);
    button.title=label;
    if(panel.contains(focused)&&!focused.getClientRects().length)button.focus({preventScroll:true});
  }
  button.addEventListener('click',()=>{
    override=button.getAttribute('aria-expanded')!=='true';
    sync();
  });
  compactHud.addEventListener('change',sync);
  sync();
}

operationsPanel.addEventListener('close',()=>{
  if(fieldTabs[2].getAttribute('aria-selected')!=='true')return;
  const restoreFocus=document.activeElement===document.getElementById('operations-open');
  selectFieldTab(fieldTabs[0]);
  if(restoreFocus)fieldTabs[0].focus({preventScroll:true});
});

function initScreen(){
  document.querySelector('#mission-list').hidden=!laboratory;
  document.querySelector('#reset').hidden=!laboratory;
  if(!laboratory)document.querySelector('#operations-open').setAttribute('aria-label','작전 메뉴');
  if(!laboratory)document.querySelector('#operations-title span:last-child').textContent='작전 메뉴';
  if(!laboratory)return;
  for(const [id,[number,title]] of Object.entries(missionTitles)){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.mission=id;
    const badge=document.createElement('span');
    badge.className='operation-number';
    badge.textContent=number;
    const name=document.createElement('span');
    name.className='operation-entry-name';
    const titleText=document.createElement('strong');
    titleText.textContent=title;
    const info=document.createElement('small');
    const {field,economy}=missions[id];
    info.textContent=(economy?'전략 · ':'전술 · ')+field[0].length+'×'+field.length;
    name.append(titleText,info);
    button.append(badge,name,operationArt(field));
    button.addEventListener('click',()=>{
      if(mission.value===id){operationsPanel.close();return;}
      mission.value=id;
      fieldSound('command');
      reset();
    });
    document.querySelector('#mission-list').append(button);
  }
}

function resetScreen(){
  inspecting=false;
  for(const dialog of [operationsPanel,rosterPanel,productionPanel,challengeDossier,fieldManual,campaignOutcome,squadPanel,unitInspector])dialog.close();
  document.querySelector('#hud-mission').textContent=mission.value==='random'?topologyNames[missions.random.topology]:missionTitles[mission.value][1];
  for(const button of document.querySelectorAll('#mission-list button')){
    button.setAttribute('aria-pressed',String(button.dataset.mission===mission.value));
  }
}

function showCampaignOutcome(won,reason){
  campaignOutcome.dataset.outcome=won===null?'draw':won?'victory':'defeat';
  paintGlyph(campaignOutcome.querySelector('.outcome-crest canvas'),won?'star':'shield');
  document.querySelector('#campaign-outcome-title').textContent=won===null?'Draw':won?'Victory':'Defeat';
  document.querySelector('#campaign-outcome-reason').textContent=reason;
  if(!campaignOutcome.open){
    window.getSelection()?.removeAllRanges();
    campaignOutcome.showModal();
  }
}

document.querySelector('#outcome-return-title').addEventListener('click',()=>{
  campaignOutcome.close();
  showTitleScreen();
});

function openGamePanel(panel){
  if(engagement.open||panel.open||autoProgress||automaticTurn)return;
  fieldSound('command');
  panel.showModal();
}

document.querySelector('#operations-open').addEventListener('click',()=>{
  renderCampaignControls();
  openGamePanel(operationsPanel);
});
document.querySelector('#roster-open').addEventListener('click',()=>openGamePanel(rosterPanel));
contextProduction.addEventListener('click',()=>openGamePanel(productionPanel));

inspectToggle.addEventListener('click',()=>{
  if(inspectToggle.disabled)return;
  document.querySelector('#inspection-content').scrollTop=0;
  openGamePanel(unitInspector);
});
function dismissSelection(){
  inspecting=false;
  selected=null;
  orbitalAim=null;
  render(true);
}
document.querySelector('#dismiss-selection').addEventListener('click',dismissSelection);
quickAction.addEventListener('click',()=>{
  if(selected?.tile!==cursor)return;
  if(captureStatus(selected))capture(selected);
  else repairAtProperty(selected);
  render();
});

function positionContextMenu(){
  if(contextMenu.hidden||!cursor)return;
  const [worldX,worldY]=fieldPoint(cursor);
  const view=cameraView();
  const [left,top]=worldToScreen(worldX+cellWidth/2,worldY+cellHeight/2,view);
  const offscreen=left<0||top<0||left>=view.width||top>=view.height;
  contextMenu.style.visibility=offscreen?'hidden':'';
  if(offscreen)return;
  for(const button of [contextProduction,quickAction,contextAttack,contextAbility]){
    if(button.hidden)continue;
    const corner=button===contextAbility&&['summonClone','toggleOrbital'].includes(button.dataset.choice)
      ?quickAction.hidden?3:5
      :button===contextAbility||button.dataset.action==='repair'?3:0;
    const [cornerX,cornerY]=tileCorners[corner];
    const [anchorX,anchorY]=worldToScreen(worldX+cornerX,worldY+cornerY,view);
    const width=button.offsetWidth, height=button.offsetHeight;
    const x=anchorX-width/2, y=anchorY-height/2;
    button.style.left=Math.round(Math.min(Math.max(9,x),view.width-width-9))+'px';
    button.style.top=Math.round(Math.min(Math.max(9,y),view.height-height-9))+'px';
  }
  if(!contextAllies.hidden){
    const buttons=[...contextAllies.children];
    if(!contextProduction.hidden)buttons.push(contextProduction);
    const anchors=buttons.map((button,index)=>{
      const halfWidth=button.offsetWidth/2,halfHeight=button.offsetHeight/2;
      const spreadX=Math.max(cellWidth*view.scaleX/2,halfWidth*2+4);
      const spreadY=Math.max(cellHeight*view.scaleY/2,halfHeight+12);
      return [left+[0,0,-spreadX,spreadX][index],top+[-spreadY,spreadY,0,0][index]];
    });
    // Move the whole formation inward near screen edges so its buttons stay distinct.
    const minX=Math.min(...anchors.map(([x],index)=>x-buttons[index].offsetWidth/2));
    const maxX=Math.max(...anchors.map(([x],index)=>x+buttons[index].offsetWidth/2));
    const minY=Math.min(...anchors.map(([,y],index)=>y-buttons[index].offsetHeight/2));
    const maxY=Math.max(...anchors.map(([,y],index)=>y+buttons[index].offsetHeight/2));
    const shiftX=Math.max(0,9-minX)-Math.max(0,maxX-view.width+9);
    const shiftY=Math.max(0,9-minY)-Math.max(0,maxY-view.height+9);
    buttons.forEach((button,index)=>{
      const [x,y]=anchors[index];
      button.style.left=Math.round(x+shiftX-button.offsetWidth/2)+'px';
      button.style.top=Math.round(y+shiftY-button.offsetHeight/2)+'px';
    });
    return;
  }
  const [upper,lower]=contextAttack.hidden
    ?[contextProduction,quickAction.hidden?contextAbility:quickAction]:[contextAttack,contextAbility];
  if(!upper.hidden&&!lower.hidden){
    const upperBottom=upper.offsetTop+upper.offsetHeight;
    if(lower.offsetTop<upperBottom+4){
      const lowerTop=Math.min(upperBottom+4,view.height-lower.offsetHeight-9);
      lower.style.top=lowerTop+'px';
      upper.style.top=(lowerTop-upper.offsetHeight-4)+'px';
    }
  }
}

function renderContext(){
  const open=phase==='blue'&&(!!selected||inspecting);
  inspectToggle.disabled=!open||turnRunning||autoProgress;
  if(inspectToggle.disabled&&unitInspector.open)unitInspector.close();
  if(aimingOrbital()){
    contextProduction.hidden=quickAction.hidden=contextAttack.hidden=contextAllies.hidden=true;
    contextMenu.hidden=contextAbility.hidden=false;
    contextAbility.dataset.choice='toggleOrbital';
    contextAbilityLabel.textContent='발사 취소';
    contextAbility.title='위성 배치 취소';
    positionContextMenu();
    return;
  }
  const canCapture=open&&selected?.tile===cursor&&captureStatus(selected);
  const repair=selected?.tile===cursor?repairOffer(selected):null;
  const canRepair=open&&repair&&!repair.error;
  quickAction.hidden=!canCapture&&!canRepair;
  quickAction.dataset.action=canCapture?'capture':'repair';
  const site=propertyStates.get(cursor);
  const loss=canCapture?captureLoss(site,selected):0;
  const lossText=loss?(types[selected.type].signature?'체력 ':'')+'−'+loss+(types[selected.type].signature?'':'기'):'';
  const replacement=canCapture?captureReplacement(site,selected):null;
  const label=canCapture?(lossText?'점령 '+lossText:replacement?'점령 → '+types[replacement].name:'점령 지시')
    :canRepair?'회복 '+repair.amount+' G':'';
  document.querySelector('#quick-action-label').textContent=label;
  quickAction.title=canCapture&&(site.captureLossRate||replacement)
    ?label+' · 확보 후 턴당 +'+site.income+' G':label;
  if(label)paintGlyph(document.querySelector('#quick-action-icon canvas'),canCapture?'flag':'repair');
  contextProduction.hidden=!open||site?.owner!=='blue'||!site.workshop;
  const operation=open&&!autoProgress&&!turnRunning?supportAction(selected,cursor):'';
  const choosing=isOptionalCombatAbility(operation);
  const canSummon=open&&!autoProgress&&!turnRunning&&!engagement.open&&!equipmentPanel.open
    &&selected?.tile===cursor&&wukongCloneTile(selected);
  const canOrbit=open&&!turnRunning&&!autoProgress&&!equipmentPanel.open
    &&selected?.tile===cursor&&orbitalReady(selected);
  const target=at(cursor);
  const judging=open&&!autoProgress&&!turnRunning&&selected?.type==='michael'
    &&target&&canAttack(selected,target);
  contextAttack.hidden=!choosing&&!judging;
  contextAbility.hidden=!choosing&&!canSummon&&!canOrbit;
  contextAbility.dataset.choice=choosing?'ability':canOrbit?'toggleOrbital':'summonClone';
  if(!contextAbility.hidden)paintGlyph(contextAbility.firstElementChild.querySelector('canvas'),canOrbit?'locate':'health');
  if(canOrbit){
    contextAbilityLabel.textContent='궤도 개척';
    contextAbility.title='4칸 안에 위성 배치 · 반경 2칸 적 유닛·시설 2턴 마비';
  }
  if(canSummon){
    contextAbilityLabel.textContent='분신 소환';
    contextAbility.title='공격 기회를 사용해 인접 지상 칸에 분신을 소환합니다. 진영당 최대 2기.';
  }
  if(choosing||judging){
    contextProduction.hidden=true;
    contextAttackLabel.textContent=judging?'공격 '+targetPower(selected,target):'공격';
    const blocked=attackStatus(selected,target);
    contextAttack.disabled=!!blocked;
    if(blocked)contextAttack.title=blocked;
    else{
      const {defenderLoss,attackerLoss,firstCounterLoss,reflectedLoss}=exchange(selected,target);
      contextAttack.title='공격 · 피해 '+defenderLoss+' / 받는 피해 '+attackerLoss
        +(firstCounterLoss?' · 선제 반격 '+firstCounterLoss:'')
        +(reflectedLoss?' · 피해 반사 '+reflectedLoss:'');
    }
    if(judging)contextAttack.title+=' · '+judgmentLabel(selected,target);
  }
  if(choosing){
    contextAbilityLabel.textContent=operation;
    contextAbility.title=operation==='흡혈'?describeVampireDrain(selected,target)
      :'회유 · 이 유닛을 아군으로 합류';
  }
  const allies=open?allyActions(selected,target):[];
  contextAllies.hidden=!allies.length;
  contextAllies.replaceChildren(...allies.map(([id,label])=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='engraved-button';
    button.textContent=label;
    button.title=id==='absorb'?label+' · '+(selected.hp+target.hp)+'/'+(maxHealth(selected)+maxHealth(target))
      :id==='give'?equipment[selected.gear].name+' 전달'
      :id==='promote'?rankName(target)+' → '+rankNames[unitRank(target)+1]:label;
    button.addEventListener('click',event=>dispatchTileAction(cursor,event.isTrusted,id));
    return button;
  }));
  contextMenu.hidden=quickAction.hidden&&contextProduction.hidden&&contextAbility.hidden&&contextAttack.hidden&&contextAllies.hidden;
  positionContextMenu();
}
viewport.addEventListener('scroll',positionContextMenu,{passive:true});
new ResizeObserver(positionContextMenu).observe(viewport);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!document.querySelector('dialog[open]')
    &&(selected||inspecting)){
    if(aimingOrbital())dispatchTileAction(cursor,event.isTrusted,'toggleOrbital');
    else dismissSelection();
  }
});
