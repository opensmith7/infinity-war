'use strict';

const terrain = {
  '.':['평지','#667746',1,0], f:['숲','#495e37',2,1],
  M:['산맥','#7c8486',Infinity,0], h:['고지','#81754d',2,1], '~':['강','#315f68',Infinity,0], l:['호수','#38667c',Infinity,0],
  p:['보급창','#80734e',1,2], o:['상장 회사','#607e82',1,2], i:['일반 회사','#56796f',1,2],
  m:['쇼핑몰','#617171',1,2],
  d:['항구','#526c69',1,2], a:['비행장','#63756b',1,1],
  c:['수로 공사 지점','#9b9166',1,0], C:['수로','#3b7884',Infinity,0],
  q:['가교 지점','#497f80',Infinity,0],
  '=':['다리','#82694a',1,0], v:['마을','#797250',1,2],
  w:['바다','#275872',Infinity,0], s:['모래사장','#a18e60',1,0],
  B:['벡터 본부','#496b69',1,2], R:['베일 본부','#80574b',1,2], Y:['노바 본부','#a39251',1,2], J:['오닉스 본부','#4d8469',1,2]
};
const infantryStats={biological:true,move:3,min:1,max:1,attacks:{land:4}};
const types = {
  infantry:{name:'보병',...infantryStats},
  ceo:{name:'CEO',...infantryStats,hp:10},
  tank:{name:'전차', vehicle:true, move:4, min:1, max:1, attacks:{land:6,surface:4}},
  artillery:{name:'포병', biological:true, vehicle:true, move:2, min:2, max:3, attacks:{land:5,surface:4}},
  fighter:{name:'전투기', mark:'기', domain:'air', move:6, min:1, max:1, attacks:{fixed:7,rotor:6}},
  helicopter:{name:'중공격 헬기', mark:'헬', domain:'air', targetClass:'rotor', move:4, min:1, max:2, attacks:{land:5,fixed:1,rotor:3,surface:4}, vehicleBonus:2},
  patrol:{name:'경비정', mark:'정', sonar:2, domain:'sea', move:4, min:1, max:2, attacks:{rotor:4,surface:5,submerged:5}},
  landing:{name:'상륙함', mark:'함', domain:'sea', transport:'beach', move:3, attacks:{}},
  scout:{name:'정찰차', mark:'찰', vehicle:true, groundSensor:3, move:6, min:1, max:1, attacks:{land:3}},
  antitank:{name:'대전차 보병', mark:'대', biological:true, move:3, min:1, max:2, attacks:{land:3}, vehicleBonus:4},
  engineer:{name:'공병', mark:'공', biological:true, move:3, min:1, max:1, attacks:{land:2}},
  mortar:{name:'박격포반', mark:'박', biological:true, move:3, min:2, max:2, attacks:{land:4}},
  recovery:{name:'구난차', mark:'구', vehicle:true, move:4, attacks:{}},
  apc:{name:'수송 장갑차', mark:'장', vehicle:true, transport:'land', move:5, min:1, max:1, attacks:{land:3}},
  rocket:{name:'로켓 포병', mark:'로', vehicle:true, move:2, min:2, max:3, attacks:{land:5}, splash:3},
  antiair:{name:'대공차', mark:'방', vehicle:true, move:4, min:1, max:2, attacks:{land:3,fixed:7,rotor:7}},
  strike:{name:'공격기', mark:'격', domain:'air', move:5, min:1, max:2, attacks:{land:4,fixed:1,rotor:2,surface:7}, vehicleBonus:3},
  stealth:{name:'스텔스 전투기',mark:'은',domain:'air',concealed:true,move:6,min:1,max:1,attacks:{fixed:7,rotor:4}},
  tactical:{name:'전술 폭격기',mark:'폭',domain:'air',move:4,min:1,max:2,attacks:{land:7,surface:5}},
  heavy:{name:'대형 스텔스 폭격기',mark:'중',domain:'air',concealed:true,move:3,min:2,max:2,attacks:{land:8,surface:7},splash:2,reload:2},
  sewatch:{name:'해상 초계기',mark:'초',domain:'air',move:6,min:1,max:2,sonar:4,attacks:{surface:3,submerged:7}},
  interceptor:{name:'요격기',mark:'요',domain:'air',move:8,min:1,max:1,attacks:{fixed:8,rotor:3}},
  drone:{name:'정찰 드론',mark:'드',domain:'air',move:7,sensor:4,sonar:2,attacks:{}},
  freighter:{name:'수송기',mark:'수',domain:'air',transport:'ground',move:8,attacks:{}},
  rescue:{name:'구난 헬기',mark:'구',domain:'air',targetClass:'rotor',move:5,attacks:{}},
  airlift:{name:'수송 헬기', mark:'운', domain:'air', targetClass:'rotor', transport:'land', move:5, attacks:{}},
  destroyer:{name:'구축함', mark:'축', domain:'sea', sonar:3, move:4, min:1, max:2, attacks:{land:4,fixed:6,rotor:6,surface:6,submerged:7}},
  submarine:{name:'잠수함', mark:'잠', domain:'sea', targetClass:'submerged', move:3, min:1, max:2, attacks:{surface:6,submerged:5}},
  dragon:{name:'드래곤',mark:'룡',signature:true,hp:30,domain:'air',move:5,min:1,max:2,attacks:{land:13,fixed:12,rotor:12,surface:17,submerged:13}},
  colossus:{name:'균열 거수',mark:'거',signature:true,hp:40,move:3,min:1,max:1,attacks:{land:23,fixed:10,rotor:10,surface:24,submerged:21}},
  deity:{name:'신',mark:'신',signature:true,hp:100,move:3,min:1,max:1,attacks:{land:1,fixed:1,rotor:1}},
  sentinel:{name:'광휘 장갑병',mark:'광',signature:true,hp:20,domain:'air',move:5,min:1,max:3,attacks:{land:18,fixed:15,rotor:15,surface:13,submerged:10}},
  zherkan:{name:'궤도 재벌 제르칸',mark:'제',signature:true,hp:38,domain:'air',move:5,min:1,max:2,attacks:{land:5,fixed:5,rotor:5,surface:4}},
  santa:{name:'산타클로스',mark:'산',signature:true,hp:50,domain:'air',move:5,min:1,max:1,sonar:1,attacks:{land:1,fixed:1,rotor:1,surface:1,submerged:1}},
  emissary:{name:'요정 사절',mark:'요',domain:'air',hp:12,move:4,min:1,max:1,attacks:{land:2}},
  dragonKnight:{name:'드래곤나이트',mark:'룡',hp:5,move:4,min:1,max:1,attacks:{land:8}},
  wukong:{name:'손오공',mark:'오',domain:'air',hp:16,move:5,min:1,max:2,attacks:{land:7,fixed:5,rotor:5,surface:4}},
  wukongClone:{name:'손오공 분신',mark:'분',...infantryStats},
  ufo:{name:'UFO',mark:'U',domain:'air',transport:'universal',hp:20,move:0,min:1,max:1,attacks:{land:2,fixed:2,rotor:2,surface:2}},
  michael:{name:'대천사 미카엘',biological:true,mark:'미',domain:'air',hp:18,move:5,min:1,max:1,attacks:{land:1,fixed:1,rotor:1}},
  zombie:{name:'좀비',mark:'좀',hp:10,move:2,min:1,max:1,attacks:{land:1}},
  teacher:{name:'선생님',mark:'선',hp:10,move:3,attacks:{},firstCounterPower:3},
  vampire:{name:'뱀파이어',biological:true,mark:'혈',domain:'air',hp:15,move:4,min:1,max:1,attacks:{land:1,fixed:1,rotor:1,surface:1,submerged:1}},
  genie:{name:'램프의 지니',biological:true,mark:'지',hp:15,domain:'air',move:9,min:1,max:2,sonar:2,attacks:{land:11,fixed:11,rotor:11,surface:11,submerged:11}},
  carrier:{name:'항공모함', mark:'모', domain:'sea', transport:'air', move:3, min:1, max:1, attacks:{land:2,fixed:2,rotor:2,surface:2}}
};
const matchupBonuses={
  antitank:{colossus:5},
  antiair:{dragon:4,sentinel:4},
  interceptor:{dragon:3,sentinel:3}
};

const unitRoles = {
  dragon:'1~2칸 안의 육해공 표적을 공격합니다. 지상·해상 표적은 주변 적에게도 6 피해를 줍니다.',
  colossus:'인접한 지상·수상 표적을 강하게 타격하고 공중에는 잔해를 던집니다.',
  genie:'중립 램프는 인접한 점령 유닛이 한 번에 획득합니다. 지니가 쓰러지면 다른 곳에 중립 램프로 나타납니다. 이동과 공격을 모두 마치면 램프가 되어 다음 자기 턴을 쉽니다. 램프 상태로 적 신 옆에서 자기 턴을 마치면 다른 곳에 중립 램프로 나타납니다. 인접한 적 점령 유닛이 같은 진영으로 세 번 시도하면 램프를 차지합니다. 선공 시 반격을 받지 않습니다.',
  deity:'인접 지상·공중 대상을 기본 피해 1로 공격합니다. 자기 턴 시작 시 발밑의 적 거점을 중립화합니다. 턴 종료 시 보병을 소환합니다. 진영당 소환 유닛이 '+deitySummonLimit+'기에 도달하면 소환을 건너뜁니다. 소환을 시도할 때 배치할 지상 칸이 없으면 체력 10을 잃습니다. 1% 확률로 보병 대신 대천사 미카엘을 소환합니다. 아군 미카엘이 이미 있으면 보병을 소환합니다.',
  sentinel:'세 칸까지 공격하고 거점을 점령합니다. 턴 종료 시 인접 아군을 2씩 회복합니다.',
  zherkan:'공격 기회를 써서 4칸 안에 위성을 배치합니다. 2턴 동안 반경 2칸의 적 유닛이 이동·행동·반격을 할 수 없고, 적 거점은 수입·생산·시설 회복이 중단됩니다. 은폐 지상·공중 적을 탐지하고, 아군 지상 유닛의 숲·고지 이동 비용을 1로 줄입니다. 재사용 대기 4턴. 같은 칸과 인접 아군 생산기지의 비용이 50% 줄어듭니다(올림).',
  santa:'루돌프를 타고 비행하며 인접 육해공 대상을 기본 피해 1로 공격합니다. 인접 아군의 기본 공격력 +20%. 턴 종료 시 인접 아군을 최대 체력·병력의 10%만큼 회복합니다. 인접한 적이 없으면 장비가 없는 인접 아군 한 기에게 무작위 장비를 바로 장착해 줍니다.',
  dragonKnight:'인접 지상 유닛을 공격합니다. 한 번의 공격으로 받는 피해는 1이며, 선공이나 반격으로 적을 격파하면 체력을 전부 회복합니다.',
  wukong:'근두운으로 비행하며 여의봉으로 1~2칸의 지상·공중·수상 유닛을 공격합니다. 공격 기회를 써서 인접한 빈 지상 칸에 분신을 소환합니다. 진영당 분신은 최대 2기입니다.',
  wukongClone:'보병과 같은 능력으로 이동·공격·점령할 수 있습니다. 소환 다음 턴부터 행동합니다.',
  ufo:'턴마다 비어 있고 침수되지 않은 지도 칸 어디든 순간이동합니다. 인접 아군 유닛 1기를 태우고, 탑승 유닛이 설 수 있는 인접 빈칸에 내립니다. 하차한 유닛은 다음 턴부터 행동합니다.',
  michael:'심판의 검으로 인접한 지상·공중 적을 공격합니다. 기본 위력은 대상의 계급에 따라 이병 1에서 5성 장군 18까지 계급당 1씩 증가합니다.',
  zombie:'감염 대상에게 피해를 주면 중립 좀비로 바꿉니다. 좀비끼리는 공격할 수 없습니다. 진영 소속 좀비가 인접 중립 좀비를 흡수하면 현재·최대 체력이 합쳐집니다. 기본 공격력은 현재 체력의 30%(내림, 최소 1)이며 회복·승급·거점 점령은 불가능합니다. 중립 좀비만 턴 종료 시 체력이 2 이상이면 인접한 빈 육지에 자기 현재 체력의 절반(내림)으로 중립 좀비를 1기 생성합니다. 생성에 성공하면 부모의 현재 체력도 절반(내림)이 됩니다.',
  teacher:'인접 아군을 한 계급 승급시킵니다. 선생님의 공격·지원 기회를 사용합니다. 최고 계급과 램프 상태는 승급할 수 없습니다. 방어 시 선제 반격(기본 위력 3)하고, 공격을 버티면 실제로 받은 피해를 반사합니다.',
  vampire:'인접한 적의 현재 체력·병력 20%를 흡혈하고 자신의 최대 체력 20%를 회복합니다. 흡혈량이 대상의 최대 체력·병력의 10% 이상이면 공격력과 최대 체력이 영구적으로 1씩 증가합니다. 흡혈은 공격 기회를 소비하며 적의 남은 체력·병력이 5 미만이면 일반 공격을 합니다.',
  emissary:'인접한 적의 현재 체력·병력과 계급이 모두 사절보다 낮으면 회유할 수 있습니다. 특수 유닛과 좀비는 회유할 수 없습니다. 회유는 공격 기회를 사용하며, 합류한 유닛은 이번 턴에 행동할 수 없습니다.',
  scout:'이동력 6으로 빠르게 이동하고, 3칸 안의 지상 은폐 유닛을 탐지합니다.',
  antitank:'차량에 추가 피해를 줍니다.',
  engineer:'가교(＋)를 놓거나 물가에서 수로(≈)를 팝니다. 둘 다 행동을 사용합니다.',
  mortar:'두 칸 떨어진 적의 지형 방어를 무시합니다.',
  recovery:'인접한 아군 차량과 보병 계열(✚)의 체력을 최대 4 회복합니다.',
  apc:'보병 한 부대를 태워 빈 지상 칸에 내립니다.',
  rocket:'표적에 인접한 같은 진영의 지상 유닛에게 각각 3 피해를 줍니다. 발사 후 다음 턴은 재장전합니다.',
  antiair:'공중 유닛에 강하며 비행 특수 유닛에 추가 피해를 줍니다.',
  helicopter:'차량에 추가 피해를 줍니다. 비행기에는 약한 피해를 줍니다.',
  stealth:'인접 적과 정찰 드론이 탐지할 수 있습니다. 공격하면 다음 턴까지 드러납니다.',
  tactical:'지상 폭격에 특화되어 있습니다. 수상함도 공격할 수 있습니다.',
  heavy:'인접 적 지상에도 피해를 줍니다. 공격하면 노출되고 다음 턴은 재장전합니다.',
  sewatch:'네 칸 안의 잠수함을 탐지합니다. 함정과 잠수함을 공격합니다.',
  interceptor:'이동력 8. 헬기보다 비행기에 더 큰 피해를 줍니다.',
  drone:'네 칸 안의 은폐 항공기와 두 칸 안의 잠수함을 탐지합니다.',
  freighter:'일반 지상 유닛 한 부대를 태워 인접한 빈 지상 칸에 내립니다.',
  rescue:'인접 아군 항공기(✚)를 회복시킵니다.',
  strike:'차량과 수상함에 강하며 공중 표적에는 약한 피해를 줍니다.',
  airlift:'보병 한 부대를 태워 바다 건너 지상에 내립니다.',
  destroyer:'공중과 해상 표적에 강하며 세 칸 안의 잠수함을 탐지합니다.',
  submarine:'탐지 범위 밖에서는 잠항합니다. 함선만 공격합니다.',
  carrier:'일반 지상·공중 유닛을 최대 4부대 수송합니다. 턴 종료 시 탑승 부대의 최대 체력·병력 20%를 회복시키고, 턴마다 한 부대를 인접한 빈 칸에 내릴 수 있습니다.'
};
const valleyField = [
  '.fh..~.hf.',
  '...f.~f.R.',
  '.v...=..h.',
  '..h.f~.v..',
  'B.f..~...f',
  '....h=fh..',
  '.f...~..f.'
];
const valleyFormation = [
  ['blue','infantry',1,4],['blue','infantry',2,5],['blue','tank',3,2],
  ['blue','tank',3,5],['blue','artillery',2,3],
  ['red','infantry',7,1],['red','infantry',7,4],['red','tank',6,2],
  ['red','tank',6,5],['red','artillery',8,3]
];
const missions = {
  valley:{field:valleyField,formation:valleyFormation},
  coast:{
    field:[
      'fh.swws.hf',
      'B..swws.R.',
      '.v.swws.v.',
      'f.swwws.h.',
      '..swwwws..',
      'h.swwwws.f',
      'f.swwwws..'
    ],
    formation:[
      ['blue','infantry',3,1],['blue','tank',1,3],['blue','fighter',2,0],
      ['blue','helicopter',2,4],['blue','patrol',4,4],['blue','landing',4,1],
      ['red','infantry',7,2],['red','tank',8,4],['red','fighter',7,0],
      ['red','helicopter',7,3],['red','patrol',5,4],['red','landing',5,2,true]
    ]
  },
  ridge:{
    field:['.fh..q.hf.','...f.~f.R.','.v...=..h.','..h.fq.v..','B.f..~...f','....h=fh..','.f...q..f.'],
    formation:[
      ['blue','infantry',1,4],['blue','scout',3,2],['blue','antitank',2,2],['blue','engineer',4,3],
      ['blue','mortar',2,3],['blue','recovery',2,5],['blue','apc',1,5],['blue','rocket',1,2],
      ['blue','antiair',3,4],['blue','tank',3,5],
      ['red','infantry',7,1],['red','tank',6,2],['red','tank',7,3],['red','helicopter',7,4],
      ['red','scout',6,5],['red','rocket',8,2],['red','engineer',6,3],['red','recovery',8,4],
      ['red','antitank',7,5],['red','antiair',6,1]
    ]
  },
  fleet:{
    field:['fh.swws.hf','B..swws.R.','.v.swws.v.','f.swwws.h.','..swwwws..','h.swwwws.f','f.swwwws..'],
    formation:[
      ['blue','infantry',2,1],['blue','airlift',2,2],['blue','strike',3,0],
      ['blue','destroyer',3,4],['blue','submarine',3,5],['blue','carrier',4,0,'fighter'],
      ['blue','patrol',4,2],['blue','fighter',1,2],
      ['red','infantry',7,2],['red','airlift',7,0,'infantry'],['red','strike',7,3],
      ['red','destroyer',6,4],['red','submarine',6,6],['red','carrier',5,1,'fighter'],
      ['red','patrol',5,3],['red','fighter',8,2]
    ]
  },
  strategy:{
    field:['..f..~.h..','.v...~..v.','...p.=p...','B..v.~v..R','.f...~..f.','...v.=p...','..h..~.h..'],
    economy:[[1,1,'blue'],[8,1,'red']],
    opening:[[3,2,'북쪽 보급창'],[3,5,'남쪽 마을']],
    formation:[
      ['blue','infantry',2,2],['blue','scout',1,1],['blue','engineer',1,4],['blue','tank',2,5],
      ['red','infantry',7,2],['red','scout',8,1],['red','antitank',8,4],['red','tank',7,5]
    ]
  },
  highlands:{
    field:[
      '..h..f..~..f..h.','.v...p..=..p..v.','..f.....~.....f.','...f..v.q.v..f..',
      '.B..p...~...p.R.','..f..v..=..v..f.','...h....~....h..','....p...~...p...',
      '.f..v...q...v.f.','..h...f.~.f...h.','.v....p.=.p...v.','...f...h~h...f..'
    ],
    economy:[[1,1,'blue'],[14,1,'red']],
    opening:[[5,1,'북쪽 보급창'],[4,4,'중앙 보급창'],[4,8,'남쪽 마을']],
    formation:[
      ['blue','infantry',3,4],['blue','infantry',5,2],['blue','scout',1,1],
      ['blue','tank',4,5],['blue','engineer',5,7],['blue','artillery',3,8],
      ['red','infantry',13,4],['red','infantry',11,2],['red','scout',14,1],
      ['red','tank',12,5],['red','engineer',11,7],['red','artillery',13,8]
    ]
  }
};
let tiles=[], columns=0, rows=0;
const largeField=()=>columns>=50;
let keyboardTile;
const mission = document.querySelector('#mission');
const map = document.querySelector('#map');
const status = document.querySelector('#status');
const end = document.querySelector('#end');
const autoProgressButton=document.querySelector('#auto-progress');
const autoProgressLabel=document.querySelector('#auto-progress-label');
let autoProgress=false, turnRunning=false, automaticTurn=false, autoProgressRun=0;
let factions=[], bases=new Map();
let units, selected, round, phase, cursor, message, generation = 0;
const index = (x,y)=>y*columns+x;
const own = side=>units.filter(unit=>unit.side===side);
const opponents=side=>units.filter(unit=>unit.side!==side);
const territoryVictory=()=>mission.value==='random';
const headquartersRequired=()=>round<floodStart;
function activeFactions(){
  const owners=territoryVictory()
    ?new Set([...propertyStates.values()].filter(site=>!headquartersRequired()||site.headquarters).map(site=>site.owner))
    :new Set(units.map(unit=>unit.side));
  return factions.filter(side=>owners.has(side));
}
const at = tile=>units.find(unit=>unit.tile===tile);
const axial = tile=>[tile.x-Math.floor(tile.y/2),tile.y];
function distance(a,b){
  const [q,r]=axial(a), [s,t]=axial(b);
  return Math.max(Math.abs(q-s),Math.abs(r-t),Math.abs(q-s+r-t));
}
function visible(unit,side){
  const submerged=targetClass(unit)==='submerged';
  if((!submerged&&!types[unit.type].concealed)||unit.side===side||(unit.revealedUntil??0)>=round)return true;
  const groundTarget=domain(unit)==='land';
  if(!submerged&&(groundTarget||domain(unit)==='air')&&orbitCovers(side,unit.tile))return true;
  return own(side).some(observer=>{
    if(unitParalyzed(observer))return false;
    const detector=types[observer.type];
    const range=submerged?(detector.sonar??1):Math.max(detector.sensor??1,groundTarget?(detector.groundSensor??0):0);
    return distance(observer.tile,unit.tile)<=range;
  });
}
const terrainName=tile=>tile.flooded?'침수 해역 · 진입 불가':propertyStates.get(tile)?.name??terrain[tile.key][0];
const isNeutralLamp=unit=>unit?.type==='genie'&&unit.side===null;
const isLamp=unit=>isNeutralLamp(unit)||unit?.lampUntil!=null;
const lampClaimTarget=lamp=>isNeutralLamp(lamp)?1:3;
const isZombie=unit=>unit?.type==='zombie';
const carrierCapacity=4;
const passengers=unit=>unit?.cargo?[unit.cargo,...(unit.reserveCargo??[])]:[];
const carrierManifest=unit=>'탑승 '+passengers(unit).length+'/'+carrierCapacity+' · '+passengers(unit).map(unitDisplayName).join(', ');
const isNeutralZombie=unit=>isZombie(unit)&&unit.side===null;
const unitFactionName=unit=>unit.side===null?'중립':sideNames[unit.side];

function reachableCampaignLand(){
  const reachableLand=new Set([...bases.values()].filter(tile=>tile&&!tile.flooded));
  if(lastFloodDepth){
    for(const [tile,site] of propertyStates)if(site.owner)reachableLand.add(tile);
  }
  for(const tile of reachableLand){
    for(const neighbor of tile.neighbors){
      if(Number.isFinite(movementCost({type:'infantry'},neighbor)))reachableLand.add(neighbor);
    }
  }
  return [...reachableLand];
}
function placeNeutralLamp(previous=null){
  const occupied=new Set(units.map(unit=>unit.tile));
  const open=reachableCampaignLand().filter(tile=>tile!==previous&&tile!==treasureTile&&!fieldGear.has(tile)&&!occupied.has(tile)&&!propertyStates.has(tile));
  const tile=open[Math.floor(Math.random()*open.length)];
  if(!tile)return false;
  units.push({type:'genie',side:null,tile,hp:maxHealth({type:'genie'}),moved:true,fired:true});
  return true;
}
function lampClaimLabel(lamp){
  const claim=lamp.lampClaim;
  return (claim?sideNames[claim.side]+' ':'')+(claim?.count??0)+'/'+lampClaimTarget(lamp);
}
function releaseLamp(unit){
  delete unit.lampUntil;
  delete unit.lampClaim;
}
const isArmoredCeo=unit=>unit.type==='sentinel'&&unit.ceoCompany!=null;
const unitDisplayName=unit=>isLamp(unit)?'지니의 램프':isArmoredCeo(unit)?'광휘 장갑병 CEO':types[unit.type].name;
const unitSpriteType=unit=>isLamp(unit)?'genie-lamp':isArmoredCeo(unit)?'ceo-armored':unit.type;

function restGenie(unit){
  if(unit.type!=='genie'||!unit.moved||!unit.fired)return false;
  unit.lampUntil=round+2;
  if(unit.side==='blue'&&!automaticTurn)fieldSound('lamp-form');
  return true;
}

function canClaimLamp(unit,lamp){
  return !!unit&&isLamp(lamp)&&unit.side!==lamp.side&&phase===unit.side
    &&!unit.fired&&!unitParalyzed(unit)&&capturers.has(unit.type)&&distance(unit.tile,lamp.tile)===1;
}

function claimLamp(unit,lamp){
  if(!canClaimLamp(unit,lamp))return false;
  unit.moved=unit.fired=true;
  const count=lamp.lampClaim?.side===unit.side?lamp.lampClaim.count+1:1;
  if(count<lampClaimTarget(lamp)){
    lamp.lampClaim={side:unit.side,count};
    message='램프 점령 · '+lampClaimLabel(lamp);
    if(unit.side==='blue')fieldSound('lamp-rub');
    return true;
  }
  lamp.side=unit.side;
  releaseLamp(lamp);
  lamp.moved=lamp.fired=true;
  lamp.squad=null;
  message=sideNames[unit.side]+' · 램프의 지니 획득 · 다음 턴부터 행동';
  if(unit.side==='blue')fieldSound('lamp-owner');
  return true;
}

const isBasicInfantry=unit=>unit.type==='infantry'||unit.type==='ceo'||unit.type==='wukongClone';
const baseDomain=unit=>types[unit.type].domain??'land';
const domain=unit=>hasFlightGear(unit)?'air':baseDomain(unit);
const rankNames=['이병','일병','상병','병장','하사','중사','상사','소위','중위','대위',
  '소령','중령','대령','1성 장군','2성 장군','3성 장군','4성 장군','5성 장군'];
const startingRank=unit=>types[unit.type].signature?13:0;
const unitRank=unit=>isZombie(unit)?0:Math.max(unit.rank??0,startingRank(unit));
const earnedRanks=unit=>unitRank(unit)-startingRank(unit);
const rankName=unit=>rankNames[unitRank(unit)];
const canAbsorbType=type=>!types[type].signature&&type!=='genie'&&type!=='dragonKnight'&&type!=='wukongClone';
const maxHealth=unit=>unit.capacity??((types[unit.type].hp??10)+(unit.drainGrowth??0));

function canStartAbsorption(unit){
  return !!unit&&unit.side===phase&&!unit.fired&&!unitParalyzed(unit)&&canAbsorbType(unit.type);
}

function canAbsorbDonor(unit,target){
  if(!target||target===unit||target.type!==unit.type||target.cargo
    ||!Number.isSafeInteger(maxHealth(unit)+maxHealth(target)))return false;
  if(isZombie(unit))return !isNeutralZombie(unit)&&(isNeutralZombie(target)||target.side===unit.side);
  return target.side===unit.side&&unitRank(unit)>unitRank(target);
}

function absorptionTargets(unit){
  if(unit?.side!=='blue'||turnRunning||autoProgress||engagement.open||equipmentPanel.open
    ||!canStartAbsorption(unit))return [];
  return unit.tile.neighbors.map(at).filter(target=>canAbsorbDonor(unit,target));
}

function absorbUnit(unit,target){
  if(!absorptionTargets(unit).includes(target))return false;
  combineUnits(unit,target);
  fieldSound('command');
  render(true);
  return true;
}

function combineUnits(unit,target){
  unit.capacity=maxHealth(unit)+maxHealth(target);
  unit.hp+=target.hp;
  unit.moved=unit.fired=true;
  units=units.filter(other=>other!==target);
  dropLostEquipment(target);
  message=unitDisplayName(unit)+' 흡수 완료 · '+unit.hp+'/'+maxHealth(unit)
    +(target.gear?' · '+equipment[target.gear].name+' 드랍':'');
}

function canDisband(unit){
  return unit?.side==='blue'&&phase==='blue'&&!unitParalyzed(unit)&&!turnRunning&&!autoProgress
    &&!engagement.open&&!equipmentPanel.open&&units.includes(unit)&&!unit.cargo;
}

function disbandUnit(unit){
  units=units.filter(other=>other!==unit);
  dropLostEquipment(unit);
  const respawned=unit.type==='genie'&&territoryVictory()&&placeNeutralLamp(unit.tile);
  message=unitDisplayName(unit)+' 제거 완료'+(respawned?' · 중립 램프가 다른 곳에 출현':'');
  if(!territoryVictory()&&factionDefeated('blue')){
    finish(opponents('blue')[0]?.side??'red','아군 전력이 소진됐습니다.');
  }
  dismissSelection();
}

function movementCost(unit,tile){
  if(tile.flooded)return Infinity;
  if(domain(unit)==='air')return 1;
  if(domain(unit)==='sea')return 'wlC'.includes(tile.key)||tile.navigableRiver?1:Infinity;
  if((tile.key==='f'||tile.key==='h')&&orbitCovers(unit.side,tile))return 1;
  return terrain[tile.key][2];
}
function canTeleportTo(unit,tile){
  return unit?.type==='ufo'&&!unit.moved&&!unitParalyzed(unit)&&!!tile&&!tile.flooded&&!at(tile);
}

function reachable(unit,preview=false,parents=null){
  if(unitParalyzed(unit))return new Map();
  if(unit.type==='ufo'){
    if(unit.moved)return new Map();
    const occupied=new Set(units.map(other=>other.tile));
    return new Map(tiles.filter(tile=>!tile.flooded&&!occupied.has(tile)).map(tile=>[tile,0]));
  }
  const budget = new Map([[unit.tile,unitMove(unit)]]);
  const queue = [unit.tile];
  for (const tile of queue) {
    for (const next of tile.neighbors) {
      const left = budget.get(tile)-movementCost(unit,next);
      const occupant=at(next);
      if(left<0||(occupant&&visible(occupant,unit.side)&&domain(unit)!=='air')||left<=(budget.get(next)??-1))continue;
      budget.set(next,left);
      parents?.set(next,tile);
      queue.push(next);
    }
  }
  for(const tile of budget.keys()){
    const occupant=at(tile);
    if(occupant&&(!preview||visible(occupant,unit.side)))budget.delete(tile);
  }
  return budget;
}
function targetClass(unit){
  if(hasFlightGear(unit))return 'rotor';
  return types[unit.type].targetClass??({air:'fixed',sea:'surface',land:'land'})[domain(unit)];
}
const zombiePower=unit=>Math.max(1,Math.floor(unit.hp*.3));
function unitAttacks(unit){
  const attacks=types[unit.type].attacks;
  const airPower=gearBonus(unit,'airPower');
  return airPower?{...attacks,fixed:attacks.fixed||airPower,rotor:attacks.rotor||airPower}:attacks;
}
function weaponRange(unit){
  const {min,max}=types[unit.type];
  return min===undefined&&gearBonus(unit,'airPower')?{min:1,max:2}:{min,max};
}
function targetPower(unit,target){
  if(isNeutralLamp(target)||(isZombie(unit)&&isZombie(target)))return 0;
  const category=targetClass(target);
  const base=types[unit.type].attacks[category]??0;
  if(!base&&(category==='fixed'||category==='rotor'))return gearBonus(unit,'airPower');
  if(!base)return 0;
  if(isZombie(unit))return zombiePower(unit);
  return base+(unit.type==='michael'?unitRank(target):unit.drainGrowth??0);
}
function judgmentLabel(unit,target){
  const power=unit?.type==='michael'?targetPower(unit,target):0;
  return power?'심판의 검 '+power+' ('+rankName(target)+')':'';
}
function matchupBonus(unit,target){
  return (types[target.type].vehicle?(types[unit.type].vehicleBonus??0):0)
    +(matchupBonuses[unit.type]?.[target.type]??0);
}
function inRange(unit,target,from){
  const {min,max}=weaponRange(unit);
  const separation=distance(from,target.tile);
  return separation>=min&&separation<=max;
}
function weaponStatus(unit,target,from){
  if(unitParalyzed(unit))return orbitalLockdownLabel+' · 공격·반격 불가';
  if(isLamp(unit))return '램프 상태에서는 공격할 수 없습니다.';
  if(!targetPower(unit,target))return '공격할 수 없는 대상입니다.';
  if((unit.readyTurn??0)>round)return '재장전 중입니다.';
  if(!inRange(unit,target,from))return '사거리 밖입니다.';
  return '';
}
function attackStatus(unit,target,from=unit.tile){
  return unit.fired?'이번 턴의 공격 기회를 사용했습니다.':weaponStatus(unit,target,from);
}
function canAttack(unit,target,from=unit.tile){
  return unit.side!==target.side&&visible(target,unit.side)&&!attackStatus(unit,target,from);
}
function terrainDefense(tile){
  return terrain[tile.key][3]+(largeField()&&tile.key==='h'?1:0);
}

function elevationBonus(unit,tile){
  if(hasFlightGear(unit))return 0;
  return tile.key==='h'&&((largeField()&&domain(unit)==='land')||unit.type==='artillery')?1:0;
}

function santaAttackBonus(unit,from){
  if(unit.type==='santa')return 0;
  const supported=from.neighbors.some(tile=>{
    const supporter=at(tile);
    return supporter?.type==='santa'&&supporter.side===unit.side&&supporter.hp>0&&!unitParalyzed(supporter);
  });
  return supported ? .2 : 0;
}

function damage(unit,target,from=unit.tile,power=targetPower(unit,target)){
  if(!power)return 0;
  const cover=domain(target)==='land'&&unit.type!=='mortar'?terrainDefense(target.tile):0;
  const bonus=matchupBonus(unit,target);
  const base=power*(1+santaAttackBonus(unit,from))+bonus+gearBonus(unit,'attack')-gearBonus(target,'defense')-(!isZombie(unit)&&unit.hp<=maxHealth(unit)*.4?1:0)-cover+elevationBonus(unit,from);
  const modifier=(1+earnedRanks(unit)*.04)*(1-earnedRanks(target)*.02);
  if(target.type==='dragonKnight')return 1;
  const amount=Math.max(1,Math.round(base*modifier));
  return unit.type==='dragonKnight'?Math.min(amount,types.dragonKnight.attacks.land):amount;
}
function describeAttack(unit){
  if(isLamp(unit))return '램프 휴면 · 점령 '+lampClaimLabel(unit);
  const {vehicleBonus}=types[unit.type];
  const {min,max}=weaponRange(unit);
  const attacks=unitAttacks(unit);
  const targets=[
    attacks.land?'지상':'',
    attacks.fixed&&attacks.rotor?'공중':attacks.fixed?'공중(헬기 제외)':attacks.rotor?'공중(헬기만)':'',
    attacks.surface&&attacks.submerged?'해상':attacks.surface?'해상(수상함만)':attacks.submerged?'해상(잠수함만)':''
  ].filter(Boolean);
  if(!targets.length)return '공격 가능 대상 없음';
  const range=min===max?min:min+'~'+max;
  const counters=Object.entries(matchupBonuses[unit.type]??{})
    .map(([type,bonus])=>types[type].name+' +'+bonus);
  return '사거리 '+range+'칸 · 공격 대상 '+targets.join(' / ')
    +(unit.type==='michael'?' · 심판의 검 1~18':'')
    +(isZombie(unit)?' · 기본 공격력 '+zombiePower(unit):'')
    +(unit.drainGrowth?' · 흡혈 성장 공격력 +'+unit.drainGrowth:'')
    +(vehicleBonus?' · 차량 +'+vehicleBonus:'')
    +(counters.length?' · 특수 상성 '+counters.join(' / '):'');
}
function finish(side,reason){
  phase='done';
  message=(side==='blue'?'승리! ':'패배. ')+reason;
  resolveChallenge(true);
  fieldSound(side==='blue'?'victory':'defeat');
  selected=null;
  if(territoryVictory())showCampaignOutcome(side==='blue',reason);
}
function move(unit,tile,{playMovementSound=false}={}){
  if(unitParalyzed(unit)||(unit.type==='ufo'&&!canTeleportTo(unit,tile)))return false;
  if(playMovementSound){
    const motion=domain(unit);
    fieldSound(motion==='air'?'move-air':motion==='sea'?'move-sea':types[unit.type].vehicle?'move-track':'move');
  }
  if(unit.type!=='ufo'&&!motionPreference.matches&&(unit.side==='blue'||!fastPlay())){
    const parents=new Map();
    reachable(unit,false,parents);
    const path=[tile];
    while(path.at(-1)!==unit.tile&&parents.has(path.at(-1)))path.push(parents.get(path.at(-1)));
    if(path.at(-1)===unit.tile)moveOnField(unit,path.reverse());
  }
  unit.tile=tile;
  unit.moved=true;
  message=types[unit.type].name+(unit.type==='ufo'?' 순간이동 완료.':' 이동 완료.');
  if(restGenie(unit))message+=' · 램프 상태로 전환';
  checkCapture(unit);
  return unit.side!==null&&claimTreasure(unit,tile);
}
function checkCapture(unit){
  if(!treasury&&isBasicInfantry(unit)&&unit.tile.key===(unit.side==='blue'?'R':'B'))finish(unit.side,'적 본부를 점령했습니다.');
}
function zombieInfects(source,target,loss){
  return isZombie(source)&&loss>0&&!isNeutralLamp(target)
    &&(types[target.type].biological===true||isArmoredCeo(target));
}

function infectWithZombie(target){
  const fits=tile=>Number.isFinite(movementCost({type:'zombie'},tile));
  // An infected air unit can turn over water, so place its ground zombie on dry land.
  const tile=fits(target.tile)?target.tile:tiles.reduce((nearest,candidate)=>{
    if(!fits(candidate)||at(candidate))return nearest;
    return !nearest||distance(candidate,target.tile)<distance(nearest,target.tile)?candidate:nearest;
  },null);
  units=units.filter(unit=>unit!==target);
  if(tile)units.push({type:'zombie',side:null,tile,hp:types.zombie.hp,moved:true,fired:true});
  dropLostEquipment(target);
  if(selected===target)selected=null;
}

function exchange(attacker,defender,from=attacker.tile){
  const firstCounterPower=types[defender.type].firstCounterPower;
  if(firstCounterPower&&!unitParalyzed(defender)){
    const exposed={...attacker,tile:from};
    const firstCounterLoss=attacker.type==='genie'?0:Math.min(attacker.hp,
      Math.ceil(damage(defender,exposed,defender.tile,firstCounterPower)*defender.hp/maxHealth(defender)));
    const remaining=attacker.hp-firstCounterLoss;
    const defenderLoss=remaining?Math.min(defender.hp,damage({...attacker,hp:remaining},defender,from)):0;
    const reflectedLoss=defenderLoss<defender.hp?Math.min(remaining,defenderLoss):0;
    return {defenderLoss,attackerLoss:firstCounterLoss+reflectedLoss,firstCounterLoss,reflectedLoss};
  }
  const defenderLoss=Math.min(defender.hp,damage(attacker,defender,from));
  const defenderRemaining=defender.hp-defenderLoss;
  const survivor={...defender,hp:defenderRemaining};
  const exposed={...attacker,tile:from};
  if(attacker.type==='submarine'||types[attacker.type].concealed)exposed.revealedUntil=round+1;
  let reason='';
  if(zombieInfects(attacker,defender,defenderLoss))reason='좀비 감염';
  else if(!defenderRemaining)reason='방어대 격파';
  else if(attacker.type==='genie')reason='지니의 선공에는 반격할 수 없습니다.';
  else if(!visible(exposed,defender.side))reason='공격대 탐지 불가';
  else reason=weaponStatus(survivor,exposed,survivor.tile);
  const attackerLoss=reason?0:Math.min(attacker.hp,Math.ceil(damage(survivor,exposed)*(isZombie(survivor)?1:defenderRemaining/maxHealth(defender))));
  return {defenderLoss,attackerLoss,reason};
}
function recordShot(unit){
  if(unit.type==='submarine'||types[unit.type].concealed)unit.revealedUntil=round+1;
  const reload=types[unit.type].reload??(unit.type==='rocket'?2:0);
  if(reload)unit.readyTurn=round+reload;
}
function killRecovery(unit){
  if(isZombie(unit))return 0;
  const missing=Math.max(0,maxHealth(unit)-unit.hp);
  return unit.type==='dragonKnight'?missing:Math.min(gearBonus(unit,'recovery'),missing);
}
function killRecoveryReport(attacker,defender,recovery,defenderRecovery){
  if(defenderRecovery)return ' · 방어측 '+types[defender.type].name+' 처치로 완전 회복';
  if(!recovery)return '';
  return attacker.type==='dragonKnight'?' · 공격측 드래곤나이트 처치로 완전 회복':' · 흡수 코어로 '+recovery+' 회복';
}
function attack(unit,target){
  const unitsBefore=new Set(activeFactions());
  const attacker={...unit};
  const defender={...target};
  const {defenderLoss,attackerLoss,reason,firstCounterLoss,reflectedLoss}=exchange(unit,target);
  let splashLoss=0;
  unit.fired=true;
  if(firstCounterLoss!==unit.hp)recordShot(unit);
  if(firstCounterLoss)recordShot(target);
  target.hp-=defenderLoss;
  const breath=unit.type==='dragon'&&domain(target)!=='air';
  const amount=breath?6:types[unit.type].splash;
  if(amount&&firstCounterLoss!==unit.hp){
    const splash=(breath?opponents(unit.side):own(target.side)).filter(other=>other!==target
      &&!isNeutralLamp(other)&&(breath||domain(other)==='land')&&distance(target.tile,other.tile)===1);
    for(const other of splash){
      const loss=Math.min(other.type==='dragonKnight'?1:amount,other.hp);
      splashLoss+=loss;
      other.hp-=loss;
    }
  }
  if(attackerLoss){
    if(firstCounterLoss===undefined)recordShot(target);
    unit.hp-=attackerLoss;
  }
  const defenderInfected=zombieInfects(unit,target,defenderLoss);
  const attackerInfected=zombieInfects(target,unit,attackerLoss);
  const infected=[];
  for(const converted of [defenderInfected&&target,attackerInfected&&unit]){
    if(!converted)continue;
    infected.push(unitDisplayName(converted)+' · 중립 좀비로 변이');
    infectWithZombie(converted);
    if(converted.type==='genie'&&territoryVictory()&&placeNeutralLamp(converted.tile)){
      infected.push('중립 램프가 다른 곳에 출현');
    }
  }
  const recovery=target.hp<=0&&unit.hp>0?killRecovery(unit):0;
  const defenderRecovery=unit.hp<=0&&target.hp>0&&target.type==='dragonKnight'?killRecovery(target):0;
  unit.hp+=recovery;
  target.hp+=defenderRecovery;
  const enteredLamp=restGenie(unit);
  const promotions=[];
  for(const participant of [unit,target]){
    if(isZombie(participant)||!units.includes(participant)||participant.hp<=0||unitRank(participant)===rankNames.length-1)continue;
    participant.rank=unitRank(participant)+1;
    promotions.push(types[participant.type].name+' '+rankName(participant)+' 승급');
  }
  const lossText=(unit,loss)=>types[unit.type].hp?'체력 '+loss+' 피해':loss+'기 손실';
  message=(firstCounterLoss
    ?'선생님 선제 반격 · 공격측 '+lossText(unit,firstCounterLoss)
      +(firstCounterLoss===attacker.hp?' · 공격 취소':' · 방어측 '+lossText(target,defenderLoss))
    :types[unit.type].name+' 선공 · 방어측 '+lossText(target,defenderLoss))
    +(firstCounterLoss===undefined?(attackerLoss?' · 반격으로 공격측 '+lossText(unit,attackerLoss):' · 반격 없음'):'')
    +(reflectedLoss?' · 피해 반사 · 공격측 '+lossText(unit,reflectedLoss):'')
    +(splashLoss?' · 인접 적 합계 '+splashLoss+' 피해':'')
    +killRecoveryReport(attacker,defender,recovery,defenderRecovery)
    +(enteredLamp?' · 램프 상태로 전환':'')
    +(infected.length?' · '+infected.join(' / '):'')
    +(promotions.length?' · '+promotions.join(' / '):'');
  const casualties=units.some(other=>other.hp<=0);
  if(casualties){
    const fallenGenie=units.find(other=>other.hp<=0&&(other.type==='genie'||other.cargo?.type==='genie'));
    const fallen=units.filter(other=>other.hp<=0);
    units=units.filter(other=>other.hp>0);
    for(const other of fallen)dropLostEquipment(other);
    if(fallenGenie&&territoryVictory()&&placeNeutralLamp(fallenGenie.tile))message+=' · 중립 램프가 다른 곳에 출현';
    if(selected?.hp<=0)selected=null;
  }
  if(attackerInfected||defenderInfected||casualties){
    const defeated=territoryVictory()?[]:factions.filter(side=>unitsBefore.has(side)&&factionDefeated(side));
    if(factions.length===2&&defeated.length)finish(defeated[0]===unit.side?target.side:unit.side,'상대 유닛을 모두 격파했습니다.');
    else{
      for(const side of defeated)eliminateFaction(side,side===unit.side?target.side:unit.side,'전력이 소진됐습니다.');
      if(phase!=='done'&&!territoryVictory())checkStalemate();
    }
  }
  return {attacker,defender,attackerLoss,defenderLoss,splashLoss,recovery,defenderRecovery,reason,promotions,infected,attackerInfected,defenderInfected,firstCounterLoss,reflectedLoss};
}
function exchangeScore(unit,target,from=unit.tile){
  const {defenderLoss,attackerLoss}=exchange(unit,target,from);
  const removesDefender=defenderLoss===target.hp||zombieInfects(unit,target,defenderLoss);
  const removesAttacker=attackerLoss===unit.hp||zombieInfects(target,unit,attackerLoss);
  return defenderLoss-attackerLoss+(removesDefender?5:0)-(removesAttacker?5:0);
}
function factionDefeated(side){
  if(territoryVictory())return !activeFactions().includes(side);
  return !own(side).length;
}

function addNeutralZombie(tile,health=types.zombie.hp/2){
  const zombie={type:'zombie',side:null,tile,hp:health,capacity:health,moved:true,fired:true};
  units.push(zombie);
  summonOnField(zombie);
  return zombie;
}

function placeNeutralZombieIfAbsent(roll=Math.random){
  if(!territoryVictory()||phase==='done'||units.some(isNeutralZombie))return false;
  const occupied=new Set(units.map(unit=>unit.tile));
  const safe=reachableCampaignLand().filter(tile=>!occupied.has(tile)&&!propertyStates.has(tile)
    &&tile!==treasureTile&&!fieldGear.has(tile)&&!floodRisk(tile)&&Number.isFinite(movementCost({type:'zombie'},tile)));
  if(!safe.length)return false;
  return addNeutralZombie(safe[Math.floor(roll()*safe.length)]);
}

function finishZombieTurn(parents){
  const survivors=new Set(units);
  const occupied=new Set(units.map(unit=>unit.tile));
  let spawned=0;
  for(const parent of parents){
    if(!isNeutralZombie(parent)||!survivors.has(parent)||parent.hp<=1||unitParalyzed(parent))continue;
    for(const tile of parent.tile.neighbors){
      if(occupied.has(tile)||floodRisk(tile)||!Number.isFinite(movementCost({type:'zombie'},tile)))continue;
      const health=Math.floor(parent.hp/2);
      addNeutralZombie(tile,health);
      parent.hp=health;
      occupied.add(tile);
      spawned++;
      break;
    }
  }
  return spawned;
}

function finishSpecialTurn(side,roll=Math.random){
  const forces=own(side).filter(unit=>!unitParalyzed(unit));
  const notices=[];
  const santa=forces.find(unit=>unit.type==='santa');
  if(santa){
    const neighbors=santa.tile.neighbors.map(at).filter(Boolean);
    const allies=neighbors.filter(unit=>unit.side===side&&!isLamp(unit));
    for(const ally of allies){
      if(isZombie(ally))continue;
      const maximum=maxHealth(ally);
      ally.hp=Math.min(maximum,ally.hp+Math.ceil(maximum*.1));
    }
    const enemyNearby=neighbors.some(unit=>unit.side!=null&&unit.side!==side);
    const recipient=allies.find(unit=>!unit.gear);
    if(!enemyNearby&&recipient){
      const gift=rollEquipment(roll);
      recipient.gear=gift;
      if(equipment[gift].tier>=4)foundRelics.add(gift);
      notices.push(sideNames[side]+' · 산타의 선물: '+unitDisplayName(recipient)+' '+equipment[gift].name+' 장착');
    }
  }
  for(const unit of forces){
    if(unit.type==='carrier'){
      for(const passenger of passengers(unit)){
        const maximum=maxHealth(passenger);
        passenger.hp=Math.min(maximum,passenger.hp+Math.ceil(maximum*.2));
      }
    }
    if(unit.type==='sentinel'){
      for(const tile of unit.tile.neighbors){
        const ally=at(tile);
        if(ally?.side===side&&!isZombie(ally))ally.hp=Math.min(maxHealth(ally),ally.hp+2);
      }
    }
    if(unit.type==='deity'){
      if(deitySummonCount(side)>=deitySummonLimit)continue;
      const open=unit.tile.neighbors.filter(tile=>!floodRisk(tile)&&Number.isFinite(movementCost(unit,tile))&&!at(tile));
      const tile=open.find(tile=>!propertyStates.has(tile))??open[0];
      if(!tile){
        unit.hp=Math.max(0,unit.hp-10);
        const notice=sideNames[side]+' · 신 소환 실패';
        if(unit.hp>0)notices.push(notice+' · 체력 10 감소');
        else{
          units=units.filter(ally=>ally!==unit);
          dropLostEquipment(unit);
          if(selected===unit)selected=null;
          notices.push(notice+' · 신 소멸');
        }
        continue;
      }
      const chance=roll();
      const type=chance<.01&&!factionUnitCount(side,ally=>ally.type==='michael')?'michael':'infantry';
      const summoned={type,side,tile,hp:maxHealth({type}),moved:true,fired:true,cargo:null,deitySummon:true,squad:inheritedSquad(unit)};
      units.push(summoned);
      summonOnField(summoned);
      if(side==='blue'||type!=='infantry')notices.push(sideNames[side]+' · '+types[type].name+' 소환');
    }
  }
  return notices.join(' · ');
}

function eliminateFaction(side,victor,reason){
  const lostGenie=own(side).find(unit=>unit.type==='genie'||unit.cargo?.type==='genie');
  const eliminated=own(side);
  units=units.filter(unit=>unit.side!==side);
  for(const unit of eliminated)dropLostEquipment(unit);
  if(lostGenie&&territoryVictory())placeNeutralLamp(lostGenie.tile);
  if(selected?.side===side)selected=null;
  for(const site of propertyStates.values()){
    if(site.owner===side)site.owner=null;
    if(site.capturer?.side===side){site.capturer=null;site.progress=0;}
  }
  message=sideNames[side]+' 탈락 · '+reason;
  const survivors=activeFactions();
  if(survivors.length<2||side==='blue'){
    const winner=survivors[0]??victor;
    const asset=headquartersRequired()?'본부':'점령지';
    const outcome=territoryVictory()
      ?side==='blue'?'마지막 '+asset+'를 잃었습니다.':'모든 상대 진영이 '+asset+'를 잃었습니다.'
      :side==='blue'?message:sideNames[winner]+' 최종 승리 · '+message;
    finish(winner,outcome);
  }else fieldSound('faction-out');
}

function nearestEnemyBase(side,tile){
  const remaining=activeFactions().filter(other=>other!==side);
  const choices=remaining.map(other=>{
    const base=bases.get(other);
    if(!treasury||propertyStates.get(base)?.owner===other)return base;
    if(territoryVictory()){
      return [...propertyStates].filter(([,site])=>site.owner===other)
        .map(([point])=>point)
        .reduce((nearest,point)=>!nearest||distance(tile,point)<distance(tile,nearest)?point:nearest,null);
    }
    return ownedWorkshops(other)[0]??own(other)[0]?.tile;
  });
  return choices.filter(Boolean).reduce((best,base)=>!best||distance(tile,base)<distance(tile,best)?base:best,null);
}

function canStillWin(side){
  const forces=own(side).flatMap(unit=>[unit,...passengers(unit)]);
  const enemies=opponents(side);
  if(treasury&&[...propertyStates.values()].some(property=>property.owner===side&&property.workshop))return true;
  return forces.some(unit=>{
    if(enemies.some(enemy=>targetPower(unit,enemy)))return true;
    if(!isBasicInfantry(unit))return false;
    if(own(side).some(transport=>canCarry(transport,unit)))return true;
    const base=nearestEnemyBase(side,unit.tile??bases.get(side));
    return unit.tile&&base&&stepsTo(unit,[base]).has(unit.tile);
  });
}
function checkStalemate(){
  if(activeFactions().some(canStillWin))return;
  phase='done';
  selected=null;
  message='무승부. 남은 전력으로 공격하거나 적 본부를 점령할 수 없습니다.';
  resolveChallenge(true);
}
function canCarry(transport,unit){
  if(!Object.hasOwn(types,unit.type)||unit.cargo||isLamp(unit))return false;
  const mode=types[transport.type].transport;
  if(mode==='universal')return true;
  if(transport.type==='carrier')return baseDomain(unit)!=='sea'&&allRecruits.some(([type])=>type===unit.type);
  if(types[unit.type].signature)return false;
  if(hasFlightGear(unit))return false;
  if(mode==='air')return ['fighter','strike'].includes(unit.type)||targetClass(unit)==='rotor';
  if(mode==='ground')return domain(unit)==='land';
  return (mode==='beach'||mode==='land')&&isBasicInfantry(unit);
}
function canBoard(unit,transport){
  // Keep legacy cargo unloadable while preventing new transport-to-transport boarding.
  if(transport?.type!=='carrier'&&types[unit?.type]?.transport)return false;
  return !!(unit&&transport&&!unit.moved&&unit.side===transport.side&&!unitParalyzed(unit)&&!unitParalyzed(transport)&&passengers(transport).length<(transport.type==='carrier'?carrierCapacity:1)
    &&unit.carrierLaunchRound!==round&&distance(unit.tile,transport.tile)===1&&canCarry(transport,unit));
}
function carrierPassengerAt(transport,tile){
  return passengers(transport).find(passenger=>Number.isFinite(movementCost(passenger,tile)));
}
function landingTiles(transport,from=transport.tile){
  if(!transport.cargo||transport.fired||unitParalyzed(transport))return [];
  const mode=types[transport.type].transport;
  return from.neighbors.filter(tile=>{
    if(at(tile))return false;
    if(transport.type==='carrier')return !!carrierPassengerAt(transport,tile);
    if(mode==='universal')return Number.isFinite(movementCost(transport.cargo,tile));
    if(mode==='ground')return Number.isFinite(movementCost(transport.cargo,tile));
    return mode==='air'||tile.key==='s'||(mode==='land'&&Number.isFinite(terrain[tile.key][2]));
  });
}
function board(unit,transport){
  if(unit.side==='blue'&&!automaticTurn)fieldSound('board');
  if(transport.cargo)(transport.reserveCargo??=[]).push(unit);
  else transport.cargo=unit;
  units=units.filter(other=>other!==unit);
  message=types[unit.type].name+(transport.type==='carrier'&&domain(unit)==='air'?' 착함 완료.':' 탑승 완료.');
}
function disembark(transport,tile){
  const carrier=transport.type==='carrier';
  const aboard=carrier?carrierPassengerAt(transport,tile):transport.cargo;
  if(!aboard)return;
  const launch=carrier&&domain(aboard)==='air';
  const passenger={...aboard,tile,moved:!launch,fired:!launch};
  if(carrier)passenger.carrierLaunchRound=round;
  units.push(passenger);
  const remaining=passengers(transport).filter(unit=>unit!==aboard);
  transport.cargo=remaining.shift()??null;
  if(remaining.length)transport.reserveCargo=remaining;
  else delete transport.reserveCargo;
  transport.fired=true;
  const mode=types[transport.type].transport;
  message=(mode==='universal'?unitDisplayName(passenger)+' 하차 완료.':launch?'항공기가 출격했습니다.':carrier?unitDisplayName(passenger)+' 하차 완료.':mode==='beach'?'보병이 상륙했습니다.':'보병이 하차했습니다.')
    +(launch?'':' · 다음 턴부터 행동할 수 있습니다.');
  checkCapture(passenger);
}
function wukongCloneTile(unit){
  if(unit?.type!=='wukong'||unit.fired||unitParalyzed(unit)||!sideCanAct(unit.side))return null;
  const tile=launchTile(unit.tile,'wukongClone',true,true);
  if(!tile||factionUnitCount(unit.side)>=factionProductionLimit)return null;
  if(factionUnitCount(unit.side,ally=>ally.type==='wukongClone')>=2)return null;
  return tile;
}

function summonWukongClone(unit){
  const tile=wukongCloneTile(unit);
  if(!tile)return false;
  units.push({type:'wukongClone',side:unit.side,tile,hp:maxHealth({type:'wukongClone'}),
    rank:startingRank({type:'wukongClone'}),moved:true,fired:true,cargo:null,squad:inheritedSquad(unit)});
  unit.fired=true;
  message='손오공 분신 소환 · 다음 턴부터 행동할 수 있습니다.';
  return true;
}

function supportAction(unit,tile,from=unit?.tile){
  if(!unit||unit.fired||unitParalyzed(unit)||distance(from,tile)!==1)return '';
  const target=at(tile);
  if(unit.type==='teacher'&&target?.side===unit.side
    &&!isLamp(target)&&!isZombie(target)&&unitRank(target)<rankNames.length-1)return '승급';
  if(unit.type==='vampire'&&target?.side&&target.side!==unit.side&&target.hp>=5
    &&visible(target,unit.side)&&!weaponStatus(unit,target,from))return '흡혈';
  if(unit.type==='emissary'&&target?.side&&target.side!==unit.side&&!types[target.type].signature&&!isZombie(target)
    &&target.hp<unit.hp&&unitRank(target)<unitRank(unit)&&visible(target,unit.side)&&!isLamp(target))return '회유';
  if(unit.type==='engineer'&&!target){
    if(tile.key==='q')return '가교';
    if(tile.key==='c'&&tile.neighbors.some(next=>Number.isFinite(movementCost({type:'patrol'},next))))return '수로';
  }
  if(target?.side===unit.side&&!isZombie(target)&&target.hp<maxHealth(target)&&((unit.type==='recovery'&&domain(target)==='land'&&!types[target.type].signature)
    ||(unit.type==='rescue'&&domain(target)==='air')))return '수리';
  return '';
}
function vampireDrain(unit,target){
  const drained=Math.floor(target.hp/5);
  const healed=Math.min(Math.floor(maxHealth(unit)/5),maxHealth(unit)-unit.hp);
  const threshold=Math.ceil(maxHealth(target)/10);
  return {drained,healed,threshold,grows:drained>=threshold};
}

function describeVampireDrain(unit,target){
  const {drained,healed,threshold,grows}=vampireDrain(unit,target);
  return '흡혈 · 피해 '+drained+' / 회복 '+healed
    +(grows?' / 공격력·최대 체력 +1 (영구)':' / 성장 없음 (필요 '+threshold+')');
}

function support(unit,tile,operation){
  if(operation==='회유'&&supportAction(unit,tile)!==operation)return false;
  unit.fired=true;
  if(operation==='승급'){
    const target=at(tile);
    target.rank=unitRank(target)+1;
    message=unitDisplayName(target)+' · '+rankName(target)+' 승급';
  }else if(operation==='흡혈'){
    const target=at(tile);
    const {drained,healed,grows}=vampireDrain(unit,target);
    target.hp-=drained;
    unit.hp+=healed;
    if(grows){
      unit.drainGrowth=(unit.drainGrowth??0)+1;
      unit.hp++;
    }
    message=unitDisplayName(unit)+' 흡혈 · '+unitDisplayName(target)+' '+drained+' 피해 · 자신 '+healed+' 회복'
      +(grows?' · 공격력 +1 / 최대 체력 +1 (영구)':' · 성장 조건 미달');
  }else if(operation==='회유'){
    const target=at(tile);
    const previous=sideNames[target.side];
    if(types[target.type].signature&&target.ceoCompany==null)target.signatureOrigin??=target.side;
    target.side=unit.side;
    target.squad=null;
    target.moved=target.fired=true;
    for(const passenger of passengers(target)){
      if(types[passenger.type].signature&&passenger.ceoCompany==null)passenger.signatureOrigin??=passenger.side;
      passenger.side=unit.side;
      passenger.squad=null;
    }
    target.lampClaim=null;
    const property=propertyStates.get(tile);
    if(property?.capturer===target){
      property.capturer=null;
      property.progress=0;
    }
    message=previous+' '+unitDisplayName(target)+' · '+sideNames[unit.side]+' 진영에 합류';
  }else if(operation==='가교'||operation==='수로'){
    tile.key=operation==='가교'?'=':'C';
    invalidateTerrain();
    message=operation==='가교'?'가교를 설치했습니다.':'수로를 팠습니다. 물길이 연결되면 함정이 지나갈 수 있습니다.';
  }else{
    const target=at(tile);
    const restored=Math.min(4,maxHealth(target)-target.hp);
    target.hp+=restored;
    message=types[target.type].name+' 체력 '+restored+' 회복.';
  }
}

function inspectedUnit(){
  if(selected)return selected;
  const unit=inspecting&&at(cursor);
  return unit&&unit.side!=='blue'&&visible(unit,'blue')?unit:null;
}

function allyActions(unit,target){
  if(!unit||!target||(target.side!=='blue'&&!(isZombie(unit)&&isNeutralZombie(target)))||unit.side!=='blue'||phase!=='blue'||autoProgress
    ||turnRunning||engagement.open||equipmentPanel.open||distance(unit.tile,target.tile)!==1)return [];
  const actions=[];
  const operation=supportAction(unit,target.tile);
  if(operation==='수리')actions.push(['heal','회복']);
  if(operation==='승급')actions.push(['promote','승급']);
  if(absorptionTargets(unit).includes(target))actions.push(['absorb','흡수']);
  if(canGiveGear(unit,target))actions.push(['give','전달']);
  if(actions.length&&canBoard(unit,target))actions.push(['board','탑승']);
  return actions;
}

const isOptionalCombatAbility=operation=>operation==='흡혈'||operation==='회유';

function action(tile,directInput=false,choice=null){
  if(phase!=='blue'||engagement.open||equipmentPanel.open||turnRunning||autoProgress)return;
  if(choice==='toggleOrbital'){
    if(aimingOrbital()){
      orbitalAim=null;
      cursor=selected.tile;
      message='위성 발사 취소';
    }else if(orbitalReady(selected)&&selected.tile===tile){
      orbitalAim=selected;
      message='궤도 개척 · 4칸 안에서 위성을 배치할 칸을 선택하세요.';
    }
    render(true);
    return;
  }
  if(aimingOrbital()){
    if(launchOrbital(selected,tile)){
      orbitalAim=null;
      cursor=selected.tile;
      if(directInput)fieldSound('command');
    }else message='4칸 안의 위성 배치 칸을 선택하세요.';
    render(true);
    return;
  }
  if(choice==='summonClone'){
    if(selected?.tile===tile&&summonWukongClone(selected)){
      if(directInput)fieldSound('command');
      render(true);
    }
    return;
  }
  let combat;
  const occupant=at(tile);
  const inspected=inspectedUnit();
  const sameUnit=occupant&&occupant===inspected&&!canClaimTreasure(selected,tile)&&!canPickUpGear(selected,tile);
  const sameTerrain=!inspected&&inspecting&&cursor===tile&&(!occupant||!visible(occupant,'blue'));
  const repeatedTarget=cursor===tile;
  cursor=tile;
  if(sameUnit||sameTerrain){
    fieldSound('command');
    message=sameUnit?'유닛 선택 해제':'지형 선택 해제';
    dismissSelection();
    return;
  }
  inspecting=true;
  const operation=supportAction(selected,tile);
  const commands=allyActions(selected,occupant);
  if(choice&&commands.some(([id])=>id===choice)){
    if(choice==='absorb'){
      cursor=selected.tile;
      absorbUnit(selected,occupant);
    }else if(choice==='give'){
      cursor=selected.tile;
      giveGear(selected,occupant);
    }else if(choice==='heal'||choice==='promote'){
      cursor=selected.tile;
      support(selected,tile,operation);
      if(directInput)fieldSound(choice==='heal'?'repair':'command');
      render(true);
    }else{
      board(selected,occupant);
      selected=occupant;
      render(true);
    }
    return;
  }
  if(selected?.type==='michael'&&occupant&&canAttack(selected,occupant)){
    if(choice==='attack')combat=attack(selected,occupant);
    else if(!choice)message=unitDisplayName(occupant)+' · '+judgmentLabel(selected,occupant);
    render(true);
    return combat;
  }
  if(choice&&!isOptionalCombatAbility(operation))return;
  if(commands.length&&!repeatedTarget){
    message=unitDisplayName(occupant)+' · 아군 명령을 선택하세요.';
    render(true);
    return;
  }
  if(isOptionalCombatAbility(operation)){
    if(choice==='attack'&&canAttack(selected,occupant))combat=attack(selected,occupant);
    else if(choice==='ability'){
      support(selected,tile,operation);
      if(directInput)fieldSound('command');
    }else message=unitDisplayName(occupant)+' · 공격 또는 '+operation+'를 선택하세요.';
    render(true);
    return combat;
  }
  if(claimTreasure(selected,tile)||pickUpGear(selected,tile)){
    cursor=selected.tile;
  } else if(claimLamp(selected,occupant)){
    selected=isLamp(occupant)?null:occupant;
  } else if (operation&&!commands.length) {
    support(selected,tile,operation);
    if(directInput)fieldSound(operation==='수리'?'repair':'construction');
  } else if (!commands.length&&canBoard(selected,occupant)) {
    board(selected,occupant);
    selected=occupant;
  } else if (selected&&landingTiles(selected).includes(tile)) {
    disembark(selected,tile);
    fieldSound('disembark');
  } else if (occupant?.side==='blue') {
    fieldSound('command');
    selected=occupant;
    message=unitParalyzed(selected)?orbitalLockdownLabel+' · 이동·행동 불가':selected.cargo?'인접한 ⇄ 칸에서 하차합니다.'
      :captureStatus(selected)?'점령을 지시할 수 있습니다. 방어대를 남겨 다음 턴까지 버티세요.'
      :selected.type==='ufo'&&!selected.moved?'UFO · 지도에서 빈 칸을 선택해 순간이동':isLamp(selected)?'지니의 램프 · T'+String(selected.lampUntil).padStart(2,'0')+'에 복귀':types[selected.type].name+' 선택';
  } else if(occupant&&visible(occupant,'blue')){
    if(selected&&canAttack(selected,occupant))combat=attack(selected,occupant);
    else{
      const reason=selected?attackStatus(selected,occupant):'';
      selected=null;
      fieldSound('command');
      message=unitFactionName(occupant)+' · '+unitDisplayName(occupant)+(reason?' · '+reason:' 정보');
    }
  } else if (selected && !selected.moved && (selected.type==='ufo'?canTeleportTo(selected,tile):reachable(selected,true).has(tile))) {
    if(occupant){
      occupant.revealedUntil=round;
      message='은폐한 '+types[occupant.type].name+'을 발견했습니다. 다른 칸을 선택하세요.';
    }else{
      move(selected,tile,{playMovementSound:directInput});
    }
  } else if(fieldGear.has(tile)&&!occupant){
    selected=null;
    message=equipment[fieldGear.get(tile)].name+' · 인접 아군으로 선택해 획득';
  } else if(tile===treasureTile&&!occupant){
    selected=null;
    message='보물 상자 · 점령 가능한 유닛이나 특수 유닛으로 인접한 상자를 선택하세요.';
  } else if(propertyStates.has(tile)&&!occupant){
    selected=null;
    const property=propertyStates.get(tile);
    message=property.owner?property.name+' · '+sideNames[property.owner]+' 보유'
      :property.name+' · 중립 거점';
  } else {
    message=selected?'표시된 이동 칸 또는 공격 대상을 선택하세요.':terrainName(tile)+' · 일반 지형';
  }
  render(true);
  return combat;
}
function buildMap(field){
  columns=field[0].length;
  rows=field.length;
  const width=columns+(rows>1?.5:0), height=1+(rows-1)*.75;
  map.style.aspectRatio=(width*4)+' / '+(height*5);
  map.style.setProperty('--hex-width',100/width+'%');
  map.style.setProperty('--hex-height',100/height+'%');
  tiles=field.flatMap((row,y)=>Array.from(row,(key,x)=>({x,y,key})));
  for(const tile of tiles){
    const {x,y}=tile;
    const diagonal=y%2?1:-1;
    tile.neighbors=[[x-1,y],[x+1,y],[x,y-1],[x+diagonal,y-1],[x,y+1],[x+diagonal,y+1]]
      .filter(([col,row])=>col>=0&&col<columns&&row>=0&&row<rows)
      .map(([col,row])=>tiles[index(col,row)]);
  }
  prepareLandscape();
  keyboardTile=largeField()?makeTile(null,width,height):null;
  map.replaceChildren(...(keyboardTile?[keyboardTile]:tiles.map(tile=>makeTile(tile,width,height))));
}

function makeTile(tile,width,height){
  const button=document.createElement('button');
  button.className='hex';
  const target=()=>tile??cursor;
  if(tile)positionTileButton(button,tile,width,height);
  button.addEventListener('click',event=>dispatchTileAction(target(),event.isTrusted));
  button.addEventListener('focus',()=>onTileFocus(target()));
  button.addEventListener('blur',()=>onTileBlur(focusTile));
  button.addEventListener('keydown',event=>{
    const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!offsets[event.key])return;
    event.preventDefault();
    const [dx,dy]=offsets[event.key], x=target().x+dx,y=target().y+dy;
    if(x<0||x>=columns||y<0||y>=rows)return;
    cursor=tiles[index(x,y)];
    render(true);
    showTile(cursor);
  });
  if(tile)tile.button=button;
  return button;
}
function positionTileButton(button,tile,width,height){
  button.style.left=((tile.x+(tile.y%2)*.5)/width*100)+'%';
  button.style.top=(tile.y*.75/height*100)+'%';
}

function dispatchTileAction(tile,directInput,choice){
  const combat=action(tile,directInput,choice);
  if(combat)showEngagement(combat);
}

function render(focus=false){
  if(phase==='done')stopBattleClock();
  renderLandscape();
  clearAbandonedCaptures();
  const moves=selected&&!selected.moved&&selected.type!=='ufo'?reachable(selected,true):new Map();
  const landings=selected?landingTiles(selected):[];
  const entries=[];
  const inspected=inspectedUnit();
  const ready=readyUnits(), readySet=new Set(ready);
  const occupants=new Map(units.map(unit=>[unit.tile,unit]));
  const relevant=largeField()
    ?new Set([cursor,...(treasureTile?[treasureTile]:[]),...fieldGear.keys(),...occupants.keys(),...propertyStates.keys(),...moves.keys(),...landings,...(selected?.tile.neighbors??[])])
    :tiles;
  if(keyboardTile){
    positionTileButton(keyboardTile,cursor,columns+.5,1+(rows-1)*.75);
    if(document.activeElement===keyboardTile)focusTile=cursor;
  }
  for(const tile of relevant){
    const occupant=occupants.get(tile);
    const unit=occupant&&visible(occupant,'blue')?occupant:null;
    const operation=supportAction(selected,tile);
    const orbitalTarget=aimingOrbital()&&distance(selected.tile,tile)<=orbitalRange;
    const moving=!aimingOrbital()&&(moves.has(tile)||tile===cursor&&canTeleportTo(selected,tile));
    const treasure=tile===treasureTile;
    const dropped=fieldGear.get(tile);
    const treasureClaim=canClaimTreasure(selected,tile)||canPickUpGear(selected,tile);
    const lampClaim=phase==='blue'&&canClaimLamp(selected,unit);
    const enemyTarget=!lampClaim&&phase==='blue'&&selected&&unit&&unit.side!==selected.side;
    const blocked=enemyTarget?attackStatus(selected,unit):'';
    const attacking=!!enemyTarget&&!blocked&&!aimingOrbital();
    const property=propertyStates.get(tile);
    const readyWorkshop=property?.workshop&&workshopReady('blue',tile);
    const forecast=attacking?exchange(selected,unit):null;
    const transport=canBoard(selected,unit)||landings.includes(tile);
    const support=transport||!!operation||lampClaim||treasureClaim;
    const selectedTile=!!unit&&unit===inspected;
    const actionable=readySet.has(unit);
    const button=tile.button??(tile===cursor?keyboardTile:null);
    if(button){
      button.classList.toggle('transport',support);
      button.classList.toggle('selected',selectedTile);
      button.classList.toggle('move',moving);
      button.classList.toggle('attack',attacking);
      button.tabIndex=tile===cursor?0:-1;
      button.setAttribute('aria-label',[
        (tile.y+1)+'행 '+(tile.x+1)+'열',terrainName(tile),floodRisk(tile)&&'다음 침수 구역',propertyDescription(tile),readyWorkshop&&'생산 가능',
        unit&&(unitFactionName(unit)+' '+unitDisplayName(unit)+' · '+rankName(unit)+' · 체력 '+unit.hp),
        unitParalyzed(unit)&&orbitalLockdownLabel,actionable&&'행동 가능',unit?.gear&&('장착 장비 '+equipment[unit.gear].name),unit?.cargo&&(unit.type==='carrier'?carrierManifest(unit):types[unit.cargo.type].name+' 수송 중'),transport&&(unit?'탑승 가능':(selected?.type==='carrier'&&domain(carrierPassengerAt(selected,tile))==='air')?'출격 가능':'하차 가능'),
        operation&&(operation==='흡혈'?describeVampireDrain(selected,unit):operation+' 가능'),unit&&isLamp(unit)&&('램프 점령 '+lampClaimLabel(unit)),lampClaim&&'램프 점령 시도 가능',
        dropped&&(equipment[dropped].name+' · 턴 종료 시 소멸'),treasure&&(treasureClaim?'보물 상자 열기 가능':'보물 상자'),moving&&'이동 가능',orbitalTarget&&'위성 배치 가능',blocked,attacking&&judgmentLabel(selected,unit),forecast?.reason==='좀비 감염'&&'좀비 감염',attacking&&('공격 가능 · 주는 피해 '+forecast.defenderLoss+' · 받는 반격 '+forecast.attackerLoss)
      ].filter(Boolean).join(', '));
    }
    const marker=unit&&isLamp(unit)&&(lampClaim||unit.lampClaim)?(unit.lampClaim?.count??0)+'/'+lampClaimTarget(unit):operation==='가교'?'＋':operation==='수로'?'≈':operation==='수리'?'✚':isOptionalCombatAbility(operation)?operation:transport?'⇄':moving?'◇':'';
    const done=unit?.side==='blue'&&(phase==='blue'?!actionable:unit.moved&&unit.fired);
    button?.classList.toggle('done',!!done);
    entries.push({tile,unit,property,treasure,dropped,moving,attacking,forecast,support,readyWorkshop,marker,done,actionable,selected:selectedTile});
  }
  document.querySelector('#turn').textContent='T'+String(round).padStart(2,'0')+' / '+(phase==='done'?'작전 종료':sideNames[phase]+' 차례');
  document.querySelector('#compact-turn').textContent='T'+String(round).padStart(2,'0');
  document.querySelector('#compact-phase').textContent=phase==='done'?'종료':phase==='blue'?'내 턴':sideShort[phase]+' 턴';
  document.querySelector('#unit').textContent=selected
    ?unitDisplayName(selected)+' · 체력 '+selected.hp+'/'+maxHealth(selected)+' · 이동 '+(selected.moved?'완료':selected.type==='ufo'?'순간이동':unitMove(selected))+(types[selected.type].min?' · 공격 '+(selected.fired?'완료':(selected.readyTurn??0)>round?'재장전 중':'가능'):'')+(selected.cargo?' · '+types[selected.cargo.type].name+' 수송 중':'')
    :inspected?unitFactionName(inspected)+' · '+unitDisplayName(inspected)+' · 체력 '+inspected.hp+'/'+maxHealth(inspected)
      :factions.map(side=>sideShort[side]+' '+factionUnitCount(side)+'기').join(' / ');
  const profile=document.querySelector('#attack-profile');
  profile.textContent=inspected?describeAttack(inspected):'';
  profile.hidden=!inspected;
  const role=document.querySelector('#unit-role');
  role.textContent=unitRoles[inspected?.type]??'';
  role.hidden=!role.textContent;
  status.textContent=message;
  renderFlood();
  renderTurnControls();
  renderBoosters();
  renderFactionStrength();
  renderEconomy();
  renderChallenge();
  refreshInfluence();
  document.querySelector('#attack-legend').hidden=!entries.some(entry=>entry.attacking);
  updateField(entries);
  renderNavigation(ready);
  renderConsole(ready,inspected);
  renderContext();
  updateMusic();
  if(focus)(cursor.button??keyboardTile).focus({preventScroll:true});
}

function stepsTo(unit,targets){
  const steps=new Map(targets.map(tile=>[tile,0]));
  const queue=[...targets];
  for(const tile of queue){
    for(const next of tile.neighbors){
      if(steps.has(next)||!Number.isFinite(movementCost(unit,next)))continue;
      steps.set(next,steps.get(tile)+1);
      queue.push(next);
    }
  }
  return steps;
}
function campaignFront(distances,positionsBySide,fronts){
  let best=null, priority=Infinity;
  for(const [side,positions] of positionsBySide){
    let travel=Infinity;
    for(const tile of positions)travel=Math.min(travel,distances.get(tile)??Infinity);
    const value=travel+(fronts?.get(side)??0)*5;
    if(value<priority){priority=value;best=side;}
  }
  if(best&&fronts)fronts.set(best,(fronts.get(best)??0)+1);
  return best?positionsBySide.get(best):[];
}

function blocksCapture(unit,tile=unit.tile){
  const site=propertyStates.get(tile);
  return !!site&&site.owner!==unit.side&&!capturers.has(unit.type);
}

function aiTurnUnits(side){
  return own(side).sort((a,b)=>Number(blocksCapture(b))-Number(blocksCapture(a))
    ||Number(orbitalReady(b))-Number(orbitalReady(a))
    ||Number(b.type==='ufo')-Number(a.type==='ufo'));
}

function seekAbsorption(unit,options,enemies){
  if(!canStartAbsorption(unit))return false;
  const foes=enemies.filter(enemy=>enemy.side&&!isLamp(enemy)&&!(isZombie(unit)&&isZombie(enemy))&&visible(enemy,unit.side));
  const unsafe=tile=>floodRisk(tile)||foes.some(enemy=>
    distance(tile,enemy.tile)<=Math.max(3,types[unit.type].max,types[enemy.type].max));
  if(unsafe(unit.tile))return false;

  // Check the current tile first, then the reachable tiles from nearest to farthest.
  const destinations=[...options].sort((a,b)=>distance(unit.tile,a)-distance(unit.tile,b));
  for(const tile of destinations){
    const donor=tile.neighbors.map(at).find(target=>canAbsorbDonor(unit,target)
      &&propertyStates.get(target.tile)?.capturer!==target&&!unsafe(target.tile));
    if(!donor||unsafe(tile))continue;
    if(tile!==unit.tile&&(move(unit,tile)||phase==='done'))return true;
    combineUnits(unit,donor);
    return true;
  }
  return false;
}

function neutralZombieAction(unit){
  unit.moved=unit.fired=false;
  if(retreatFromFlood(unit))return;
  const strike=()=>unit.tile.neighbors.map(at).find(enemy=>enemy&&canAttack(unit,enemy));
  const target=strike();
  if(target)return attack(unit,target);
  const enemies=units.filter(other=>other.side!==null&&targetPower(unit,other)&&visible(other,null));
  const nearest=tile=>enemies.reduce((range,enemy)=>Math.min(range,distance(tile,enemy.tile)),Infinity);
  let destination=unit.tile, best=nearest(unit.tile);
  if(!Number.isFinite(best))return;
  for(const tile of reachable(unit).keys()){
    if(floodRisk(tile))continue;
    const range=nearest(tile);
    if(range<best){destination=tile;best=range;}
  }
  if(destination===unit.tile)return;
  move(unit,destination);
  const next=strike();
  if(next)return attack(unit,next);
}

function enemyAction(unit,orders=null){
  if(unitParalyzed(unit))return;
  if(retreatFromFlood(unit))return;
  if(isLamp(unit)||claimLamp(unit,unit.tile.neighbors.map(at).find(lamp=>canClaimLamp(unit,lamp))))return;
  if(['emissary','vampire'].includes(unit.type)){
    const ability=unit.type==='emissary'?'회유':'흡혈';
    const eligible=unit.tile.neighbors.find(tile=>supportAction(unit,tile)===ability);
    if(eligible){
      support(unit,eligible,ability);
      return;
    }
  }
  if(treasury&&capture(unit))return;
  if(!blocksCapture(unit)&&(claimTreasure(unit,treasureTile)
    ||[unit.tile,...unit.tile.neighbors].some(tile=>pickUpGear(unit,tile))))return;
  const enemies=opponents(unit.side);
  const base=nearestEnemyBase(unit.side,unit.tile);
  if(!base)return;
  if(unit.type==='ufo'&&!unit.cargo&&!unit.moved){
    const passenger=unit.tile.neighbors.map(at).find(ally=>ally&&capturers.has(ally.type)
      &&!propertyStates.has(ally.tile)&&canBoard(ally,unit));
    if(passenger)board(passenger,unit);
  }
  const infantry=isBasicInfantry(unit);
  const available=unit.moved?[unit.tile]:[unit.tile,...reachable(unit).keys()];
  const safe=available.filter(tile=>!floodRisk(tile));
  const candidates=safe.length?safe:available;
  const clear=candidates.filter(tile=>!blocksCapture(unit,tile));
  const options=clear.length?clear:candidates;
  const lootPosition=options.find(tile=>treasureTile&&canOpenTreasure(unit)&&distance(tile,treasureTile)<=1);
  if(lootPosition){
    if(lootPosition!==unit.tile&&move(unit,lootPosition))return;
    if(claimTreasure(unit,treasureTile))return;
  }
  if(unit.type==='teacher'){
    const student=unit.tile.neighbors.find(tile=>supportAction(unit,tile)==='승급');
    if(student){
      support(unit,student,'승급');
      return;
    }
  }
  if(seekAbsorption(unit,options,enemies))return;
  const targets=enemies.filter(enemy=>targetPower(unit,enemy)&&visible(enemy,unit.side));
  const theater=territoryVictory();
  const positionsBySide=new Map();
  const occupied=theater?new Set(units.map(other=>other.tile)):null;
  const canSeekTerritory=capturers.has(unit.type)||(Object.keys(types[unit.type].attacks).length&&!unit.cargo);
  const distances=theater&&(targets.length||canSeekTerritory)?stepsTo(unit,[unit.tile]):null;
  const objective=theater&&canSeekTerritory?campaignTerritoryOrder(unit,distances,orders,occupied):null;
  for(const enemy of objective?[]:targets){
    const front=theater?enemy.side:null;
    if(!positionsBySide.has(front))positionsBySide.set(front,new Set());
    const positions=positionsBySide.get(front);
    const {max:range}=weaponRange(unit);
    for(let y=Math.max(0,enemy.tile.y-range);y<=Math.min(rows-1,enemy.tile.y+range);y++){
      for(let x=Math.max(0,enemy.tile.x-range);x<=Math.min(columns-1,enemy.tile.x+range);x++){
        const tile=tiles[index(x,y)];
        if(!Number.isFinite(movementCost(unit,tile))||!inRange(unit,enemy,tile))continue;
        if(occupied?.has(tile)&&tile!==unit.tile)continue;
        positions.add(tile);
      }
    }
  }
  const attackPositions=theater?campaignFront(distances,positionsBySide,orders?.fronts):positionsBySide.get(null)??[];
  const approach=stepsTo(unit,[...attackPositions]);
  const captureRoute=!treasury&&infantry?stepsTo(unit,[base]):null;
  const goal=theater?objective?.route:strategyGoal(unit);
  let best=options[0], score=-Infinity;
  for(const tile of options){
    const shots=targets.filter(enemy=>canAttack(unit,enemy,tile))
      .map(enemy=>({enemy,gain:exchangeScore(unit,enemy,tile)}));
    const hit=Math.max(0,...shots.map(({enemy,gain})=>
      objective&&distance(enemy.tile,objective.target)>5?gain*.45:gain));
    const territoryProgress=theater&&goal?((goal.get(unit.tile)??0)-(goal.get(tile)??10000))*(objective.capture?6:3):0;
    const frontage=theater&&!goal&&approach.size
      ?((approach.get(unit.tile)??0)-(approach.get(tile)??10000))*2:0;
    const contact=theater&&shots.some(({gain})=>gain>=0)?5:0;
    const beaches=landingTiles(unit,tile);
    const landingScore=beaches.length?Math.max(...beaches.map(beach=>15-3*distance(beach,base))):0;
    const operations=tile.neighbors.map(next=>supportAction(unit,next,tile));
    const supportScore=operations.includes('회유')?24:operations.some(Boolean)?9:0;
    const value=hit*(objective?.capture?2:4)+contact+territoryProgress+frontage+supportScore+terrainDefense(tile)*.4+elevationBonus(unit,tile)*.7-(theater?0:(approach.get(tile)??20))
      -(captureRoute?.get(tile)??0)*1.35+(!treasury&&infantry&&tile===base?100:0)+landingScore
      +strategyPositionScore(unit,tile,theater?null:goal)
      -(unit.cargo?distance(tile,base)*4:0);
    if(value>score){score=value;best=tile}
  }
  if(best!==unit.tile&&move(unit,best))return;
  if(claimLamp(unit,unit.tile.neighbors.map(at).find(lamp=>canClaimLamp(unit,lamp))))return;
  if(phase==='done'||(treasury&&strategyAction(unit)))return;
  const supportTile=unit.tile.neighbors.find(tile=>supportAction(unit,tile));
  if(supportTile){
    support(unit,supportTile,supportAction(unit,supportTile));
    return;
  }
  const beach=landingTiles(unit).filter(tile=>!floodRisk(tile)).sort((a,b)=>distance(a,base)-distance(b,base))[0];
  if(beach&&(unit.type==='carrier'||distance(beach,base)<distance(unit.tile,base))){
    disembark(unit,beach);
    return;
  }
  const target=enemies.filter(enemy=>canAttack(unit,enemy)).sort((a,b)=>exchangeScore(unit,b)-exchangeScore(unit,a))[0];
  if(target){
    const gain=exchangeScore(unit,target);
    const contest=theater&&propertyStates.get(target.tile)?.owner!==unit.side&&propertyStates.has(target.tile);
    if(gain>0||(theater&&gain>=(contest?-2:0)))return attack(unit,target);
  }
  if(!summonWukongClone(unit))aiLaunchOrbital(unit);
}
function repelLampAtTurnEnd(side){
  const lamp=own(side).find(isLamp);
  if(!lamp||!lamp.tile.neighbors.some(tile=>{
    const unit=at(tile);
    return unit?.type==='deity'&&unit.side!==side&&!unitParalyzed(unit);
  }))return '';
  if(!placeNeutralLamp(lamp.tile))return '';
  units=units.filter(unit=>unit!==lamp);
  dropLostEquipment(lamp);
  return sideNames[side]+' · 적 신의 영향으로 램프가 다른 곳에 중립 상태로 출현';
}

function startFactionTurn(side){
  phase=side;
  for(const unit of own(side)){
    if(isLamp(unit)&&round>=unit.lampUntil&&!unitParalyzed(unit))releaseLamp(unit);
  }
  const neutralized=neutralizeDeitySite(side);
  if(phase==='done')return message;
  const claims=completeClaims(side);
  if(phase!=='done'){
    collectIncome(side);
    if(side!=='blue')openFactionBoosters(side);
  }
  return [neutralized,claims].filter(Boolean).join(' · ');
}

function renderTurnControls(){
  end.disabled=phase!=='blue'||turnRunning||autoProgress;
  autoProgressButton.disabled=!autoProgress&&(phase!=='blue'||turnRunning);
  autoProgressButton.setAttribute('aria-pressed',String(autoProgress));
  autoProgressLabel.textContent=autoProgress?'정지':automaticTurn?'정지 중':'자동';
}

async function runTurn(automated=false){
  if(phase!=='blue'||engagement.open||equipmentPanel.open||boosterPanel.open||turnRunning)return;
  turnRunning=true;
  automaticTurn=automated;
  renderTurnControls();
  let boosterDelivery=false;
  try{
    boosterDelivery=await advanceTurn(automated);
  }finally{
    automaticTurn=false;
    turnRunning=false;
    renderTurnControls();
    renderBoosters();
  }
  if(boosterDelivery){
    showBoosterCard(null);
    showBoosters();
  }
}

end.addEventListener('click',()=>runTurn());
autoProgressButton.addEventListener('click',async()=>{
  const run=++autoProgressRun;
  autoProgress=!autoProgress;
  fieldSound(autoProgress?'auto-on':'auto-off');
  renderTurnControls();
  if(!autoProgress)return;
  const current=generation;
  try{
    while(autoProgress&&run===autoProgressRun&&phase==='blue'&&generation===current&&!titleScreen.open){
      await runTurn(true);
      if(!autoProgress||run!==autoProgressRun||phase!=='blue'||generation!==current)break;
      await new Promise(resolve=>setTimeout(resolve,400));
    }
  }finally{
    if(run===autoProgressRun){
      autoProgress=false;
      renderTurnControls();
      renderBoosters();
    }
  }
});

async function advanceTurn(automated){
  const current=generation;
  const fast=automated||fastPlay();
  let contacts=0, rivalClash=null;
  const delay=fast||matchMedia('(prefers-reduced-motion: reduce)').matches?0:columns>10?100:280;
  const pause=()=>new Promise(resolve=>setTimeout(resolve,delay));
  orbitalAim=null;
  selected=null;
  inspecting=false;
  if(automated){
    openFactionBoosters('blue');
    const orders=territoryVictory()?{claims:new Map(),support:new Map(),fronts:new Map()}:null;
    for(const unit of aiTurnUnits('blue')){
      if(phase==='done'||generation!==current){render();return;}
      if(!units.includes(unit)||isLamp(unit)||retreatFromFlood(unit)||unit.fired)continue;
      const order=squadOrders[unit.squad];
      const combat=order&&order.mode!=='manual'?executeSquadOrder(unit,order):enemyAction(unit,orders);
      if(combat)contacts++;
    }
    if(phase==='done'){render();return;}
    if(treasury&&!ownedWorkshops('blue').some(tile=>propertyStates.get(tile).autoRecruit))aiRecruit('blue');
  }
  const delegated=automated?[]:own('blue').filter(unit=>unit.squad&&squadOrders[unit.squad]?.mode
    &&squadOrders[unit.squad].mode!=='manual');
  if(delegated.length){
    const shell=document.querySelector('#game-shell');
    delegating=true;
    shell.inert=true;
    try{
      for(const unit of delegated){
        if(phase==='done'||generation!==current)break;
        if(!units.includes(unit))continue;
        const combat=executeSquadOrder(unit,squadOrders[unit.squad]);
        while(equipmentPanel.open)await new Promise(resolve=>equipmentPanel.addEventListener('close',resolve,{once:true}));
        if(!combat)continue;
        contacts++;
        if(fast)continue;
        render();
        const animation=remainingMotion(unit);
        if(animation)await new Promise(resolve=>setTimeout(resolve,animation));
        if(generation!==current)break;
        await showEngagement(combat);
      }
    }finally{
      delegating=false;
      shell.inert=false;
    }
    if(generation!==current)return;
    if(phase==='done'){render();return;}
  }
  const expiredGear=fieldGear.size;
  fieldGear.clear();
  const expirationNotice=expiredGear?'미획득 장비 '+expiredGear+'개 소멸':'';
  const neutralZombies=own(null).filter(isZombie);
  let lampNotice=repelLampAtTurnEnd('blue');
  const playerSpecialNotice=finishSpecialTurn('blue');
  let summonNotice;
  if(lampNotice||playerSpecialNotice){message=[lampNotice,playerSpecialNotice].filter(Boolean).join(' · ');render();}
  for(const side of factions.slice(1)){
    if(!activeFactions().includes(side))continue;
    const readyForTurn=new Set(own(side));
    const openingNotice=startFactionTurn(side);
    if(phase==='done'){render();return;}
    message=openingNotice||sideNames[side]+' 차례';
    render();
    const orders=territoryVictory()?{claims:new Map(),support:new Map(),fronts:new Map()}:null;
    for(const unit of aiTurnUnits(side)){
      await pause();
      if(generation!==current||phase==='done')return;
      if(!readyForTurn.has(unit)||!units.includes(unit)||isLamp(unit))continue;
      unit.fired=false;
      unit.moved=false;
      const combat=enemyAction(unit,orders);
      render();
      if(combat)contacts++;
      const involvesPlayer=combat&&(combat.attacker.side==='blue'||combat.defender.side==='blue');
      if(orders&&combat&&!involvesPlayer)rivalClash=combat;
      if(involvesPlayer&&!fast){
        const animation=remainingMotion(unit);
        if(animation)await new Promise(resolve=>setTimeout(resolve,animation));
        if(generation!==current)return;
        await showEngagement(combat);
      }
      if(generation!==current||phase==='done')return;
    }
    if(treasury&&activeFactions().includes(side))aiRecruit(side);
    lampNotice=repelLampAtTurnEnd(side)||lampNotice;
    summonNotice=finishSpecialTurn(side)||summonNotice;
  }
  for(const zombie of neutralZombies){
    if(!units.includes(zombie))continue;
    const combat=neutralZombieAction(zombie);
    if(!combat)continue;
    contacts++;
    if(!fast&&(combat.attacker.side==='blue'||combat.defender.side==='blue')){
      render();
      await showEngagement(combat);
      if(generation!==current)return;
    }
    if(phase==='done'){render();return;}
  }
  const zombieSpawns=finishZombieTurn(neutralZombies);
  const zombieNotice=zombieSpawns?'중립 좀비 '+zombieSpawns+'기 생성':'';
  round++;
  if(round===floodStart-floodInterval&&floodWarningLimit())fieldSound('flood-warning');
  const floodNotice=advanceFlood();
  if(phase==='done'){render();return;}
  const blueOpeningNotice=startFactionTurn('blue');
  if(phase==='done'){render();return;}
  for(const unit of own('blue'))if(!isLamp(unit)){unit.fired=false;unit.moved=false}
  if(autoProgress)openFactionBoosters('blue');
  const autoRecruitNotice=treasury?runAutoRecruit():'';
  const zombieArrival=placeNeutralZombieIfAbsent()?'중립 좀비가 전장에 출현':'';
  if(!automated)fieldSound('turn');
  resolveChallenge(false,contacts);
  const clashNotice=rivalClash?sideNames[rivalClash.attacker.side]+' ↔ '+sideNames[rivalClash.defender.side]+' 교전':'';
  const newPacks=remainingBoosters('blue')-remainingBoosters('blue',round-1);
  const boosterNotice=!automated&&boosterDeliveryTurn(round)&&newPacks>0?'부스트팩 '+newPacks+'개 도착':'';
  const dailyNotice=!automated&&pendingDailyBonus('blue')?'이번 턴 무료 보상 도착':'';
  message=[floodNotice,boosterNotice,dailyNotice,lampNotice,zombieNotice,zombieArrival,expirationNotice,playerSpecialNotice,blueOpeningNotice||clashNotice||summonNotice,autoRecruitNotice].filter(Boolean).join(' · ')||sideNames.blue+' 차례';
  saveTurn();
  render();
  return !!(boosterNotice||dailyNotice);
}
function reset(preset=null,{boosters=mission.value==='random'&&!!boosterDraws,seedZombie=true}={}){
  autoProgress=false;
  orbitalAim=null;
  orbitalDeployments.clear();
  generation++;
  restoreSquadOrders();
  managedSquad=1;
  saveWriteFailed=false;
  const {field,formation,economy,river,signatureUnits}=missions[mission.value];
  setFactionNames(signatureUnits);
  buildMap(field);
  prepareFlood(field);
  for(const [x,y] of navigableRiverTiles(river))tiles[index(x,y)].navigableRiver=true;
  factions=[...new Set(formation.map(([side])=>side))];
  document.querySelector('.field-hud').classList.toggle('multi-faction',factions.length>2);
  bases=new Map(factions.map(side=>[side,tiles.find(tile=>tile.key===headquarters[side])]));
  resetNavigation();
  resetField();
  resetConsole();
  resetScreen();
  resetBoosters(boosters);
  units=formation.filter(([,type])=>!boosters||type==='infantry').map(([side,type,x,y,loaded])=>({
    side,type,tile:tiles[index(x,y)],hp:maxHealth({type}),moved:false,fired:false,
    cargo:loaded?{side,type:loaded===true?'infantry':loaded,hp:10}:null
  }));
  resetEconomy(economy);
  resetTreasure();
  document.querySelector('#treasure-help').hidden=!territoryVictory();
  if(territoryVictory())placeNeutralLamp();
  resetChallenge(preset);
  if(economy)for(const unit of units)if(unit.type==='scout')unit.hp=7;
  document.querySelector('#mission-objective').textContent=mission.value==='highlands'
    ?'세 다리와 두 가교 지점으로 전선을 넓히세요. 거점 수입으로 증원하고, 적 본부를 점령하거나 적군을 전멸시키세요.'
    :largeField()?'39턴까지 보유 본부가 없으면 탈락합니다. 40턴부터는 본부 없이도 점령지가 하나라도 있으면 생존합니다. 상대 진영을 모두 탈락시키면 승리합니다. 40턴부터 3턴마다 침수되며 주황색 사선 구역의 거점과 유닛은 파괴됩니다.'
    :economy?'거점을 점령해 전력을 늘리고 적 본부를 점령하거나 적군을 전멸시키세요.'
      :'보병으로 적 본부를 점령하거나 적군을 전멸시키세요.';
  document.querySelector('#hud-objective').textContent=largeField()?factions.length+'파전 · 39턴까지 본부 사수 · 40턴부터 거점 사수':economy?'거점 확보 · 적 본부 점령 또는 전멸':'적 본부 점령 또는 적군 전멸';
  document.querySelector('#coast-help').hidden=!['coast','fleet','random'].includes(mission.value);
  document.querySelector('#signature-help').hidden=!largeField();
  document.querySelector('#signature-unlock-help').textContent=boosters
    ?'진영 고유의 특수 유닛 카드를 해금하면 본부에서 생산할 수 있습니다.'
    :'배정된 특수 유닛은 처음 1기가 주어지며 잃으면 본부에서 재생산할 수 있습니다.';
  document.querySelector('#support-help').hidden=!['ridge','fleet','random'].includes(mission.value);
  selected=null;
  cursor=(own('blue')[2]??own('blue')[0]).tile;
  round=1;
  phase='blue';
  collectIncome('blue');
  if(seedZombie)placeNeutralZombieIfAbsent();
  message=boosters?'부스트팩에서 이번 작전의 생산 유닛을 해금하세요.':signatureUnits?'이번 작전의 아군은 '+sideNames.blue+' 진영입니다. 특수 유닛은 '+types[signatureUnits.blue].name+'입니다. 본부에서 첫 구매 '+firstSignatureCost+' G, 이후 '+repeatSignatureCost+' G로 생산할 수 있습니다.'
    :economy?'점령할 거점을 고르세요. 지시한 부대가 버티면 다음 턴에 확보합니다.':sideNames.blue+' 차례';
  resetMusicThreat();
  render();
}
document.querySelector('#reset').addEventListener('click',()=>{fieldSound('command');reset(challengeRun?.rules.preset)});
initEconomy();
initScreen();
bootCampaign();
