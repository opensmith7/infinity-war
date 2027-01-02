'use strict';

const squadCount=5;
const squadModes=['manual','conquer','scout','hold'];
const squadDescriptions={
  manual:'자동 행동 없이 직접 조작합니다.',
  conquer:'지정한 진영을 공격하고 점령 가능한 유닛으로 거점을 확보합니다. 진영을 지정하지 않으면 모든 적군과 중립 거점이 대상입니다.',
  scout:'거점 점령 없이 전장을 순찰하고, 사정권에 들어온 적을 공격합니다.',
  hold:'현재 위치를 지키고 사정권에 있는 적을 공격합니다.'
};
const squadPanel=document.querySelector('#squads');
const unitSquad=document.querySelector('#unit-squad');
const squadPicker=document.querySelector('#squad-picker');
const squadMode=document.querySelector('#squad-mode');
const squadTarget=document.querySelector('#squad-target');
let squadOrders={};
let managedSquad=1;
let delegating=false;

const squadNumbers=Array.from({length:squadCount},(_,i)=>i+1);
unitSquad.append(new Option('미배정','0'),...squadNumbers.map(number=>new Option(number+'번 부대',number)));
for(const number of squadNumbers){
  const button=document.createElement('button');
  button.type='button';
  button.className='engraved-button';
  button.textContent=number;
  button.setAttribute('aria-label',number+'번 부대');
  button.addEventListener('click',()=>{
    managedSquad=number;
    renderSquadPanel();
  });
  squadPicker.append(button);
}

function discardRetiredSquads(snapshot){
  if(!snapshot)return;
  const retired=number=>Number.isInteger(number)&&number>squadCount&&number<=10;
  for(const unit of Array.isArray(snapshot.units)?snapshot.units:[]){
    if(unit?.side!=='blue')continue;
    if(retired(unit.squad))unit.squad=null;
    for(const passenger of passengers(unit))if(retired(passenger.squad))passenger.squad=null;
  }
  for(const site of Array.isArray(snapshot.sites)?snapshot.sites:[]){
    if(site?.owner==='blue'&&retired(site.autoRecruit?.squad))site.autoRecruit.squad=null;
  }
  for(const number of Object.keys(snapshot.squadOrders??{})){
    if(String(Number(number))===number&&retired(Number(number)))delete snapshot.squadOrders[number];
  }
}

function validSquad(number,side){
  return number==null||(side==='blue'&&Number.isInteger(number)&&number>=1&&number<=squadCount);
}
function inheritedSquad(parent){
  return validSquad(parent.squad,parent.side)?parent.squad??null:null;
}
function validSquadOrders(orders,sides){
  return orders===undefined||!!orders&&typeof orders==='object'&&!Array.isArray(orders)
    &&Object.entries(orders).every(([number,order])=>String(+number)===number&&validSquad(+number,'blue')
      &&order&&squadModes.includes(order.mode)
      &&(order.target===null||(order.mode==='conquer'&&order.target!=='blue'&&sides.has(order.target))));
}
function restoreSquadOrders(orders){
  squadOrders=Object.fromEntries(Object.entries(orders??{}).map(([number,order])=>[number,{...order}]));
}
function renderSquadAssignment(unit){
  document.querySelector('#unit-squad-setting').hidden=unit?.side!=='blue';
  unitSquad.disabled=phase!=='blue'||delegating;
  unitSquad.value=unit?.squad??0;
}
unitSquad.addEventListener('change',()=>{
  if(phase!=='blue'||delegating||selected?.side!=='blue')return;
  selected.squad=Number(unitSquad.value)||null;
  message=types[selected.type].name+' · '+(selected.squad?selected.squad+'번 부대 배정':'부대 배정 해제');
  render();
});

function renderSquadPanel(){
  const army=own('blue');
  const count=number=>army.filter(unit=>unit.squad===number).length;
  squadNumbers.forEach((number,i)=>{
    const button=squadPicker.children[i];
    button.textContent=number+' · '+count(number);
    button.setAttribute('aria-pressed',String(number===managedSquad));
  });
  const order=squadOrders[managedSquad]??{mode:'manual',target:null};
  const alive=activeFactions();
  squadMode.value=order.mode;
  squadMode.disabled=phase!=='blue'||delegating;
  squadTarget.disabled=squadMode.disabled;
  squadTarget.replaceChildren(new Option('지정 안 함 · 모든 적', ''),...factions.filter(side=>side!=='blue')
    .map(side=>{
      const defeated=!alive.includes(side);
      const option=new Option(sideNames[side]+(defeated?' (탈락)':''),side);
      option.disabled=defeated;
      return option;
    }));
  squadTarget.value=order.target??'';
  document.querySelector('#squad-target-setting').hidden=order.mode!=='conquer';
  const members=army.filter(unit=>unit.squad===managedSquad);
  const breakdown=new Map();
  for(const unit of members){
    const name=types[unit.type].name;
    breakdown.set(name,(breakdown.get(name)??0)+1);
  }
  document.querySelector('#squad-members').textContent=managedSquad+'번 부대 · '+members.length+'기'
    +(members.length?' · '+[...breakdown].map(([name,qty])=>name+' '+qty).join(', '):' · 유닛 상세 정보에서 배정');
  document.querySelector('#squad-brief').textContent=squadDescriptions[order.mode]
    +(order.target&&!alive.includes(order.target)?' 대상 진영이 탈락해 명령이 대기 중입니다.':'');
}

document.querySelector('#squads-open').addEventListener('click',()=>{
  rosterPanel.close();
  renderSquadPanel();
  openGamePanel(squadPanel);
});
squadPanel.addEventListener('close',()=>{
  if(!document.querySelector('dialog[open]'))document.querySelector('#roster-open').focus({preventScroll:true});
});
function setSquadOrder(){
  if(phase!=='blue'||delegating)return;
  const mode=squadMode.value;
  const target=mode==='conquer'?squadTarget.value||null:null;
  squadOrders[managedSquad]={mode,target};
  renderSquadPanel();
}
squadMode.addEventListener('change',setSquadOrder);
squadTarget.addEventListener('change',setSquadOrder);

function squadSites(unit,order){
  if(!treasury)return !order.target||order.target==='red'?[bases.get('red')].filter(Boolean):[];
  return [...propertyStates].filter(([,site])=>site.owner!=='blue'&&(!order.target||site.owner===order.target))
    .map(([tile])=>tile);
}

function squadFire(unit,enemies){
  const target=enemies.filter(enemy=>canAttack(unit,enemy))
    .sort((a,b)=>exchangeScore(unit,b)-exchangeScore(unit,a))[0];
  return target?attack(unit,target):null;
}

function squadAdvance(unit,sites,enemies,order){
  if(unit.moved)return;
  const options=[...reachable(unit).keys()].filter(tile=>!floodRisk(tile));
  if(!options.length)return;
  const canClaim=treasury?capturers.has(unit.type):isBasicInfantry(unit);
  let route=null;
  if(order.mode==='conquer'){
    const approaches=new Set();
    for(const tile of sites){
      const occupier=at(tile);
      for(const point of canClaim&&(!occupier||occupier===unit)?[tile]:tile.neighbors){
        if((!at(point)||point===unit.tile)&&Number.isFinite(movementCost(unit,point)))approaches.add(point);
      }
    }
    route=stepsTo(unit,[...approaches]);
  }
  // Sweep in different directions as the turn advances, spreading distinct squads out.
  const bearings=[[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]];
  const direction=(Math.floor((round-1)/4)+unit.squad-1)%bearings.length;
  const [east,south]=order.mode==='scout'?bearings[direction]:[0,0];
  const initial=route?.get(unit.tile);
  let bestScore=0, best=null;
  for(const tile of options){
    const remaining=route?.get(tile);
    const progress=initial!==undefined&&remaining!==undefined?initial-remaining:0;
    const shot=enemies.some(enemy=>canAttack(unit,enemy,tile));
    const patrol=east*(tile.x-unit.tile.x)+south*(tile.y-unit.tile.y);
    const score=progress*4+patrol+(shot?6:0);
    if(score>bestScore){bestScore=score;best=tile;}
  }
  return best?move(unit,best):false;
}

function executeSquadOrder(unit,order){
  if(unitParalyzed(unit))return;
  if(retreatFromFlood(unit))return;
  if(isLamp(unit)||(order.target&&!activeFactions().includes(order.target)))return null;
  const enemies=opponents('blue').filter(enemy=>!order.target||enemy.side===order.target);
  if(order.mode==='hold'){
    const combat=squadFire(unit,enemies);
    if(!combat)aiLaunchOrbital(unit);
    return combat;
  }
  const sites=order.mode==='conquer'?squadSites(unit,order):[];
  if(sites.includes(unit.tile)&&capture(unit))return null;
  // Preserve a capturer's action for a claim it can reach this turn.
  const combat=order.mode==='scout'?squadFire(unit,enemies):null;
  if(phase==='done'||unit.hp<=0)return combat;
  if(squadAdvance(unit,sites,enemies,order))return combat;
  if(phase==='done'||(sites.includes(unit.tile)&&capture(unit)))return combat;
  const exchangeResult=combat??squadFire(unit,enemies);
  if(!exchangeResult)aiLaunchOrbital(unit);
  return exchangeResult;
}
