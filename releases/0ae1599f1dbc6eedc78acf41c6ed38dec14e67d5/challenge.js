'use strict';

const challengePanel=document.querySelector('#challenge-panel');
const challengePicker=document.querySelector('#challenge-preset');
const challengeChip=document.querySelector('#challenge-chip');
const challengeSummary=document.querySelector('#challenge-summary');
const challengeProgress=document.querySelector('#challenge-progress');
const challengeBonus=document.querySelector('#challenge-bonus');
const challengeResult=document.querySelector('#challenge-result');
const challengeCheckpoint=document.querySelector('#challenge-checkpoint');
const challengeRetry=document.querySelector('#challenge-retry');
const challengeStandard=document.querySelector('#challenge-standard');

const challengePresets={
  outposts:{name:'거점 선점',deadline:5,goal:'새 거점',blueFunds:2,redFunds:0},
  breakthrough:{name:'전선 확장',deadline:8,goal:'강 건너 보급창',blueFunds:0,redFunds:3}
};
let challengeRun=null;

function challengeRules(preset,id=mission.value){
  if(!Object.hasOwn(challengePresets,preset))return null;
  const rules=challengePresets[preset], large=id==='highlands';
  return {...rules,preset,target:preset==='outposts'?2:1,river:large?8:5,
    bonus:preset==='outposts'?'그중 보급창 1곳':'새 보급창 '+(large?3:2)+'곳', depotBonus:large?3:2};
}
function selectedChallenge(){
  return challengePicker.value;
}
function resetChallenge(preset){
  const available=!!treasury&&mission.value!=='random';
  const rules=available?challengeRules(preset):null;
  challengePanel.hidden=!available;
  document.querySelector('#challenge-hud').hidden=!available;
  challengeRun=rules?{rules,result:null,contacts:null}:null;
  if(!rules)return;
  setChallengePreset(rules.preset);
  treasury.blue+=rules.blueFunds;
  treasury.red+=rules.redFunds;
}

function challengeHolding(rules){
  let secured=0, bonus=0;
  const starting=missions[mission.value].economy;
  for(const [tile,site] of propertyStates){
    if(site.owner!=='blue'||site.headquarters
      ||starting.some(([x,y,owner])=>owner==='blue'&&x===tile.x&&y===tile.y))continue;
    if(rules.preset==='outposts'||(site.workshop&&tile.x>rules.river))secured++;
    if(site.workshop)bonus++;
  }
  return {secured,bonus:bonus>=(rules.preset==='outposts'?1:rules.depotBonus)};
}

function challengeGrade(achieved,bonus){
  return {grade:achieved?(bonus?'A':'B'):'C',score:(achieved?100:0)+(bonus?25:0)};
}

function resolveChallenge(terminated=false,contacts=null){
  if(!challengeRun||challengeRun.result)return false;
  const {rules}=challengeRun;
  if(contacts!==null)challengeRun.contacts=contacts;
  const {secured,bonus}=challengeHolding(rules);
  const achieved=secured>=rules.target&&round<=rules.deadline;
  if(!achieved&&!terminated&&round<rules.deadline)return false;
  const {grade,score}=challengeGrade(achieved,bonus);
  challengeRun.result={grade,score,achieved,bonus,secured,turn:round};
  if(!terminated)fieldSound(achieved?'objective':'deadline');
  return true;
}

function renderChallenge(){
  if(!treasury||mission.value==='random')return;
  const rules=challengeRun?.rules??challengeRules(selectedChallenge());
  const result=challengeRun?.result;
  const {secured,bonus}=challengeRun?challengeHolding(rules):{secured:0,bonus:false};
  challengeSummary.textContent=rules.name+' · T'+String(rules.deadline).padStart(2,'0')+' 시작까지 '+rules.goal+' '+rules.target+'곳 유지';
  document.querySelector('#challenge-budget').textContent=rules.preset==='outposts'
    ?'벡터 연합 시작 자금 +2 G'
    :'적군 시작 자금 +3 G · 보급창 최대 2곳에서 증원';
  challengeProgress.textContent=challengeRun||result?'주 목표 '+Math.min(result?.secured??secured,rules.target)+'/'+rules.target+'곳':'';
  challengeBonus.textContent='보너스 · '+rules.bonus+' (+25점)'
    +((result?.bonus??bonus)?' ✓':'');
  document.querySelector('#chip-label').textContent=result?result.grade+' · '+result.score+'점':challengeRun?rules.name+' '+Math.min(secured,rules.target)+'/'+rules.target:'작전 도전';
  challengeChip.dataset.grade=result?.grade??'';
  challengeResult.hidden=!result;
  challengeResult.dataset.grade=result?.grade??'';
  challengeResult.textContent=result?
    result.grade+' · '+result.score+'점 · '+(result.achieved?'목표 달성':'목표 미달')+' (T'+String(result.turn).padStart(2,'0')+')':'';
  challengeCheckpoint.textContent=challengeRun&&!result&&challengeRun.contacts!==null
    ?'T'+String(round).padStart(2,'0')+' 정산 · 적군 교전 '+challengeRun.contacts+'회':'';
  challengeRetry.hidden=!result;
  challengeStandard.hidden=!challengeRun;
  const canSwitch=phase!=='red'&&!engagement.open;
  document.querySelector('#start-challenge').disabled=!canSwitch;
  challengeRetry.disabled=!canSwitch;
  challengeStandard.disabled=!canSwitch;
  const {snapshot}=readTurn(selectedChallenge());
  document.querySelector('#resume-challenge').hidden=!snapshot;
  document.querySelector('#resume-challenge').disabled=!canSwitch;
}

function startChallenge(preset){
  if(!treasury||phase==='red'||engagement.open)return;
  fieldSound('command');
  reset(preset);
}

function setChallengePreset(value){
  challengePicker.value=value;
  for(const button of document.querySelectorAll('[data-preset]')){
    button.setAttribute('aria-pressed',String(button.dataset.preset===value));
  }
}
for(const button of document.querySelectorAll('[data-preset]')){
  button.addEventListener('click',()=>{
    setChallengePreset(button.dataset.preset);
    renderChallenge();
  });
}
challengeChip.addEventListener('click',()=>openGamePanel(challengeDossier));
document.querySelector('#start-challenge').addEventListener('click',()=>startChallenge(selectedChallenge()));
challengeRetry.addEventListener('click',()=>startChallenge(challengeRun.rules.preset));
challengeStandard.addEventListener('click',()=>startChallenge(null));
document.querySelector('#resume-challenge').addEventListener('click',()=>resumeSavedTurn(selectedChallenge()));
