'use strict';

const volleyCanvas=document.querySelector('#battle-effects');
const volleyContext=volleyCanvas.getContext('2d');
let volleyFrame=0;

function specialVolley(shooter,target){
  if(shooter.type==='wukong'||shooter.type==='wukongClone')return 'staff';
  if(shooter.type==='dragon')return 'flame';
  if(shooter.type==='colossus')return domain(target)==='air'?'debris':'quake';
  if(shooter.type==='sentinel')return 'twin';
  return '';
}

function clearBattleEffect(){
  cancelAnimationFrame(volleyFrame);
  volleyFrame=0;
  volleyContext.clearRect(0,0,volleyCanvas.width,volleyCanvas.height);
  delete battleField.dataset.effect;
}

function showBattleEffect(effect,from,to,reverse,still,playhead,duration){
  clearBattleEffect();
  if(!effect)return;
  battleField.dataset.effect=effect;
  const start=playhead();
  const box=()=>volleyCanvas.getBoundingClientRect();
  const spriteOrigin=effect==='twin'?[.5,.18]:effect==='flame'?[.85,.25]:[.62,.48];
  function paint(){
    const {width,height,left,top}=box();
    if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,2);
    if(volleyCanvas.width!==Math.round(width*ratio)||volleyCanvas.height!==Math.round(height*ratio)){
      volleyCanvas.width=Math.round(width*ratio);
      volleyCanvas.height=Math.round(height*ratio);
    }
    const ctx=volleyContext;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const model=from.models.find(model=>!model.classList.contains('destroyed'));
    const source=model?.getBoundingClientRect();
    const target=to.models[0]?.getBoundingClientRect();
    if(!source||!target)return;
    const illustrated=model.classList.contains('illustrated-model');
    const origin=illustrated&&effect==='flame'?[.89,.26]:spriteOrigin;
    const x=source.left-left+source.width*(reverse?1-origin[0]:origin[0]);
    const y=source.top-top+source.height*origin[1];
    const dx=target.left-left+target.width*.5-x;
    const dy=target.top-top+target.height*.49-y;
    const progress=still?.75:Math.max(0,Math.min(1,(playhead()-start)/duration));
    if(illustrated&&effect==='twin'){
      const barrels=[[.36,.13],[.70,.11]];
      for(const [index,[bx,by]] of barrels.entries()){
        const muzzleX=source.left-left+source.width*(reverse?1-bx:bx);
        const muzzleY=source.top-top+source.height*by;
        const shot=Math.max(0,Math.min(1,progress*2.05-index*.17));
        drawBolt(ctx,muzzleX,muzzleY,x+dx-muzzleX,y+dy-muzzleY,shot,index,still?.85:Math.min(1,(1-progress)*4));
      }
    }else drawVolley(ctx,effect,x,y,dx,dy,progress,still);
    if(!still&&progress<1)volleyFrame=requestAnimationFrame(paint);
  }
  paint();
}

function drawBolt(ctx,x,y,dx,dy,travel,index,alpha){
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.strokeStyle=index?'#ffc56b':'#79e7e7';
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(x+dx*travel*.83,y+dy*travel*.83);
  ctx.lineTo(x+dx*travel,y+dy*travel);
  ctx.stroke();
  rectangle(ctx,'#fff1cd',x+dx*travel-2,y+dy*travel-2,5,5);
  ctx.globalAlpha*=Math.max(.2,1-travel);
  rectangle(ctx,'#ffd28b',x-3,y-3,7,7);
  ctx.restore();
}

function drawVolley(ctx,effect,x,y,dx,dy,progress,still){
  const square=(px,py,size,color,alpha)=>{
    ctx.globalAlpha=alpha;
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(px),Math.round(py),size,size);
  };
  const endFade=still?.85:Math.min(1,(1-progress)*4);
  if(effect==='staff'){
    const reach=Math.min(1,progress*2.4);
    ctx.save();
    ctx.globalAlpha=endFade;
    ctx.lineCap='round';
    ctx.strokeStyle='#846138';
    ctx.lineWidth=8;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+dx*reach,y+dy*reach);
    ctx.stroke();
    ctx.strokeStyle='#ffdb86';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(x+dx*Math.max(0,reach-.18),y+dy*Math.max(0,reach-.18));
    ctx.lineTo(x+dx*reach,y+dy*reach);
    ctx.stroke();
    ctx.restore();
  }else if(effect==='tracer'){
    for(let i=0;i<3;i++){
      const head=Math.max(0,Math.min(1,progress*1.7-i*.12));
      const tail=Math.max(0,head-.14);
      ctx.globalAlpha=endFade;
      ctx.strokeStyle=i===0?'#fff4c3':'#ffae69';
      ctx.lineWidth=i===0?3:2;
      ctx.beginPath();
      ctx.moveTo(x+dx*tail,y+dy*tail+i*5);
      ctx.lineTo(x+dx*head,y+dy*head+i*5);
      ctx.stroke();
    }
  }else if(effect==='flame'){
    const reach=Math.min(1,progress*1.9);
    for(let i=0;i<60;i++){
      const along=(i%20)/20*reach;
      const spread=(i%3-1)*(4+along*26)+Math.sin(i*3.1+progress*16)*4;
      const color=['#ffcf61','#e95427','#f9913a','#fff0ad'][i%4];
      square(x+dx*along,y+dy*along+spread,3+i%5+along*5,color,endFade*.88);
    }
  }else if(effect==='debris'){
    const arc=(t)=>Math.sin(t*Math.PI)*Math.min(64,Math.abs(dx)*.3);
    const head=Math.min(1,progress*1.56);
    for(let i=0;i<9;i++){
      const t=Math.max(0,head-i*.045);
      square(x+dx*t+i%3*3,y+dy*t-arc(t)+i%2*3,Math.max(2,10-i),'#a6a08a',endFade*(1-i*.087));
    }
    const px=x+dx*head,py=y+dy*head-arc(head);
    ctx.globalAlpha=endFade;
    ctx.fillStyle='#655a4b';
    ctx.beginPath();
    ctx.moveTo(px-7,py+4);
    ctx.lineTo(px-8,py-2);
    ctx.lineTo(px-2,py-8);
    ctx.lineTo(px+7,py-4);
    ctx.lineTo(px+8,py+4);
    ctx.lineTo(px+2,py+8);
    ctx.fill();
    square(px-3,py-5,4,'#c5b9a0',endFade);
  }else if(effect==='twin'){
    for(let i=0;i<2;i++){
      const t=Math.max(0,Math.min(1,progress*2.05-i*.17));
      const yOffset=i?7:-5;
      drawBolt(ctx,x,y+yOffset,dx,dy,t,i,endFade);
    }
  }else{
    for(let i=0;i<22;i++){
      const t=Math.min(1,progress*1.7);
      const distance=(i%5)*5;
      square(x+dx*t+distance*(i%2?1:-1),y+dy*t-((i*13)%22)*t,
        3+i%4,i%2?'#b9a177':'#80735a',endFade);
    }
  }
  if(progress>.6){
    for(let i=0;i<12;i++){
      const angle=Math.PI*i/6;
      const radius=(progress-.55)*(19+(i%3)*11);
      square(x+dx+Math.cos(angle)*radius,y+dy+Math.sin(angle)*radius,
        2+i%3,effect==='twin'?'#c1f0ee':'#ffca7d',endFade);
    }
  }
  ctx.globalAlpha=1;
}
