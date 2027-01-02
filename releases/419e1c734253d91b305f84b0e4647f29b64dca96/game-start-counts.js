'use strict';

// Browser-facing Data API configuration. Only the publishable key belongs here.
const gameStartApi="https://scemuqdopgwlvevjufmv.supabase.co/rest/v1/rpc/";
const gameStartPublishableKey="sb_publishable_LlOJZE5DC0hnk18noubMZQ_Dgj24d3d";
const gameStartCounts=document.querySelector('#game-start-counts');
const countsEnabled=location.origin==='https://opensmith7.github.io'
  &&location.pathname.startsWith('/infinity-war/');
let pendingGameStart=Promise.resolve();
let countRefresh=0;

function gameStartRequest(name,options={}){
  return fetch(gameStartApi+'infinity_war_'+name,{
    ...options,
    headers:{apikey:gameStartPublishableKey,...options.headers},
    credentials:'omit',
    cache:'no-store',
    signal:AbortSignal.timeout(5000)
  });
}

function recordGameStart(){
  if(!countsEnabled)return;
  pendingGameStart=pendingGameStart.then(()=>gameStartRequest('record_game_start',{
    method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:'{}'
  })).catch(()=>{});
}

async function refreshGameStartCounts(){
  if(!countsEnabled)return;
  gameStartCounts.hidden=false;
  const refresh=++countRefresh;
  let counts;
  try{
    await pendingGameStart;
    const response=await gameStartRequest('game_start_counts');
    if(response.ok)counts=await response.json();
  }catch{}
  if(refresh!==countRefresh)return;
  for(const value of gameStartCounts.querySelectorAll('[data-start-count]')){
    const count=counts?.[value.dataset.startCount];
    value.textContent=Number.isSafeInteger(count)&&count>=0?count.toLocaleString('en-US'):'—';
  }
}
