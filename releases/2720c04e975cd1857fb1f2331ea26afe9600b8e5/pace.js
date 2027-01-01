'use strict';

const paceToggle=document.querySelector('#pace-toggle');
const paceKey='iron-front:fast-turn:1';
let quickerTurns=false;
try{quickerTurns=localStorage.getItem(paceKey)==='on';}catch{}

function fastPlay(){
  return quickerTurns;
}
function renderPace(){
  paceToggle.setAttribute('aria-pressed',String(fastPlay()));
  paintGlyph(paceToggle.querySelector('canvas'),fastPlay()?'fast':'normal');
  paceToggle.title=fastPlay()?'빠른 진행 끄기':'빠른 진행 켜기';
}
paceToggle.addEventListener('click',()=>{
  quickerTurns=!quickerTurns;
  try{localStorage.setItem(paceKey,quickerTurns?'on':'off');}catch{}
  fieldSound('command');
  renderPace();
});
renderPace();

const battleSpeedKey='iron-front:battle-speed:1';
const battleSpeedOptions=[1,.5,2];
const battleSpeedSetting=document.querySelector('#battle-speed-setting');
const battleSpeedButton=document.querySelector('#battle-speed');
let battleSpeed=1;
try{
  const saved=Number(localStorage.getItem(battleSpeedKey));
  if(battleSpeedOptions.includes(saved))battleSpeed=saved;
}catch{}

function renderBattleSpeed(){
  battleSpeedSetting.value=String(battleSpeed);
  battleSpeedButton.textContent=battleSpeed+'×';
  battleSpeedButton.setAttribute('aria-label','교전 연출 속도 '+battleSpeed+'배 · 변경');
}

function setBattleSpeed(value){
  if(!battleSpeedOptions.includes(value)||value===battleSpeed)return;
  battleSpeed=value;
  try{localStorage.setItem(battleSpeedKey,String(value));}catch{}
  renderBattleSpeed();
  battleSpeedButton.dispatchEvent(new Event('battle-speed-change'));
}

battleSpeedButton.addEventListener('click',()=>{
  const next=(battleSpeedOptions.indexOf(battleSpeed)+1)%battleSpeedOptions.length;
  setBattleSpeed(battleSpeedOptions[next]);
});
battleSpeedSetting.addEventListener('change',()=>setBattleSpeed(Number(battleSpeedSetting.value)));
renderBattleSpeed();
