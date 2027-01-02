'use strict';

const musicControl=document.querySelector('#music-volume');
const musicValue=document.querySelector('#music-value');
const titleMusicHint=document.querySelector('#title-music-hint');
const musicKey='iron-front:music:1';
const musicFadeMs=700;
const campaignMusicTracks=['field','field-midgame','field-flood','ending'];
const midgameMusicStart=20;
const musicTracks=new Map();
let musicVolume=Number(musicControl.defaultValue), musicUnlocked=false, musicScene=null, musicFrame=0;
let musicThreat=false, musicContact=false, contactTimer=0;
try{
  const saved=JSON.parse(localStorage.getItem(musicKey));
  if(Number.isFinite(saved))musicVolume=Math.max(0,Math.min(100,saved));
}catch{}

function gainMusic(track){
  track.audio.volume=track.mix*musicVolume/100;
}

function getMusicTrack(name){
  if(musicTracks.has(name))return musicTracks.get(name);
  const audio=new Audio('media/music/'+name+'.mp3');
  if(name==='contact'||name==='battle'||name==='ending')audio.preload='auto';
  audio.loop=name!=='contact'&&name!=='ending';
  const track={audio,mix:0};
  gainMusic(track);
  if(name==='contact'){
    const finish=()=>{
      if(!musicContact)return;
      musicContact=false;
      syncMusic();
    };
    audio.addEventListener('timeupdate',()=>{
      if(audio.duration-audio.currentTime<=1.3)finish();
    });
    audio.addEventListener('ended',finish);
    audio.addEventListener('error',finish);
  }
  musicTracks.set(name,track);
  return track;
}

function playMusicTrack(track){
  if(!track.audio.paused||track.audio.ended)return;
  track.audio.play().then(()=>{
    musicUnlocked=true;
    titleMusicHint.hidden=true;
  }).catch(error=>{
    if(error.name==='NotAllowedError'&&musicScene==='title'&&musicTracks.get('title')===track){
      titleMusicHint.hidden=false;
    }
    if(musicScene==='contact'&&musicTracks.get('contact')===track){
      musicContact=false;
      syncMusic();
    }
  });
}

function mixMusic(scene){
  if(scene===musicScene)return;
  musicScene=scene;
  cancelAnimationFrame(musicFrame);
  const next=scene?getMusicTrack(scene):null;
  if(next){
    if((scene==='battle'||scene==='contact')&&next.audio.currentTime>0)next.audio.currentTime=0;
    playMusicTrack(next);
  }
  const start=performance.now();
  const gains=[...musicTracks.values()].filter(track=>track===next||track.mix>0||!track.audio.paused).map(track=>({track,from:track.mix,to:Number(track===next)}));
  function fade(now){
    const progress=Math.min(1,Math.max(0,(now-start)/musicFadeMs));
    for(const {track,from,to} of gains){
      track.mix=from+(to-from)*progress;
      gainMusic(track);
      if(progress===1&&!to)track.audio.pause();
    }
    if(progress<1)musicFrame=requestAnimationFrame(fade);
  }
  musicFrame=requestAnimationFrame(fade);
}

function atTitleMusic(){
  return titleScreen.open||(fromTitle&&savedCampaignsPanel.open);
}

function fieldMusicScene(){
  if(floodDepth!==null&&round>=floodStart)return 'field-flood';
  return round>=midgameMusicStart?'field-midgame':'field';
}

function syncMusic(){
  const title=atTitleMusic();
  if(contactTimer&&(!musicThreat||title||phase==='done'||engagement.open||autoProgress||
    automaticTurn||soundSettings.muted||!musicVolume||document.hidden)){
    clearTimeout(contactTimer);
    contactTimer=0;
  }
  if((!musicUnlocked&&!title)||soundSettings.muted||!musicVolume||document.hidden){
    musicContact=false;
    titleMusicHint.hidden=true;
    cancelAnimationFrame(musicFrame);
    musicScene=null;
    for(const track of musicTracks.values()){
      track.audio.pause();
      track.mix=0;
      gainMusic(track);
    }
    return;
  }
  if(title){
    musicContact=false;
    mixMusic('title');
  }else if(engagement.open){
    musicContact=false;
    mixMusic('battle');
  }else if(phase==='done'){
    musicContact=false;
    mixMusic('ending');
  }else if(musicContact&&!autoProgress&&!automaticTurn){
    mixMusic('contact');
  }else{
    musicContact=false;
    mixMusic(fieldMusicScene());
    // Buffer the encounter and battle cues before the first transition.
    getMusicTrack('contact');
    getMusicTrack('battle');
  }
}

function hasMusicThreat(){
  const allies=own('blue').filter(unit=>!isLamp(unit));
  if(!allies.length)return false;
  return units.some(enemy=>enemy.side&&enemy.side!=='blue'&&!isLamp(enemy)&&
    allies.some(ally=>(inRange(ally,enemy,ally.tile)&&targetPower(ally,enemy))||
      (inRange(enemy,ally,enemy.tile)&&targetPower(enemy,ally)))&&visible(enemy,'blue'));
}

function resetMusicThreat(){
  musicContact=false;
  clearTimeout(contactTimer);
  contactTimer=0;
  musicThreat=hasMusicThreat();
  for(const name of campaignMusicTracks){
    const track=musicTracks.get(name);
    if(track)track.audio.currentTime=0;
  }
}

function playContactAfterMovement(){
  clearTimeout(contactTimer);
  contactTimer=0;
  if(!musicThreat||atTitleMusic()||phase==='done'||!musicUnlocked||soundSettings.muted||
    !musicVolume||document.hidden||engagement.open||autoProgress||automaticTurn)return;
  const remaining=fieldMovementRemaining();
  if(remaining>0){
    contactTimer=setTimeout(playContactAfterMovement,Math.ceil(remaining));
    return;
  }
  musicContact=true;
  syncMusic();
}

function updateMusic(){
  if(musicUnlocked&&!atTitleMusic())getMusicTrack('ending');
  if(atTitleMusic()||phase==='done'){
    syncMusic();
    return;
  }
  // Track position and compatible weapons, so spending an attack does not rearm the cue.
  const threat=hasMusicThreat();
  const entering=threat&&!musicThreat;
  musicThreat=threat;
  if(entering)playContactAfterMovement();
  syncMusic();
}

function unlockMusic(event){
  if(!event.isTrusted)return;
  musicUnlocked=true;
  const previous=musicScene;
  syncMusic();
  if(previous&&previous===musicScene)playMusicTrack(musicTracks.get(previous));
}

function showMusicVolume(){
  musicControl.value=musicVolume;
  musicValue.textContent=musicVolume+'%';
}
showMusicVolume();
musicControl.addEventListener('input',()=>{
  musicVolume=Number(musicControl.value);
  showMusicVolume();
  try{localStorage.setItem(musicKey,JSON.stringify(musicVolume));}catch{}
  for(const track of musicTracks.values())gainMusic(track);
  syncMusic();
});
document.addEventListener('click',unlockMusic,true);
document.addEventListener('keydown',unlockMusic);
document.addEventListener('visibilitychange',syncMusic);
