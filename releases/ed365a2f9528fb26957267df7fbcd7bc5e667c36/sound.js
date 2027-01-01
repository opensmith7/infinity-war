'use strict';

const soundToggles = document.querySelectorAll('#sound-toggle, #title-sound-toggle');
const volumeControl = document.querySelector('#sound-volume');
const soundValue = document.querySelector('#sound-value');
const soundKey = 'iron-front:sound:1';
let soundSettings={muted:false,volume:Number(volumeControl.defaultValue)};
let audio, audioGain, movementGain, noiseBuffer;
const lastSound=new Map();
const playingSamples=new Set();
const sampleGains=new WeakMap();
const movementBuffers=new Map();
const movementVoices=new Map();
let movementDecodingStarted=false;
const peakTrims={fire:.56,'armor-shot':.56,defeat:.56,debris:.71,'move-sea':.71,'move-track':.71};
try{
  const saved=JSON.parse(localStorage.getItem(soundKey));
  if(typeof saved?.muted==='boolean')soundSettings.muted=saved.muted;
  if(Number.isFinite(saved?.volume))soundSettings.volume=Math.max(0,Math.min(100,saved.volume));
}catch{
  // Storage is optional, including when the game is opened as a local file.
}

function effectsLevel(){
  return soundSettings.muted?0:(soundSettings.volume/100)**2;
}

function applySoundSettings(){
  const label=soundSettings.muted?'전체 음소거 해제':'전체 음소거';
  for(const button of soundToggles){
    button.setAttribute('aria-pressed',String(soundSettings.muted));
    button.setAttribute('aria-label',label);
    button.title=label;
    paintGlyph(button.querySelector('canvas'),soundSettings.muted?'mute':'sound');
  }
  volumeControl.value=soundSettings.volume;
  soundValue.textContent=soundSettings.volume+'%';
  const level=effectsLevel();
  for(const sample of playingSamples)sample.volume=level*sampleGains.get(sample);
  if(audioGain)audioGain.gain.setTargetAtTime(level,audio.currentTime,.012);
  if(movementGain)movementGain.gain.value=level;
}
function storeSoundSettings(){
  try{localStorage.setItem(soundKey,JSON.stringify(soundSettings));}catch{}
}
function unlockSound(event){
  if(!event.isTrusted)return;
  if(!audio){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      audio=new Audio();
      audioGain=audio.createGain();
      movementGain=audio.createGain();
      movementGain.connect(audio.destination);
      const limiter=audio.createDynamicsCompressor();
      limiter.threshold.value=-1;
      limiter.knee.value=0;
      limiter.ratio.value=20;
      const softenHighs=audio.createBiquadFilter();
      softenHighs.type='highshelf';
      softenHighs.frequency.value=2500;
      softenHighs.gain.value=-5;
      audioGain.connect(softenHighs).connect(limiter).connect(audio.destination);
      noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.28),audio.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      applySoundSettings();
    }catch{
      return;
    }
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  prepareMovementSounds();
}
document.addEventListener('pointerdown',unlockSound,{passive:true});
document.addEventListener('pointerup',unlockSound,{passive:true});
document.addEventListener('keydown',unlockSound);
for(const button of soundToggles)button.addEventListener('click',()=>{
  soundSettings.muted=!soundSettings.muted;
  applySoundSettings();
  storeSoundSettings();
  syncMusic();
  if(!soundSettings.muted)fieldSound('command');
});
volumeControl.addEventListener('input',()=>{
  soundSettings.volume=Number(volumeControl.value);
  applySoundSettings();
  storeSoundSettings();
});
volumeControl.addEventListener('change',()=>fieldSound('command'));
applySoundSettings();

function envelope(source,start,length,level){
  const gain=audio.createGain();
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(level,start+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  source.connect(gain).connect(audioGain);
  source.start(start);
  source.stop(start+length+.01);
}
function tone(start,length,from,to,level,type='square'){
  const oscillator=audio.createOscillator();
  oscillator.type=type;
  oscillator.frequency.setValueAtTime(from,start);
  oscillator.frequency.exponentialRampToValueAtTime(to,start+length);
  envelope(oscillator,start,length,level);
}
function burst(start,length,frequency,level){
  const noise=audio.createBufferSource();
  noise.buffer=noiseBuffer;
  const filter=audio.createBiquadFilter();
  filter.type='lowpass';
  filter.frequency.value=frequency;
  const gain=audio.createGain();
  gain.gain.setValueAtTime(level,start);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  noise.connect(filter).connect(gain).connect(audioGain);
  noise.start(start);
  noise.stop(start+length);
}
const effects={
  command:t=>{burst(t,.029,2500,.14);tone(t,.049,430,300,.12,'triangle');},
  move:t=>{burst(t,.055,980,.23);burst(t+.064,.055,1260,.17);},
  claim:t=>{burst(t,.038,2350,.17);tone(t,.08,430,620,.14);tone(t+.065,.14,725,460,.13,'triangle');},
  build:t=>{burst(t,.055,2200,.19);burst(t+.072,.04,3400,.16);},
  construction:t=>{burst(t,.04,1300,.12);burst(t+.075,.05,2100,.10);},
  repair:t=>{burst(t,.048,3200,.17);tone(t+.025,.17,390,620,.20,'triangle');},
  impact:t=>report(t,.13,1800,158,.34),
  summon:t=>{
    burst(t,.19,2900,.20);
    tone(t+.035,.2,150,68,.18,'triangle');
    tone(t,.24,125,780,.15,'sine');
    tone(t+.08,.17,960,280,.09,'triangle');
  },
  turn:t=>{burst(t,.048,1200,.16);tone(t,.12,390,620,.18,'triangle');tone(t+.08,.15,760,560,.13);},
  objective:t=>{tone(t,.15,360,850,.18,'triangle');burst(t+.11,.13,3500,.20);tone(t+.12,.16,890,460,.14);},
  deadline:t=>{tone(t,.18,180,92,.21,'triangle');burst(t,.12,480,.13);}
};
// Each volley layers short transients and pitch sweeps. These cues are synthesized
// locally and use the same volume control as the rest of the field audio.
function report(t,length,cutoff,body,level){
  burst(t,length,cutoff,level);
  tone(t,length,body,body*.39,level*.68,'triangle');
}

function staffSwing(t){
  burst(t,.11,980,.17);
  report(t+.065,.08,780,135,.24);
}

const unitVolleys={
  zherkan:t=>{tone(t,.19,490,195,.20,'triangle');burst(t+.045,.13,1420,.17);},
  michael:t=>{burst(t,.12,1360,.21);tone(t+.035,.15,330,172,.14,'triangle');},
  wukong:staffSwing,
  wukongClone:staffSwing,
  infantry:t=>{for(let i=0;i<3;i++)report(t+i*.029,.036,3800,225,.24);},
  ceo:t=>{report(t,.055,3200,290,.24);report(t+.072,.04,2400,220,.22);},
  tank:t=>{report(t,.19,1750,108,.44);burst(t+.055,.12,610,.16);},
  artillery:t=>{report(t,.21,960,72,.42);burst(t+.04,.13,320,.22);},
  fighter:t=>{tone(t,.11,380,730,.16,'sawtooth');burst(t+.03,.08,4500,.27);},
  helicopter:t=>{
    for(let i=0;i<4;i++)report(t+i*.033,.039,1100+i*420,108,.25);
  },
  patrol:t=>{report(t,.063,4900,250,.32);report(t+.052,.069,3800,206,.28);},
  scout:t=>{report(t,.042,3200,280,.23);burst(t+.054,.042,1850,.15);},
  antitank:t=>{tone(t,.16,155,610,.16,'sawtooth');report(t+.025,.16,1220,132,.29);},
  engineer:t=>{burst(t,.028,5400,.31);tone(t,.051,410,160,.17,'triangle');},
  mortar:t=>{report(t,.11,520,143,.30);tone(t+.034,.17,780,330,.12,'sine');},
  apc:t=>{
    for(let i=0;i<3;i++)report(t+i*.045,.053,2430,172-i*16,.29);
  },
  rocket:t=>{
    burst(t,.24,1600,.31);
    tone(t,.19,120,850,.17,'sawtooth');
    burst(t+.08,.16,3600,.17);
  },
  antiair:t=>{
    for(let i=0;i<4;i++)report(t+i*.022,.035,5400,290+i*27,.23);
  },
  strike:t=>{burst(t,.13,6200,.37);tone(t,.14,205,67,.21,'sawtooth');},
  stealth:t=>{burst(t,.11,3000,.22);tone(t,.17,790,190,.20,'sine');},
  tactical:t=>{tone(t,.18,1030,152,.19,'triangle');report(t+.075,.15,1450,80,.33);},
  heavy:t=>{tone(t,.22,330,47,.24,'sawtooth');report(t+.075,.18,735,64,.37);},
  sewatch:t=>{tone(t,.087,660,450,.16,'sine');report(t+.081,.16,370,111,.31);},
  interceptor:t=>{tone(t,.095,330,1220,.18,'triangle');burst(t+.043,.075,5900,.30);},
  destroyer:t=>{report(t,.16,2100,82,.39);report(t+.066,.16,1150,66,.29);},
  submarine:t=>{burst(t,.23,425,.35);tone(t,.22,132,52,.20,'sine');},
  dragon:t=>{burst(t,.26,2040,.35);burst(t+.045,.22,860,.22);tone(t,.20,94,41,.18,'sawtooth');},
  colossus:(t,effect)=>{
    if(effect==='debris'){
      burst(t,.14,1180,.35);
      tone(t,.15,375,92,.17,'triangle');
      burst(t+.075,.16,490,.27);
    }else{
      report(t,.23,510,63,.44);
      burst(t+.05,.16,260,.25);
    }
  },
  deity:t=>{tone(t,.14,480,235,.17,'sine');burst(t+.027,.10,1360,.14);},
  vampire:t=>{burst(t,.10,820,.16);tone(t+.014,.16,285,108,.24,'triangle');},
  emissary:t=>{burst(t,.08,1530,.19);tone(t+.018,.14,390,225,.19,'sine');},
  santa:t=>{burst(t,.12,980,.20);tone(t+.018,.16,610,255,.16,'triangle');},
  genie:t=>{tone(t,.19,760,144,.21,'triangle');burst(t+.024,.12,2840,.19);},
  sentinel:t=>{
    report(t,.087,2950,165,.32);
    report(t+.064,.11,2420,140,.31);
    tone(t+.048,.13,620,240,.14,'triangle');
  }
};

function soundReady(){
  return audioGain&&audio.state==='running'&&!soundSettings.muted&&soundSettings.volume;
}

function prepareMovementSounds(){
  if(movementDecodingStarted)return;
  movementDecodingStarted=true;
  for(const [name,data] of Object.entries(movementAudioData)){
    const bytes=Uint8Array.from(atob(data),character=>character.charCodeAt(0));
    audio.decodeAudioData(bytes.buffer).then(buffer=>movementBuffers.set(name,buffer)).catch(()=>{});
  }
}

function playMovementSound(name,fallback){
  const buffer=movementBuffers.get(name);
  if(!buffer){
    fallback();
    return;
  }
  const source=audio.createBufferSource();
  const trim=audio.createGain();
  trim.gain.value=peakTrims[name]??1;
  source.buffer=buffer;
  source.connect(trim).connect(movementGain);
  movementVoices.get(name)?.stop();
  movementVoices.set(name,source);
  source.onended=()=>{
    source.disconnect();
    trim.disconnect();
    if(movementVoices.get(name)===source)movementVoices.delete(name);
  };
  source.start();
}

// Local media elements also support opening index.html directly.
function playSample(name,fallback){
  if(playingSamples.size>=8){
    const oldest=playingSamples.values().next().value;
    oldest.pause();
    playingSamples.delete(oldest);
  }
  const sample=new Audio('media/sound/'+name+'.mp3');
  const gain=peakTrims[name]??1;
  sampleGains.set(sample,gain);
  sample.volume=effectsLevel()*gain;
  playingSamples.add(sample);
  const release=()=>playingSamples.delete(sample);
  sample.addEventListener('ended',release,{once:true});
  sample.play().catch(()=>{
    if(release()&&soundReady())fallback?.();
  });
}

const volleySamples={dragon:'fire',colossus:'debris',sentinel:'armor-shot'};
const fieldSamples={
  victory:'victory',defeat:'defeat',flood:'flood',turn:'turn',build:'build',construction:'construction',
  'booster-unlock':'booster-unlock','booster-promotion':'booster-promotion','booster-special':'booster-special',
  'booster-special-promotion':'booster-special-promotion',
  'loot-common':'loot-common','loot-uncommon':'loot-uncommon','loot-rare':'loot-rare',
  'loot-epic':'loot-epic','loot-unique':'loot-unique','loot-legendary':'loot-legendary'
};

Object.assign(effects,{
  'move-air':t=>{burst(t,.16,2300,.20);tone(t,.15,150,260,.15,'triangle');},
  'move-sea':t=>{burst(t,.19,880,.23);burst(t+.085,.13,1450,.12);},
  'move-track':t=>{for(let i=0;i<3;i++)report(t+i*.028,.055,710,110-i*7,.22);},
  wreck:t=>{report(t,.23,1000,76,.43);burst(t+.075,.18,3100,.2);},
  collapse:t=>{report(t,.25,480,54,.46);burst(t+.14,.22,950,.22);},
  victory:t=>{burst(t,.12,1900,.24);tone(t,.51,410,685,.22,'triangle');},
  defeat:t=>report(t,.54,550,112,.38),
  draw:t=>{report(t,.16,1100,240,.24);tone(t+.14,.34,353,353,.16,'sine');},
  flood:t=>{burst(t,.25,900,.075);burst(t+.11,.24,650,.045);},
  'flood-warning':t=>{tone(t,.19,480,295,.23,'triangle');tone(t+.22,.16,480,295,.17,'triangle');},
  chest:t=>{burst(t,.034,1400,.28);burst(t+.036,.06,5100,.16);},
  item:t=>tone(t+.105,.16,580,770,.21,'triangle'),
  epic:t=>{tone(t+.105,.23,500,900,.22,'triangle');burst(t+.17,.17,4000,.12);},
  unique:t=>{tone(t+.105,.35,270,930,.23,'sine');tone(t+.19,.28,843,1050,.15,'triangle');},
  legendary:t=>{report(t+.1,.16,1100,138,.33);tone(t+.12,.48,610,1350,.26,'triangle');burst(t+.28,.2,4400,.18);},
  promotion:t=>{burst(t,.042,3200,.20);tone(t+.034,.18,470,790,.21,'triangle');},
  'lamp-form':t=>{tone(t,.23,810,170,.23,'sine');burst(t+.13,.09,3900,.13);},
  'lamp-rub':t=>{burst(t,.12,2100,.22);tone(t+.04,.13,505,630,.17,'sine');},
  'lamp-owner':t=>{tone(t,.28,240,940,.25,'sine');burst(t+.11,.17,3200,.18);},
  'ceo-change':t=>{burst(t,.09,3300,.24);tone(t+.075,.15,250,670,.2,'triangle');},
  'ceo-armored':t=>{report(t,.15,1450,119,.35);tone(t+.085,.28,380,820,.24,'triangle');},
  board:t=>{burst(t,.12,750,.23);report(t+.079,.09,1900,104,.26);},
  disembark:t=>{report(t,.08,1800,126,.26);burst(t+.054,.14,2050,.17);},
  'auto-on':t=>tone(t,.13,285,620,.22,'triangle'),
  'auto-off':t=>tone(t,.13,620,285,.22,'triangle'),
  denied:t=>report(t,.074,650,140,.22),
  'territory-lost':t=>{report(t,.13,980,200,.25);tone(t+.09,.25,390,173,.21,'triangle');},
  'faction-out':t=>{report(t,.18,770,103,.33);tone(t+.1,.34,250,120,.2,'triangle');}
});

function battleSound(type,effect){
  if(automaticTurn||delegating||!soundReady()||!Object.hasOwn(unitVolleys,type))return;
  const fallback=()=>{
    const start=audio.currentTime+.006;
    unitVolleys[type](start,effect);
    // Add a short low body under each volley while preserving its cadence.
    tone(start,.09,95,49,.13,'sine');
  };
  const sample=type==='colossus'&&effect!=='debris'?null:volleySamples[type];
  if(sample)playSample(sample,fallback);
  else fallback();
}

function fieldSound(event){
  if((automaticTurn||delegating)&&event!=='auto-off')return;
  if(!soundReady()||(!Object.hasOwn(effects,event)&&!Object.hasOwn(fieldSamples,event)))return;
  const now=audio.currentTime;
  if(now-(lastSound.get(event)??-1)<.12)return;
  lastSound.set(event,now);
  const fallback=()=>effects[event]?.(audio.currentTime+.006);
  if(Object.hasOwn(movementAudioData,event))playMovementSound(event,fallback);
  else if(fieldSamples[event])playSample(fieldSamples[event],fallback);
  else fallback();
}
