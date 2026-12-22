"use strict";

const $ = id => document.getElementById(id);
const show = (id, visible) => {
  const node=$(id);
  if(node.hidden!==!visible) node.hidden=!visible;
};
function setLabel(id,value){
  const node=$(id);
  if(node.textContent!==value) node.textContent=value;
}
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const tau = Math.PI * 2;
const chapters = [
  { area:"폐쇄 교량", boss:"중간 보스 · 황혼 감시자", hp:28800, color:0x58f6cd, reward:140, par:120,
    rounds:[["runner","runner","sentry"],["shield","runner","sentry","runner"],["sentry","shield","runner","runner","sniper"]],
    goals:[null,{kind:"hold",points:[[5.8,4.2]]},{kind:"recover",points:[[-11,-4],[10,1]]}] },
  { area:"검은 성소", boss:"파이널 보스 · 일식 수호자", hp:39600, color:0x64f4e2, reward:240, par:160,
    rounds:[["shield","sniper","shield","runner"],["runner","sentry","medic","runner","shield"],["shield","runner","sniper","sentry","medic","shield"]],
    goals:[null,{kind:"destroy",points:[[-9,-1],[9,-1]]},{kind:"hold",points:[[0,-5]]}] },
  { area:"일식 심장부", boss:"극대노 파이널 보스 · 일식 수호자", hp:51600, color:0xff704a, reward:400, par:200,
    rounds:[["runner","runner","sniper","sentry","medic"],["shield","shield","medic","runner","runner","sniper"],["runner","shield","sentry","medic","sniper","runner","sentry"]],
    goals:[null,{kind:"recover",points:[[-12,-4],[9,1],[0,-7]]},{kind:"destroy",points:[[-11,-3],[11,-3],[0,-7]]}] }
];
const goalInfo={
  altar:{label:"별 제단"},
  hold:{label:"중계기 점령", tip:"청록색 구역 안에서 점령 게이지를 채워", shade:0x6dfad7},
  recover:{label:"코어 회수", tip:"보급 코어에 가까이 가면 자동으로 회수돼", shade:0x86cffc},
  destroy:{label:"억제기 파괴", tip:"보라색 억제기의 빛나는 중심을 쏴", shade:0xc0a5ff}
};
const weapons = [
  { name:"V-17 연사 소총", ammo:26, delay:.106, power:18, reload:1.53, spread:.065, recoil:.24, range:28, color:0xffcb83,
    pattern:[0,-.16,.22,.53,.69,.41,-.09,-.55,-.71,-.42,.11,.52] },
  { name:"L-9 정밀 권총", ammo:10, delay:.283, power:41, reload:1.08, spread:.026, recoil:.19, range:25, color:0x8bf2ff,
    pattern:[0,.29,-.18,.33] }
];
const standardGuns=weapons.slice();
const market=[
  {slot:0,price:0,gun:standardGuns[0]},
  {slot:1,price:0,gun:standardGuns[1]},
  {slot:0,price:90,gun:{...weapons[0],name:"R-32 돌격소총",ammo:36,power:34,delay:.091,reload:1.45,color:0xffb85d}},
  {slot:1,price:160,gun:{...weapons[1],name:"M-8 중권총",ammo:8,power:158,delay:.36,reload:1.32,color:0xe3d3a6}},
  {slot:0,price:320,gun:{...weapons[0],name:"K-60 지원화기",ammo:68,power:62,delay:.084,reload:2.54,spread:.083,color:0xefa766}},
  {slot:0,price:560,gun:{...weapons[0],name:"H-20 전투소총",ammo:24,power:138,delay:.132,reload:1.69,spread:.036,color:0xf6d494}}
];
function equipMarket(){
  for(const slot of [0,1]) weapons[slot]=market[profile.loadout[slot]].gun;
}
function purchase(id){
  const item=market[id];
  if(!item||screen!=="home") return;
  if(!profile.owned.includes(id)){
    if(profile.coins<item.price) return;
    profile.coins-=item.price;profile.owned.push(id);
  }
  profile.loadout[item.slot]=id;equipMarket();save();renderHome("shop");
}
const mods = [
  { key:"weapon", name:"무기 초월", desc:"단계마다 총기 피해 +17%", price:90, max:5 },
  { key:"armor", name:"장갑판 강화", desc:"단계마다 최대 체력 +26, 받는 피해 감소", price:75, max:5 },
  { key:"pulse", name:"보석 각인", desc:"펄스·직업 기술 피해 +22, 재사용 0.65초 단축", price:90, max:5 }
];
const talents = [
  { key:"vamp", name:"흡수", desc:"처치할 때 체력 추가 회복" },
  { key:"quick", name:"속전", desc:"재장전 28% 단축" },
  { key:"dash", name:"기동", desc:"대시 재사용 35% 단축" }
];
const fieldMods = [
  { key:"armor", name:"예비 장갑판", desc:"이번 작전 최대 체력 +25 · 즉시 체력 +25" },
  { key:"damage", name:"고출력 탄창", desc:"이번 작전 총기 피해 +14%" },
  { key:"pulse", name:"공명 축전지", desc:"이번 작전 펄스·직업 기술 피해 +28 · 재사용 0.8초 단축" }
];
const relics = [
  { name:"황혼의 파편", desc:"처치할 때마다 체력 추가 회복 +5" },
  { name:"일식 코어", desc:"약점 명중 피해 +19%" },
  { name:"검은 광륜", desc:"대시를 쓰면 펄스 재사용 시간 1.2초 단축" }
];
const foes = {
  runner:{ label:"돌격병", hp:60, speed:4.5, color:0xff7959, size:.66 },
  sentry:{ label:"소총병", hp:73, speed:1.8, color:0xffb657, size:.82 },
  shield:{ label:"방패병", hp:105, speed:2.8, color:0xb39cff, size:.95 },
  sniper:{ label:"저격수", hp:67, speed:2.1, color:0xff6659, size:.79 },
  medic:{ label:"의무병", hp:84, speed:3.1, color:0x75f7c3, size:.72 },
  relay:{ label:"억제기", hp:82, speed:0, color:0xc0a5ff, size:.82 }
};
const keys = new Set();
const touch = matchMedia("(pointer: coarse)").matches || matchMedia("(hover: none)").matches;
document.body.classList.toggle("touch", touch);
show("touch", touch);
const input = { shoot:false, tap:0, ads:false, auto:touch, stickX:0, stickY:0, yaw:0, pitch:0, lock:false, manualLook:0 };
const medals=["완수","신속 대응","무수리"];
let drag=null, stickId=null, fireId=null;
let persistenceAvailable=true;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const orders=[
  ["태양 기사","성역","주변 9m 강타 · 4초간 피해 60% 감소","피격 시 반격",0xffc568,"M20 3 35 9V19Q34 30 20 37Q6 30 5 19V9ZM20 10V29M12 17H28"],
  ["뇌전술사","낙뢰","거리 무관 최대 5명 연쇄 감전 · 행동 지연","처치 시 재사용 1초 단축",0x61f3ed,"M23 2 7 23H18L15 38 34 15H22ZM8 8 4 14M32 32 36 26"],
  ["달빛 소환사","월령","6초간 정령 소환 · 표적을 연속 추적","정령 공격마다 체력 +3",0xc8acff,"M27 4A17 17 0 1 0 36 25Q11 30 27 4ZM29 8V19M24 13H34"]
];
const fates=[
  ["교량의 마지막 열차","기관사 윤","아직 객차에 사람이 있어. 전력을 선로로 돌리면 감시자의 방어막은 그대로야.","열차를 대피시킨다","감시탑을 폭파한다","열차가 새벽을 향해 떠났다. 윤이 다음 역의 좌표를 보냈다.","감시탑은 무너졌다. 연결이 끊기기 전, 윤이 성소의 암호를 남겼다."],
  ["기억을 먹는 성소","기록관 소하","수호자는 사람의 기억을 연료로 써. 내 동생의 목소리도 저 안에 있어.","기억을 돌려준다","동력로를 파괴한다","기억을 되찾은 아이가 심장부로 가는 비밀 통로를 그렸다.","성소가 멈췄다. 사라져 가는 목소리가 마지막 문을 열었다."],
  ["태양을 돌려줄 시간","수호자 이안","내가 문을 놓으면 일식이 끝난다. 하지만 나를 붙잡은 수천 개의 이름은 어떻게 되지?","이름을 해방한다","일식의 핵을 벤다","이안은 마침내 자신의 이름을 기억했다.","붉은 핵이 깨지고, 이안의 목소리가 잦아들었다."]
];
const keepsakes=[
  [["해오름 인장","직업 기술 피해 +15%"],["빙하 인장","기술 대기시간 −0.9초"]],
  [["순례자의 망토","피해 감소 15%"],["가시 갑주","피격 시 가까운 적에게 보복"]],
  [["샛별 펜던트","대시로 체력 12 회복"],["쌍월 펜던트","기술 사용 후 4초간 총기 피해 +60%"]]
];
const branches=[["파괴","기술 피해 +12%"],["순환","기술 대기 −0.4초"],["생명","기술 시 체력 +10"]];
const paths=[
  [["돌격대장","대시 중 가까운 적 1명에게 방패 강타"],["철벽 기사","방어 중 대시하면 적 탄환과 장판 제거"]],
  [["벼락걸음","대시 시 가장 가까운 적에게 번개 발사"],["축전술사","전류 장막 후 4초 동안 대시하면 각성 +18"]],
  [["쌍둥이 달","정령 소환 중 대시하면 추가로 두 번 공격"],["별의 치유사","정령 소환 중 대시하면 체력 15 회복"]]
];
const constellations=[["여명의 닻","기본 체력 +15"],["유리 왕관","각성 15% 추가 충전 상태로 출발"],["붉은 혜성","대시 재사용 시간 20% 단축"]];
function pathMenu(){
  const i=profile.job-1;
  if(i<0)return "";
  return '<div class="eyebrow">02　전직 · 대시 연계</div><div class="paths">'+paths[i].map(([name,info],n)=>
    '<button data-path="'+n+'" aria-pressed="'+(profile.paths[i]===n)+'"><b>'+name+'</b><small>'+info+'</small></button>').join("")+'</div>';
}
function atlas(){
  return '<div class="atlas"><div class="eyebrow">별자리 기록　'+profile.sky.filter(Boolean).length+' / 3</div><small>보스전에서 제단 2개 이상 활성화 후 승리 · 모든 직업에 영구 적용</small>'+
  constellations.map(([name,desc],i)=>'<div class="starline '+(profile.sky[i]?'lit':'')+'"><strong>'+(profile.sky[i]?'✦':'◇')+'</strong><span>'+name+'　'+(profile.sky[i]?'개방':'제 '+(i+1)+'장')+'<small>'+desc+'</small></span></div>').join("")+'</div>';
}
function pathDash(){
  const h=run.hero,p=run.player,j=profile.job,alt=profile.paths[j-1];
  if(profile.sky[2])p.dash*=.8;
  if(h.fury>0)p.dash=.48;
  if(run.between||run.boss?.arrival)return;
  const tint=art()[4];
  if(alt){
    if(j===1&&h.guard>0)clearEnemyFire();
    else if(j===2&&h.boost>0)gainSpirit(18);
    else if(j===3&&h.moon>0)p.hp=Math.min(p.maxHp,p.hp+15);
    else return;
  }else if(j===3){
    if(h.moon<=0)return;
    h.twin=2;h.next=0;
  }else if(j===1)h.bash=true;
  else{
    const e=living()[0];
    if(!e)return;
    heroStrike(e,.23,p,tint);
  }
  waveEffect(p.x,p.z,3,tint,.28);
}
function removeAltar(){
  const a=run?.hero?.altar;
  if(!a)return;
  actorLayer.remove(a.g);a.label.remove();run.hero.altar=null;
}
function spawnAltar(phase){
  const h=run.hero;
  if(!h)return;
  if(h.altar){
    h.pendingPhase=h.altar.phase+1;
    return;
  }
  const [x,z]=[[-3.8,3.6],[5.2,4],[0,-3.9]][phase-1];
  const g=group(actorLayer),tint=[0xffcd69,0x63edfa,0xd5a2ff][phase-1];
  g.position.set(x,0,z);
  ring(g,tint,0,.06,0,1.65);ring(g,tint,0,.09,0,1.4);
  const rotor=group(g);
  const crystal=mesh(rotor,"oct",tint,0,0,0,.48,1.24,.48,true);
  const halo=ring(rotor,tint,0,0,0,.78);halo.rotation.x=.52;
  const inner=ring(rotor,0xfff4db,0,0,0,.68);inner.rotation.x=-.52;
  for(let i=0;i<4;i++)mesh(rotor,"oct",tint,Math.cos(i*tau/4)*.97,0,Math.sin(i*tau/4)*.97,.14,.37,.14,true);
  const label=document.createElement("div");
  label.className="objective-marker shrine-marker";
  $("objective-markers").append(label);
  const a=h.altar={x,z,g,phase,rotor,crystal,tint,label,time:15,held:0,task:["원 안으로 이동","원 안에서 대시","원 안에서 1초 유지"][phase-1]};
  a.marker={kind:"altar",nodes:[a]};
  announce("별 제단 · "+a.task,2.1);
}
function altarStep(dt){
  const h=run.hero,p=run.player,a=h.altar;
  if(!a){
    if(h.pendingPhase&&run.boss?.hp>0){
      const next=h.pendingPhase;
      h.pendingPhase=next<run.boss.phase?next+1:0;
      spawnAltar(next);
    }
    return;
  }
  a.time-=dt;
  if(a.time<=0){removeAltar();announce("제단의 빛이 사라졌다",1.4);return}
  a.rotor.position.y=1.2+Math.sin(run.clock*3)*.14;
  a.rotor.rotation.y+=dt*1.8;a.crystal.rotation.z=Math.sin(run.clock*2)*.23;
  if(dist(p,a)>1.65){a.held=0;return}
  if(a.phase===2&&p.dashTime<=0)return;
  if(a.phase===3&&(a.held+=dt)<1)return;
  removeAltar();h.seals++;
  clearEnemyFire();
  interruptBoss(run.boss,3);
  run.boss.stun=run.boss.exposureDuration=3.5;
  gainSpirit(30);p.pulse=0;
  burst(a.x,1.2,a.z,a.tint,28);waveEffect(a.x,a.z,14,a.tint,.64);
  tracer(a.x,1.2,a.z,run.boss.x,guardianCoreHeight(run.boss),run.boss.z,a.tint,.45,.09);
  sound(325,.53,.12,"triangle",2.6);
  announce("제단 "+h.seals+"/3 · 약점 노출 · 기술 준비",1.9);
}
function restoreHero(data,integer){
  const xp=integer(data.xp,Number.MAX_SAFE_INTEGER/4);
  let budget=1+Math.floor(Math.sqrt(xp/140));
  const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const inventory=array(6,i=>integer(data.inventory?.[i],3));
  return {paths:array(3,i=>integer(data.paths?.[i],1)),sky:array(3,i=>data.sky?.[i]===true),job:integer(data.job,3),ranks:array(3,i=>{
    const spent=integer(data.ranks?.[i],Math.min(3,budget));budget-=spent;return spent;
  }),inventory,gear:array(3,i=>{
    const id=integer(data.gear?.[i],6);return inventory[id-1]&&Math.ceil(id/2)===i+1?id:0;
  }),history:array(3,i=>integer(data.history?.[i],2))};
}
function spare(){return Math.min(level(),9)-profile.ranks.reduce((a,b)=>a+b,0)}
function emblem(j){
  return '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="'+orders[j][5]+'"/></svg>';
}
function equipped(id){return profile.gear.includes(id)}
function gearText(id,tier=profile.inventory[id-1]){
  const [name,detail]=keepsakes[Math.floor((id-1)/2)][(id-1)%2];
  return '<b>'+["","희귀","영웅","전설"][tier]+' · '+name+'</b><small>'+detail+' · 기술 위력 +'+tier*4+'%</small>';
}
function constellation(){
  const xp=profile.xp-140*(level()-1)**2,need=140*(level()*2-1);
  return '<div class="stars"><div>Lv. '+level()+'　'+xp+' / '+need+' XP <b>성장점 '+spare()+'</b></div><progress max="'+need+'" value="'+xp+'"></progress>'+
    branches.map(([name,detail],i)=>'<button data-grow="'+i+'" '+(!spare()||profile.ranks[i]>=3?'disabled':'')+'>'+name+' '+profile.ranks[i]+'/3<small>'+detail+'</small></button>').join("")+'</div>';
}
function bindStars(root,refresh){
  root.querySelectorAll('[data-grow]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.grow;if(!spare()||profile.ranks[i]>=3)return;
    profile.ranks[i]++;save();refresh();
  });
}
function heroPanel(root){
  root.innerHTML='<div class="panel-head"><h2>계승자의 서약</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="saga"><div class="eyebrow">01　직업 선택 · 캠페인 전용</div>'+
  orders.map(([name,skill,desc,trait,tint],i)=>'<button class="crest" style="--glow:#'+tint.toString(16)+'" data-job="'+(i+1)+'" aria-pressed="'+(profile.job===i+1)+'">'+emblem(i)+'<span>'+name+'　<b>'+paths[i][profile.paths[i]][0]+'</b><small>'+trait+'</small></span></button>').join("")+
  pathMenu()+talentCard()+constellation()+'<div class="actions"><button class="primary" id="journey" '+(!profile.job?'disabled':'')+'>여정 계속 ↗</button><button id="refund">성장점 초기화</button></div><p>각성 · 처치, 임무, 기술, 보스 명중으로 충전</p>'+atlas()+'<h3>보물함 · 직업 간 공유</h3>'+
  (profile.inventory.some(Boolean)?profile.inventory.map((n,i)=>n?'<button class="gem" data-gem="'+(i+1)+'" aria-pressed="'+equipped(i+1)+'">'+(equipped(i+1)?'◆ 장착 중　':'◇ 교체　')+gearText(i+1)+'</button>':'').join(""):'<small>각 교전 후 인장, 방어구, 펜던트를 하나씩 선택해. 다음 지역에서는 같은 장비도 더 강해져.</small>')+'</div>';
  const refresh=()=>renderHome("hero");
  root.querySelectorAll("[data-path]").forEach(b=>b.onclick=()=>{
    profile.paths[profile.job-1]=+b.dataset.path;save();refresh();
  });
  root.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{profile.job=+b.dataset.job;save();refresh()});
  root.querySelectorAll('[data-gem]').forEach(b=>b.onclick=()=>{const id=+b.dataset.gem;profile.gear[Math.floor((id-1)/2)]=id;save();refresh()});
  bindStars(root,refresh);
  $("refund").onclick=()=>{profile.ranks.fill(0);save();refresh()};
  if(vaultChoice!==null)$("journey").textContent=vaults[vaultChoice][0]+" 입장 ↗";
  $("journey").onclick=()=>{
    if(vaultChoice===null)return renderHome("deploy");
    mode="dungeon";requestStart(vaultChoice);
  };
}
let questRoute=1;
function chapterCouncil(index,elite=false){
  const root=$("panel"),f=fates[index],past=profile.history[index-1];
  root.innerHTML='<div class="panel-head"><h2>'+f[0]+'</h2><button id="mapBack">지도</button></div><div class="saga"><div class="operation-art"></div><div class="eyebrow">CH. 0'+(index+1)+'　'+chapters[index].area+(elite?' · 정예':'')+'</div>'+
    (past?'<p>'+fates[index-1][past+4]+'</p>':'')+'<h3>'+f[1]+'</h3><p>“'+f[2]+'”</p>'+
    [1,2].map(r=>'<button class="gem" data-route="'+r+'"><b>'+f[2+r]+' ↗</b><small>'+(r===1?'기억 조각 2개 회수 · 이후 5초마다 체력 6 회복':'동력 장치 2개 파괴 · 이후 보스 체력 20% 감소')+'</small></button>').join("")+
    '<small>부가 의뢰 · 직업 기술 3회 사용 시 합금 50과 경험치 100</small><div class="const-reward">✦ '+constellations[index][0]+' · '+(profile.sky[index]?'개방 완료':'제단 2개 활성화 후 승리')+'<small>'+constellations[index][1]+'</small></div></div>';
  root.scrollTop=0;
  $("mapBack").onclick=()=>renderHome("deploy");
  root.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{questRoute=+b.dataset.route;requestStart(index,elite)});
}
function camp(){
  const root=$("modalbody"),slot=run.wave-1,r=run.hero.route;
  root.innerHTML='<div class="saga"><div class="eyebrow">'+fates[run.index][2+r]+'　/　0'+run.wave+'</div><h2>'+['인장 선택','방어구 선택','펜던트 선택'][slot]+'</h2><p>'+[
    r===1?'구조 신호 확보 · 5초마다 체력 6 회복':'동력 차단 완료 · 보스 최대 체력 −20%',
    '전열 재정비 · 체력 30% 회복',
    '다음 상대 · '+chapters[run.index].boss][slot]+'</p>'+constellation()+
    '<small>선택 즉시 영구 소장 · 자동 장착 · 기존 등급 유지</small>'+
    [slot*2+1,slot*2+2].map((id,i)=>'<button class="gem" data-loot="'+id+'">'+gearText(id,Math.max(run.index+1,profile.inventory[id-1]))+'<small>이번 작전 추가 효과 · '+fieldMods[(slot+i)%3].desc+'</small></button>').join("")+'</div>';
  bindStars(root,camp);
  root.querySelectorAll("[data-loot]").forEach((b,i)=>b.onclick=()=>{
    if(screen!=="upgrade"||run.wave!==slot+1)return;
    const id=+b.dataset.loot;
    profile.gear[slot]=id;profile.inventory[id-1]=Math.max(profile.inventory[id-1],run.index+1);save();
    equipAugment(fieldMods[(slot+i)%3].key);
  });
}

function gainSpirit(value){
  if(run.hero)run.hero.spirit=Math.min(100,run.hero.spirit+value);
}
// Q, E and their field effects share the selected specialization.
const arts=[
 ["쇄도","적진을 가르는 근접 강타 · 대시 즉시 충전","홍련 참격","교차 참격 · 7초간 대시 연속 충전",0xff582f,104],
 ["성벽","적 탄환 제거 · 5초간 피해 60% 감소","불멸의 요새","전장 정화 · 완전 회복 · 9초 방어",0xffd270,173],
 ["뇌격","최대 5명 연쇄 타격 · 행동 지연","폭풍 심판","전장 전체에 고위력 낙뢰",0x4ceaff,630],
 ["전류 장막","주변 방전 · 재장전 · 각성 +12","자기 폭풍","탄막 제거 · 8초간 전자기 파동",0x99ff68,283],
 ["쌍성","두 정령이 6초간 교대로 공격","쌍월식","9초간 고속 공격 · 즉시 협공",0xc697ff,425],
 ["별의 샘","체력 24 회복 · 수호 정령 소환","은하의 품","체력 재생 · 10초간 정령과 보호막",0xff9ddb,748]
];
function spec(){return (profile.job-1)*2+profile.paths[profile.job-1]}
function art(){return arts[spec()]}
function talentCard(){
  if(!profile.job)return "";
  const [q,desc,e,ult,tint]=art();
  return '<div class="talent-card" style="--ink:#'+tint.toString(16)+'"><div><b>Q　'+q+'</b><small>'+desc+'</small></div><div><b>E　'+e+'</b><small>'+ult+'</small></div></div>';
}
function spellGlyph(id,ultimate,target){
  const [,,,,ink,hz]=arts[id],p=run.player;
  const g=group(effectLayer),radius=ultimate?2.6:1.65;
  g.position.set(target.x,target===run.boss?guardianCoreHeight(target):1.16,target.z);
  g.rotation.y=Math.atan2(p.x-target.x,p.z-target.z);
  const count=ultimate?8:4;
  aura(g,ink,0,0,.52,ultimate?5:3);
  for(let i=0;i<count;i++){
    const a=i*tau/count,x=Math.cos(a),y=Math.sin(a);
    let m;
    if(id===0){
      m=mesh(g,"oct",i%2?ink:0xffdb95,x*.7,y*.7,0,.105,3.6,.09,true);
      m.rotation.z=(i%2?1:-1)*.82;
    }else if(id===1){
      m=mesh(g,"shell",i%2?ink:0xffefb0,x*1.3,0,y*1.3,.58,1.75,.09,true);
      m.rotation.y=Math.PI/2-a;
    }else if(id===2){
      const dx=x*(ultimate?2:1),dz=y*1.4;
      tracer(target.x+dx,7,target.z+dz,target.x+dx*.6,3,target.z+dz*.4,ink,.38,.08);
      tracer(target.x+dx*.6,3,target.z+dz*.4,target.x,1,target.z,0xd6fbff,.32,.05);
      m=mesh(g,"oct",ink,x,y,0,.11,1.55,.11,true);m.rotation.z=a-1.57;
    }else if(id===3){
      m=ring(g,ink,0,(i-count/2)*.32,0,1.45-Math.abs(i-count/2)*.18);
    }else if(id===4){
      m=mesh(g,"oct",i%2?ink:0xfdeaff,x*1.35,y*.65,y,.28,.68,.28,true);m.rotation.z=a;
    }else{
      m=mesh(g,"oct",i%2?ink:0xffebf8,x*.85,y*.85,0,.42,1.21,.1,true);m.rotation.z=a-1.57;
    }
  }
  if(ultimate||id===4){
    const halo=ring(g,ink,0,0,0,1.5);halo.rotation.x=id===1?1.57:.34;
    if(id===4)ring(g,0xffeafa,0,0,0,1.32).rotation.x=-.54;
  }
  if(ultimate){
    const flare=$("artFlash");
    flare.style.setProperty("--art","#"+ink.toString(16));
    flare.dataset.art=id;
    flare.textContent=paths[profile.job-1][id%2][0]+"　✦　"+art()[2];
    show("artFlash",true);run.hero.flashTime=1.45;
  }
  const life=ultimate?1.1:.6;
  run.hero.glyphs.push({g,id,total:life,life,ultimate});
  waveEffect(target.x,target.z,radius*2,ink,life);
  burst(target.x,g.position.y,target.z,ink,ultimate?30:12);
  sound(hz,life,.1,["sawtooth","triangle","square","sine","triangle","sine"][id],id%2?2.1:.33);
  if(ultimate)sound(hz*.51,1,.115,"triangle",id%2?.45:2.4);
}
function updateGlyphs(dt){
  if(run.hero.flashTime>0){
    run.hero.flashTime-=dt;
    if(run.hero.flashTime<=0)show("artFlash",false);
  }
  const list=run.hero.glyphs;
  for(let i=list.length-1;i>=0;i--){
    const f=list[i];f.life-=dt;
    if(f.life<=0){effectLayer.remove(f.g);list.splice(i,1);continue}
    const t=1-f.life/f.total;
    const s=(f.ultimate?1.55:1)*Math.min(1,t*6,(1-t)*3);
    f.g.scale.setScalar(s);
    if(f.ultimate&&!reduceMotion.matches){
      if(f.id===0)f.g.scale.x*=1+t*1.7;
      if(f.id===1)f.g.scale.y*=1+Math.sin(t*Math.PI);
      if(f.id===2)f.g.position.y+=dt*(t<.35?4:-2);
      if(f.id===3)f.g.scale.x*=1+.3*Math.sin(t*16);
      if(f.id===4)f.g.rotation.z=t*3.14;
      if(f.id===5)f.g.scale.y*=1+t*.7;
    }
    if(!reduceMotion.matches){
      if([1,3,4].includes(f.id))f.g.rotation.y+=dt*4;
      else f.g.rotation.z+=dt*(f.id===0?1:2);
      f.g.position.y+=dt*(f.id===5?1.4:.32);
    }
  }
}
let armEnabled=false,armModel;
function armOn(){return !!run?.arm&&run.player.slot===0&&pvpAccess.allowed&&!duel}
function makeArm(){
  const root=new T.Group(),hand=group(root),ink=0x140f1b,skin=0xc87b62;
  const joint=new T.Vector3(),axis=new T.Vector3(0,1,0);
  function segment(parent,a,b,r,tone,flat=1){
    const v=new T.Vector3(...a),w=new T.Vector3(...b),mid=joint.addVectors(v,w).multiplyScalar(.5);
    const part=mesh(parent,"post",tone,mid.x,mid.y,mid.z,r*2,v.distanceTo(w),r*2*flat,tone!==skin);
    part.quaternion.setFromUnitVectors(axis,w.sub(v).normalize());return part;
  }
  function line(points,width=.003,tone=ink){
    for(let i=1;i<points.length;i++)segment(hand,points[i-1],points[i],width,tone);
  }
  // Wrist to elbow, with tapered ink bands wrapping the forearm.
  for(const [z,end,r,c] of [[.02,.105,.054,skin],[.105,.118,.055,ink],[.118,.136,.056,skin],[.136,.16,.058,ink],[.16,.30,.062,skin],[.30,.313,.063,ink],[.313,.56,.067,skin]]){
    segment(root,[0,0,z],[0,0,end],r,c,.86);
  }
  mesh(hand,"hull",skin,0,0,-.039,.123,.086,.205,false);
  for(const side of [-1,1]){
    line([[side*.011,.037,.015],[side*.04,.039,-.042],[side*.018,.041,-.095]],.005);
    line([[side*.043,.036,-.053],[side*.054,.028,-.083]],.0035);
    line([[side*.02,.047,.046],[side*.031,.046,.10]],.004);
    line([[side*.011,.056,.17],[side*.032,.051,.24],[side*.018,.059,.295]],.004);
    line([[side*.033,.042,.172],[side*.044,.043,.224]],.002);
  }
  line([[0,.05,-.016],[0,.053,-.087]],.005);
  line([[-.014,.051,-.05],[0,.053,-.069],[.014,.051,-.05],[0,.053,-.031],[-.014,.051,-.05]],.003);
  line([[-.014,.045,-.041],[0,.046,-.064],[.014,.045,-.041],[0,.044,-.023],[-.014,.045,-.041]],.0035);
  const fingers=[];
  for(let i=0;i<5;i++){
    const thumb=i===4,x=thumb?-.052:(i-1.5)*.030;
    const f=group(root);f.position.set(x,thumb?-.007:0,thumb?-.04:-.106);
    f.rotation.y=thumb?.94:-x*2.4;
    const len=[.103,.113,.103,.082,.076][i],r=thumb?.018:.014;
    let a=[0,0,0];
    for(let j=0;j<3;j++){
      const b=[0,-j*j*.005,-len*[.43,.74,1][j]];
      segment(f,a,b,r-j*.0012,skin);
      mesh(f,"hull",skin,...b,(r-j*.0012)*1.8,(r-j*.0012)*1.8,(r-j*.0012)*1.8,false);
      a=b;
    }
    segment(f,[0,0,-len*.17],[0,0,-len*.29],r+.001,ink);
    segment(f,[0,-.009,-len*.85],[0,-.016,-len],.007,0x3a1423);
    segment(f,[0,.014,-len*.31],[0,.014,-len*.46],.0017,ink);
    fingers.push(f);
  }
  const glow=group(root);
  segment(glow,[0,.054,-.039],[0,.054,-.062],.003,0xff2929);
  for(const side of [-1,1])segment(glow,[side*.012,.049,.165],[side*.028,.048,.294],.0028,0xff3434);
  combineRigidMeshes(root);
  return {root,fingers,glow};
}
function poseArm(p){
  const active=armOn();
  held.visible=!active;
  if(!run.arm)return;
  const {root,fingers,glow}=run.arm;
  root.visible=active;
  if(!active)return;
  const swing=Math.sin(Math.PI*clamp(p.shot/.33,0,1)),casting=run.domain>0;
  root.position.set(Math.min(.176,viewCamera.aspect*.115)-swing*.11,-.115+swing*.055,-.45);
  root.rotation.set(.51+swing*.35,.36+swing*.45,-.09-swing*.91);
  fingers.forEach((f,i)=>f.rotation.x=(i===4?-.28:i<2||casting?.22:-.84)+swing*.31);
  glow.visible=casting||swing>.08;
}
function inkCut(target,ray){
  const p=run.player,point=target?new T.Vector3(target.x,target===run.boss?guardianCoreHeight(target):1,target.z):eye().addScaledVector(ray,6);
  const d=run.domain>0?2.6:1.7,s=run.slant=-run.slant;
  const x=Math.cos(input.yaw)*d,z=Math.sin(input.yaw)*d;
  for(const [offset,color,width,life] of [[0,0x130719,.155,.22],[.02,0xff162b,.096,.19],[.046,0xffefdc,.032,.145],[-.24,0xe92f45,.022,.16]]){
    const y=point.y+offset;
    tracer(point.x-x,y-s*d*.62,point.z-z,point.x+x,y+s*d*.62,point.z+z,color,life,width);
  }
  burst(point.x,point.y,point.z,0xff3442,10);
}
function cut(aim){
  const p=run.player;
  p.shot=.33;
  const hit=shootTrace(eye(),aim.direction,31);
  inkCut(hit.enemy,aim.direction);
  sound(890,.15,.1,"sawtooth",.07);
  if(hit.enemy){
    const e=hit.enemy,value=(e===run.boss?e.max*.024:235)*(hit.weak?1.4:1);
    if(e===run.boss)interruptBoss(e,1);
    damage(e,value,hit.weak);gainSpirit(13);p.hitConfirm=.16;
    showImpact(e,Math.round(value),hit.weak,false);
  }
  return true;
}
function domainStep(dt){
  if(!run.domain)return;
  run.domain=Math.max(0,run.domain-dt);
  if(!run.domain||run.between){
    run.domain=0;show("inkSky",false);return;
  }
  if((run.slashAt-=dt)>0)return;
  run.slashAt=.42;
  const p=run.player;
  waveEffect(p.x,p.z,16,0xff263d,.55);
  for(const e of living().slice(0,4)){
    inkCut(e);damage(e,e===run.boss?e.max*.019:126);
  }
  sound(245,.19,.064,"triangle",.18);
}
function awaken(){
  const h=run?.hero;
  if(!h||entryPending||screen!=="play"||!run.ready||run.between||h.spirit<100||run.boss?.arrival)return;
  const p=run.player,id=spec(),pack=living();
  if(!pack.length)return;
  if(armOn()){
    if(run.domain>0)return;
    h.spirit=0;run.domain=6;run.slashAt=0;
    clearEnemyFire();interruptBoss(run.boss,3);
    show("inkSky",true);announce("영역전개 · 적월의 결계",2);
    sound(78,1,.16,"triangle",.31);return;
  }
  h.spirit=0;
  spellGlyph(id,true,pack[0]);interruptBoss(run.boss,3);
  if(id===0){h.fury=7;p.dash=0;h.guard=4}
  if(id===1){clearEnemyFire();h.guard=9;p.hp=p.maxHp}
  if(id===3){clearEnemyFire();h.storm=8;h.arc=0}
  if(id===4){h.eclipse=h.moon=9;h.next=0;h.twin=2}
  if(id===5){h.bloom=h.moon=10;h.guard=10;h.next=0}
  for(const e of pack){
    if(e===run.boss)e.stun=e.exposureDuration=Math.max(e.stun,3);
    else{e.wind=0;e.attack=3}
    heroStrike(e,[1.55,.85,1.95,.72,.96,.72][id],{x:e.x+.2,y:11,z:e.z},art()[4]);
  }
  announce("각성 · "+art()[2],1.7);
}
function spiritHud(){
  const h=run.hero;
  show("spirit",!!h);
  if(!h)return;
  const b=$("spirit"),t=Math.max(h.guard,h.moon,h.fury,h.storm,0);
  b.disabled=h.spirit<100||!!run.boss?.arrival||!!run.between;
  b.style.setProperty("--charge",h.spirit+"%");
  setLabel("spirit",(touch?"":"E · ")+(armOn()?(run.domain>0?"결계 "+Math.ceil(run.domain)+"초":"영역전개"):art()[2])+" "+Math.floor(h.spirit)+"%"+(t>0?"　"+(h.storm>0?"폭풍":h.fury>0?"쇄도":h.guard>0?"방어":"정령")+" "+Math.ceil(t)+"초":""));
}
function heroStrike(enemy,scale,origin,shade){
  const p=run.player,boss=enemy===run.boss;
  const y=boss?guardianCoreHeight(enemy):1;
  const bonus=profile.raids[1]*.04+profile.gear.reduce((sum,id)=>sum+(id?profile.inventory[id-1]*.04:0),0);
  const base=130+level()*9+profile.pulse*22+run.augments.pulse*28;
  const hit=((boss?enemy.max*.071:0)+base)*scale*(1+bonus+profile.ranks[0]*.12+(equipped(1)?.15:0));
  tracer(origin.x,origin.y??1.3,origin.z,enemy.x,y,enemy.z,shade,.21,.052);
  waveEffect(enemy.x,enemy.z,1.7,shade,.31);
  const remaining=enemy.hp;
  damage(enemy,hit);
  showImpact(enemy,Math.round(Math.min(hit,remaining)),true,false);
  p.hitConfirm=.16;
}
function living(){
  return targets().filter(e=>e.hp>0&&!e.kind).sort((a,b)=>dist(a,run.player)-dist(b,run.player));
}
function invoke(){
  const h=run.hero,p=run.player,j=profile.job,id=spec(),shade=art()[4];
  const foes=living();
  if(run.between||!foes.length)return;
  if(j===1&&!run.boss?.cast&&dist(foes[0],p)>9){announce(art()[0]+" · 적에게 9m 이내로 접근해",1.4);return}
  p.pulse=Math.max(j===3?6:2.8,(j===3?9:7)-profile.pulse*.65-run.augments.pulse*.8-profile.ranks[1]*.4-(equipped(2)?.9:0));
  p.hp=Math.min(p.maxHp,p.hp+10*profile.ranks[2]);
  h.boost=4;
  waveEffect(p.x,p.z,j===1?9:5,shade,.48);
  spellGlyph(id,false,foes[0]);
  const breaking=!!run.boss?.cast;interruptBoss(run.boss,3);
  if(id===0)p.dash=0;
  if(id===1)clearEnemyFire();
  if(id===3){p.mag[p.slot]=weapons[p.slot].ammo;p.reload=0;gainSpirit(12)}
  if(id===4)h.twin=2;
  if(id===5)p.hp=Math.min(p.maxHp,p.hp+24);
  if(j===3){h.moon=Math.max(h.moon,6);h.next=0}
  else{
    if(j===1)h.guard=Math.max(h.guard,id===0?2:5);
    let origin=p;
    for(const e of j===1?foes.filter(e=>breaking||dist(e,p)<=9):foes.slice(0,5)){
      if(e===run.boss)e.stun=e.exposureDuration=Math.max(e.stun,j===1?2.4:1.8);
      else{e.wind=0;e.attack=j===1?1.1:2.5}
      heroStrike(e,[1.46,1,1.14,.88][id],origin,shade);
      if(j===2)origin=e;
    }
  }
  h.casts++;gainSpirit(profile.raids.every(Boolean)?19:14);
  if(h.casts===3){bank(50,100);announce("의뢰 달성 · 합금 +50　XP +100",2)}
  else if(run.boss?.stun!==3.6)announce(art()[0]+" · "+paths[j-1][id%2][0],1.1);
}
function heroStep(dt){
  const h=run.hero,p=run.player;
  updateGlyphs(dt);
  if(h.fury>0){h.fury-=dt;p.dash=Math.min(.48,p.dash)}
  if(h.bloom>0){h.bloom-=dt;p.hp=Math.min(p.maxHp,p.hp+dt*8)}
  if(h.storm>0){
    h.storm-=dt;h.arc-=dt;
    if(h.arc<=0){
      h.arc=1;
      for(const e of living().slice(0,3))heroStrike(e,.165,p,arts[3][4]);
      waveEffect(p.x,p.z,10,arts[3][4],.45);
    }
  }
  if(h.altar||h.pendingPhase)altarStep(dt);
  if(h.bash){
    if(p.dashTime<=0)h.bash=false;
    else{
      const e=living()[0];
      if(e&&dist(p,e)<3.4){
        h.bash=false;
        heroStrike(e,.48,p,orders[0][4]);
      }
    }
  }
  h.eclipse-=dt;h.guard-=dt;h.retaliate-=dt;h.boost-=dt;
  if(run.wave>1&&h.route===1&&(h.regen-=dt)<=0){
    h.regen=5;p.hp=Math.min(p.maxHp,p.hp+6);
    if(p.hp<p.maxHp)burst(p.x,1,p.z,color.aqua,4);
  }
  if(h.moon>0&&!run.between){
    h.moon-=dt;
    if((h.next-=dt)<=0){
      h.next=h.twin>0?.13:h.eclipse>0?.37:.65;
      if(h.twin>0)h.twin--;
      const e=living()[0];
      if(!e)return;
      const t=run.clock*3+(spec()===4&&(h.side=!h.side)?Math.PI:0),orb={x:p.x+Math.cos(t)*1.3,y:1.9,z:p.z+Math.sin(t)*1.3};
      burst(orb.x,orb.y,orb.z,art()[4],6);
      heroStrike(e,.155,orb,art()[4]);
      p.hp=Math.min(p.maxHp,p.hp+3);
    }
  }
}
function epilogue(){
  const i=run.index,r=run.hero.route;
  return '<p class="loot">'+fates[i][r+4]+'</p>'+(i===2?'<h3>결말 · '+(profile.history.filter(x=>x===1).length>=2?'모두가 돌아온 아침':'침묵의 새벽')+'</h3>':'');
}
const vaults=[
 ["해저 성채","파도","투구","받는 피해",0x49e4ff,0x092942],
 ["황혼 회랑","노을","장갑","기술 피해",0xffad4d,0x402033],
 ["무월 심연","흑월","장화","총기 피해",0xc1a4ff,0x201740]
];
const grades=["미획득","희귀","영웅","전설","신화"];
function statValue(slot,n){
  return n*[2,4,4][slot];
}
function lootLine(i,n){
  const item=vaults[i];
  return '<b>'+grades[n]+' · '+item[1]+'의 '+item[2]+'</b><small>'+item[3]+' '+(i===0?"−":"+")+statValue(i,n)+'%</small>';
}
let vaultChoice=null;
const curses=["밀물 · 파도 사이로 회피","황혼 · 십자 열선 회피","중력 붕괴 · 낙하 지점 이탈"];
function vaultStep(dt){
  if(!run.vault||run.boss||run.between||!run.combatants.length)return;
  run.curseTime=(run.curseTime??5)-dt;
  if(run.curseTime>0)return;
  run.curseTime=8;
  const p=run.player,i=run.index;
  announce(curses[i],1.45);
  if(i===0){
    for(let j=0;j<3;j++)hazard("line",0,p.z+3-j*3,.88,1.4+j*.65,14,Math.PI/2,36);
  }else if(i===1){
    for(const angle of [0,Math.PI/2])hazard("line",p.x,p.z,1.22,1.55,18,angle);
  }else{
    for(const j of [0,1,-1])hazard("disk",p.x+3.2*j,p.z+Math.abs(j)*2,2,1.25+Math.abs(j)*.48,22);
  }
}
function vaultPanel(root){
  root.innerHTML='<div class="panel-head"><h2>균열 던전</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="saga"><div class="eyebrow">반복 탐험　/　별가루 '+profile.dust+'</div><p>두 구역을 돌파하고 수문장을 처치해. 각 구역에서 해당 던전의 장비를 한 번씩 얻어.</p>'+
  vaults.map(([title,set,item,stat,tint],i)=>{
    const n=profile.raids[i],cost=4*(n+1),open=profile.cleared>=i;
    return '<div class="vault" style="--ink:#'+tint.toString(16)+'">'+emblem(i)+'<div><h3>'+title+'　<small>완료 '+profile.runs[i]+'회</small></h3>'+
      (n?lootLine(i,n):'<small>'+set+'의 '+item+' · '+stat+'</small>')+
      '<small>'+curses[i]+'</small><div class="actions"><button data-vault="'+i+'" '+(open?'':'disabled')+'>'+(open?profile.job?'입장 ↗':'직업 선택':i+'장 완료 필요')+'</button>'+
      (n&&n<4?'<button data-temper="'+i+'" '+(profile.dust<cost?'disabled':'')+'>승급 · '+cost+' 가루</button>':'')+'</div></div></div>';
  }).join("")+'<small>최고 등급 자동 장착 · 중복과 교체된 장비는 별가루로 분해<br>보스 보상 영웅 이상 · 신화 확률 10% · 세 부위 수집 시 기술로 각성 +5</small></div>';
  root.querySelectorAll("[data-vault]").forEach(b=>b.onclick=()=>{
    if(!profile.job){vaultChoice=+b.dataset.vault;renderHome("hero");return}
    mode="dungeon";requestStart(+b.dataset.vault);
  });
  root.querySelectorAll("[data-temper]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.temper,n=profile.raids[i],cost=(n+1)*4;
    if(!n||n>=4||profile.dust<cost)return;
    profile.dust-=cost;profile.raids[i]++;save();vaultPanel(root);
    root.querySelector("[data-panel-back]").onclick=()=>renderHome("");
  });
}
function dropLoot(boss){
  const i=run.index,roll=Math.random();
  const n=boss?(roll<.1?4:roll<.45?3:2):(roll<.04?3:roll<.28?2:1);
  const old=profile.raids[i],dust=Math.min(old,n);
  profile.raids[i]=Math.max(old,n);profile.dust+=dust;
  if(boss)profile.runs[i]++;
  save();
  return '<div class="drop tier'+n+'">'+lootLine(i,n)+'<small>'+(n>old?'새 장비 장착':'기존 장비 유지')+(dust?' · 별가루 +'+dust:'')+'</small></div>';
}
function vaultBreak(){
  const root=$("modalbody");
  root.innerHTML='<div class="saga"><div class="eyebrow">'+vaults[run.index][0]+' · '+run.wave+'구역 돌파</div><h2>균열의 보물</h2>'+dropLoot(false)+'<p>'+(run.wave===1?'다음 구역 · 의무병 호위대':'최종 구역 · '+vaults[run.index][1]+'의 수문장')+'</p><small>이번 탐험에 적용할 축복 선택</small>'+
    fieldMods.map(m=>'<button class="gem" data-blessing="'+m.key+'">'+m.name+'<small>'+m.desc+'</small></button>').join("")+'</div>';
  root.querySelectorAll("[data-blessing]").forEach(b=>b.onclick=()=>equipAugment(b.dataset.blessing));
}
function vaultEnd(victory){
  if(screen!=="play")return;
  screen="result";releaseLook();clearInput();
  const i=run.index;
  if(victory)bank(100+50*i,150+60*i);
  $("modalbody").innerHTML='<div class="saga"><div class="eyebrow">'+vaults[i][0]+'</div><h2>'+(victory?'균열 봉인 성공':'탐험 종료')+'</h2>'+
    (victory?dropLoot(true):'<p>이미 획득한 전리품은 보관했어.</p>')+
    '<p>처치 '+run.kills+' · 보유 별가루 '+profile.dust+'</p><div class="actions"><button class="primary" id="again">재도전</button><button id="vaultBack">던전 장비</button></div></div>';
  setModal(true);$("again").onclick=()=>requestStart(i);$("vaultBack").onclick=()=>enterHome("vault");
}
function vaultScenery(i){
  const [,,,,tint,sky]=vaults[i];
  scene.fog.color.setHex(sky);scene.fog.density=.038;
  arena.sky.material.uniforms.horizon.value.setHex(sky);arena.sky.material.uniforms.vault.value=1;
  skyLight.color.setHex(tint);skyLight.intensity=1.12;
  artLight.color.setHex(0xb8caff);artLight.intensity=1.58;
  dawnLight.color.setHex(tint);dawnLight.intensity=1.4;
  const hall=group(actorLayer);
  for(const s of [-1,1]){
    for(const x of [-12,-6,6,12]){
      const height=6+Math.abs(x)/4;
      mesh(hall,"mast",0x475374,x,height/2,s*11.9,1.5,height,1.5);
      mesh(hall,"oct",tint,x,height+.8,s*11.9,.65,1.9,.65,true);
      for(const y of [.5,height-1])ring(hall,tint,x,y,s*11.9,.82);
    }
    box(hall,0x142132,0,5.9,s*12.4,30,.75,1);
    box(hall,tint,0,5.51,s*12.4,30,.07,1,true);
  }
  aura(hall,tint,0,3.4,-11.4,9);
  const gate=ring(hall,tint,0,3.5,-11.7,3.4);gate.rotation.x=0;
  ring(hall,tint,0,3.5,-11.7,3.15).rotation.x=0;
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    mesh(hall,"oct",tint,Math.cos(a)*3.4,3.5+Math.sin(a)*3.4,-11.7,.32,.82,.34,true).rotation.z=a-1.57;
  }
  combineRigidMeshes(hall);run.hall=hall;
}
function readProfile(saved) {
  const data=saved&&typeof saved==="object"?saved:{};
  const integer=(value,max)=>Number.isSafeInteger(value)?clamp(value,0,max):0;
  const record=values=>chapters.map((_,i)=>integer(values?.[i],86400)||null);
  const owned=market.map((_,i)=>i).filter(i=>i<2||Array.isArray(data.owned)&&data.owned.includes(i));
  const cleared=integer(data.cleared,chapters.length), distinctions={};
  for(let i=0;i<chapters.length;i++){
    const savedMedals=data.distinctions?.[i];
    if(Array.isArray(savedMedals)) distinctions[i]=medals.filter(medal=>savedMedals.includes(medal));
  }
  return {
    ...restoreHero(data,integer),
    raids:chapters.map((_,i)=>integer(data.raids?.[i],4)),runs:chapters.map((_,i)=>integer(data.runs?.[i],1e7)),dust:integer(data.dust,1e9),
    giftId:/^[A-F0-9]{12}$/.test(data.giftId)?data.giftId:"",receipts:Array.isArray(data.receipts)?data.receipts.filter(x=>/^[A-F0-9]{12}$/.test(x)):[],
    survival:integer(data.survival,1000000),rush:integer(data.rush,1000000),coins:integer(data.coins,1e12),owned,
    loadout:[0,1].map(i=>owned.includes(data.loadout?.[i])&&market[data.loadout[i]].slot===i?data.loadout[i]:i),
    cleared,distinctions,best:record(data.best),eliteBest:record(data.eliteBest),
    xp:integer(data.xp,Number.MAX_SAFE_INTEGER/4),credits:integer(data.credits,Number.MAX_SAFE_INTEGER/4),
    weapon:integer(data.weapon,5),armor:integer(data.armor,5),pulse:integer(data.pulse,5),
    talent:talents.some(perk=>perk.key===data.talent)?data.talent:"",
    relic:Number.isInteger(data.relic)&&data.relic>=0&&data.relic<cleared?data.relic:-1,
    economy:data.economy===true,muted:data.muted===true,autoAim:typeof data.autoAim==="boolean"?data.autoAim:null
  };
}
let profile=readProfile();
try {
  const raw=localStorage.getItem("eclipse-front-save-v1");
  if(raw) try { profile=readProfile(JSON.parse(raw)); } catch {}
} catch { persistenceAvailable=false; }
equipMarket();
input.auto=profile.autoAim??touch;
let savePending=false;
function flushReward(){
  if(savePending) save();
}
window.addEventListener("pagehide",flushReward);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) flushReward(); });
function save() {
  savePending=false;
  try { localStorage.setItem("eclipse-front-save-v1", JSON.stringify(profile)); persistenceAvailable=true; }
  catch { persistenceAvailable=false; }
  updateSaveStatus();
}
function updateSaveStatus(){
  show("save-status",!persistenceAvailable);
  if(!persistenceAvailable) $("save-status").textContent="이 브라우저에서는 진행 기록을 저장할 수 없어.";
}
const level = () => 1 + Math.floor(Math.sqrt(profile.xp / 140));
let audio;
let weaponNoise, weaponBus;
let shotBank=null;
function weaponAudio() {
  if(profile.muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if(audio.state==="suspended") audio.resume().catch(()=>{});
    if(!weaponBus){
      weaponBus=audio.createDynamicsCompressor();
      weaponBus.threshold.value=-16; weaponBus.knee.value=17;
      weaponBus.ratio.value=5; weaponBus.attack.value=.002; weaponBus.release.value=.093;
      weaponBus.connect(audio.destination);
      weaponNoise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.55),audio.sampleRate);
      const data=weaponNoise.getChannelData(0);
      let seed=1139907;
      for(let i=0;i<data.length;i++){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; data[i]=2*seed/4294967296-1; }
      if(touch) prepareShots();
    }
    return audio.currentTime;
  }catch{}
}
function noiseLayer(at,length,volume,filter,hz,endHz=hz,q=.8,context=audio,bus=weaponBus) {
  const source=context.createBufferSource(), frequency=context.createBiquadFilter(), gain=context.createGain();
  source.buffer=weaponNoise;
  frequency.type=filter; frequency.frequency.setValueAtTime(hz,at); frequency.frequency.exponentialRampToValueAtTime(endHz,at+length);
  frequency.Q.value=q;
  gain.gain.setValueAtTime(volume,at); gain.gain.exponentialRampToValueAtTime(.0002,at+length);
  source.connect(frequency).connect(gain).connect(bus);
  source.start(at,Math.random()*.22); source.stop(at+length);
}
function toneLayer(at,length,volume,hz,endHz,type="sine",context=audio,bus=weaponBus){
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=type;
  oscillator.frequency.setValueAtTime(hz,at); oscillator.frequency.exponentialRampToValueAtTime(endHz,at+length);
  gain.gain.setValueAtTime(volume,at); gain.gain.exponentialRampToValueAtTime(.0002,at+length);
  oscillator.connect(gain).connect(bus); oscillator.start(at); oscillator.stop(at+length);
}
// Render three noise variations per weapon once, keeping the compressor
// on the live bus. A phone can then fire with a single buffer source.
const shotSpan=.20;
async function prepareShots(){
  if(!window.OfflineAudioContext) return;
  try{
    const rate=audio.sampleRate;
    const offline=new OfflineAudioContext(1,Math.ceil(rate*shotSpan*6),rate);
    for(let i=0;i<6;i++) buildShot(i%2,i*shotSpan,offline,offline.destination);
    shotBank=await offline.startRendering();
  }catch{ /* Use live layers if offline rendering is unavailable. */ }
}
function gunshot(slot) {
  const at=weaponAudio(); if(at===undefined) return;
  if(shotBank){
    const source=audio.createBufferSource();
    source.buffer=shotBank;
    source.connect(weaponBus);
    source.start(at,(slot+2*Math.floor(Math.random()*3))*shotSpan,shotSpan-.002);
    return;
  }
  buildShot(slot,at,audio,weaponBus);
}
function buildShot(slot,at,context,bus){
  const noise=(time,len,vol,filter,hz,end,q)=>noiseLayer(time,len,vol,filter,hz,end,q,context,bus);
  const tone=(time,len,vol,hz,end,type)=>toneLayer(time,len,vol,hz,end,type,context,bus);
  if(slot===0){
    noise(at,.043,.45,"highpass",1600,770);
    noise(at+.002,.105,.47,"lowpass",570,104,1.17);
    tone(at,.089,.24,126,46,"triangle");
    noise(at+.026,.144,.21,"bandpass",515,215,.63);
    noise(at+.047,.026,.14,"bandpass",1820,1120,2.5);
  }else{
    noise(at,.029,.65,"highpass",2660,1360);
    noise(at+.001,.058,.36,"bandpass",757,330,1.1);
    tone(at,.048,.15,212,86,"triangle");
    noise(at+.023,.049,.22,"bandpass",3040,1550,2.7);
    tone(at+.054,.027,.047,2280,1460);
  }
}
function shotImpact(kind) {
  const minGap=kind==="core"?.095:.125;
  if(run.clock-(run.lastImpactSound??-Infinity)<minGap) return;
  const at=weaponAudio(); if(at===undefined) return;
  run.lastImpactSound=run.clock;
  if(kind==="core"){
    toneLayer(at,.094,.095,1420,1030,"sine");
    toneLayer(at+.016,.062,.05,2140,1560,"triangle");
    return;
  }
  if(kind==="armor"){
    noiseLayer(at,.065,.14,"bandpass",3400,1950,2.35);
    toneLayer(at,.043,.061,1870,890,"triangle");
    return;
  }
  noiseLayer(at,.047,.10,"bandpass",kind==="wall"?2250:905,420,1.3);
}
const reloadBeats=[
  [[.12,1050,.09],[.35,470,.19],[.68,770,.25],[.87,1540,.12]],
  [[.08,1910,.11],[.24,2070,.095],[.58,1130,.22],[.76,2740,.18]]
];
function reloadClick(slot,index,empty) {
  const at=weaponAudio(); if(at===undefined) return;
  const [,frequency,volume]=reloadBeats[slot][index];
  const release=index===reloadBeats[slot].length-1;
  noiseLayer(at,slot===0?.071:.046,volume,"bandpass",frequency,frequency*.62,2.2);
  toneLayer(at,.031,volume*.26,frequency*1.51,frequency*.79,slot===0?"triangle":"sine");
  if(index===2 || release&&empty) noiseLayer(at+.013,.043,volume*.85,"lowpass",slot===0?310:630,190);
}
function sound(freq, length, gain=.11, type="triangle", bend=.4) {
  if (profile.muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const now=audio.currentTime, o=audio.createOscillator(), g=audio.createGain();
    o.type=type;
    o.frequency.setValueAtTime(freq,now);
    o.frequency.exponentialRampToValueAtTime(freq*bend,now+length);
    g.gain.setValueAtTime(gain,now);
    g.gain.exponentialRampToValueAtTime(.001,now+length);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(now+length);
  } catch {}
}

const T = window.THREE;
let renderer, scene, camera, arena, actorLayer, effectLayer, skyLight, artLight, dawnLight;
let viewScene, viewCamera, held, gunRig;
let damageOverlay;
let frontPass=false;
let mobileRatio=1, frameMs=17, resolutionFrames=0, resolutionTime=0, fastFrames=0;
let missedRefreshes=0,slowWindows=0;
let graphicsLost=false, interruptedScreen=null;
let entryPending=false;
const warmedEncounters=new Set();
let run, screen = "home", homePanel = "", last = 0;
const color = { metal:0x273b45, dark:0x10191f, light:0x617d86, gold:0xffa452, aqua:0x6dfad7 };
const cache = new Map();
let metalGrain, panelGrain;
function grain(industrial) {
  const single=touch&&renderer?.capabilities?.isWebGL2;
  const side=renderer?.capabilities?.isWebGL2?192:128;
  const scale=128/side,channels=single?1:4,data=new Uint8Array(side*side*channels);
  let seed=128937;
  for(let y=0;y<side;y++) for(let x=0;x<side;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed>>>24;
    const brush=industrial?Math.sin(x*2.82+y*.13)*7:Math.sin(y*1.7+x*.023)*9;
    const scrape=(x*13+y*17)%223<3?27:0;
    const u=x*scale,v=y*scale;
    const edge=Math.floor(Math.min(x,y,side-1-x,side-1-y)*scale);
    const bolt=(Math.min(u,128-u)-10)**2+(Math.min(v,128-v)-10)**2;
    const milling=industrial?(edge===3||bolt<8?-58:edge===4||bolt<14?42:
      v>105&&v<110&&u>42&&u<85&&u%5<3?-52:0):
      (u>30&&u<104?(y%37===1?21:y%37===2?-17:0):0);
    const pit=industrial?((noise<12?-28:0)+9*Math.sin(u*.19+Math.sin(v*.21))+5*Math.sin(v*.32+u*.12)):0;
    const wear=industrial&&edge<3?((noise>88?34:-29)*(1-edge/3)):0;
    const shade=clamp(201+brush+(noise-128)*(industrial?.34:.24)+scrape+milling+pit+wear,145,255);
    const j=(y*side+x)*channels;
    data[j]=shade;
    if(!single){ data[j+1]=data[j+2]=shade; data[j+3]=255; }
  }
  const map=new T.DataTexture(data,side,side,single?T.RedFormat:T.RGBAFormat);
  map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipmapLinearFilter;
  // Supply the tiny, grayscale mip chain directly. Avoid starting a GPU
  // downsampling pass while the first combat programs are compiling.
  if(single){
    let src=data;
    for(let w=side;w>=1;w>>=1){
      map.mipmaps.push({data:src,width:w,height:w});
      if(w===1) break;
      if(w===3){
        src=Uint8Array.of(Math.round(src.reduce((sum,x)=>sum+x,0)/9));
        continue;
      }
      const dst=new Uint8Array(w*w/4);
      for(let y=0,k=0;y<w;y+=2) for(let x=0;x<w;x+=2){
        const i=y*w+x,j=i+w;
        dst[k++]=(src[i]+src[i+1]+src[j]+src[j+1]+2)>>2;
      }
      src=dst;
    }
  }
  map.generateMipmaps=!single; map.needsUpdate=true;
  return map;
}
function material(shade, glow=false) {
  const id=shade+":"+glow;
  if(!cache.has(id)){
    const style=glow?new T.MeshBasicMaterial({color:shade,toneMapped:false}):
      touch?new T.MeshLambertMaterial({color:shade}):new T.MeshStandardMaterial({color:shade,metalness:.57,roughness:.58});
    if(touch) style.userData.mobileBatch=glow?"emissive":"diffuse";
    cache.set(id,style);
  }
  return cache.get(id);
}
const geometries = {};
function smoothOrb(){
  const source=new T.IcosahedronGeometry(.6,1);
  if(!touch) return source;
  // These untextured round parts have smooth normals. They can share
  // vertices even across the original UV seam.
  const ids=new Map(),index=[],positions=[],normals=[],uvs=[];
  const {position,normal,uv}=source.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const key=x+","+y+","+z;
    if(!ids.has(key)){
      ids.set(key,ids.size);
      positions.push(x,y,z);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      uvs.push(uv.getX(i),uv.getY(i));
    }
    index.push(ids.get(key));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(index);
  return geometry;
}
function shellGeometry(){
  const points=[[1,.68],[.74,1],[-.74,1],[-1,.68],[-1,-.68],[-.74,-1],[.74,-1],[1,-.68]];
  const pos=[],uv=[],ids=[];
  for(const [y,r] of [[-.5,.86],[-.4,1],[.34,1],[.5,.84]]){
    for(const [x,z] of points){pos.push(x*r*.5,y,z*r*.5);uv.push(x*.5+.5,y+.5);}
  }
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(let k=0;k<24;k+=8)ids.push(k+i,k+i+8,k+j,k+j,k+i+8,k+j+8);
    if(i>0&&i<7)ids.push(0,i,j,24,24+j,24+i);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ids);geo.computeVertexNormals();return geo;
}
function shape(kind) {
  if (!geometries[kind]) {
    const makers = {
      shell:shellGeometry,hull:()=>new T.SphereGeometry(.56,10,6),mast:()=>new T.CylinderGeometry(.42,.5,1,16),
      box:()=>new T.BoxGeometry(1,1,1), oct:()=>new T.OctahedronGeometry(.65),
      sphere:smoothOrb, post:()=>new T.CylinderGeometry(.5,.5,1,12),
      ring:()=>new T.TorusGeometry(1,.025,touch?4:6,touch?42:72), disk:()=>new T.CircleGeometry(1,touch?32:48),
      floorEdge:()=>new T.RingGeometry(.975,1.025,48),
      floorStripe:()=>new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
      inlay:()=>new T.PlaneGeometry(1,1),
      bevel:()=>{
        const s=new T.Shape();
        s.moveTo(-.43,-.43); s.lineTo(.43,-.43); s.lineTo(.43,.43); s.lineTo(-.43,.43); s.closePath();
        const geo=new T.ExtrudeGeometry(s,{depth:.86,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:2,steps:1});
        geo.translate(0,0,-.43); return geo;
      }
    };
    geometries[kind]=makers[kind]();
  }
  return geometries[kind];
}
function mesh(parent, kind, shade, x,y,z, sx,sy,sz, glow=false) {
  const m = new T.Mesh(shape(kind),material(shade,glow));
  m.position.set(x,y,z); m.scale.set(sx,sy,sz); parent.add(m);
  return m;
}
const shell=(parent,...args)=>mesh(parent,"shell",...args);
const box=(parent,shade,x,y,z,sx,sy,sz,glow=false)=>mesh(parent,"box",shade,x,y,z,sx,sy,sz,glow);
// These illuminated strips are backed by opaque armor or a sight housing.
function inlay(parent,shade,x,y,z,w,h,d,lit=true){
  if(!touch) return box(parent,shade,x,y,z,w,h,d,lit);
  return mesh(parent,"inlay",shade,x,y,z+d*.5,w,h,1,lit);
}
function textured(shade, weapon) {
  const key=(weapon?"gun":"panel")+shade;
  if(!cache.has(key)){
    const map=weapon?(metalGrain ||=surfaces[2]):(panelGrain ||=surfaces[0]);
    const appearance=touch?(weapon?new T.MeshPhongMaterial({color:shade,map,specular:0x515b60,shininess:25}):
      new T.MeshLambertMaterial({color:shade,map})):new T.MeshStandardMaterial({
      color:shade,map,bumpMap:map,bumpScale:weapon?.008:.035,
      metalness:weapon?.64:.30,roughness:weapon?.39:.7,envMapIntensity:.74,
    });
    if(touch) appearance.userData.mobileBatch=weapon?"gun-grain":"panel-grain";
    cache.set(key,appearance);
  }
  return cache.get(key);
}
function ring(parent, shade, x,y,z, radius) {
  const m=mesh(parent,"ring",shade,x,y,z,radius,radius,radius,true);
  m.rotation.x=-Math.PI/2;
  return m;
}
function group(parent) { const g=new T.Group(); parent.add(g); return g; }
// CPU projection for browsers without a WebGL context. Use the same camera,
// collision volumes, actor positions and weapon timing as the WebGL match.
function canvasRenderer(canvas){
  const ctx=canvas.getContext("2d",{alpha:false,willReadFrequently:true});
  if(!ctx)throw Error("No canvas");
  const size=(w,h)=>{canvas.width=w;canvas.height=h};
  return {ctx,domElement:canvas,setDrawingBufferSize:size,setSize:size,
    getSize:v=>v.set(canvas.width,canvas.height),getPixelRatio:()=>1,capabilities:{},
    getContext:()=>({getParameter:()=>0,flush(){}})};
}
function fallbackSoldier(){
  if(cache.has("field-unit"))return cache.get("field-unit");
  const img=unitTexture.image;
  if(!img?.width)return null;
  const canvas=document.createElement("canvas");canvas.width=768;canvas.height=384;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(img,0,0,img.width,img.height/2,0,0,768,384);
  const frame=ctx.getImageData(0,0,768,384),pixels=frame.data;
  for(let i=0;i<pixels.length;i+=4){
    const paper=Math.min(pixels[i],pixels[i+1],pixels[i+2]);
    pixels[i+3]=Math.min(255,Math.max(0,(239-paper)*5));
  }
  ctx.putImageData(frame,0,0);cache.set("field-unit",canvas);
  return canvas;
}
function drawCanvasMatch(){
  const c=renderer.ctx,w=c.canvas.width,h=c.canvas.height,p=run.player;
  const f=h*.5*camera.projectionMatrix.elements[5];
  const eye=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);
  const project=v=>[w/2-f*v.x/v.z,h/2+f*v.y/v.z];
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,"#476980");sky.addColorStop(.55,"#efcfa2");sky.addColorStop(1,"#9c826a");
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Reuse wall and deck finishes across the projected panels.
  function surfaceTile(kind){
    const id="fallback-"+kind;
    if(cache.has(id))return cache.get(id);
    const tile=document.createElement("canvas");tile.width=tile.height=256;
    const t=tile.getContext("2d"),wall=kind===1;
    t.fillStyle=["#787470","#9c9483","#47595d"][kind];t.fillRect(0,0,256,256);
    t.globalAlpha=kind===2?.28:.68;t.drawImage(surfaces[kind].image,0,0,256,256);t.globalAlpha=1;
    if(wall){
      t.fillStyle="#283238";t.fillRect(11,27,234,104);
      for(let i=0;i<5;i++)for(let j=0;j<2;j++){
        const g=t.createLinearGradient(0,28,0,132);g.addColorStop(0,"#38464c");g.addColorStop(1,"#899ba0");
        t.fillStyle=(i===1||i===3)&&!j?"#e9be81":g;t.fillRect(16+i*46,32+j*49,41,44);
      }
      t.fillStyle="#293337";t.fillRect(3,130,250,6);t.fillRect(0,0,6,256);
      t.fillStyle="#606667";t.fillRect(4,0,5,256);t.fillRect(0,198,256,6);
      t.fillStyle="#24232555";t.fillRect(10,136,235,10);
      t.fillStyle="#e7d6b6";t.font="bold 40px monospace";t.fillText("04",185,186);
    }
    if(kind===2){
      for(let i=0;i<256;i+=22){
        t.fillStyle="#172c3566";t.fillRect(i,0,5,256);
        t.fillStyle="#e3e2d04a";t.fillRect(i+5,0,3,256);
      }
      t.fillStyle="#233338";t.fillRect(12,40,67,60);
      t.fillStyle="#dfbc71";t.fillRect(15,43,61,11);
      t.fillStyle="#ccd0c6";for(let i=0;i<4;i++)t.fillRect(19,60+i*8,49-i*4,3);
      for(let x of [7,243]){t.fillStyle="#243038";t.fillRect(x,0,7,256);t.fillStyle="#9ca39c";t.fillRect(x,0,2,256)}
    }
    if(atlasImage.naturalWidth)cache.set(id,tile);
    return tile;
  }
  const items=[];
  function panel(points,color,layer,kind){
    const a=points.map(t=>eye(...t)),poly=[];
    let last=a.at(-1);
    for(const v of a){
      if((last.z<-.04)!==(v.z<-.04))poly.push(last.clone().lerp(v,(-.04-last.z)/(v.z-last.z)));
      if(v.z<-.04)poly.push(v);
      last=v;
    }
    if(poly.length<3)return;
    const q=poly.map(project);
    if(q.every(t=>t[0]<0)||q.every(t=>t[0]>w)||q.every(t=>t[1]<0)||q.every(t=>t[1]>h))return;
    items.push([layer??(-poly.reduce((sum,v)=>sum+v.z,0)/poly.length),()=>{
      c.beginPath();c.moveTo(...q[0]);for(let i=1;i<q.length;i++)c.lineTo(...q[i]);c.closePath();
      c.fillStyle=color;c.fill();
      if(atlasImage.naturalWidth&&kind!==undefined&&q.length===4&&a.every(v=>v.z<-.1)){
        const tile=surfaceTile(kind);if(kind!==0&&q[0][0]>q[1][0])q.splice(0,4,q[1],q[0],q[3],q[2]);
        c.save();c.clip();c.globalAlpha=kind===0?.52:.92;
        // Span the wall with two triangles so oblique faces meet at their corners.
        for(const [o,u,v] of [[3,2,0],[1,0,2]]){
          const A=q[o],B=q[u],D=q[v];c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...D);c.closePath();c.clip();
          c.transform((B[0]-A[0])/256,(B[1]-A[1])/256,(D[0]-A[0])/256,(D[1]-A[1])/256,...A);
          if(o===1){c.translate(256,256);c.scale(-1,-1)}
          c.drawImage(tile,0,0);c.restore();
        }
        c.restore();c.beginPath();c.moveTo(...q[0]);for(let i=1;i<q.length;i++)c.lineTo(...q[i]);c.closePath();
      }
      c.strokeStyle="#0003";c.lineWidth=1;c.stroke();
    }]);
  }
  for(let x=-18;x<18;x+=3)for(let z=-12;z<12;z+=3){
    panel([[x,0,z],[x+3,0,z],[x+3,0,z+3],[x,0,z+3]],(x+z)%2?"#696966":"#71716c",200,0);
  }
  for(let k=0;k<4;k++){
    const edge=(a,y)=>k<2?[a,y,k?12:-12]:[k===2?17:-17,y,a];
    for(let i=-18;i<18;i+=3){
      const height=5.7+Math.sin(Math.floor(i/9)*4+k)*.88;
      for(const [lo,hi,col] of [[0,1.1,"#364347"],[1.1,1.22,"#d99b49"],[1.22,height,i%2?"#7d8987":"#88918c"],[height,height+.14,"#25353b"]]){
        panel([edge(i,lo),edge(i+3,lo),edge(i+3,hi),edge(i,hi)],col,100,lo===1.22?1:undefined);
      }
    }
  }
  for(const side of [-1,1])for(let i=-11;i<12;i+=2){
    const x=side*4.8;
    panel([[x,0,i],[x+.12,0,i],[x+.12,0,i+1.33],[x,0,i+1.33]],"#dfb368",170);
  }
  for(const {min:a,max:b} of shotCover[run.index]){
    panel([[a.x,0,a.z],[b.x,0,a.z],[b.x+b.y*.65,0,b.z+b.y*.82],[a.x,0,b.z]],"#17263452",150);
    const H=b.y;
    const u=[[a.x,a.z],[b.x,a.z],[b.x,b.z],[a.x,b.z]];
    for(let j=0;j<4;j++){
      if(![p.z<a.z,p.x>b.x,p.z>b.z,p.x<a.x][j])continue;
      const [x,z]=u[j],[X,Z]=u[(j+1)%4];
      for(const [l,r,col] of [[0,.12,"#222d31"],[.12,H-.23,j%2?"#475455":"#5c6968"],[H-.23,H-.14,"#e5a44c"],[H-.14,H,"#273c40"]])
        panel([[x,l,z],[X,l,Z],[X,r,Z],[x,r,z]],col,undefined,l===.12?2:undefined);
    }
    if(camera.position.y>H)panel(u.map(([x,z])=>[x,H,z]),"#879493");
  }
  for(const e of run.combatants){
    if(e.hp<=0)continue;
    const v=eye(e.x,1,e.z);if(v.z>=-.08)continue;
    const [x,y]=project(v),scale=f/-v.z;
    const col=e.team===0?"#47bcff":"#ff6453";
    items.push([-v.z,()=>{
      c.save();c.translate(x,y);c.scale(scale,scale);
      c.lineCap="round";
      function limb(color,width,...q){
        c.beginPath();c.moveTo(...q[0]);for(const pt of q.slice(1))c.lineTo(...pt);c.strokeStyle=color;c.lineWidth=width;c.stroke();
      }
      const sprite=fallbackSoldier();
      if(sprite){
        const face=Math.sin(e.g.rotation.y)*(p.x-e.x)+Math.cos(e.g.rotation.y)*(p.z-e.z)>0;
        c.fillStyle="#10151b66";c.beginPath();c.ellipse(.08,.97,.51,.073,0,0,Math.PI*2);c.fill();
        c.drawImage(sprite,face?0:384,0,384,384,-.93,-.85,1.86,1.86);
        if(face){
          limb("#21292b",.081,[-.252,-.28],[.31,-.39]);
          limb("#15191b",.039,[.27,-.39],[.49,-.43]);
          limb("#353d3f",.06,[0,-.31],[.04,-.17]);
          for(const s of [-1,1])limb("#48473b",.103,[s*.23,-.16],[s*.105,-.3]);
        }
        for(const s of [-1,1])limb(col,.043,[s*.19,-.45],[s*.239,-.431]);
      }else{
      for(const s of [-1,1]){
        limb("#222c33",.19,[s*.12,0],[s*.18,.41],[s*.22,.89]);
        limb("#101c21",.15,[s*.22,.9],[s*.25,.95]);
        limb("#384549",.16,[s*.22,-.43],[s*.31,-.16],[s*.1,-.28]);
        limb(col,.055,[s*.2,-.47],[s*.26,-.42]);
      }
      c.fillStyle="#263538";c.fillRect(-.23,-.55,.46,.65);
      c.fillStyle="#526060";c.fillRect(-.17,-.35,.34,.31);
      limb("#172327",.31,[0,-.71],[0,-.61]);limb("#506063",.32,[0,-.79],[0,-.76]);
      limb("#eda951",.065,[-.11,-.7],[.11,-.7]);
      limb("#12191e",.11,[-.3,-.31],[.33,-.42]);
      }
      limb(col,.055,[-.15,-1.14],[0,-1.04],[.15,-1.14]);c.restore();
    }]);
  }
  items.sort((a,b)=>b[0]-a[0]);for(const [,draw] of items)draw();
  c.save();c.translate(w*.5+h*.105*(1-p.adsBlend),h*(.59+.15*(p.reload>0)+.02*p.kick));c.scale(h/700,h/700);
  if(p.muzzle>0){c.fillStyle="#ffd372";c.beginPath();c.arc(0,0,38,0,Math.PI*2);c.fill()}
  c.rotate(-.49*(1-p.adsBlend));
  const steel=c.createLinearGradient(-52,0,52,0);
  for(const [stop,col] of [[0,"#111a1f"],[.15,"#51606b"],[.21,"#20292e"],[.62,"#374147"],[.79,"#70808a"],[.82,"#2b3135"],[1,"#12191d"]])steel.addColorStop(stop,col);
  function panelGun(w,y,z,b){
    c.fillStyle=steel;c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.lineTo(b,z);c.lineTo(-b,z);c.closePath();c.fill();
    c.strokeStyle="#0b1117";c.lineWidth=2;c.stroke();
  }
  if(!p.slot){
    panelGun(9,1,51,14);panelGun(19,44,187,45);
    for(let i=0;i<11;i++){
      const l=19+i*2;
      c.fillStyle="#131a1e";c.fillRect(-l,53+i*11,l*2,7);
      c.fillStyle="#8f968d";c.fillRect(-l,53+i*11,l*2,1);
    }
    panelGun(39,151,356,73);
    for(const [r,col] of [[46,"#11161b"],[42,steel],[38,"#141d24"],[34,"#ac915e"],[32,"#284954"],[29,"#162a31"]]){
      c.fillStyle=col;c.beginPath();c.arc(0,122,r,0,2*Math.PI);c.fill();
    }
    c.strokeStyle="#a2d8d5";c.lineWidth=2;c.beginPath();c.arc(0,122,26,3.7,4.96);c.stroke();
    c.fillStyle="#fa7262";c.fillRect(-2,120,4,4);
  }else{
    panelGun(19,27,308,58);
    for(const s of [-1,1]){
      c.fillStyle="#111a1e";c.fillRect(s*21-12,131,24,32);
      c.fillStyle="#fff1bb";c.fillRect(s*21-3,137,6,6);
    }
    c.fillStyle="#df9954";c.fillRect(-4,17,8,14);
  }
  for(let i=0;i<6;i++){c.fillStyle="#11191d";c.fillRect(-32,188+i*12,64,7)}
  c.fillStyle="#cfb78d";c.font="bold 11px monospace";c.textAlign="center";c.fillText(p.slot?"EF  /  09":"V-17  /  EF",0,180);
  c.restore();
}

function init3D() {
  const canvas=$("world");
  const options={canvas,antialias:true,alpha:false,powerPreference:"high-performance"};
  if(touch){
    const context=canvas.getContext("webgl2",{antialias:true,alpha:false,depth:true,stencil:false,
      powerPreference:options.powerPreference,desynchronized:false});
    if(context) options.context=context;
  }
  try{renderer=new T.WebGLRenderer(options)}catch(error){if(!duel)throw error;renderer=canvasRenderer(canvas)}
  if(touch){
    const gl=renderer.getContext();
    frontPass=gl.getParameter(gl.DEPTH_BITS)>=24;
  }
  $("world").addEventListener("webglcontextlost",onGraphicsLost);
  $("world").addEventListener("webglcontextrestored",onGraphicsRestored);
  // Allocate the opening buffer only once, at the actual viewport size.
  // Start at native CSS resolution on phones. Spend extra pixels on
  // supersampling once presentation has demonstrated headroom.
  mobileRatio=Math.min(devicePixelRatio,touch?mobileCeiling(profile.economy?850000:2150000):2);
  renderer.setDrawingBufferSize(innerWidth,innerHeight,mobileRatio);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.37;
  scene=new T.Scene();
  camera=new T.PerspectiveCamera(67,1,.055,160);
  camera.rotation.order="YXZ";
  skyLight=new T.HemisphereLight(0xd3e5f5,0x495361,2.14);
  artLight=new T.DirectionalLight(0xffedd1,2.1); artLight.position.set(-12,21,5);
  dawnLight=new T.DirectionalLight(0xffb77d,3.45); dawnLight.position.set(13,7,-14);
  scene.add(skyLight,artLight,dawnLight);
  viewScene=new T.Scene();
  // The first-person metal reflects a broad skylight and a narrow warm rim.
  if(!touch&&!renderer.ctx){
    const key="foundry-reflections";
    if(!cache.has(key)){
      const sky=document.createElement("canvas");sky.width=512;sky.height=256;
      const c=sky.getContext("2d"),ramp=c.createLinearGradient(0,0,0,256);
      for(const [t,col] of [[0,"#92aec9"],[.35,"#deecfa"],[.49,"#f2ca98"],[.51,"#3e4141"],[1,"#17171a"]])ramp.addColorStop(t,col);
      c.fillStyle=ramp;c.fillRect(0,0,512,256);
      for(const [x,y,width] of [[9,63,60],[82,86,25],[132,52,94],[293,81,39],[364,73,42],[445,50,44]]){
        c.fillStyle="#242c35";c.fillRect(x,y,width,142-y);
        c.fillStyle="#ffe3bc";c.fillRect(x,y,width,2);
      }
      const tex=new T.CanvasTexture(sky);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;cache.set(key,tex);
    }
    viewScene.environment=cache.get(key);
  }
  viewCamera=new T.PerspectiveCamera(55,1,.04,12);
  viewScene.add(new T.HemisphereLight(0xe2f6ff,0x505465,2.3));
  const key=new T.DirectionalLight(0xffe7c3,3.8);viewScene.userData.key=key; key.position.set(2,4,2);
  const rim=new T.DirectionalLight(0x72dafa,3.1); rim.position.set(-3,1,-4);
  viewScene.add(key,rim);
  held=group(viewScene);
  if(touch){
    // Composite the hit vignette in the small game framebuffer. The HUD
    // stays sharp, and a hit no longer repaints a phone-sized CSS shadow.
    const mat=new T.ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
      uniforms:{strength:{value:0},aspect:{value:new T.Vector2(1,1)}},
      vertexShader:`
        varying vec2 edge;
        void main(){
          edge=position.xy;
          gl_Position=vec4(position.xy,0.,1.);
        }`,
      fragmentShader:`
        uniform float strength;
        uniform vec2 aspect;
        varying vec2 edge;
        void main(){
          vec2 d=(1.-abs(edge))*aspect;
          float fade=1.-smoothstep(0.,.65,min(d.x,d.y));
          gl_FragColor=vec4(.988,.322,.298,fade*strength);
        }`
    });
    damageOverlay=new T.Mesh(new T.PlaneGeometry(2,2),mat);
    damageOverlay.frustumCulled=false;
    damageOverlay.renderOrder=100;
    damageOverlay.visible=false;
    if(frontPass) damageOverlay.layers.set(1);
    viewScene.add(damageOverlay);
  }
  window.addEventListener("resize",resize);
  resize();
}
function resize() {
  camera.aspect=viewCamera.aspect=innerWidth/innerHeight;
  if(damageOverlay) damageOverlay.material.uniforms.aspect.value.set(innerWidth,innerHeight)
    .divideScalar(Math.max(1,Math.min(innerWidth,innerHeight)));
  camera.updateProjectionMatrix(); viewCamera.updateProjectionMatrix();
  const size=renderer.getSize(new T.Vector2());
  if(size.x!==innerWidth||size.y!==innerHeight) renderer.setSize(innerWidth,innerHeight,false);
  if(touch){mobileRatio=initialScale();renderer.setDrawingBufferSize(innerWidth,innerHeight,mobileRatio);fitCombatViewport();}
}
// Keep the allocated drawing buffer on downshifts. The same number of
// pixels as setPixelRatio is rendered into its bottom-left corner. Scale
// the canvas around that corner so the HUD and touch surface stay aligned.
function fitCombatViewport(){
  if(renderer.ctx)return;
  const canvas=renderer.domElement;
  if(mobileRatio>renderer.getPixelRatio()){
    renderer.setDrawingBufferSize(innerWidth,innerHeight,mobileRatio);
  }
  const ratio=renderer.getPixelRatio();
  const w=Math.min(canvas.width,Math.ceil(innerWidth*mobileRatio));
  const h=Math.min(canvas.height,Math.ceil(innerHeight*mobileRatio));
  renderer.setViewport(0,0,(w+.001)/ratio,(h+.001)/ratio);
  canvas.style.transformOrigin="left bottom";
  canvas.style.transform=w===canvas.width&&h===canvas.height?"none":
    `scale(${canvas.width/w},${canvas.height/h})`;
}
function matchScale(pixels){
  return Math.min(devicePixelRatio,1.6,Math.max(.48,Math.sqrt(pixels/(innerWidth*innerHeight))));
}
function initialScale(){
  if(onlineMatch())return matchScale(profile.economy?530000:duel.size>=4?790000:1040000);
  return Math.min(devicePixelRatio,mobileCeiling(profile.economy?850000:2150000));
}
function mobileCeiling(pixels=profile.economy?1150000:3000000){
  if(onlineMatch())return matchScale(profile.economy?760000:duel.size>=4?1150000:1500000);
  return Math.min(profile.economy?1.45:2.5,Math.max(profile.economy?.86:1,Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight))));
}
function adjustMobileResolution(frameTime) {
  if(!touch||frameTime<=0||frameTime>500) return;
  // Keep detail at 45–50 FPS. Only lower the scale on sustained pressure.
  const target=1000/45;
  if(frameTime>target) missedRefreshes++;
  frameMs+=(Math.min(50,frameTime)-frameMs)*.09;
  resolutionTime+=Math.min(50,frameTime);
  // Thirty samples cover complete 60 Hz cadence patterns at 45 and 50 FPS.
  // A single late refresh should not trigger an expensive canvas resize.
  if(++resolutionFrames<30 && resolutionTime<950) return;
  const average=resolutionTime/resolutionFrames;
  const stressed=average>target+.65&&missedRefreshes>=4;
  const smooth=missedRefreshes<=2&&frameMs<19;
  resolutionFrames=0; resolutionTime=0; missedRefreshes=0;
  if(stressed){
    fastFrames=0;
    slowWindows++;
    // Raster work scales with area. Estimate the new linear scale once
    // instead of cycling through several intermediate framebuffer sizes.
    const floor=onlineMatch()?matchScale(profile.economy?330000:490000):Math.min(devicePixelRatio,profile.economy?.82:mobileCeiling(1550000));
    const lower=Math.max(floor,mobileRatio*Math.sqrt(20/average));
    if(lower>=mobileRatio) return;
    mobileRatio=lower;
  }else{
    if(!smooth){ fastFrames=0; return; }
    if(++fastFrames<4+Math.min(slowWindows,3)) return;
    const higher=Math.min(devicePixelRatio,mobileCeiling(),mobileRatio+(mobileRatio<1?.1:.075));
    if(higher<=mobileRatio) return;
    mobileRatio=higher; fastFrames=0;
  }
  fitCombatViewport();
}
const layouts = [
  [[-7,-2,3.8,2],[7,-2,3.8,2],[-10,5,3,2],[10,5,3,2],[0,1,2.9,1.8],[-13,-9,2.4,4],[13,-9,2.4,4]],
  [[-7,-6,3.2,2.7],[7,-6,3.2,2.7],[0,-.5,3.4,1.6],[-10,5,3.6,1.9],[10,5,3.6,1.9],[-13,-6,2,3],[13,-6,2,3]],
  [[-6,-2,2.3,3.5],[6,-2,2.3,3.5],[-11,4,3.4,2.1],[11,4,3.4,2.1],[0,3,2.6,1.9],[-13,-9,2.2,3.4],[13,-9,2.2,3.4]]
];
const coverHeight=(width,depth)=>depth>=2.65?2.12:width>=3?1.72:1.32;
const shotCover=layouts.map(layout=>layout.map(([x,z,w,d])=>({
  min:{x:x-w/2,y:0,z:z-d/2},max:{x:x+w/2,y:coverHeight(w,d),z:z+d/2}
})));
function deckPlate(shade,x,y,z,w,h,d){
  // The camera always stays above the deck, so only the upper face is needed.
  return touch?mesh(arena,"floorStripe",shade,x,y+h/2,z,w,1,d):
    box(arena,shade,x,y,z,w,h,d);
}
const surfaces=[],photos=new T.TextureLoader(),unitTexture=photos.load("unit.webp");
unitTexture.colorSpace=T.SRGBColorSpace;unitTexture.anisotropy=4;
const atlasImage=new Image();
for(let i=0;i<4;i++){
  const c=document.createElement("canvas");c.width=c.height=512;
  const ctx=c.getContext("2d");ctx.fillStyle=["#998e7d","#897961","#8c9092","#82775f"][i];ctx.fillRect(0,0,512,512);
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  if(i!==2)tex.colorSpace=T.SRGBColorSpace;
  surfaces.push(tex);
}
atlasImage.onload=()=>surfaces.forEach((t,i)=>{
  const w=atlasImage.width/2,h=atlasImage.height/2,c=t.image,ctx=c.getContext("2d");
  ctx.drawImage(atlasImage,(i%2)*w+3,(i>>1)*h+3,w-6,h-6,0,0,512,512);
  if(i===2){ctx.fillStyle="rgba(255,255,255,.45)";ctx.fillRect(0,0,512,512)}
  t.needsUpdate=true;
});
atlasImage.src="material.webp";
// The pavement has a single roughness, no normal map and a fixed normal.
// Resolve direct lighting at grid vertices. Albedo, baked shade and fog
// still sample per fragment, including at the original texture resolution.
function litPavement(n,base){
  const uniforms=T.UniformsUtils.merge([T.UniformsLib.lights,T.UniformsLib.fog]);
  uniforms.map={value:base.map};uniforms.shadeMap={value:deckShade(n)};
  uniforms.dye={value:base.color};
  return new T.ShaderMaterial({
    uniforms,lights:true,fog:true,
    vertexShader:`
    #include <common>
    #include <lights_pars_begin>
    #include <fog_pars_vertex>
    varying vec3 diffuseTerm,specTerm;
    varying vec4 tex;
    void main(){
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      tex=vec4(uv,position.xz/vec2(34.,24.)+.5);
      vec3 N=normalize(normalMatrix*normal),V=normalize(-mvPosition.xyz);
      float NV=saturate(dot(N,V)),a2=0.71639296;
      diffuseTerm=getHemisphereLightIrradiance(hemisphereLights[0],N);
      specTerm=vec3(0.);
      for(int i=0;i<NUM_DIR_LIGHTS;i++){
        vec3 L=directionalLights[i].direction,H=normalize(L+V);
        float NL=saturate(dot(N,L)),NH=saturate(dot(N,H)),VH=saturate(dot(V,H));
        vec3 energy=directionalLights[i].color*NL;
        diffuseTerm+=energy;
        float g=NL*sqrt(NV*NV*(1.-a2)+a2)+NV*sqrt(NL*NL*(1.-a2)+a2);
        float q=NH*NH*(a2-1.)+1.;
        float F=.04+.96*exp2((-5.55473*VH-6.98316)*VH);
        specTerm+=energy*(F*.5*a2*RECIPROCAL_PI/(max(g,.00001)*q*q));
      }
      diffuseTerm*=RECIPROCAL_PI;
    }`,
    fragmentShader:`
    #include <common>
    #include <fog_pars_fragment>
    uniform sampler2D map,shadeMap;
    uniform vec3 dye;
    varying vec3 diffuseTerm,specTerm;
    varying vec4 tex;
    void main(){
      vec3 albedo=texture2D(map,tex.xy).rgb*dye*pow(texture2D(shadeMap,tex.zw).r,1.8);
      gl_FragColor=vec4(albedo*diffuseTerm+specTerm,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
  });
}
function yard(n){
  const sky=[0xc3cdd2,0xb1bdc3,0xe1c1a1][n];
  scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,.019);
  if(touch)viewScene.fog=scene.fog;
  skyLight.color.setHex(0xfff7ea);skyLight.groundColor.setHex(0x958b80);skyLight.intensity=1.62;
  artLight.color.setHex(0xffedd1);artLight.position.set(-12,18,-16);artLight.intensity=2.34;
  dawnLight.color.setHex(0xb7cde2);dawnLight.intensity=.54;
  const dome=new T.Mesh(new T.SphereGeometry(78,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:new T.Color(sky)},weather:{value:cloudMap()},upper:{value:new T.Color([0x447eaa,0x456075,0x925653][n])},vault:{value:0}},
    vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 v;uniform vec3 horizon,upper;uniform sampler2D weather;uniform float vault;
    void main(){
      vec3 d=normalize(v);
      float h=max(0.,d.y),light=max(dot(d,normalize(vec3(-.65,.54,-.8))),0.);
      vec2 uv=d.xz/(h+.16)*.19;
      float clouds=smoothstep(.35,.65,texture2D(weather,uv).r)*smoothstep(.04,.45,h);
      vec3 air=mix(horizon,mix(upper,horizon*.28,vault),smoothstep(.03,.8,h));
      air=mix(air,mix(vec3(.88,.88,.85),horizon*.65,vault),clouds*.75);
      air+=vec3(1.,.68,.34)*(pow(light,18.)*.36+pow(light,210.)*.83)*(1.-clouds*.6)*(1.-vault);
      gl_FragColor=vec4(air,1.);
      #include <colorspace_fragment>
    }`}));
  if(touch)dome.renderOrder=20;
  arena.sky=dome;scene.add(dome);
  const batches=new Map();
  function part(kind,mat,x,y,z,w,h,d,rot=0,tilt=0,roll=0){
    const key=kind+":"+mat.uuid;
    if(!batches.has(key))batches.set(key,{kind,mat,list:[]});
    const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(tilt,rot,roll,"YXZ");o.updateMatrix();
    batches.get(key).list.push(o.matrix);
  }
  function finish(i,col){
    const key="yard"+i+":"+col;
    if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({map:surfaces[i],color:col,roughness:i===2?.52:.92,metalness:i===2?.45:0,bumpMap:touch?null:surfaces[i],bumpScale:.035}));
    return cache.get(key);
  }
  const wall=finish(1,0xffffff),cement=finish(0,0xe6ddce),steel=finish(2,0x625e55),black=finish(2,0x303333),yellow=finish(0,0xffbd51),rust=finish(2,0x8a4d36);
  const glass=finish(2,0x526977),lamps=material(n===1?0x9fb6bc:0xffce8d,true);
  const floor=new T.PlaneGeometry(43,34,32,24);floor.rotateX(-Math.PI/2);
  const uv=floor.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*8,uv.getY(j)*6);
  const asphalt=finish(0,[0xf3efe6,0xb6bcc0,0xe0cab4][n]).clone();
  asphalt.onBeforeCompile=shader=>{
    shader.uniforms.shadeMap={value:deckShade(n)};
    shader.vertexShader="varying vec2 yardUV;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nyardUV=position.xz/vec2(34.,24.)+.5;");
    shader.fragmentShader="uniform sampler2D shadeMap;varying vec2 yardUV;\n"+shader.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb*=pow(texture2D(shadeMap,yardUV).r,1.8);");
  };
  const ground=new T.Mesh(floor,touch?litPavement(n,asphalt):asphalt);arena.add(ground);arena.userData.pavement=ground;if(touch)ground.renderOrder=10;
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
      const x=j*11.9,h=8+((j+3+n)*7+(s+1)*2)%6,z=s*(17.2+((j+3)*5+n)%3);
      part("box",wall,x,h/2-.3,z,11.92,h,7);
      part("box",steel,x,h-.25,z,12.13,.22,7.45);
      part("box",cement,x,1.02,z,12,2.04,7.31);
      // Recessed clerestory windows, parapets and exterior service runs.
      const face=z-s*3.56;
      for(let q=-1;q<=1;q++){
        const sill=h-2.52,wx=x+q*3.48;
        part("box",black,wx,sill,face,3.22,1.79,.13);
        part("box",steel,wx,sill-.92,face-s*.15,3.38,.12,.4);
        for(let k=-1;k<=1;k++){
          const lit=(j*3+q+k+n+8)%5===0;
          part("box",lit?lamps:glass,wx+k*1.01,sill,face-s*.08,.93,1.51,.044);
        }
        part("box",black,wx,sill+.15,face-s*.12,3.18,.064,.09);
      }
      part("box",steel,x,h-3.8,face-s*.18,11.94,.074,.22);
      part("post",rust,x-5.62,h/2,z-s*3.74,.154,h+.34,.154);
      for(let r=0;r<2;r++)part("box",steel,x-2+r*3,h+.4,z,1.9,1.1,2.3);
      if(j%2===0){
        const front=z-s*3.73;
        part("box",black,x,1.98,front,4.25,4,.18);
        for(let m=0;m<17;m++)part("box",steel,x,.13+m*.22,front-s*.11,3.94,.199,.1);
        part("box",rust,x,4.08,front-s*.45,4.9,.11,1.23);
        for(let l of [-1,1])part("post",yellow,x+l*2.28,.54,front-s*.66,.15,1.08,.15);
      }
    }
    for(let j=-1;j<=1;j++){
      const h=8+(j+1)*2+n;
      part("box",wall,21*s,h/2,j*12,7,h,12);
      part("box",steel,21*s,h,j*12,7.5,.25,12.1);
      part("box",cement,21*s,1,j*12,7.33,2,12.05);
      for(let k=0;k<3;k++)part("post",k?steel:rust,17.16*s,2.46+k*.28,j*12,.19,12,.19,0,Math.PI/2);
    }
    for(let j=0;j<14;j++)part("box",yellow,s*4.85,.009,j*1.75-11,.107,.014,1.06);
    for(let j=0;j<10;j++){
      const x=-31+j*7,h=13+(j*13+n)%9;
      part("box",wall,x,h/2,31*s,7.2,h,11);
      part("post",rust,x+2,h+1,31*s,.89,6,.89);
    }
    for(let j=0;j<16;j++)part("box",cement,-16+j*2.13,.105,11.98*s,2.10,.21,.44);
  }
  // All additional silhouettes are beyond the playable perimeter.
  for(const side of [-1,1]){
    const z=side*22,x=side*(n===2?11:7),top=17+n;
    if(n===0){
      for(const sign of [-1,1])part("box",rust,x+sign*.82,top/2,z,.22,top,.35);
      for(let i=0;i<10;i++)part("box",rust,x,i*1.68+.9,z,.12,2.28,.16,0,0, i%2?.76:-.76);
      for(const up of [0,1.1])part("box",rust,x-side*5,top+up,z,28,.18,.42);
      for(let i=-13;i<14;i++)part("box",rust,x-side*5+i,top+.55,z,.09,1.44,.17,0,0,i%2?.73:-.73);
      part("box",steel,x+side*6,top-.62,z,4,1.14,1.46);
      part("box",black,x-side*10,top-3,z,.05,6,.05);
      part("box",yellow,x-side*10,top-6,z,.53,.65,.52);
    }else{
      for(let i=-1;i<=1;i++){
        const tx=x+i*3.24,high=top-i*2.1;
        part("post",n===2?rust:cement,tx,high/2,z,1.95,high,1.95);
        for(const y of [high-.55,high-2.34,high-4.13])part("post",steel,tx,y,z,2.08,.43,2.08);
        part("post",black,tx,high+.08,z,2.22,.25,2.22);
        part("box",lamps,tx,high+.34,z,.18,.28,.18);
      }
    }
    // Sagging utility lines with matching supports.
    for(const end of [-1,1])part("post",black,end*16,6.3,side*12.9,.18,12.6,.18);
    for(const height of [11.8,12.42])for(let i=-8;i<8;i++){
      const y=height-3.1*(1-i*i/64),dy=3.1*(2*i+1)/64;
      part("box",black,i*2+1,y+dy*.5,side*12.9,Math.hypot(2,dy)+.01,.041,.041,0,0,Math.atan2(dy,2));
    }
  }
  for(const [x,z,w,d] of layouts[n]){
    const h=coverHeight(w,d),paint=finish(2,[0x5a6252,0x695244,0x435567][Math.abs(Math.round(x+z+n))%3]);
    part("box",paint,x,h*.5,z,w,h,d);
    for(let s of [-1,1]){
      for(let i=1;i<w*4;i++)part("box",paint,x-w/2+i*.25,h*.5,z+s*d/2,.115,h-.18,.083);
      for(let i=1;i<d*4;i++)part("box",paint,x+s*w/2,h*.5,z-d/2+i*.25,.083,h-.18,.115);
      for(let y of [.08,h-.08]){
        part("box",steel,x,y,z+s*d/2,w+.10,.14,.11);
        part("box",steel,x+s*w/2,y,z,.11,.14,d+.10);
      }
      for(let q of [-1,1]){
        part("box",steel,x+s*w/2,h/2,z+q*d/2,.135,h,.135);
        part("post",steel,x+s*w*.31,h/2,z+q*(d/2+.06),.042,h-.11,.042);
        part("box",yellow,x+s*(w/2-.22),h-.25,z+q*(d/2+.048),.25,.069,.015);
      }
    }
  }
  for(const {kind,mat,list} of batches.values()){
    const batch=new T.InstancedMesh(shape(kind),mat,list.length);
    if(touch){
      // Compact the static instances only when the view exits its conservative envelope.
      const geo=batch.geometry;
      if(!geo.boundingSphere)geo.computeBoundingSphere();
      const bounds=list.map(m=>geo.boundingSphere.clone().applyMatrix4(m));
      const base=bounds.map(b=>b.radius);
      (arena.userData.sections??=[]).push({batch,list,bounds,base,ids:list.map((_,i)=>i)});
      batch.frustumCulled=false;
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if(mat===wall)batch.renderOrder=6;
    }
    list.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));arena.add(batch);
  }
}

function makeArena(n) {
  if (arena) {
    for(const entry of arena.userData.mobileBatches||[]) entry.batch.geometry.dispose();
    for(const item of arena.children) if(item.isInstancedMesh) item.dispose();
    arena.userData.pavement.geometry.dispose();arena.userData.pavement.material.dispose();
    arena.sky.geometry.dispose(); arena.sky.material.dispose(); scene.remove(arena.sky);
    scene.remove(arena,actorLayer,effectLayer);
  }
  arena=group(scene); actorLayer=group(scene); effectLayer=group(scene);
  yard(n);
  const shadows=new T.InstancedMesh(shape("floorStripe"),contactMaterial(),48);
  shadows.count=0; shadows.frustumCulled=false;shadows.renderOrder=-1;
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
  arena.add(shadows); arena.userData.contact=shadows;

}
function cloudMap(){
  if(cache.has("clouds"))return cache.get("clouds");
  const w=256,bytes=new Uint8Array(w*w*4),noise=new Float32Array(w*w);
  let seed=931;
  for(let i=0;i<noise.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    noise[i]=seed/4294967296;
  }
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    let value=0;
    for(let n=4,a=.45;n<=256;n*=2,a*=.59){
      const X=x*n/w,Y=y*n/w,i=X|0,j=Y|0;
      let u=X-i,v=Y-j;u*=u*(3-2*u);v*=v*(3-2*v);
      const next=(i+1)%n,k=j*w,l=((j+1)%n)*w;
      value+=a*((noise[k+i]*(1-u)+noise[k+next]*u)*(1-v)+(noise[l+i]*(1-u)+noise[l+next]*u)*v);
    }
    const off=4*(y*w+x);bytes[off]=Math.min(255,value*240);bytes[off+3]=255;
  }
  const tex=new T.DataTexture(bytes,w,w);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  cache.set("clouds",tex);return tex;
}
function mobileSkyMaterial(geometry,sky) {
  const points=geometry.attributes.position, colors=new Float32Array(points.count*3);
  const horizon=new T.Color(sky).multiplyScalar(2.3), upper=new T.Color(0x081721);
  const warm=new T.Color(0xff9a61), vector=new T.Vector3(), shade=new T.Color();
  const direction=new T.Vector3(-.78,.4,-1).normalize();
  for(let i=0;i<points.count;i++){
    vector.fromBufferAttribute(points,i).normalize();
    shade.copy(horizon).lerp(upper,T.MathUtils.smoothstep(vector.y,-.15,.52));
    shade.lerp(warm,Math.pow(Math.max(0,vector.dot(direction)),18)*.62);
    shade.convertLinearToSRGB().toArray(colors,i*3);
  }
  geometry.setAttribute("color",new T.BufferAttribute(colors,3));
  return new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,vertexColors:true,toneMapped:false,
    uniforms:{weather:{value:cloudMap()},haze:{value:new T.Color(sky).convertLinearToSRGB()},sunDir:{value:direction}},
    vertexShader:`varying vec3 skyTint;
      varying vec3 skyDir;
      uniform vec3 haze;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        skyDir=position;
        skyTint=mix(color,haze,.18);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec3 skyTint;
      varying vec3 skyDir;
      uniform vec3 sunDir; uniform sampler2D weather;
      void main(){
        vec3 d=normalize(skyDir);
        float r=length(d-sunDir);
        float edge=abs(r-.122);
        float glow=1./(1.+edge*65.);
        vec3 col=skyTint+vec3(1.,.48,.15)*glow;
        col=mix(vec3(.036,.049,.086)+glow*vec3(.26,.068,.02),col,smoothstep(.115,.121,r));
        col+=vec3(1.1,.85,.56)*(1.-smoothstep(.002,.01,edge));
        vec2 sheet=d.xz/(max(.018,d.y)+.13)*.27;
        float cloud=texture2D(weather,sheet).r*.77+texture2D(weather,sheet*3.3+.37).r*.23;
        float density=smoothstep(.38,.69,cloud)*smoothstep(.015,.18,d.y);
        vec3 mist=mix(vec3(.32,.38,.415),vec3(1.,.70,.45),1.-smoothstep(.1,.83,r));
        col=mix(col,mist*(1.48-cloud),density*.73);
        col+=vec3(.24,.135,.075)*exp(-abs(d.y)*6.);
        float band=abs(d.y-.38-.12*d.x);
        col+=vec3(.35,.19,.1)*(1.-smoothstep(.001,.006,band))*smoothstep(.14,.21,r);
        gl_FragColor=vec4(col,1.);
      }`
  });
}
function makeLandmark(parent,index) {
  const shades=[0x68e4d9,0x8bf7df,0xff8750], shade=shades[index];
  for(const s of [-1,1]){
    const x=s*(index===0?13:11), z=-14.5;
    for(const [offset,dim] of [[0,1.4],[1.75,.58]]){
      box(parent,0x253943,x+s*offset,4,z,dim,11,1.4);
      box(parent,0x456371,x+s*offset,5,z+.71,.22,8,.075);
      box(parent,shade,x+s*offset,5,z+.79,.073,6.9,.046,true);
      const tx=x+s*offset;
      for(let i=0;i<3;i++){
        box(parent,0x121f2c,tx,4.1+i*2.18,z,dim+.18,.21,1.66);
        box(parent,shade,tx,4.1+i*2.18,z+.85,dim*.61,.048,.03,true);
      }
      box(parent,0x789299,tx,9.64,z,dim*.77,.28,1.12);
      box(parent,0xff8f57,tx,9.84,z,dim*.44,.13,.5,true);
    }
    const brace=box(parent,0x455a65,x-s*3.1,9.5,z,.25,8.25,.32);
    brace.rotation.z=s*(.74+index*.055);
    for(let level=0;level<3;level++){
      const beam=box(parent,0x3d535b,x-s*(1.35+level*1.42),8.5+level*1.12,z,3.2,.27,.59);
      beam.rotation.z=-s*(.30+index*.08);
    }
  }
  if(index===0){
    for(let i=0;i<7;i++){
      box(parent,0x3e5960,(i-3)*2.65,4.4,-15.1,2.49,.42,.96);
      box(parent,shade,(i-3)*2.65,4.34,-14.58,1.86,.07,.042,true);
    }
    return;
  }
  for(let i=0;i<23;i++){
    const a=i*tau/23, r=index===1?7:8.4;
    const segment=box(parent,0x364650,Math.cos(a)*r,8.7+Math.sin(a)*r,-14.6,1.6,.57,1.24);
    segment.rotation.z=a+Math.PI/2;
    const accent=box(parent,shade,segment.position.x,segment.position.y,-13.95,1.19,.091,.05,true);
    accent.rotation.z=segment.rotation.z;
  }
  mesh(parent,"oct",shade,0,index===1?9:8.7,-15.2,index===1?.63:1.42,index===1?3.2:1.57,.56,true);
}
// Bake the six local face colours of each static panel once per arena.
// Each pair stores full brightness and the darker end of the brushed finish.
function panelPalette(){
  const width=12,height=1024;
  const data=new Uint8Array(width*height*4);
  const key=artLight.position.clone().normalize(),rim=dawnLight.position.clone().normalize();
  const n=new T.Vector3(),light=new T.Color(),tmp=new T.Color(),rgb=new T.Color();
  const rows=new Map();
  const fit=x=>(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);
  function grade(scale){
    const e=renderer.toneMappingExposure*scale/.6;
    const r=light.r*e,g=light.g*e,b=light.b*e;
    const a=fit(.59719*r+.35458*g+.04823*b);
    const c=fit(.076*r+.90834*g+.01566*b);
    const d=fit(.0284*r+.13383*g+.83777*b);
    rgb.setRGB(clamp(1.60475*a-.53108*c-.07367*d,0,1),
      clamp(-.10208*a+1.10813*c-.00605*d,0,1),clamp(-.00327*a-.07276*c+1.07602*d,0,1));
  }
  function write(i){
    rgb.convertLinearToSRGB();
    data[i]=Math.round(rgb.r*255); data[i+1]=Math.round(rgb.g*255);
    data[i+2]=Math.round(rgb.b*255); data[i+3]=255;
  }
  function row(item){
    const m=item.material,q=item.quaternion;
    const id=[m.id,q.x,q.y,q.z,q.w].join('/');
    if(rows.has(id)) return rows.get(id);
    const index=rows.size;
    if(index>=height) throw Error("Panel palette capacity");
    rows.set(id,index);
    for(let face=0;face<6;face++){
      const offset=(index*width+face*2)*4;
      if(m.userData.mobileBatch==="emissive") rgb.copy(m.color);
      else{
        n.set(0,0,0).setComponent(face>>1,face%2?-1:1).applyQuaternion(q);
        light.copy(skyLight.groundColor).lerp(skyLight.color,.5+.5*n.y).multiplyScalar(skyLight.intensity);
        light.add(tmp.copy(artLight.color).multiplyScalar(artLight.intensity*Math.max(n.dot(key),0)));
        light.add(tmp.copy(dawnLight.color).multiplyScalar(dawnLight.intensity*Math.max(n.dot(rim),0)));
        light.multiply(m.color).multiplyScalar(1/Math.PI);
        grade(1);
      }
      write(offset);
      if(m.map){ grade(.66); write(offset+4); }
      else data.copyWithin(offset+4,offset,offset+4);
    }
    return index;
  }
  return {data,row};
}
// Bake contact occlusion and directional cover shadows into one arena map.
// Geometry stays fixed during a mission, so no shadow pass runs in combat.
function deckShade(index){
  const key="deck-shade:"+index;
  if(cache.has(key)) return cache.get(key);
  const channels=renderer?.capabilities?.isWebGL2?1:4;
  const w=272,h=192,data=new Uint8Array(w*h*channels).fill(255);
  for(const [x,z,width,depth] of layouts[index]){
    const reach=coverHeight(width,depth);
    const cx=(17+x)*8,cy=(12+z)*8,rx=width*4+1,ry=depth*4+1;
    for(let j=Math.max(0,Math.floor(cy-ry-9));j<Math.min(h,cy+ry+reach*9+10);j++){
      for(let i=Math.max(0,Math.floor(cx-rx-9));i<Math.min(w,cx+rx+reach*7+10);i++){
        const dx=i+.5-cx,dz=j+.5-cy;
        const dist=Math.max(Math.abs(dx)-rx,Math.abs(dz)-ry);
        const travel=clamp(Math.min((dx+rx)/6,(dz+ry)/8),0,reach);
        const penumbra=Math.max(dx-rx-travel*6,dz-ry-travel*8,-dx-rx,-dz-ry);
        const occlusion=.48*Math.max(0,1-Math.max(0,dist)/8)**2;
        const cast=.27*clamp(1-penumbra/3,0,1);
        const pos=(j*w+i)*channels;
        data[pos]=Math.min(data[pos],Math.round(255*(1-occlusion)*(1-cast)));
      }
    }
  }
  // Bake the perimeter shade and expansion joints once per yard.
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*channels;
    const west=clamp((42+(j%73<38?14:0)-i)/7,0,1),north=clamp((37+Math.floor(i/92)*6-j)/6,0,1);
    const seam=(i%35===0||j%32===0)?.9:1;
    const tracks=Math.abs(Math.abs(i-w/2)-28);
    const wear=tracks<3?.88+.055*Math.sin(j*.4):1;
    data[k]=Math.round(data[k]*(1-.27*Math.max(west,north))*seam*wear);
  }
  const map=new T.DataTexture(data,w,h,channels===1?T.RedFormat:T.RGBAFormat);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  cache.set(key,map);
  return map;
}
// Each panel is rigid for the whole mission. Bake its position and two
// palette colours once, then change just the visible triangle indices.
function buildPanels(parent,items,floor,palette,index){
  const source=items[0].geometry;
  const {position,normal,uv}=source.attributes;
  const vertices=position.count,count=items.length*vertices;
  const pos=new Float32Array(count*3),tex=new Float32Array(count*2);
  const bright=new Uint8Array(count*4),dim=new Uint8Array(count*4);
  const point=new T.Vector3(),bounds=[],planes=new Float32Array(items.length*source.index.count/6*4);
  const pixels=palette.data;
  if(!source.boundingSphere) source.computeBoundingSphere();
  for(let i=0;i<items.length;i++){
    const item=items[i],m=item.matrix;
    const row=palette.row(item);
    const sphere=source.boundingSphere.clone().applyMatrix4(m);
    bounds.push({sphere,base:sphere.radius});
    for(let j=0;j<vertices;j++){
      const k=i*vertices+j;
      point.fromBufferAttribute(position,j).applyMatrix4(m).toArray(pos,k*3);
      // Both triangles in a box side (or floor quad) share a plane.
      if(j%4===0){
        const dir=new T.Vector3().fromBufferAttribute(normal,j).applyQuaternion(item.quaternion);
        dir.toArray(planes,k);
        planes[k+3]=-point.dot(dir);
      }
      tex[k*2]=uv.getX(j);tex[k*2+1]=uv.getY(j);
      const nx=normal.getX(j),ny=normal.getY(j),nz=normal.getZ(j);
      const face=(Math.abs(nx)>.5?0:Math.abs(ny)>.5?2:4)+(nx+ny+nz<0?1:0);
      const start=row*48+face*8;
      for(let q=0;q<3;q++){
        bright[k*4+q]=pixels[start+q];dim[k*4+q]=pixels[start+4+q];
      }
      bright[k*4+3]=Math.abs(m.elements[13])<.065?255:0;
      dim[k*4+3]=item.material.map?255:0;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.BufferAttribute(tex,2));
  geo.setAttribute("lit",new T.BufferAttribute(bright,4,true));
  geo.setAttribute("shade",new T.BufferAttribute(dim,4,true));
  const faces=source.index.array;
  const elements=count<65536?new Uint16Array(items.length*faces.length):new Uint32Array(items.length*faces.length);
  geo.setIndex(new T.BufferAttribute(elements,1).setUsage(T.DynamicDrawUsage));
  geo.setDrawRange(0,0);
  if(!cache.has("panels"))cache.set("panels",new T.ShaderMaterial({
    fog:true,toneMapped:false,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),grain:{value:panelGrain},deck:{value:null}},
    vertexShader:`
      #include <fog_pars_vertex>
      attribute vec4 lit,shade;
      varying vec2 grainUV;
      varying vec3 floorCoord;
      varying vec3 base,delta;
      void main(){
        floorCoord=vec3(position.xz/vec2(34.,24.)+.5,lit.a);
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        base=lit.rgb;
        delta=(lit.rgb-shade.rgb)*(shade.a/.34);
        grainUV=uv;
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform sampler2D grain,deck;
      varying vec3 floorCoord;
      varying vec2 grainUV;
      varying vec3 base,delta;
      void main(){
        vec3 rgb=base;
        if(any(notEqual(delta,vec3(0.)))) rgb+=delta*(texture2D(grain,grainUV).r-1.);
        if(floorCoord.z>.5) rgb*=texture2D(deck,floorCoord.xy).r;
        gl_FragColor=vec4(rgb,1.);
        #include <fog_fragment>
      }`
  }));
  const mat=cache.get("panels");
  mat.uniforms.deck.value=deckShade(index);
  const batch=new T.Mesh(geo,mat);
  batch.frustumCulled=false;
  batch.renderOrder=floor?2:1;
  (parent.userData.mobileBatches??=[]).push({
    batch,bounds,vertices,faces,planes,indices:new Int32Array(elements.length/6).fill(-1)
  });
  parent.remove(...items);parent.add(batch);
}
function batchStatic(parent,index) {
  const palette=touch?panelPalette():null;
  const batches=new Map();
  for(const item of parent.children){
    const family=item.material.userData.mobileBatch;
    const key=touch&&(item.geometry===shape("box")||item.geometry===shape("floorStripe"))?
      "panels:"+item.geometry.id:item.geometry.id+":"+(family||item.material.id);
    if(!batches.has(key)) batches.set(key,[]);
    item.updateMatrix();
    batches.get(key).push(item);
  }
  for(const items of batches.values()){
    if(items.length<2) continue;
    const first=items[0], family=first.material.userData.mobileBatch;
    const floor=touch&&first.geometry===shape("floorStripe");
    const panel=touch&&(floor||first.geometry===shape("box"));
    if(panel&&!floor) items.sort((a,b)=>a.position.lengthSq()-b.position.lengthSq());
    if(panel){ buildPanels(parent,items,floor,palette,index); continue; }
    const id="instance-palette:"+family;
    if(family&&!cache.has(id)){
      const neutral=first.material.clone();
      neutral.color.setHex(0xffffff);
      cache.set(id,neutral);
    }
    const geometry=first.geometry;
    const surface=touch&&family==="emissive"?effectSurface():family?cache.get(id):first.material;
    const batch=new T.InstancedMesh(geometry,surface,items.length);
    items.forEach((item,index)=>{
      batch.setMatrixAt(index,item.matrix);
      if(family) batch.setColorAt(index,item.material.color);
    });
    batch.instanceMatrix.needsUpdate=true;
    if(family) batch.instanceColor.needsUpdate=true;
    parent.remove(...items); parent.add(batch);
  }
}
const arenaFrustum=new T.Frustum(),arenaClip=new T.Matrix4();
const cullOrigin=new T.Vector3(),cullFacing=new T.Quaternion();
const cullTravel=.55,cullTurn=.14;
function cullArena(){
  const batches=arena.userData.mobileBatches||arena.userData.sections;
  if(!batches) return;
  // Expand each bound by the maximum displacement in camera space
  // over a short move or turn. Keep the instance buffers static inside it.
  if(batches.fov===camera.fov&&batches.aspect===camera.aspect&&
    cullOrigin.distanceToSquared(camera.position)<=cullTravel*cullTravel&&
    Math.abs(cullFacing.dot(camera.quaternion))>=Math.cos(cullTurn/2)) return;
  cullOrigin.copy(camera.position);
  cullFacing.copy(camera.quaternion);
  batches.fov=camera.fov; batches.aspect=camera.aspect;
  const swing=2*Math.sin(cullTurn/2);
  arenaClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  arenaFrustum.setFromProjectionMatrix(arenaClip);
  if(batches===arena.userData.sections){
    for(const {batch,bounds,base,list,ids} of batches){
      let n=0,changed=false;
      for(let i=0;i<bounds.length;i++){
        const sphere=bounds[i];
        sphere.radius=base[i]+cullTravel+swing*cullOrigin.distanceTo(sphere.center);
        if(!arenaFrustum.intersectsSphere(sphere))continue;
        if(ids[n]!==i){ids[n]=i;batch.setMatrixAt(n,list[i]);changed=true}
        n++;
      }
      batch.count=n;batch.visible=n>0;
      if(changed)batch.instanceMatrix.needsUpdate=true;
    }
    return;
  }
  for(const {batch,bounds,indices,vertices,faces,planes} of batches){
    const geo=batch.geometry,ids=geo.index.array;
    let visible=0,firstChanged=bounds.length,lastChanged=-1;
    for(let i=0;i<bounds.length;i++){
      const {sphere,base}=bounds[i];
      sphere.radius=base+cullTravel+swing*cullOrigin.distanceTo(sphere.center);
      if(!arenaFrustum.intersectsSphere(sphere)) continue;
      const vertex=i*vertices;
      for(let j=0;j<vertices;j+=4){
        const k=vertex+j;
        // Keep the whole face if any point in the movement envelope can
        // see it. Turning the camera alone cannot change its facing.
        const d=planes[k]*cullOrigin.x+planes[k+1]*cullOrigin.y+planes[k+2]*cullOrigin.z+planes[k+3];
        if(d < -cullTravel-.001) continue;
        if(indices[visible]!==k){
          if(lastChanged<0) firstChanged=visible;
          lastChanged=visible;
          indices[visible]=k;
          const offset=visible*6,baseIndex=j/4*6;
          for(let q=0;q<6;q++) ids[offset+q]=vertex+faces[baseIndex+q];
        }
        visible++;
      }
    }
    geo.setDrawRange(0,visible*6);
    if(lastChanged>=0) uploadRange(geo.index,(lastChanged-firstChanged+1)*6,firstChanged*6);
  }
}
// Rigid parts share one program. Each vertex carries its finish so the
// gun slide, magazine, hands and boss core can still animate independently.
function mobileRigidMaterial(){
  const id="mobile-rigid";
  if(cache.has(id)) return cache.get(id);
  const uniforms=T.UniformsUtils.merge([T.UniformsLib.lights,T.UniformsLib.fog]);
  uniforms.metalMap={value:metalGrain ||=surfaces[2]};
  uniforms.metalSpecular={value:new T.Color(0x515b60)};
  uniforms.toneMappingExposure={value:renderer.toneMappingExposure};
  const mat=new T.ShaderMaterial({
    lights:true,fog:true,toneMapped:false,vertexColors:true,uniforms,
    vertexShader:`
      #include <common>
      #include <lights_pars_begin>
      #include <fog_pars_vertex>
      #include <tonemapping_pars_fragment>
      #include <colorspace_pars_fragment>
      // Approximate the display curve to within a single 8-bit level.
      // Retain the linear segment at black and avoid repeated vector powers.
      vec3 encodeRig(vec3 v){
        vec3 a=sqrt(v), b=sqrt(a), c=sqrt(b);
        vec3 curve=.662002687*a+.684122060*b-.323583601*c-.022541147*v;
        return mix(v*12.92,curve,step(vec3(.0031308),v));
      }
      vec3 displayMetal(vec3 v){
        return encodeRig(ACESFilmicToneMapping(v));
      }
      uniform vec3 metalSpecular;
      varying vec3 baseLight, highlight, surface;
      float fifth(float x){
        float square=x*x;
        return square*square*x;
      }
      void main(){
        vec4 local=vec4(position,1.);
        vec3 localNormal=normal;
        #ifdef USE_INSTANCING
          local=instanceMatrix*local;
          localNormal=mat3(instanceMatrix)*localNormal;
        #endif
        vec4 mvPosition=modelViewMatrix*local;
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        float finishId=color.a*2.;
        surface=vec3(uv*4.,finishId);
        baseLight=color.rgb;
        highlight=vec3(0.);
        if(finishId<1.5){
          vec3 n=normalize(normalMatrix*localNormal);
          vec3 light=getHemisphereLightIrradiance(hemisphereLights[0],n);
          vec3 viewDir=normalize(-mvPosition.xyz);
          for(int i=0;i<NUM_DIR_LIGHTS;i++){
            vec3 d=directionalLights[i].direction;
            vec3 energy=directionalLights[i].color*max(dot(n,d),0.);
            light+=energy;
            if(finishId>.5){
              vec3 halfDir=normalize(d+viewDir);
              float gloss=fifth(fifth(saturate(dot(n,halfDir))));
              vec3 fresnel=mix(metalSpecular,vec3(1.),fifth(1.-saturate(dot(viewDir,halfDir))));
              highlight+=energy*fresnel*(3.375*RECIPROCAL_PI*gloss);
            }
          }
          vec3 albedo=baseLight*light*RECIPROCAL_PI;
          baseLight=displayMetal(albedo+highlight);
          if(finishId>.5){
            // Interpolate the brushed finish in display space. Keep the
            // specular lobe independent of the grain, as on the receiver.
            highlight=(baseLight-displayMetal(albedo*.64+highlight))/.36;
          }
        }else baseLight=encodeRig(color.rgb);
      }`,
    fragmentShader:`
      #include <common>
      #include <fog_pars_fragment>
      uniform sampler2D metalMap;
      varying vec3 baseLight, highlight, surface;
      void main(){
        vec3 rgb=baseLight;
        if(surface.z>.5&&surface.z<1.5)
          rgb+=highlight*(texture2D(metalMap,surface.xy).r-1.);
        gl_FragColor=vec4(rgb,1.);
        #include <fog_fragment>
      }`
  });
  cache.set(id,mat);
  return mat;
}
function combineRigidMeshes(parent) {
  const batches=new Map();
  for(const child of parent.children){
    if(child.isGroup){ combineRigidMeshes(child); continue; }
    if(!child.isMesh||child.userData.animateSeparately||child.material.transparent||!child.geometry.attributes.uv) continue;
    const finish=child.material.userData.mobileBatch;
    const key=touch&&finish&&finish!=="panel-grain"?"rigid":(child.userData.fieldKit?"kit":finish||child.material);
    const batch=batches.get(key)||[];
    batch.push(child); batches.set(key,batch);
  }
  const vertex=new T.Vector3(), normal=new T.Vector3(), normalMatrix=new T.Matrix3();
  for(const [key,meshes] of batches){
    if(meshes.length<2&&key!=="rigid") continue;
    const palette=typeof key==="string";
    let material=meshes[0].material;
    if(key==="rigid") material=mobileRigidMaterial();
    else if(palette){
      const id="vertex-palette:"+key;
      if(!cache.has(id)){
        const neutral=material.clone();
        neutral.color.setHex(0xffffff); neutral.vertexColors=true;
        delete neutral.userData.mobileBatch;
        cache.set(id,neutral);
      }
      material=cache.get(id);
    }
    // Preserve shared vertices on turned parts instead of expanding each triangle.
    const count=meshes.reduce((sum,item)=>sum+item.geometry.attributes.position.count,0);
    const elements=meshes.reduce((sum,item)=>sum+(item.geometry.index?.count||item.geometry.attributes.position.count),0);
    const indices=meshes.some(item=>item.geometry.index)?new (count<65535?Uint16Array:Uint32Array)(elements):null;
    let cursor=0;
    // Keep positions exact for culling. Align normals and texture coordinates
    // to four bytes each, retaining signed UVs on bevels and turned metal.
    const packed=key==="rigid";
    const positions=new Float32Array(count*3);
    const normals=packed?new Int8Array(count*4):new Float32Array(count*3);
    const uvs=packed?new Int16Array(count*2):new Float32Array(count*2);
    // Pack the finish into the fourth byte to avoid RGB8 repacking on mobile.
    const stride=key==="rigid"?4:3;
    const colors=palette?new Uint8Array(count*stride):null;
    const indicators=[];
    let offset=0;
    for(const item of meshes){
      item.updateMatrix(); normalMatrix.getNormalMatrix(item.matrix);
      const {index,attributes:{position,normal:normalAttr,uv}}=item.geometry;
      if(indices){
        const end=index?.count||position.count;
        for(let j=0;j<end;j++) indices[cursor++]=offset+(index?index.getX(j):j);
      }
      const shade=item.material.color;
      let code=0;
      if(stride===4){
        const finish=item.material.userData.mobileBatch;
        if(item.userData.bar) indicators.push({bar:item.userData.bar,offset,count:position.count});
        code=finish==="emissive"?255:finish==="gun-grain"?128:0;
      }
      const r=palette?Math.round(shade.r*255):0, g=palette?Math.round(shade.g*255):0, b=palette?Math.round(shade.b*255):0;
      for(let i=0;i<position.count;i++,offset++){
        vertex.fromBufferAttribute(position,i).applyMatrix4(item.matrix).toArray(positions,offset*3);
        if(code!==255) normal.fromBufferAttribute(normalAttr,i).applyNormalMatrix(normalMatrix);
        if(packed){
          const j=offset*4;
          if(code!==255){
            normals[j]=Math.round(127*normal.x);
            normals[j+1]=Math.round(127*normal.y);
            normals[j+2]=Math.round(127*normal.z);
          }
          if(code===128){
            uvs[offset*2]=Math.round(clamp(uv.getX(i),-4,4)*8191.75);
            uvs[offset*2+1]=Math.round(clamp(uv.getY(i),-4,4)*8191.75);
          }
        }else{
          normal.toArray(normals,offset*3);
          uvs[offset*2]=uv.getX(i); uvs[offset*2+1]=uv.getY(i);
        }
        if(colors){
          const k=offset*stride;
          colors[k]=r; colors[k+1]=g; colors[k+2]=b;
          if(stride===4) colors[k+3]=code;
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.userData.rigidBatch=true;
    if(indicators.length) geo.userData.indicators=indicators;
    if(indices) geo.setIndex(new T.BufferAttribute(indices,1));
    geo.setAttribute("position",new T.BufferAttribute(positions,3));
    geo.setAttribute("normal",new T.BufferAttribute(normals,packed?4:3,packed));
    geo.setAttribute("uv",new T.BufferAttribute(uvs,2,packed));
    if(colors) geo.setAttribute("color",new T.BufferAttribute(colors,stride,true));
    parent.remove(...meshes);
    parent.add(new T.Mesh(geo,material));
  }
}
const gunGeometries=new Map();
// ExtrudeGeometry emits triangle soup. Share only exact attribute tuples,
// retaining every bevel, UV seam and hard edge of the original mesh.
function indexBevels(geo){
  const {position,normal,uv}=geo.attributes;
  const n=position.count,ids=new Uint16Array(n);
  if(n>65535||geo.index) return geo;
  const xyz=position.array,dir=normal.array,tex=uv.array;
  const bits=new Uint32Array(xyz.buffer,xyz.byteOffset,xyz.length);
  const slots=new Uint32Array(1<<Math.ceil(Math.log2(n*2))),mask=slots.length-1;
  let used=0;
  for(let i=0;i<n;i++){
    const a=i*3,b=i*2;
    let h=Math.imul(bits[a],31)^Math.imul(bits[a+1],131)^bits[a+2];
    h=(Math.imul(h^(h>>>16),0x9e3779b1)>>>8)&mask;
    while(slots[h]){
      const j=slots[h]-1,c=j*3,d=j*2;
      if(xyz[a]===xyz[c]&&xyz[a+1]===xyz[c+1]&&xyz[a+2]===xyz[c+2]&&
         dir[a]===dir[c]&&dir[a+1]===dir[c+1]&&dir[a+2]===dir[c+2]&&
         tex[b]===tex[d]&&tex[b+1]===tex[d+1]) break;
      h=(h+1)&mask;
    }
    if(!slots[h]){
      const c=used*3,d=used*2;
      for(let k=0;k<3;k++){ xyz[c+k]=xyz[a+k];dir[c+k]=dir[a+k]; }
      tex[d]=tex[b];tex[d+1]=tex[b+1];
      slots[h]=++used;
    }
    ids[i]=slots[h]-1;
  }
  for(const attr of [position,normal,uv]){
    attr.array=attr.array.subarray(0,used*attr.itemSize);
    attr.count=used;
  }
  geo.setIndex(new T.BufferAttribute(ids,1));
  return geo;
}
function sculpt(p,name,shade,points,width,bevel=.01) {
  if(!gunGeometries.has(name)){
    const outline=new T.Shape();
    outline.moveTo(...points[0]);
    for(const point of points.slice(1)) outline.lineTo(...point);
    outline.closePath();
    const geometry=new T.ExtrudeGeometry(outline,{
      depth:width-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,
      bevelSegments:touch?(bevel>=.01?2:1):3,steps:1
    });
    geometry.translate(0,0,bevel-width/2);
    geometry.rotateY(-Math.PI/2);
    gunGeometries.set(name,touch?indexBevels(geometry):geometry);
  }
  const m=new T.Mesh(gunGeometries.get(name),textured(shade,true));
  p.add(m);
  return m;
}
function turned(p,name,shade,profile,x=0,y=0,z=0) {
  if(!gunGeometries.has(name)){
    const section=profile.map(([radius,length])=>new T.Vector2(radius,length));
    const radius=Math.max(...profile.map(point=>point[0]));
    const sides=touch?(radius<=.015?10:radius<=.026?14:radius<=.05?20:28):40;
    const geometry=new T.LatheGeometry(section,sides);
    // A closed end has only one non-degenerate triangle per segment.
    if(touch&&profile.some(point=>point[0]===0)){
      const valid=[],ids=geometry.index.array;
      for(let i=0;i<ids.length;i+=3){
        let axis=0;
        for(let j=i;j<i+3;j++) if(profile[ids[j]%profile.length][0]===0) axis++;
        if(axis<2) valid.push(ids[i],ids[i+1],ids[i+2]);
      }
      geometry.setIndex(valid);
    }
    geometry.rotateX(Math.PI/2);
    gunGeometries.set(name,geometry);
  }
  const m=new T.Mesh(gunGeometries.get(name),textured(shade,true));
  m.position.set(x,y,z); p.add(m);
  return m;
}
function hardware(p,name,shade,x,y,z,r,length) {
  const m=turned(p,name,shade,[[0,-length/2],[r*.79,-length/2],[r,-length*.33],[r,length*.34],[r*.8,length/2],[0,length/2]],x,y,z);
  return m;
}
const gunFinish={dark:0x202020, steel:0x525250, bare:0x8d8a82, polymer:0x34332d, grip:0x23221f, accent:0x5f5d55, glass:0x68adab};
function rifleModel(g,mag,action) {
  const {dark,steel,bare,polymer,grip,accent}=gunFinish;
  sculpt(g,"rifle receiver",steel,[[-.76,.086],[-.668,.11],[-.344,.106],[-.279,.051],[-.277,-.027],[-.358,-.08],[-.643,-.078],[-.738,-.048]],.168,.019);
  sculpt(g,"rifle lower",dark,[[-.759,-.047],[-.659,-.063],[-.481,-.052],[-.308,-.048],[-.298,-.109],[-.382,-.134],[-.524,-.107],[-.596,-.153],[-.75,-.144],[-.773,-.117]],.147,.012);
  sculpt(g,"rifle stock",polymer,[[-.362,-.036],[-.299,.054],[-.196,.04],[-.093,.029],[-.081,-.117],[-.133,-.185],[-.208,-.157],[-.213,-.118],[-.264,-.085],[-.338,-.111]],.115,.015);
  sculpt(g,"rifle pad",grip,[[-.109,.03],[-.075,.026],[-.066,-.082],[-.075,-.136],[-.126,-.188],[-.152,-.177],[-.113,-.122]],.13,.010);
  sculpt(g,"rifle grip",polymer,[[-.524,-.098],[-.412,-.098],[-.392,-.137],[-.379,-.224],[-.365,-.305],[-.417,-.329],[-.481,-.305],[-.490,-.237],[-.510,-.171]],.096,.018);
  sculpt(g,"rifle guard front",dark,[[-.582,-.105],[-.550,-.112],[-.555,-.170],[-.542,-.201],[-.502,-.207],[-.481,-.191],[-.474,-.211],[-.509,-.231],[-.556,-.217],[-.582,-.182]],.081,.008);
  const trigger=sculpt(g,"rifle trigger",accent,[[-.512,-.125],[-.492,-.125],[-.499,-.156],[-.52,-.182],[-.537,-.174],[-.516,-.156]],.022,.004);
  trigger.position.z=-.007;
  // A continuous barrel is exposed through the open handguard.
  turned(g,"rifle barrel",bare,[[.030,-1.461],[.032,-1.277],[.041,-1.254],[.041,-.757],[.064,-.741],[.064,-.701]],0,.018);
  turned(g,"muzzle collar",steel,[[.027,-1.52],[.049,-1.52],[.056,-1.499],[.056,-1.412],[.047,-1.394],[.036,-1.394],[.036,-1.47],[.027,-1.52]],0,.018);
  const muzzleInset=material(0x0a0e12);
  const bore=hardware(g,"muzzle shadow",dark,0,.018,-1.461,.025,.014);
  bore.material=muzzleInset;
  for(let i=0;i<5;i++){
    const z=-1.19+i*.098;
    turned(g,"handguard rib",dark,[[.068,-.021],[.083,-.021],[.093,-.012],[.096,.011],[.086,.022],[.068,.022],[.068,-.021]],0,.011,z);
  }
  sculpt(g,"rifle upper handguard",steel,[[-1.219,.077],[-1.174,.097],[-.78,.099],[-.713,.077],[-.751,.057],[-1.179,.058]],.122,.012);
  sculpt(g,"rifle lower handguard",polymer,[[-1.229,-.038],[-1.184,-.08],[-.915,-.104],[-.752,-.085],[-.751,-.062],[-.945,-.072],[-1.178,-.056]],.135,.015);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-1.088+i*.095;
      const strut=sculpt(g,"rail web",steel,[[-.045,.030],[.025,.044],[.045,.023],[.013,.000],[-.04,-.006]],.031,.006);
      strut.position.set(side*.066,.037,z);
    }
    const lever=sculpt(g,"rifle selector",dark,[[-.035,.012],[.001,.017],[.039,.003],[.043,-.012],[.001,-.017]],.022,.005);
    lever.position.set(side*.091,-.025,-.417);
    for(const z of [-.361,-.477,-.694]){
      const pin=hardware(g,"rifle receiver pin",bare,side*.089,-.041,z,.012,.010);
      pin.rotation.y=Math.PI/2;
    }
    const finishLine=sculpt(g,"rail side inlay",accent,[[-.19,-.007],[-.143,.009],[.023,.009],[.047,-.008]],.007,.002);
    finishLine.position.set(side*.084,.064,-.481);
  }
  sculpt(action,"rifle bolt",bare,[[-.645,.044],[-.511,.048],[-.498,.014],[-.656,.011]],.183,.007);
  for(let i=0;i<13;i++){
    const rail=hardware(g,"picatinny scallop",dark,0,.111,-.479-i*.047,.014,.118);
    rail.rotation.y=Math.PI/2;
  }
  sculpt(g,"scope mount",dark,[[-.795,.107],[-.61,.107],[-.586,.145],[-.614,.172],[-.764,.171],[-.789,.149]],.143,.012);
  turned(g,"rounded scope",dark,[[.053,-.817],[.068,-.817],[.075,-.802],[.075,-.785],[.059,-.773],[.058,-.681],[.067,-.67],[.067,-.644],[.058,-.633],[.050,-.633],[.05,-.669],[.047,-.782],[.053,-.817]],0,.218);
  turned(g,"optic rear ring",steel,[[.050,-.656],[.064,-.656],[.068,-.649],[.067,-.636],[.058,-.629],[.050,-.629],[.050,-.656]],0,.218);
  turned(g,"optic copper seal",accent,[[.049,-.634],[.052,-.627],[.054,-.627],[.055,-.633]],0,.218);
  for(let i=0;i<4;i++){
    const angle=(i+.5)*Math.PI/2;
    const x=.059*Math.sin(angle),y=.218+.059*Math.cos(angle);
    hardware(g,"optic fastener",bare,x,y,-.623,.0046,.005);
    inlay(g,dark,x,y,-.620,.006,.0013,.0006,false).rotation.z=angle;
  }
  const dial=hardware(g,"optic dial",steel,.078,.219,-.718,.024,.031);
  dial.rotation.y=Math.PI/2;
  for(let i=0;i<4;i++){
    const x=.067+i*.007;
    const rib=hardware(g,"dial grip",i===3?accent:grip,x,.219,-.718,.0247,.0028);
    rib.rotation.y=Math.PI/2;
  }
  // Recessed identification plate, fasteners and datum lines above the ammo display.
  shell(g,grip,0,.173,-.575,.092,.019,.008);
  for(const s of [-1,1]){
    hardware(g,"mount lock",steel,s*.054,.172,-.573,.0065,.009);
    inlay(g,dark,s*.054,.172,-.568,.009,.0014,.001,false).rotation.z=s*.62;
    for(let j=0;j<3;j++)
      inlay(g,j===0?accent:steel,s*(.037-j*.004),.173,-.570,.0019,.009,.001,false).rotation.z=-.39;
  }
  mag.position.set(0,-.113,-.654);
  sculpt(mag,"curved magazine",polymer,[[-.085,.012],[.073,.012],[.074,-.072],[.060,-.144],[.015,-.220],[-.054,-.266],[-.154,-.278],[-.175,-.242],[-.135,-.199],[-.105,-.141],[-.089,-.086]],.121,.017);
  sculpt(mag,"magazine base",steel,[[-.185,-.239],[-.158,-.272],[-.055,-.262],[-.045,-.278],[-.15,-.299],[-.179,-.287],[-.198,-.255]],.129,.01);
  for(const side of [-1,1]) for(let i=0;i<4;i++){
    const gc=sculpt(mag,"mag stamp",dark,[[-.048,.02],[-.038,.031],[.03,.024],[.035,.013],[.005,-.003],[-.044,.004]],.012,.004);
    gc.position.set(side*.06,-.066-i*.047,.021-i*i*.006);
    gc.rotation.x=-i*.2;
  }
  stamp(g,"V–17 / ORBITAL",-.106,.050,-.57,true);
  return {muzzle:-1.53,sight:.218,magY:-.113,magZ:-.654};
}
function pistolModel(g,mag,action) {
  const {dark,steel,bare,polymer,grip,accent}=gunFinish;
  sculpt(action,"pistol milled slide",steel,[[-.878,.04],[-.855,.104],[-.805,.125],[-.357,.127],[-.303,.109],[-.273,.065],[-.276,.021],[-.313,-.004],[-.856,-.002]],.136,.018);
  sculpt(action,"pistol slide rear cap",dark,[[-.341,-.003],[-.297,.004],[-.267,.049],[-.271,.080],[-.304,.112],[-.336,.102]],.121,.010);
  const rear=hardware(action,"pistol striker housing",dark,0,.054,-.257,.039,.022);
  rear.scale.set(1.22,.87,1);
  hardware(action,"pistol striker dot",bare,0,.055,-.245,.013,.010);
  const chamberPin=hardware(action,"slide pin",dark,.074,.033,-.734,.013,.014);
  chamberPin.rotation.y=Math.PI/2;
  sculpt(g,"pistol frame",dark,[[-.858,-.009],[-.816,-.052],[-.655,-.07],[-.583,-.091],[-.542,-.072],[-.437,-.067],[-.359,-.093],[-.289,-.068],[-.278,-.030],[-.305,-.012]],.119,.013);
  sculpt(g,"pistol handle",polymer,[[-.542,-.066],[-.426,-.053],[-.381,-.095],[-.351,-.148],[-.315,-.243],[-.322,-.312],[-.361,-.334],[-.465,-.317],[-.495,-.278],[-.503,-.209],[-.516,-.137]],.114,.021);
  sculpt(g,"pistol trigger guard",polymer,[[-.66,-.067],[-.622,-.074],[-.624,-.142],[-.601,-.161],[-.552,-.168],[-.521,-.147],[-.512,-.173],[-.55,-.196],[-.609,-.195],[-.652,-.166],[-.672,-.101]],.091,.009);
  sculpt(g,"pistol trigger",accent,[[-.551,-.077],[-.524,-.086],[-.532,-.119],[-.552,-.144],[-.57,-.137],[-.551,-.116]],.024,.006);
  turned(g,"pistol barrel",bare,[[.022,-.925],[.033,-.925],[.039,-.907],[.039,-.884],[.030,-.869],[.028,-.514],[.022,-.514],[.022,-.925]],0,.056);
  hardware(g,"pistol recoil cap",steel,0,.011,-.875,.014,.035);
  hardware(g,"pistol bore shadow",dark,0,.056,-.91,.022,.012).material=material(0x07090a);
  sculpt(g,"pistol chamber",bare,[[-.631,.068],[-.608,.116],[-.513,.120],[-.467,.090],[-.483,.046],[-.608,.038]],.110,.010);
  for(const side of [-1,1]){
    const port=sculpt(action,"pistol ejection recess",dark,[[-.614,.069],[-.563,.087],[-.484,.088],[-.451,.064],[-.463,.039],[-.606,.039]],.008,.003);
    port.position.x=side*.067;
    for(let i=0;i<6;i++){
      const groove=sculpt(action,"slide serration",dark,[[-.013,-.033],[.0,-.036],[.019,.039],[.003,.041]],.011,.004);
      groove.position.set(side*.07,.056,-.318-i*.018);
    }
    if(!touch||side===1) sculpt(g,"pistol grip panel",grip,[[-.48,-.125],[-.424,-.108],[-.389,-.18],[-.35,-.278],[-.371,-.302],[-.46,-.288],[-.473,-.261]],.127,.009);
    for(let i=0;i<5;i++) for(let j=0;j<3;j++){
      const dot=mesh(g,"oct",0x586964,side*.071,-.157-i*.026,-.463+i*.016+j*.019,.010,.014,.014);
      dot.rotation.y=.68;
    }
  }
  const sightHeight=.151;
  for(const side of [-1,1]){
    const notch=sculpt(action,"pistol iron sight",dark,[[-.364,.118],[-.304,.117],[-.313,.154],[-.352,.155]],.035,.007);
    notch.position.x=side*.043;
    mesh(action,"sphere",0xc0e9d7,side*.040,.143,-.313,.014,.012,.013,true);
  }
  sculpt(action,"front iron sight",dark,[[-.832,.118],[-.79,.119],[-.794,.147],[-.822,.151]],.027,.007);
  mesh(action,"sphere",0xffbc5c,0,.151,-.767,.014,.014,.014,true);
  mag.position.set(0,-.269,-.365);
  sculpt(mag,"pistol detachable magazine",steel,[[-.089,.083],[.012,.093],[.048,-.061],[.031,-.079],[-.075,-.075]],.087,.011);
  sculpt(mag,"pistol baseplate",grip,[[-.102,-.057],[.049,-.062],[.063,-.081],[.049,-.104],[-.091,-.099],[-.106,-.087]],.115,.009);
  stamp(action,"L–9 HORIZON",-.077,.067,-.717);
  return {muzzle:-.935,sight:sightHeight,magY:-.269,magZ:-.365};
}
function gloveModel(parent,side) {
  const h=group(parent);
  const sleeve=mesh(h,"sphere",0x354951,side*.051,-.102,.182,.190,.139,.383);
  sleeve.material=new T.MeshStandardMaterial({map:surfaces[3],roughness:.91});
  sleeve.rotation.set(.33,0,side*-.20);
  const cuff=turned(h,"glove cuff",0x1a2428,[[.059,-.034],[.067,-.032],[.071,-.018],[.073,.019],[.065,.031]],side*.024,-.059,.087);
  cuff.rotation.x=-.28;
  for(let i=0;i<3;i++){
    const band=turned(h,"ribbed wrist",i===1?0x687476:0x1d2b2f,[[.071,-.005],[.078,-.004],[.078,.004],[.071,.005]],side*.024,-.057-i*.005,.078+i*.014);
    band.rotation.x=-.28;
  }
  shell(h,0x202829,side*.055,.005,.011,.036,.113,.13).rotation.z=-side*.17;
  for(let j=0;j<3;j++)shell(h,0x59675e,side*.075,.036-j*.027,.009,.016,.017,.079).rotation.y=side*.2;
  const palm=mesh(h,"sphere",0x303b38,0,0,0,.113,.142,.135);
  palm.rotation.z=side*.14;
  const knuckle=mesh(h,"sphere",0x39463f,side*.047,.018,.004,.052,.10,.091);
  knuckle.rotation.y=side*.35;
  for(let i=0;i<4;i++){
    const finger=mesh(h,"sphere",0x293332,-side*.037,.040-i*.027,-.038,.105,.034,.086);
    finger.rotation.set(-.16,side*.53,-side*.24);
    mesh(h,"sphere",0x49534f,-side*.055,.044-i*.027,-.052,.058,.024,.041);
  }
  const thumb=mesh(h,"sphere",0x3e4b45,side*.030,-.018,-.046,.065,.055,.142);
  thumb.rotation.set(.26,-side*.39,side*.21);
  return h;
}
const weaponRigs=new Map(),handTemplates=new Map();
// A triangle facing away from every point in this sphere cannot be seen
// during normal recoil. Keep the rest of the indices for reloads and ADS.
const eyeMargin=.06,localEye=new T.Vector3(),inversePose=new T.Matrix4();
const gunClip=new T.Matrix4(),gunBounds=new T.Frustum(),clipMargin=.042;
function partitionGunFaces(geo,eye,frustum){
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
  const points=geo.attributes.position,ids=geo.index.array;
  const ordered=new ids.constructor(ids.length);
  let front=0,back=ids.length;
  for(let i=0;i<ids.length;i+=3){
    a.fromBufferAttribute(points,ids[i]);
    b.fromBufferAttribute(points,ids[i+1]).sub(a);
    c.fromBufferAttribute(points,ids[i+2]).sub(a);
    n.crossVectors(b,c);
    const away=n.dot(eye)-n.dot(a)<-eyeMargin*n.length();
    const offset=away?(back-=3):front;
    ordered[offset]=ids[i]; ordered[offset+1]=ids[i+1]; ordered[offset+2]=ids[i+2];
    if(!away) front+=3;
  }
  // Keep a second prefix for the hip pose. A face can be omitted only if
  // all three vertices are beyond the same expanded side plane.
  const planes=frustum.planes.slice(0,4).map(p=>p.clone());
  let inside=0,off=front;
  for(let i=0;i<front;i+=3){
    a.fromBufferAttribute(points,ordered[i]);
    b.fromBufferAttribute(points,ordered[i+1]);
    c.fromBufferAttribute(points,ordered[i+2]);
    let outside=false;
    for(const p of planes){
      if(p.distanceToPoint(a)<-clipMargin&&p.distanceToPoint(b)<-clipMargin&&p.distanceToPoint(c)<-clipMargin){
        outside=true; break;
      }
    }
    const at=outside?(off-=3):inside;
    ids[at]=ordered[i];ids[at+1]=ordered[i+1];ids[at+2]=ordered[i+2];
    if(!outside) inside+=3;
  }
  ids.set(ordered.subarray(front),front);
  if(!geo.boundingSphere) geo.computeBoundingSphere();
  geo.index.needsUpdate=true;
  return geo.userData.hip={eye:eye.clone(),count:front,inside,planes};
}
function selectGunFaces(){
  held.updateMatrixWorld(true);
  for(const obj of gunRig.solids){
    const geo=obj.geometry;
    localEye.setFromMatrixPosition(inversePose.copy(obj.matrixWorld).invert());
    gunBounds.setFromProjectionMatrix(gunClip.multiplyMatrices(viewCamera.projectionMatrix,obj.matrixWorld));
    const hip=geo.userData.hip||partitionGunFaces(geo,localEye,gunBounds);
    const near=hip.eye.distanceToSquared(localEye)<eyeMargin*eyeMargin;
    let useClip=near;
    const sphere=geo.boundingSphere;
    for(let i=0;useClip&&i<4;i++){
      const a=hip.planes[i],b=gunBounds.planes[i];
      // Upper bound on how far this plane moved anywhere on the mesh.
      useClip=b.distanceToPoint(sphere.center)-a.distanceToPoint(sphere.center)
        +sphere.radius*a.normal.distanceTo(b.normal)<clipMargin;
    }
    geo.setDrawRange(0,useClip?hip.inside:near?hip.count:geo.index.count);
  }
}
function attachHands(g){
  return [1,-1].map(side=>{
    if(!handTemplates.has(side)){
      const hand=gloveModel(g,side);
      combineRigidMeshes(hand);
      handTemplates.set(side,hand);
      return hand;
    }
    const hand=handTemplates.get(side).clone();
    g.add(hand);
    return hand;
  });
}
function modelGun(slot) {
  held.clear();
  const tier=duel?0:profile.weapon>=4?2:profile.weapon>=2?1:0;
  const id=slot+":"+tier+":"+(duel?slot:profile.loadout[slot]);
  if(weaponRigs.has(id)){
    gunRig=weaponRigs.get(id); held.add(gunRig.g); return;
  }
  const g=group(held), magazine=group(g), action=group(g);
  const data=slot===0?rifleModel(g,magazine,action):pistolModel(g,magazine,action);
  finishWeapon(g,action,slot,tier);
  for(const sign of [-1,1]){
    const z=slot?-.198:-.45,y=slot?.056:.012,x=sign*(slot?.051:.1);
    for(let j=0;j<8;j++){
      const rib=mesh(g,"shell",0x191b1b,x,y,z-j*.014,.008,.054,.006);rib.rotation.x=.21;
    }
    for(const j of [-1,1]){
      const screw=mesh(g,"post",0x878379,x,y-.024,z+j*.108,.014,.012,.014);
      screw.rotation.z=Math.PI*.5;
    }
  }
  const variant=duel?slot:profile.loadout[slot];
  if(variant>=2){
    const finish=[0,0,0x9b693d,0x947e58,0x485a3f,0x7c4940][variant];
    for(const sign of [-1,1]){
      const trim=mesh(g,"bevel",finish,sign*(slot?.027:.043),slot?.024:.012,slot?-.071:-.18,.012,.038,slot?.118:.25);
      trim.material=textured(finish,true);
    }
    if(variant===4) mesh(magazine,"post",0x3e4740,0,-.135,-.10,.168,.14,.168).rotation.z=Math.PI/2;
  }
  // Machined rear sight and engraved witness marks around the ocular ring.
  if(!slot){
    for(let j=0;j<40;j++){
      const a=j*tau/40;
      const knurl=mesh(g,"box",j%5?0x383e40:0xad9b74,.061*Math.sin(a),.218+.061*Math.cos(a),-.627,.003,j%5?.006:.01,.004);
      knurl.rotation.z=-a;
    }
    for(let j=0;j<6;j++)box(g,j%3?0x656763:0xb4a684,0,.103,-.359-.035*j,.117,.004,.002);
  }else{
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const cut=box(action,0x313638,side*.067,.052,-.252-.019*j,.006,.059,.008);
      cut.rotation.x=-.31;
    }
  }
  const gauge=instrumentWeapon(g,action,slot,tier);
  const flash=group(g); flash.position.set(0,slot===0?.018:.056,data.muzzle);

  mesh(flash,"oct",0xff943c,0,0,-.076,slot===0?.20:.15,.14,.35,true);
  mesh(flash,"oct",0xffffdf,0,0,-.043,.100,.074,.28,true);
  const rays=slot?4:6;
  for(let i=0;i<rays;i++){
    const a=tau*i/rays,r=slot?.052:.071;
    const jet=mesh(flash,"oct",i%2?0xff7c26:0xffd374,Math.sin(a)*r,Math.cos(a)*r,-.08,
      .024,r*2.3,i%2?.09:.155,true);
    jet.rotation.set(-.32,0,-a,"ZXY");
  }
  const flashLight=new T.PointLight(0xffb15f,0,3); flashLight.position.copy(flash.position);
  if(!touch) g.add(flashLight);
  flash.visible=false;
  combineRigidMeshes(g);
  if(touch) g.traverse(obj=>{
    if(obj.geometry?.userData.indicators) gauge.geometry=obj.geometry;
  });
  const hands=attachHands(g);
  const solids=[];
  if(touch) g.traverse(obj=>{
    if(obj.geometry?.userData.rigidBatch&&obj.geometry.index?.count>=300&&obj.material.side===T.FrontSide) solids.push(obj);
  });
  gunRig={g,action,magazine,hands,flash,flashLight,gauge,solids,...data};
  weaponRigs.set(id,gunRig);
}
function instrumentWeapon(g,action,slot,tier){
  const {bare,dark,grip,accent}=gunFinish;
  const trim=[0x93928a,0x9e9984,0xad915d][tier];
  const mount=slot?action:g;
  if(!slot){
    // Ribbed charging handle, heat baffles and brass witness marks.
    box(g,dark,0,.099,-.34,.185,.019,.078);
    const bridge=box(g,grip,0,.079,-.303,.131,.009,.057);
    bridge.rotation.x=.69;
    // Sloped rear lock follows the receiver chamfer.
    const lock=box(g,dark,0,.096,-.301,.12,.012,.083);
    lock.rotation.x=.69;
    for(let i=-1;i<=1;i++){
      const rib=box(g,i?accent:trim,i*.025,.103,-.295,.014,.004,.052,!i);
      rib.rotation.x=.69;
    }
    for(let i=0;i<3;i++){
      const fin=box(g,i===0?accent:dark,0,.047-i*.003,-.272+i*.026,.112,.012,.013);
      fin.rotation.x=.14;
    }
    for(let i=0;i<5;i++){
      box(g,i===0?accent:grip,0,.111,-.369+.013*i,.154,.008,.006);
    }
    for(const side of [-1,1]){
      box(g,bare,.078*side,.076,-.348,.011,.032,.109);
      inlay(g,trim,side*.061,.082,-.291,.019,.004,.004);
      for(let i=0;i<4;i++)
        box(g,grip,side*.087,.04,-.332-.026*i,.009,.055,.012).rotation.x=.25;
    }
    const spine=box(g,dark,0,.122,-.437,.117,.014,.169);
    spine.rotation.x=.082;
    for(const side of [-1,1]){
      const rail=box(g,bare,side*.057,.131,-.437,.004,.004,.161);
      rail.rotation.x=.082;
      for(const z of [-.38,-.495]){
        mesh(g,"post",grip,side*.043,.132-(z+.437)*.082,z,.017,.006,.017);
      }
      for(let i=0;i<2;i++){
        const mark=box(g,i?accent:bare,side*.014,.135-i*.002,-.461+i*.029,.035,.004,.007);
        mark.rotation.y=side*.56;
      }
    }
    // Knurled ocular bezel and four luminous index marks around the clear aperture.
    for(let i=0;i<36;i++){
      const a=tau*i/36, cardinal=i%9===0;
      const tick=inlay(g,cardinal?trim:dark,.059*Math.sin(a),.218+.059*Math.cos(a),-.628,
        cardinal?.008:.004,cardinal?.016:.008,.006,cardinal);
      tick.rotation.z=-a;
    }
    for(const side of [-1,1]){
      box(g,grip,.071*side,.123,-.695,.012,.044,.146);
      box(g,accent,.078*side,.129,-.696,.004,.006,.116);
      for(const z of [-.739,-.654]){
        const pin=mesh(g,"post",bare,side*.081,.116,z,.019,.009,.019);
        pin.rotation.z=Math.PI/2;
      }
    }
  }else{
    // Stepped rear plate and a brass chamber window travel with the slide.
    shell(action,dark,0,.114,-.555,.082,.010,.133);
    box(action,accent,0,.120,-.552,.059,.006,.085);
    const striker=mesh(action,"post",bare,0,.054,-.241,.054,.01,.054);
    striker.rotation.x=Math.PI/2;
    const recess=mesh(action,"post",grip,0,.054,-.234,.039,.006,.039);
    recess.rotation.x=Math.PI/2;
    box(action,accent,0,.054,-.229,.026,.005,.002).rotation.z=.64;
    for(const side of [-1,1]){
      box(action,grip,side*.048,.061,-.266,.016,.057,.016).rotation.z=-side*.19;
      inlay(action,trim,side*.044,.142,-.301,.012,.009,.005);
      inlay(action,accent,side*.047,.132,-.299,.017,.0025,.003);
      for(let i=0;i<4;i++) box(action,bare,side*.048,.111,-.456-i*.018,.019,.006,.006);
    }
  }
  const y=slot?.101:.145,z=slot?-.287:-.563;
  shell(mount,grip,0,y,z,.103,.029,.017);
  box(mount,bare,0,y-.013,z+.009,.099,.003,.003);
  const bars=[];
  for(let i=0;i<5;i++){
    const lamp=inlay(mount,trim,(i-2)*.018,y,z+.010,.013,.014,.004);
    lamp.userData.bar=i+1;
    if(!touch){ lamp.userData.animateSeparately=true; bars.push(lamp); }
  }
  return {bars,trim,level:-1};
}
function setAmmoGauge(p){
  const gauge=gunRig.gauge;
  const level=Math.ceil(5*p.mag[p.slot]/weapons[p.slot].ammo);
  if(gauge.level===level) return;
  if(touch){
    const geo=gauge.geometry,colors=geo.attributes.color;
    colors.clearUpdateRanges();
    const tint=new T.Color();
    for(const {bar,offset,count} of geo.userData.indicators){
      tint.setHex(bar>level?0x1c282d:level===1?0xff581f:gauge.trim);
      for(let i=offset;i<offset+count;i++) colors.setXYZ(i,tint.r,tint.g,tint.b);
    }
    const spans=geo.userData.indicators;
    const start=spans[0].offset,last=spans[spans.length-1];
    colors.addUpdateRange(start*colors.itemSize,(last.offset+last.count-start)*colors.itemSize);
    colors.needsUpdate=true;
  }else{
    gauge.bars.forEach((lamp,i)=>lamp.material=material(i>=level?0x1c282d:level===1?0xff581f:gauge.trim,true));
  }
  gauge.level=level;
}
function finishWeapon(g,action,slot,tier) {
  const steel=0x879a9c, dark=0x273338, finish=[0x41453e,0x5f5c4d,0x8c7043][tier];
  if(slot===0){
    const collars=[[-1.29,.019,.040],[-1.36,.018,.052],[-1.46,.018,.055]];
    for(const [z,y,r] of collars) turned(g,"barrel-rim:"+z,steel,[[r-.005,-.006],[r,-.006],[r,.006],[r-.005,.006]],0,y,z);
    for(const side of [-1,1]){
      sculpt(g,"receiver review panel",dark,[[-.675,.042],[-.611,.082],[-.51,.075],[-.49,.025],[-.536,-.005],[-.655,-.005]],.017,.006).position.x=side*.088;
      for(let i=0;i<4;i++){
        const inset=sculpt(g,"receiver detail groove",steel,[[-.018,-.012],[-.008,-.013],[.007,.012],[-.003,.016]],.01,.003);
        inset.position.set(side*.098,.029,-.639+i*.022);
      }
      box(g,finish,side*.099,.024,-.518,.009,.026,.13,tier>0).rotation.x=-.04;
      for(let i=0;i<5;i++){
        const finishLine=box(g,0x6a7d78,side*.058,-.052,-.11-i*.023,.006,.018,.012);
        finishLine.rotation.x=-.39;
      }
    }
  }else for(const side of [-1,1]){
    const flank=sculpt(action,"slide bevel panel",dark,[[-.843,-.011],[-.806,.021],[-.71,.024],[-.696,-.009],[-.735,-.024],[-.807,-.025]],.011,.004);
    flank.position.set(side*.067,.045,0);
    for(let i=0;i<3;i++){
      const notch=box(action,finish,side*.074,.05,-.823+i*.024,.006,.021,.008,tier>0);
      notch.rotation.x=.28;
    }
    const safety=hardware(g,"pistol frame disk",steel,side*.065,-.044,-.42,.013,.012);
    safety.rotation.y=Math.PI/2;
  }
}
function stamp(parent,text,x,y,z,lens=false) {
  if(!document.createElement) return;
  const id="stamp:"+text;
  if(!cache.has(id)){
    const density=lens?(touch?2:4):1;
    const canvas=document.createElement("canvas"); canvas.width=256*density; canvas.height=(lens?128:48)*density;
    const ctx=canvas.getContext("2d",{willReadFrequently:touch});
    ctx.scale(density,density);
    ctx.font="bold 25px monospace"; ctx.fillStyle="#daeae6"; ctx.textBaseline="middle";
    ctx.fillText(text,6,21,243);
    ctx.fillStyle="#7ff4d4";ctx.fillRect(6,39,65,3);
    for(let i=0;i<24;i++) ctx.fillRect(82+i*7,37,i%3===0?4:2,6);
    if(lens){
      // Lens coating and range marks share the receiver texture and draw.
      const glass=ctx.createRadialGradient(128,88,8,128,88,40);
      glass.addColorStop(0,"rgba(67,205,198,.045)");
      glass.addColorStop(.78,"rgba(31,122,140,.19)");
      glass.addColorStop(1,"rgba(125,238,234,.58)");
      ctx.fillStyle=glass;ctx.fillRect(88,48,80,80);
      ctx.save();ctx.translate(128,88);
      ctx.strokeStyle="rgba(169,255,242,.8)";ctx.lineWidth=.48;
      for(let i=0;i<4;i++){
        ctx.beginPath();ctx.arc(0,0,33,.14,1.43);ctx.stroke();
        for(let j=-3;j<=3;j++){
          ctx.save();ctx.rotate(j*Math.PI/16);
          ctx.fillStyle=j?"#82d7cf":"#ffe0ad";
          ctx.fillRect(-.23,-33,.46,j?1.6:4);
          ctx.restore();
        }
        ctx.rotate(Math.PI/2);
      }
      ctx.restore();
    }
    // The marking is immutable. Upload the CPU pixels directly on phones
    // instead of synchronizing two canvas contexts during the first shot.
    let map;
    if(touch){
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      map=new T.DataTexture(new Uint8Array(pixels.buffer),canvas.width,canvas.height);
      map.flipY=true;
      map.minFilter=map.magFilter=T.LinearFilter;
      map.needsUpdate=true;
    }else map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    cache.set(id,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:!touch,fog:!touch}));
  }
  const geoId=id+":mesh";
  if(!cache.has(geoId)){
    const plane=new T.PlaneGeometry(.167,.031);
    plane.rotateY(Math.sign(x)*Math.PI/2).translate(x,y,z);
    if(lens){
      const badge=new T.PlaneGeometry(.051,.0095).translate(0,.173,-.570);
      const glass=new T.CircleGeometry(.049,24).translate(0,.218,-.778);
      const uv=plane.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setY(i,.625+.375*uv.getY(i));
      badge.attributes.uv.copy(uv);
      const guv=glass.attributes.uv;
      for(let i=0;i<guv.count;i++) guv.setXY(i,(89+78*guv.getX(i))/256,(1+78*guv.getY(i))/128);
      const combined=new T.BufferGeometry();
      for(const name of ["position","normal","uv"]){
        const a=plane.attributes[name],b=glass.attributes[name],c=badge.attributes[name];
        combined.setAttribute(name,new T.Float32BufferAttribute([...a.array,...c.array,...b.array],a.itemSize));
      }
      combined.setIndex([...plane.index.array,...Array.from(badge.index.array,i=>i+4),...Array.from(glass.index.array,i=>i+8)]);
      cache.set(geoId,combined);
    }else cache.set(geoId,plane);
  }
  const stampMesh=new T.Mesh(cache.get(geoId),cache.get(id));
  if(frontPass) stampMesh.layers.set(1);
  parent.add(stampMesh);
}
const enemyModels=new Map();
function enemyTemplate(type){
  if(!enemyModels.has(type)){
    const template=buildEnemyModel(type);
    combineRigidMeshes(template); enemyModels.set(type,template);
  }
  return enemyModels.get(type);
}
function ordinaryModel(type) {
  const enemy=enemyTemplate(type).clone();
  actorLayer.add(enemy); return enemy;
}
// Curved profiles in local space, with variable elliptical cross sections.
// Elliptical section mesh. The front and back have independent photographic UVs.
// Rows: fraction from crown, outside x, inside x, depth radius, forward offset.
function uniformBody(type,heavy=false,k=0){
 const g=new T.Group(),height=heavy?2.14:1.84,matKey="uniform"+type+k;
 if(!cache.has(matKey))cache.set(matKey,new T.MeshStandardMaterial({
   color:heavy?[0xffffff,0xb1c3cc,0xe5b399][k]:({runner:0xeab99c,shield:0xb9c3bd,sentry:0xffffff,sniper:0xa9b99a,medic:0xe0e4d1}[type]),
   map:unitTexture,roughness:.88,side:T.DoubleSide,emissiveMap:unitTexture,emissive:0x565656
 }));
 const mat=cache.get(matKey);
 function skin(parent,s,rows,pivot=0,offset=0){
   const pos=[],uv=[],ids=[],count=touch?12:18;
   for(let face=0;face<2;face++){
     const base=pos.length/3;
     rows.forEach(([v,outer,inner,depth,z=0],i)=>{
       for(let j=0;j<=count;j++){
         const a=Math.PI*(j/count-.5),x=(outer+inner)/2+Math.sin(a)*(outer-inner)*.5;
         const front=face===0?1:-1;
         pos.push((s*x*height),height*(1-v)-pivot,z+depth*Math.cos(a)*front+offset);
         const sample=(outer+inner)/2+Math.sin(a)*(outer-inner)*.436;
         uv.push((face?.75:.25)+sample*s*front*.49,1-(heavy?.5:0)-(.008+.483*v));
         if(i&&j){const b=base+i*(count+1)+j,c=b-count-1;
           if(s*front>0)ids.push(c-1,b-1,b,c-1,b,c);else ids.push(c-1,b,b-1,c-1,c,b)
         }
       }
     });
   }
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();geo.userData.rigidBatch=true;
   const part=new T.Mesh(geo,mat);parent.add(part);return part;
 }
 const section=heavy?
 [[.008,.019,.06],[.024,.048,.117],[.06,.066,.151],[.107,.061,.154],[.13,.058,.133],[.146,.084,.176],[.182,.099,.207],[.206,.128,.235],[.288,.13,.256],[.389,.135,.251],[.474,.122,.207],[.526,.128,.213],[.551,.109,.174]]:
 [[.006,.019,.06],[.022,.044,.103],[.046,.055,.132],[.083,.054,.129],[.114,.045,.103],[.14,.038,.082],[.16,.072,.122],[.18,.103,.146],[.232,.109,.17],[.278,.099,.183],[.34,.101,.197],[.404,.097,.18],[.459,.114,.169],[.497,.111,.138]];
 skin(g,1,section.map(([v,w,d])=>[v,w,-w,d]));
 for(const side of [-1,1]){
   const leg=group(g),pivot=height*.48;leg.name="stride"+side;leg.position.y=pivot;
   const legRows=heavy?[[.49,.122,.003,.152],[.55,.122,.009,.154],[.62,.119,.014,.14],[.695,.119,.014,.15],[.75,.109,.019,.133],[.83,.108,.026,.121],[.912,.094,.037,.099],[.951,.098,.038,.116,.028],[.98,.107,.04,.159,.059],[.994,.094,.045,.15,.054]]:
    [[.46,.103,.002,.107],[.515,.108,.005,.12],[.575,.108,.009,.112],[.625,.098,.014,.093],[.668,.104,.021,.108,.018],[.714,.096,.022,.103,.021],[.744,.102,.025,.094],[.803,.099,.022,.101],[.863,.096,.034,.082],[.904,.091,.04,.074],[.94,.093,.039,.081,.027],[.974,.104,.035,.141,.054],[.991,.101,.036,.13,.058]];
   skin(leg,side,legRows,pivot,side*.077);
   const arm=group(g),ax=(heavy?.157:.125)*side*height,ay=height*.78;
   arm.position.set(ax,ay,0);
   const limb=skin(arm,side,heavy?[[.189,.117,.102,.045],[.226,.164,.11,.104],[.295,.193,.129,.113],[.355,.204,.142,.11],[.43,.211,.146,.104],[.511,.209,.159,.089],[.565,.193,.157,.067],[.596,.18,.169,.025]]:
    [[.172,.103,.091,.033],[.206,.133,.097,.088],[.271,.148,.107,.092],[.336,.16,.115,.084],[.402,.157,.12,.074],[.454,.15,.12,.067],[.483,.149,.112,.063],[.526,.14,.116,.051],[.54,.13,.127,.03]],ay);
   limb.position.x=-ax;arm.rotation.x=side>0?-.46:-.75;arm.rotation.z=-side*.28;
   if(heavy){
     const shoulder=mesh(g,"hull",0x434638,side*.287,1.568,-.04,.155,.186,.211);
     shoulder.material=textured(0x545547,false);
   }
 }
 // Raised equipment follows each soldier, including the independently moving legs.
 const web=heavy?0x393c39:type==="sniper"?0x414737:0x423f35,edge=heavy?0x79776b:0x726851;
 function kit(parent,kind,tone,x,y,z,w,h,d,roll=0){
   const a=mesh(parent,kind,tone,x,y,z,w,h,d);
   a.userData.fieldKit=true;a.rotation.z=roll;return a;
 }
 for(const side of [-1,1]){
   const knee=g.getObjectByName("stride"+side);
   if(!touch||heavy)kit(knee,"hull",web,side*height*.062,-height*.18,.103+side*.077,.144,.174,.076);
   kit(g,"shell",web,side*height*.084,height*.702,heavy?.218:.149,.059,.286,.045,-side*.16);
   kit(g,"shell",edge,side*height*.084,height*.706,heavy?.242:.173,.065,.038,.022);
   if(!heavy){
     kit(g,"hull",0x2e312e,side*.103,1.7,.002,.06,.132,.111);
     kit(g,"hull",web,side*.109,1.71,-.002,.047,.11,.086);
   }
 }
 if(!heavy){
   kit(g,"hull",web,0,1.776,-.005,.235,.15,.271);
   kit(g,"shell",0x232925,0,1.734,.111,.195,.026,.077);
   kit(g,"shell",0x343934,0,1.794,.122,.052,.061,.024);
   for(let i=-1;i<2;i++){
     kit(g,"shell",web,i*.095,1.046,.17,.089,.138,.059);
     kit(g,"shell",edge,i*.095,1.081,.201,.087,.043,.016);
     kit(g,"shell",0x2b2d29,i*.095,1.049,.211,.021,.035,.009);
   }
   kit(g,"shell",web,0,1.236,-.198,.32,.434,.128);
   kit(g,"post",0x272b2a,-.163,1.545,-.168,.011,.346,.011,-.09);
 }else{
   for(const side of [-1,1])for(let i=0;i<3;i++)
     kit(g,"shell",i===0?0x8b8068:web,side*(.32+i*.022),1.616-i*.072,.044,.19,.109,.347,-side*.34);
 }
 const gun=group(g);gun.position.set(.043,height*.62,heavy?.365:.285);gun.rotation.set(.09,-.49,-.105);
 const dark=0x262725;
 function component(x,y,z,w,h,d){const m=mesh(gun,"bevel",dark,x,y,z,w,h,d);m.material=textured(0x333534,true);return m}
 component(0,0,.03,.081,.105,.429);component(0,-.092,.059,.055,.185,.095).rotation.x=.21;
 component(0,-.018,-.279,.075,.12,.223);
 const tube=(y,z,r,d)=>{const t=mesh(gun,"post",dark,0,y,z,r,d,r);t.rotation.x=Math.PI/2;return t};
 for(const side of [-1,1]){
   component(side*.039,.002,.233,.013,.061,.165);
   for(let i=0;i<4;i++)component(side*.041,.005,.163+i*.038,.016,.075,.011);
 }
 const tip=type==="sniper"?.65:.567;
 tube(.017,tip,.049,.083);
 component(0,.07,.315,.019,.068,.026);
 component(0,.095,-.054,.04,.067,.033);
 tube(.017,.381,.033,type==="sniper"?.524:.367);tube(.077,.015,.064,.129);
 for(let j=0;j<7;j++)component(0,.036,.16+j*.022,.072,.044,.012);
 if(type==="shield"){
   const guard=mesh(g,"bevel",dark,-.22,.91,.573,.56,.94,.07);guard.material=textured(0x4a4a42,true);
   mesh(g,"shell",0x131916,-.22,1.20,.621,.34,.085,.019);
 }
 if(heavy){
   const band=[0xa27339,0x737f83,0x933622][k];
   for(let i=0;i<4;i++)mesh(g,"bevel",band,(i-1.5)*.096,1.41,.255,.09,.061,.036);
   for(let s of [-1,1])mesh(g,"hull",dark,s*.117,1.945,.023,.087,.147,.143);
 }else if(type==="medic")for(const [w,h] of [[.104,.033],[.033,.104]])mesh(g,"shell",0xd9dad5,0,1.34,.193,w,h,.014);
 return g;
}
function buildEnemyModel(type){return uniformBody(type)}
function aura(parent,tint,x,y,z,size){
  if(!cache.has("aura-map")){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=96;
    const ctx=canvas.getContext("2d"),r=ctx.createRadialGradient(48,48,0,48,48,48);
    for(const [at,alpha] of [[0,.78],[.15,.42],[.42,.16],[.77,.033],[1,0]])r.addColorStop(at,"rgba(255,255,255,"+alpha+")");
    ctx.fillStyle=r;ctx.fillRect(0,0,96,96);
    cache.set("aura-map",new T.CanvasTexture(canvas));
  }
  const key="aura:"+tint;
  if(!cache.has(key))cache.set(key,new T.SpriteMaterial({map:cache.get("aura-map"),color:tint,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  const flare=new T.Sprite(cache.get(key));flare.position.set(x,y,z);flare.scale.setScalar(size);parent.add(flare);
  return flare;
}
function regalia(g,k,core,crown){
  const ink=mode==="dungeon"?vaults[k][4]:[0x56f8df,0xb9a2ff,0xff5226][k];
  const armor=0x586a85;
  const shellPlate=mesh(g,"shell",0x8094a3,0,1.38,.18,.69,.66,.28);
  shellPlate.rotation.x=.16;
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const y=1.54-j*.13;
      const plate=mesh(g,"oct",j===0?0xd5ab72:0x829fb3,s*.18,y,.37,.43,.21,.2);
      plate.rotation.z=s*.37;
      mesh(g,"oct",ink,s*.17,y-.045,.47,.27,.037,.035,true).rotation.z=s*.37;
    }
  }
  mesh(g,"oct",0xffefbd,0,1.52,.47,.14,.25,.1,true);
  aura(g,ink,0,1.51,.55,1.35);
  aura(core,0xffbd59,0,0,.16,.94);
  crown.position.set(0,1.62,-.38);
  const wheel=group(crown);
  ring(wheel,ink,0,0,0,1.18).rotation.x=0;
  ring(wheel,0xffde9f,0,0,0,1.085).rotation.x=0;
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    mesh(wheel,"oct",i%3?ink:0xffe1a1,Math.cos(a)*1.21,Math.sin(a)*1.21,0,.09,i%3?.25:.58,.08,true).rotation.z=a-1.57;
  }
  const wings=[];
  for(const sign of [-1,1]){
    const wing=group(crown);wing.position.set(sign*.36,0,0);wings.push(wing);
    for(let j=0;j<4+k;j++){
      const fin=group(wing);
      fin.position.set(sign*(.28+j*.16),.48-j*.21,-.12*j);
      fin.rotation.z=-sign*(.58+j*.31);
      const len=1.26+k*.19-j*.08;
      mesh(fin,"oct",armor,0,len*.54,0,.42,len,.29);
      mesh(fin,"oct",ink,0,len*.65,.09,.13,len*.93,.09,true);
      mesh(fin,"oct",0xf4ce90,0,len*.28,.14,.22,.4,.08,true);
      fin.updateMatrix();
      for(const m of [...fin.children]){
        m.applyMatrix4(fin.matrix);
        wing.add(m);
      }
      wing.remove(fin);
    }
    aura(wing,ink,sign*1.08,.52,.24,2.45);
    const shoulder=mesh(g,"shell",armor,sign*.37,1.63,.012,.46,.34,.56);
    shoulder.rotation.z=-sign*.3;
    mesh(g,"oct",ink,sign*.42,1.66,.32,.2,.25,.1,true);
  }
  core.position.set(0,1.97,.24);
  const eyeRing=ring(core,ink,0,0,0,.225);eyeRing.rotation.x=0;
  mesh(core,"oct",0xffe5ab,0,0,.04,.22,.12,.08,true);
  return {wheel,wings,ink};
}
function interruptBoss(e,n){
  if(!e?.cast||e.hp<=0)return;
  e.cast.hits+=n;
  if(e.cast.hits<3)return;
  e.cast=null;
  clearEnemyFire();
  e.stun=e.exposureDuration=3.6;e.time=2.4;
  gainSpirit(22);run.player.pulse=Math.min(run.player.pulse,2);
  burst(e.x,guardianCoreHeight(e),e.z,e.ink,32);
  waveEffect(e.x,e.z,8,e.ink,.48);
  announce("파훼 성공 · 약점 노출 3.6초",1.7);
  sound(710,.51,.12,"triangle",.18);
}
const rites=["광창 처형","봉인의 십자","붉은 초신성"];
function bossRite(e,p,dt){
  const k=run.index,t=reduceMotion.matches?0:run.clock;
  e.wheel.rotation.z=t*(.38+e.phase*.18);
  e.wheel.scale.setScalar(1+(e.phase-1)*.09+(e.cast?.22:0));
  e.coreGroup.scale.setScalar(e.cast?1.24+Math.sin(t*12)*.21:e.stun>0?1.4:1);
  e.wings.forEach((w,i)=>{
    w.rotation.z=(i?1:-1)*(.25-.14*e.phase+.13*Math.sin(t*2.1));
    w.rotation.y=(i?1:-1)*(e.cast?-.6:Math.sin(t*1.8)*.21);
    w.scale.setScalar(.83+e.phase*.13+(e.cast?.23:0));
  });
  if(!run.hero)return false;
  if(!e.cast){
    e.riteTime=(e.riteTime??4)-dt;
    if(e.riteTime>0||e.stun>0)return false;
    e.cast={left:3.2,hits:0};e.riteTime=13-e.phase;
    sound(92,1,.12,"sawtooth",2.7);
    announce(rites[k]+" · 기술 또는 약점 3발로 차단",2.3);
  }
  const c=e.cast;
  c.left-=dt;
  if(c.left>0)return true;
  e.cast=null;
  const power=28+k*6,a=Math.atan2(p.x-e.x,p.z-e.z);
  if(k===0){
    for(let i=-1;i<=1;i++)hazard("line",p.x+4.5*i,0,1.2,1.12,power,0,32);
    announce("광창 · 세 줄 사이로 이동",1.4);
  }else if(k===1){
    for(const turn of [0,Math.PI/2])hazard("line",p.x,p.z,1.6,1.23,power,a+turn);
    announce("십자 · 대각선으로 회피",1.5);
  }else{
    hazard("disk",p.x,p.z,3.7,1.25,power);
    for(const s of [-1,1])hazard("ring",p.x,p.z,7+s*1.4,1.8+s*.3,power);
    announce("초신성 · 중심 이탈 후 고리 회피",1.9);
  }
  e.time=2.7;waveEffect(e.x,e.z,16,e.ink,.7);
  return true;
}
function guardianModel(k){
 const g=uniformBody("boss",true,k);actorLayer.add(g);
 const scale=[1.24,1.37,1.51][k];g.scale.setScalar(scale);
 const coreGroup=group(g),crown=group(g);
 const legs=[g.getObjectByName("stride-1"),g.getObjectByName("stride1")];
 const rig=regalia(g,k,coreGroup,crown);combineRigidMeshes(g);return {g,coreGroup,crown,scale,legs,...rig};
}

let duel=null,mode="story",lobby=null;
const sideName=["블루","레드"];
const teamColors=[0x45baff,0xff624a];
function leaveRoom(){
  const restore=onlineMatch();
  const old=lobby;lobby=null;duel=null;mode="story";
  if(restore&&touch&&renderer&&!renderer.ctx)resize();
  closeRelay(old);
  equipMarket();input.auto=profile.autoAim??touch;
  $("auto").disabled=false;
}
function showDuel(root){
  root.innerHTML='<div class="panel-head"><h2>팀 대결</h2><button class="quiet" data-panel-back>돌아가기</button></div><div id="roomSetup"><p>방을 만들거나 친구의 코드를 입력해 참가하세요.</p><div class="sizes">'+[1,2,3,4,5].map(n=>'<button data-size="'+n+'" aria-pressed="'+(n===1)+'">'+n+'v'+n+'</button>').join("")+'</div><p id="rules"></p><button class="primary" id="host">방 만들기</button><div class="actions"><input id="room" aria-label="방 코드" maxlength="12" autocapitalize="characters" spellcheck="false" placeholder="방 코드 6자리" autocomplete="off"><button id="join">참가</button></div><p>친구와 대결할 때는 방을 만들고 초대 링크를 보내세요.</p><div class="training"><div><h3>AI 모의전</h3><small>나머지 자리는 봇이 채워요. 전적과 코인은 변하지 않아요.</small></div><div class="drill"><select id="botLevel" aria-label="상대 봇 난이도"><option value="0">입문</option><option value="1" selected>보통</option><option value="2">정예</option></select><button id="practice">연습 시작</button></div></div></div><div id="waiting" hidden></div><p id="net" role="status"></p>';
  let size=1;
  const invite=location.hash.match(/^#room=([A-Z2-9]{6})$/i);
  if(invite)$("room").value=invite[1].toUpperCase();
  $("room").oninput=()=>{$("room").value=$("room").value.toUpperCase().replace(/[^A-Z2-9]/g,"")};
  function choose(n){
    size=n;setLabel("practice",n+"v"+n+" 연습 시작");
    root.querySelectorAll("[data-size]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.size===n)));
    setLabel("rules",n*2+"명 · 5판 3선승 · 60초 · "+(pvpAccess.active?"PvP 조준 보조 ON":"수동 조준"));
  }
  root.querySelectorAll("[data-size]").forEach(b=>b.onclick=()=>choose(+b.dataset.size));choose(1);
  $("practice").onclick=()=>practiceTeam(size,+$("botLevel").value);
  $("host").onclick=()=>connectRoom(true,size);$("join").onclick=()=>connectRoom(false,size);
  $("room").onkeydown=e=>{if(e.key==="Enter")$("join").click()};
}
const relayURL="https://eclipse-front-relay-31ks.dev720148.chatgpt.site/match";
function relayPost(s,op,extra={}){
  const body=JSON.stringify({op,code:s.code,ticket:s.ticket,n:s.size,seq:++s.seq,...extra});
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500);
  return fetch(relayURL,{method:"POST",body,credentials:"omit",referrerPolicy:"no-referrer",signal:ctrl.signal,keepalive:op==="leave"||!!extra.finish})
    .then(r=>{if(!r.ok)throw Error(String(r.status));return r.json()}).finally(()=>clearTimeout(timer));
}
// Cold GPU startup can block the tab longer than the relay lease.
// Reserve lower sequence numbers so a late heartbeat can never replace live data.
function protectLoad(s){
  if(!s.ticket||typeof Worker==="undefined")return;
  function keepSeat(){
    self.onmessage=({data})=>{
      const {url,code,ticket,n,first}=data;
      let seq=first;
      const pulse=()=>{
        if(seq>=first+18){self.close();return}
        fetch(url,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
          body:JSON.stringify({op:"sync",code,ticket,n,seq:++seq,packet:{}})}).catch(()=>{});
        setTimeout(pulse,5000);
      };
      setTimeout(pulse,5000);
    };
  }
  let url;
  try{
    url=URL.createObjectURL(new Blob(["("+keepSeat.toString()+")()"],{type:"text/javascript"}));
    s.loading=new Worker(url);
    s.loading.postMessage({url:relayURL,code:s.code,ticket:s.ticket,n:s.size,first:s.seq});
    s.seq+=18;
  }catch{ s.loading?.terminate();s.loading=null }
  finally{if(url)URL.revokeObjectURL(url)}
}
function closeRelay(s){
  if(!s?.ticket||s.closed)return;
  s.closed=true;clearTimeout(s.timer);s.loading?.terminate();
  if(s.final){
    const send=()=>relayPost(s,"sync",{packet:s.final,finish:true});
    send().catch(()=>send().catch(()=>{}));
  }else relayPost(s,"leave").catch(()=>{});
}
window.addEventListener("pagehide",()=>closeRelay(lobby));
function sendTeam(c,msg){if(c?.open)c.send(msg)}
function broadcast(msg){
  if(!lobby||lobby.practice)return;
  if(!lobby.ticket){for(const c of lobby.links.values())sendTeam(c,msg);return}
  if(msg.kind==="end")lobby.final=msg;
  else lobby.packet=msg;
}
// Only overlap live snapshots. Room creation, joins and team changes are serial.
function scheduleSync(s,delay){
  if(!s||s.closed||s!==lobby)return;
  clearTimeout(s.timer);
  if(s.busy>=(duel?.alive&&s.rtt>105?2:1))return;
  s.timer=setTimeout(()=>pollRoom(s),delay);
}
function relaySoon(s){
  if(!s||s.closed)return;
  s.urgent=true;
  scheduleSync(s,0);
}
function relayFail(s,text){
  if(lobby!==s)return;
  if(duel){endMatch(text);return}
  leaveRoom();show("roomSetup",true);show("waiting",false);
  $("practice").disabled=$("host").disabled=$("join").disabled=false;setLabel("net",text);
}
function connectRoom(host,size){
  if(lobby)return;
  const code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x%32]).join(""):$("room").value.trim().toUpperCase();
  if(!/^[A-Z2-9]{6}$/.test(code)){setLabel("net","방 코드 6자리를 확인해 줘.");return}
  const s=lobby={host,size,code,id:0,teams:[],ticket:randomId()+randomId()+randomId(),seq:0,op:host?"create":"join",busy:0,applied:0,errors:0,packet:{hits:[]},seen:{},serial:0};
  s.link={open:true,send(m){
    if(m.kind==="loaded")s.packet.ready=true;
    if(m.kind==="pos")s.packet.pos=m;
    if(m.kind==="hit"){s.packet.hits.push({...m,num:++s.serial});if(s.packet.hits.length>20)s.packet.hits.shift();relaySoon(s)}
  }};
  $("practice").disabled=$("host").disabled=$("join").disabled=true;
  setLabel("net",host?"중계 서버에 방 만드는 중…":"중계 서버에서 방 찾는 중…");
  pollRoom(s);
}
async function pollRoom(s){
  if(s.closed||lobby!==s||s.busy>=(duel?.alive&&s.rtt>105?2:1))return;
  s.busy++;
  const seq=s.seq+1;
  const begin=performance.now(),team=s.team,start=s.start;
  s.urgent=false;
  // Sample the player at send time, including on low-refresh devices.
  if(duel?.alive){
    if(s.host) sendState();
    else{
      const me=duel.users[duel.id],p=run.player;
      s.packet.pos={kind:"pos",x:wireNum(p.x),z:wireNum(p.z),yaw:wireNum(input.yaw),life:me.life};
    }
  }
  if(duel?.alive&&s.rtt>105&&s.busy===1)scheduleSync(s,Math.max(60,Math.min(220,s.rtt*.5)));
  let m;
  try{m=await relayPost(s,s.op,{team,start,packet:s.packet})}
  catch(err){
    --s.busy;
    if(lobby!==s||s.closed||seq<=s.applied||s.busy)return;
    if(++s.errors>=(duel?5:3))return relayFail(s,"중계 서버 연결 실패 · "+(err.name==="AbortError"?"응답 지연":"네트워크 확인"));
    if(!duel)setLabel("net","중계 서버 재연결 중… "+s.errors);
    else announce("중계 서버 재연결 중 · "+s.errors,2);
    scheduleSync(s,duel?250:600);return;
  }
  --s.busy;
  if(lobby!==s||s.closed)return;
  if(seq<=s.applied){if(!s.busy)scheduleSync(s,0);return}
  s.applied=seq;
  if(s.loading){s.loading.terminate();s.loading=null}
  if(m.error||!validRoster(m)){
    const reasons={full:"이미 시작했거나 가득 찬 방이에요.",missing:"방이 없거나 종료됐어요. 방 코드와 버전을 확인하세요.",expired:"접속 시간이 만료됐어요.",collision:"방 코드가 겹쳤어요. 다시 만들어 주세요."};
    return relayFail(s,reasons[m.error]||"중계 서버 응답 오류");
  }
  const elapsed=performance.now()-begin;
  s.rtt=s.rtt?s.rtt*.8+elapsed*.2:elapsed;
  const changed=!duel&&(s.errors||s.op!=="sync"||JSON.stringify(s.teams)!==JSON.stringify(m.teams));
  s.errors=0;s.op="sync";s.id=m.id;s.size=m.size;s.teams=m.teams;
  if(s.team===team)s.team=undefined;
  if(start)s.start=false;
  if(!m.phase){
    if(changed||start)roomView();
  }else{
    if(!duel){protectLoad(s);startTeam();if(!duel||!duel.alive)return}
    if(s.host){
      for(const [id,p] of m.data){
        if(!p||!duel.users[id])continue;
        if(p.ready)duel.ready.add(id);
        if(p.pos?.kind==="pos")receiveTeam(id,p.pos);
        if(Array.isArray(p.hits))for(const h of p.hits.slice(-20)){
          if(h?.kind!=="hit"||!Number.isSafeInteger(h.num)||h.num<=(s.seen[id]||0))continue;
          s.seen[id]=h.num;receiveTeam(id,h);if(!duel.alive)return;
        }
      }
      for(const u of duel.users){
        if(!u||u.out||s.teams.some(p=>p.id===u.id))continue;
        u.out=true;u.hp=0;
        if(!duel.users.some(v=>v&&v.team===u.team&&!v.out)){finishTeam(1-u.team);return}
        if(!duel.users.some(v=>v&&v.team===u.team&&v.hp))roundWin(1-u.team);
      }
      if(!duel.alive)return;
    }else{
      const state=m.data.find(row=>row[0]===0)?.[1];if(state?.kind)receiveTeam(0,state);
      if(!duel.alive)return;
    }
  }
  // Preserve shot priority while spacing normal snapshots across the RTT.
  if(s.closed||s!==lobby)return;
  const cadence=duel?.locked>0?125:65;
  const delay=s.urgent||s.start||s.team!==undefined?0:duel?Math.max(4,cadence-(performance.now()-begin)):550;
  scheduleSync(s,delay);
}
function roomView(){
  const s=lobby;
  show("roomSetup",false);show("waiting",true);
  const list=s.teams,me=s.id,n=s.size,full=list.length===n*2;
  $("waiting").innerHTML='<h3>'+n+'v'+n+' · 방 코드 <strong class="roomcode">'+s.code+'</strong></h3><button id="invite">초대 링크 복사</button><div class="roster">'+sideName.map((name,t)=>{
    const ids=list.filter(p=>p.team===t);
    return '<section><button data-side="'+t+'" aria-pressed="'+(list.find(p=>p.id===me)?.team===t)+'">'+name+' '+ids.length+'/'+n+'</button>'+ids.map(p=>'<p>'+(p.id===me?'● 나 · ':'')+'P'+(p.id+1)+(p.id===0?' (방장)':'')+'</p>').join("")+'</section>';
  }).join("")+'</div><p>팀 이름을 눌러 빈자리로 이동 · 5판 3선승</p>'+(s.host?'<button id="battle" class="primary" '+(full?'':'disabled')+'>경기 시작</button>':'');
  $("invite").onclick=async e=>{
    const b=e.currentTarget,url=location.origin+location.pathname+"?v=43#room="+s.code;
    try{await navigator.clipboard.writeText(url);b.textContent="복사 완료"}catch{window.prompt("링크 복사",url)}
  };
  $("waiting").querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>{
    const team=+b.dataset.side;
    s.team=team;relaySoon(s);
  });
  if(s.host)$("battle").onclick=()=>{
    if(lobby!==s||s.teams.length!==2*s.size||duel)return;
    s.start=true;$("battle").disabled=true;setLabel("net","경기 시작 중…");relaySoon(s);
  };
  setLabel("net",full?(s.host?"모두 입장했어요. 경기를 시작하세요.":"방장이 시작할 때까지 기다려 주세요."):(n*2-list.length)+"명 대기 중");
}
function validRoster(m){
  return Number.isInteger(m.size)&&m.size>=1&&m.size<=5&&Array.isArray(m.teams)&&m.teams.length<=2*m.size&&
    m.teams.every(x=>x&&Number.isInteger(x.id)&&x.id>=0&&x.id<10&&[0,1].includes(x.team))&&
    new Set(m.teams.map(p=>p.id)).size===m.teams.length&&m.teams.some(x=>x.id===m.id)&&
    [0,1].every(t=>m.teams.filter(x=>x.team===t).length<=m.size);
}
function practiceTeam(size,difficulty=1){
  if(lobby||screen!=="home"||!Number.isInteger(size)||size<1||size>5)return;
  const teams=Array.from({length:size*2},(_,id)=>({id,team:id%2}));
  lobby={id:0,host:true,size,teams,practice:true,difficulty};
  startTeam();
  if(duel?.practice){
    duel.routes=practiceRoutes();
    for(const u of duel.users)duel.ready.add(u.id);
    captureLook();
  }
}
// Shortest paths around cover are shared by every bot for the whole match.
function practiceRoutes(){
  const nodes=[];
  for(const [x,z,w,h] of layouts[run.index]){
    for(const dx of [-1,1])for(const dz of [-1,1]){
      const a=x+dx*(w/2+.66),b=z+dz*(h/2+.66);
      if(Math.abs(a)<15.8&&Math.abs(b)<11.05&&!blocks(a,b,.46))nodes.push({x:a,z:b});
    }
  }
  function open(a,b){
    const n=Math.ceil(dist(a,b)*3);
    for(let i=1;i<n;i++)if(blocks(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.46))return false;
    return true;
  }
  const cost=nodes.map(a=>nodes.map(b=>open(a,b)?dist(a,b):Infinity));
  for(let k=0;k<nodes.length;k++)for(const row of cost)
    for(let j=0;j<nodes.length;j++)row[j]=Math.min(row[j],row[k]+cost[k][j]);
  return (a,b)=>{
    if(open(a,b))return b;
    const ends=nodes.map(t=>open(t,b)?dist(t,b):Infinity);
    let best=Infinity,point=b;
    for(let i=0;i<nodes.length;i++){
      const length=dist(a,nodes[i]);
      if(length<.18||!open(a,nodes[i]))continue;
      for(let j=0;j<nodes.length;j++){
        const total=length+cost[i][j]+ends[j];
        if(total<best){best=total;point=nodes[i]}
      }
    }
    return point;
  };
}
function practiceStep(d,dt){
  for(const bot of d.users){
    if(!bot.hp||bot.id===d.id)continue;
    const level=bot.team===d.team?1:d.difficulty;
    if(!bot.target?.hp||bot.think<=run.clock||bot.life!==bot.thoughtLife){
      const prior=bot.target;
      let best=Infinity;
      for(const other of d.users){
        if(!other.hp||other.team===bot.team)continue;
        const score=dist(bot,other)+(clearLine(bot,other)?0:14)-(prior===other?2:0);
        if(score<best){best=score;bot.target=other}
      }
      if(!bot.target?.hp)continue;
      if(prior!==bot.target||bot.life!==bot.thoughtLife){
        bot.fireAt=run.clock+.94-level*.32+Math.random()*.42;
        bot.burst=0;bot.thoughtLife=bot.life;
      }
      bot.think=run.clock+.21+bot.id*.008;
      bot.point=d.routes(bot,bot.target);
    }
    const t=bot.target,visible=clearLine(bot,t),gap=dist(bot,t);
    const goal=visible?t:bot.point;
    const angle=Math.atan2(goal.x-bot.x,bot.z-goal.z);
    const turn=angle-bot.yaw;
    bot.yaw+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-dt*5,dt*5);
    const advance=!visible||gap>11?3.85:gap<4?-2.45:.32;
    const strafe=visible?Math.sin(run.clock*1.85+bot.id*2.4)*2.45:0;
    const x=Math.sin(angle),z=-Math.cos(angle);
    move(bot,(x*advance-z*strafe)*dt,(z*advance+x*strafe)*dt,.43);
    if(!visible){bot.fireAt=Math.max(bot.fireAt,run.clock+.66-level*.26);continue}
    if(run.clock<bot.fireAt||Math.cos(angle-bot.yaw)<.978||gap>27||!clearLine(bot,t))continue;
    bot.fireAt=run.clock+(++bot.burst%4?.205-level*.035:1.32-level*.27);
    const hit=Math.random()<clamp(.58-gap*.022,.17,.52)*(.62+.38*level);
    const miss=hit?0:(Math.random()<.5?-1:1)*(.86+Math.random());
    tracer(bot.x,1.32,bot.z,t.x+miss*z,1.2+Math.abs(miss)*.36,t.z-miss*x,teamColors[bot.team],.092,.026);
    if(hit)referee(bot.id,t.id,0,false,bot.life,t.life);
    if(!d.alive||d.locked>0)return;
  }
}
function startTeam(){
  const s=lobby,users=[],counts=[0,0];
  for(const {id,team} of s.teams){
    const side=team?-1:1,x=[4,-4,0,8,-8][counts[team]++]*side,z=side*9;
    const spawn={x,z,yaw:Math.atan2(-x,z)};
    users[id]={id,team,kills:0,deaths:0,spawn,...spawn,hp:100,life:0,wait:0,shield:0,last:-1,out:false};
  }
  duel={users,difficulty:s.difficulty,practice:!!s.practice,id:s.id,host:s.host,size:s.size,team:users[s.id].team,score:[0,0],next:0,locked:2,alive:true,ready:new Set(),round:1,seconds:60,deciding:false};
  mode="duel";weapons[0]=standardGuns[0];weapons[1]=standardGuns[1];input.auto=canAssist()&&pvpAccess.active;$("auto").disabled=!canAssist();
  start(0);
  if(screen!=="play"){leaveRoom();return}
  run.ready=true;show("ready",false);
  if(!duel.practice){
    const match=duel;
    match.simAt=performance.now();
    match.pump=setInterval(()=>{
      if(duel!==match||!match.alive){clearInterval(match.pump);return}
      const now=performance.now();
      if(screen==="play"&&!document.hidden&&now-match.simAt>=32)simulateOnline(match,now);
    },32);
  }
  if(s.host)duel.ready.add(0);else sendTeam(s.link,{kind:"loaded"});
}
function spawnLocal(){
  const u=duel.users[duel.id],p=run.player;
  Object.assign(p,{x:u.x,z:u.z,hp:u.hp,maxHp:100,mag:weapons.map(w=>w.ammo),reload:0,dash:0,dashTime:0,shot:0,charges:0});
  p.aimTime=p.adsBlend=p.muzzle=p.reloadStage=0;
  p.hitConfirm=0;p.kick=0;p.spray=0;run.flash=0;run.shake=0;clearInput();input.yaw=u.yaw;input.pitch=0;p.recoilPitch=p.recoilYaw=0;
}
// Keep one immutable mesh set per team. Fold rigid arms into the torso and
// batch the team badges. Only the leg pivots need separate transforms.
const teamTemplates=[];
function fieldUnit(team){
  if(!teamTemplates[team]){
    const g=buildEnemyModel(team?"runner":"sentry");
    for(const child of [...g.children]){
      if(!child.isGroup||child.name.startsWith("stride"))continue;
      child.updateMatrix();
      for(const part of [...child.children]){
        part.applyMatrix4(child.matrix);g.add(part);
      }
      g.remove(child);
    }
    const marker=mesh(g,"oct",teamColors[team],0,2.03,0,.18,.24,.18,true);
    marker.rotation.z=.25;
    for(const sign of [-1,1])mesh(g,"hull",teamColors[team],sign*.239,1.374,.029,.11,.073,.154,true);
    combineRigidMeshes(g);teamTemplates[team]=g;
  }
  const body=teamTemplates[team].clone();actorLayer.add(body);return body;
}
// One instance stream per repeated part, preserving per-limb motion and culling.
function batchSquad(){
  if(!touch||renderer.ctx||run.combatants.length<3)return;
  const groups=new Map();
  for(const actor of run.combatants)actor.g.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return;
    const key=m.geometry.id+":"+m.material.id;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({actor,m});
  });
  run.squad=[];
  for(const parts of groups.values()){
    if(parts.length<2)continue;
    const {geometry,material}=parts[0].m;
    const batch=new T.InstancedMesh(geometry,material,parts.length);
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;
    actorLayer.add(batch);
    for(const {m} of parts)m.visible=false;
    run.squad.push({batch,parts});
  }
}
const squadFrustum=new T.Frustum(),squadVP=new T.Matrix4();
function syncSquad(){
  if(!run.squad)return;
  squadFrustum.setFromProjectionMatrix(squadVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const actor of run.combatants)if(actor.hp)actor.g.updateMatrixWorld();
  for(const {batch,parts} of run.squad){
    batch.count=0;
    for(const {actor,m} of parts){
      if(actor.hp&&actor.g.visible&&squadFrustum.intersectsObject(m))batch.setMatrixAt(batch.count++,m.matrixWorld);
    }
    batch.visible=batch.count>0;
    if(batch.visible)batch.instanceMatrix.needsUpdate=true;
  }
}
function teamModels(){
  run.combatants=[];
  for(const u of duel.users){
    if(!u||u.id===duel.id)continue;
    const g=onlineMatch()?fieldUnit(u.team):ordinaryModel(u.team?"runner":"sentry");
    g.position.set(u.x,0,u.z);g.rotation.y=Math.PI-u.yaw;
    if(!onlineMatch()){
    const marker=mesh(g,"oct",teamColors[u.team],0,2.03,0,.18,.24,.18,true);
    marker.rotation.z=.25;
    for(const s of [-1,1])mesh(g,"hull",teamColors[u.team],s*.239,1.374,.029,.11,.073,.154,true);
    }
    run.combatants.push({id:u.id,team:u.team,g,type:"sentry",x:u.x,z:u.z,hp:100,max:100,legs:[g.getObjectByName("stride-1"),g.getObjectByName("stride1")]});
  }
  batchSquad();
  spawnLocal();
}
const wireNum=v=>Math.round(v*1000)/1000;
function sendState(){
  const d=duel;if(d.practice)return;
  broadcast({kind:"state",score:d.score.slice(),locked:wireNum(d.locked),seconds:wireNum(d.seconds),round:d.round,ack:lobby.seen,players:d.users.filter(Boolean).map(u=>[u.id,wireNum(u.x),wireNum(u.z),wireNum(u.yaw),u.hp,u.life,u.wait,u.shield,+u.out])});
}
function finishTeam(winner){
  if(!duel?.alive)return;
  if(duel.host)broadcast({kind:"end",score:duel.score.slice(),winner});
  endMatch(winner===duel.team?"팀 승리":"팀 패배");
}
function referee(id,target,slot,weak,life,victimLife,fireTime){
  const d=duel,a=d.users[id],b=d.users[target];
  if(!d.alive||d.locked>0||!a?.hp||!b?.hp||a.team===b.team||a.life!==life||b.life!==victimLife||b.shield>0||![0,1].includes(slot))return;
  const w=standardGuns[slot];
  if(dist(a,b)>w.range+.5||!clearLine(a,b))return;
  // A delayed sync can contain several shots. Bound catch-up to three
  // intervals and never grant more firing time than elapsed on the host.
  const period=w.delay*.86;
  if(id!==d.id&&!d.practice&&Number.isFinite(fireTime)){
    if(fireTime-(a.firedAt??-1)<period)return;
    const due=Math.max(a.last+period,run.clock-period*2);
    if(due>run.clock+.001)return;
    a.last=due;a.firedAt=fireTime;
  }else{
    if(run.clock-a.last<w.delay*.7)return;
    a.last=run.clock;
  }
  b.hp=Math.max(0,b.hp-Math.round(w.power*(weak===true?1.48:1)));
  if(b.id===d.id){run.flash=.65;run.player.hp=b.hp}
  if(!b.hp){
    a.kills++;b.deaths++;
    if(d.practice)announce((id===d.id?"나":"P"+(id+1))+" ▸ "+(target===d.id?"나":"P"+(target+1))+" 처치",1.15);
    if(d.deciding||!d.users.some(v=>v&&v.team===b.team&&v.hp>0)){roundWin(a.team);return}
  }
  if(!d.practice)relaySoon(lobby);
}
function roundWin(winner){
  const d=duel;
  if(!d.alive||d.locked>0)return;
  if(++d.score[winner]===3){finishTeam(winner);return}
  d.round++;d.locked=2.5;d.seconds=60;d.deciding=false;
  for(const u of d.users)if(u&&!u.out)Object.assign(u,u.spawn,{hp:100,life:u.life+1,last:-1});
  spawnLocal();announce(sideName[winner]+" 라운드 승리",2);if(!d.practice)relaySoon(lobby);
}
function roundClock(dt){
  const d=duel;
  if(!d.users.every(v=>v.out||d.ready.has(v.id))){
    if(run.clock>95)endMatch("준비 시간 초과");return;
  }
  if(d.locked>0){d.locked=Math.max(0,d.locked-dt);if(!d.locked&&!d.practice)relaySoon(lobby);return}
  if(d.deciding)return;
  d.seconds=Math.max(0,d.seconds-dt);
  if(!d.seconds){
    const points=[0,1].map(t=>d.users.reduce((sum,u)=>sum+(u.team===t&&u.hp>0?1001+u.hp:0),0));
    if(points[0]===points[1]){d.deciding=true;announce("연장전 · 첫 처치로 승리",2)}
    else roundWin(points[0]>points[1]?0:1);
  }
}
function receiveTeam(id,m){
  const d=duel,u=d.users[id];
  if(d.host){
    if(!u||u.out)return;
    if(m.kind==="loaded")d.ready.add(id);
    if(m.kind==="pos"&&d.locked<=0&&u.hp&&m.life===u.life&&[m.x,m.z,m.yaw].every(Number.isFinite)&&Math.abs(m.x)<=16.3&&Math.abs(m.z)<=11.55&&!blocks(m.x,m.z,.43)){
      u.x=m.x;u.z=m.z;u.yaw=m.yaw;
    }
    if(m.kind==="hit"&&Number.isInteger(m.target))referee(id,m.target,m.slot,m.weak,m.life,m.victimLife,m.at);
    return;
  }
  if(!Array.isArray(m.score)||m.score.length!==2||!m.score.every(v=>Number.isInteger(v)&&v>=0&&v<=25))return;
  if(m.kind==="end"&&[0,1].includes(m.winner)){d.score=m.score;finishTeam(m.winner);return}
  if(m.kind!=="state"||!Number.isFinite(m.locked)||!Array.isArray(m.players)||m.players.length>10)return;
  if(!Number.isFinite(m.seconds)||!Number.isInteger(m.round))return;
  if(m.round<d.round)return;
  const ack=m.ack?.[d.id];
  if(Number.isSafeInteger(ack)&&ack>0&&lobby?.packet?.hits?.length)
    lobby.packet.hits=lobby.packet.hits.filter(h=>h.num>ack);
  if(m.round>d.round)announce(sideName[m.score[0]>d.score[0]?0:1]+" 라운드 승리",2);
  d.score=m.score;d.locked=m.locked;d.seconds=m.seconds;d.round=m.round;d.deciding=m.seconds===0;
  for(const row of m.players){
    if(!Array.isArray(row)||row.length!==9||!row.every(Number.isFinite))continue;
    const [pid,x,z,yaw,hp,life,wait,shield,out]=row,v=d.users[pid];if(!v)continue;
    const revived=life!==v.life;
    if(pid===d.id&&hp<v.hp)run.flash=.65;
    Object.assign(v,{x,z,yaw,hp,life,wait,shield,out});
    if(pid===d.id){run.player.hp=hp;if(revived)spawnLocal()}
  }
}
function duelStep(dt){
  const d=duel,p=run.player,me=d.users[d.id];
  if(d.host){
    const now=performance.now();
    const elapsed=d.practice||d.ticked==null?dt:Math.max(0,(now-d.ticked)/1000);
    d.ticked=now;roundClock(elapsed);
  }
  if(!d.alive)return;
  if(me.hp)Object.assign(me,{x:p.x,z:p.z,yaw:input.yaw});
  if(d.practice&&!d.locked){practiceStep(d,dt);if(!d.alive)return}
  const response=d.practice?32:clamp(2700/Math.max(65,lobby?.rtt||65),13,32);
  const weight=d.locked?1:1-Math.exp(-dt*response);
  for(const e of run.combatants){
    const u=d.users[e.id];e.g.visible=!!u.hp;e.hp=u.hp;if(!u.hp)continue;
    e.x=u.x;e.z=u.z;
    const turn=Math.PI-u.yaw-e.g.rotation.y;
    e.g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*weight;
    const gap=Math.hypot(e.x-e.g.position.x,e.z-e.g.position.z),f=gap>3?1:weight;
    e.g.position.x+=(e.x-e.g.position.x)*f;e.g.position.z+=(e.z-e.g.position.z)*f;
    e.legs.forEach((leg,i)=>leg.rotation.x=gap>.04?Math.sin(run.clock*14)*(i?1:-1)*.39:0);
  }

}
function challengeWave(){
  if(mode==="duel"){teamModels();return}
  run.stage=(run.stage||0)+1;
  run.between=0;run.objective=null;
  if(mode==="rush"){
    run.index=run.stage-1;run.wave=3;
    if(run.stage>1){
      releaseEffects(run);run.boss=null;makeArena(run.index);prepareEffects(run);
      Object.assign(run.player,{x:3.8,z:8,hp:run.player.maxHp,charges:2});input.yaw=-.12;input.pitch=-.045;
    }
    advance();return;
  }
  run.wave=1;
  const n=run.stage;
  run.combatants=Array.from({length:Math.min(7,3+n)},(_,i)=>{
    const type=["runner","sentry","shield","sniper","medic","sentry","runner"][(i+n-1)%7];
    const [x,z]=spawnPoints[(i+n)%7],g=ordinaryModel(type);
    g.position.set(x,0,z);const hp=Math.ceil(foes[type].hp*(1.22+.2*n));
    return {type,g,x,z,hp,max:hp,legs:[g.getObjectByName("stride-1"),g.getObjectByName("stride1")],stride:0,strafe:i%2?1:-1,wind:0,flash:0,attack:.85+.13*i};
  });
  announce("생존전 · "+n+"웨이브",1.6);
}
function endMatch(title){
  if(!run||screen==="result")return;
  const line=duel?"블루 "+duel.score[0]+" : "+duel.score[1]+" 레드":"처치 "+run.kills+" · 코인 +"+(run.earnedCoins||0);
  if(!duel){
    if(mode==="survival")profile.survival=Math.max(profile.survival,run.stage-(run.combatants.length?1:0));
    if(mode==="rush"&&run.boss?.hp===0&&run.stage===3)profile.rush=Math.min(profile.rush||Infinity,Math.ceil(run.clock));
    save();
  }
  screen="result";clearInput();releaseLook();
  if(duel?.pump)clearInterval(duel.pump);
  if(duel?.fence){renderer.getContext().deleteSync(duel.fence);duel.fence=null}
  if(duel){duel.alive=false;const old=lobby;lobby=null;closeRelay(old)}
  $("modalbody").innerHTML='<h2>'+title+'</h2><p>'+line+'</p><button id="back30">전초기지</button>';
  if(duel?.practice){
    const {size,difficulty}=duel;
    const rows=sideName.map((name,t)=>'<section><b>'+name+'</b>'+duel.users.filter(u=>u.team===t).map(u=>'<p>'+(u.id?'P'+(u.id+1):'나')+' · '+u.kills+'킬 '+u.deaths+'데스</p>').join('')+'</section>').join('');
    $("back30").insertAdjacentHTML('beforebegin','<div class="roster">'+rows+'</div><button class="primary" id="rematch">다시 연습</button> ');
    $("rematch").onclick=()=>{enterHome("");practiceTeam(size,difficulty)};
  }
  $("back30").onclick=()=>enterHome("");setModal(true);
}

const issuer={"kty":"EC","x":"Ox9mx1eH-KUKerw3fjhOcxi75Mt1aASP9JiGKfZ4R2o","y":"x4FubyZPAIp4aaO96rpBbkjdRawtk8c2JpaakvzqfwQ","crv":"P-256"},ec={name:"ECDSA",namedCurve:"P-256"},signParams={name:"ECDSA",hash:"SHA-256"};
function randomId(){return Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,"0")).join("").toUpperCase()}
function giftBytes(body){return new TextEncoder().encode("EclipseFront/coins/"+body)}
async function issueGift(file,id,amount){
  if(!/^[A-F0-9]{12}$/.test(id)||!Number.isInteger(amount)||amount<1||amount>1000000)throw Error("받는 ID와 금액(1~100만)을 확인하세요.");
  const key=await crypto.subtle.importKey("jwk",JSON.parse(await file.text()),ec,false,["sign"]);
  const body=[id,amount,randomId()].join(".");
  const signature=await crypto.subtle.sign(signParams,key,giftBytes(body));
  const token=body+"."+btoa(String.fromCharCode(...new Uint8Array(signature))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  await verifyGift(token);return token;
}
async function verifyGift(token){
  if(!/^[A-F0-9]{12}\.[1-9]\d{0,6}\.[A-F0-9]{12}\.[\w-]{86}$/.test(token))throw Error("지급 링크를 확인하세요.");
  const [id,value,nonce,sig]=token.split(".");
  const key=await crypto.subtle.importKey("jwk",issuer,ec,false,["verify"]);
  const bytes=Uint8Array.from(atob(sig.replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0));
  if(+value>1000000||!await crypto.subtle.verify(signParams,key,bytes,giftBytes([id,value,nonce].join("."))))throw Error("유효하지 않은 서명입니다.");
  return {id,amount:+value,nonce};
}
async function redeemGift(token){
  const {id,amount,nonce}=await verifyGift(token);
  if(id!==profile.giftId)throw Error("받는 ID가 달라요. ID를 복사한 브라우저에서 열어 주세요.");
  const saved=JSON.parse(localStorage.getItem("eclipse-front-save-v1")||"{}");
  if(profile.receipts.includes(nonce)||saved.receipts?.includes(nonce))throw Error("이미 받은 코인이에요.");
  if(saved.giftId!==id||saved.coins!==profile.coins)throw Error("저장 기록이 바뀌었어요. 새로고침해 주세요.");
  if(profile.coins+amount>1e12)throw Error("보유 한도를 넘어요.");
  profile.receipts.push(nonce);profile.coins+=amount;save();
  if(!persistenceAvailable){profile.receipts.pop();profile.coins-=amount;throw Error("저장 공간을 확인하세요.")}
  return amount;
}
// A fresh challenge is signed locally. Keep only the authorization flag in this page.
const pvpAccess=(()=>{
  let verified=false,enabled=false;
  async function unlock(file){
    if(!file||file.size>8192)throw Error("file");
    const challenge=new TextEncoder().encode("EclipseFront/pvp/"+randomId()+randomId());
    const key=await crypto.subtle.importKey("jwk",JSON.parse(await file.text()),ec,false,["sign"]);
    const publicKey=await crypto.subtle.importKey("jwk",issuer,ec,false,["verify"]);
    const proof=await crypto.subtle.sign(signParams,key,challenge);
    if(!await crypto.subtle.verify(signParams,publicKey,proof,challenge))throw Error("key");
    verified=enabled=true;
  }
  return Object.freeze({unlock,lock(){verified=enabled=false},get allowed(){return verified},
    get active(){return verified&&enabled},toggle(){if(verified)enabled=!enabled}});
})();
function onlineMatch(){return !!duel&&!duel.practice}
function canAssist(){return onlineMatch()&&pvpAccess.allowed}
function giftPanel(root){
  if(!profile.giftId){profile.giftId=randomId();save()}
  root.innerHTML='<div class="panel-head"><h2>코인 지급·수령</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="gifts"><p>내 ID · 이 브라우저에서만 수령 가능</p><strong id="myId"></strong> <button id="copyId">복사</button><textarea id="voucher" rows="2" placeholder="지급 링크 붙여넣기" aria-label="지급 링크"></textarea><button class="primary" id="claim">코인 받기</button><p role="status" id="giftMsg"></p><details id="adminPanel"><summary>관리자 패널 · 무기 / PvP / 코인</summary><label>관리자 인증 파일<input type="file" id="adminKey" accept=".json,application/json"></label><button id="enablePvp" class="primary">관리자 인증</button><p id="accessMsg" role="status"></p><p>이 탭에서만 적용 · 켜진 동안 조준점 근처의 적을 추적 · 발사는 직접</p><hr><h3>코인 지급</h3><label>받는 ID<input id="recipient" maxlength="12" placeholder="12자리 ID"></label><label>지급 코인<input type="number" id="amount" min="1" max="1000000" inputmode="numeric" value="1000"></label><button id="issue">지급 링크 만들기</button><p role="status" id="issued"></p><div id="generated" hidden><textarea readonly id="giftLink" aria-label="발급한 링크"></textarea><button id="copyGift">링크 복사</button></div></details></div>';
  setLabel("myId",profile.giftId);
  const unlock=$("enablePvp"),keyFile=$("adminKey"),message=$("accessMsg");
  const controls=document.createElement("div");
  controls.className="tracking";
  controls.innerHTML='<h3>추적 감도</h3><div class="actions">'+trackingModes.map((m,i)=>'<button data-speed="'+i+'">'+m.name+'</button>').join("")+'</div><small>직접 시점을 움직이면 보조가 잠시 멈춰요. 엄폐한 적은 추적하지 않아요.</small>';
  controls.insertAdjacentHTML("afterbegin",'<button id="inkEquip"></button><small>캠페인·던전의 소총을 대체해요. 발사로 해 참격, 각성 100%에서 E로 영역전개.</small>');
  message.after(controls);
  $("inkEquip").onclick=()=>{if(pvpAccess.allowed){armEnabled=!armEnabled;refresh()}};
  const buttons=controls.querySelectorAll("[data-speed]");
  buttons.forEach((b,i)=>b.onclick=()=>{if(pvpAccess.allowed){tracking=i;refresh()}});
  function refresh(){
    controls.hidden=!pvpAccess.allowed;
    if(controls.hidden)armEnabled=false;
    $("inkEquip").textContent=armEnabled?"적월의 팔 · 장착 해제":"적월의 팔 장착";
    buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(tracking===i)));
    unlock.textContent=pvpAccess.allowed?"관리자 인증 해제":"관리자 인증";
    message.textContent=pvpAccess.allowed?"인증 완료 · 경기 중 보조 버튼 또는 M으로 전환":"";
  }
  refresh();
  unlock.onclick=async()=>{
    if(pvpAccess.allowed){pvpAccess.lock();refresh();return}
    if(!keyFile.files?.length){message.textContent="먼저 관리자 인증 파일을 선택하세요.";return}
    unlock.disabled=true;
    try{await pvpAccess.unlock(keyFile.files[0]);refresh()}
    catch{message.textContent="관리자 파일을 확인하세요."}
    finally{keyFile.value="";unlock.disabled=false}
  };
  const token=location.hash.startsWith("#gift=")?location.hash.slice(6):"";
  $("voucher").value=token;
  if(token) $("claim").textContent="코인 받기";
  async function copy(value,node){try{await navigator.clipboard.writeText(value);node.textContent="복사 완료"}catch{node.textContent="길게 눌러 복사하세요"}}
  $("copyId").onclick=e=>copy(profile.giftId,e.currentTarget);
  $("copyGift").onclick=e=>copy($("giftLink").value,e.currentTarget);
  $("claim").onclick=async e=>{
    const button=e.currentTarget;button.disabled=true;
    try{
      const amount=await redeemGift($("voucher").value.trim().split("#gift=").pop());
      if(token)history.replaceState(null,"",location.pathname+location.search);
      if(screen==="home"&&homePanel==="gifts"){renderHome("gifts");setLabel("giftMsg",amount.toLocaleString()+" 코인 수령 완료 · 보유 "+profile.coins.toLocaleString())}
    }catch(err){if($("giftMsg"))setLabel("giftMsg",err.message)}
    finally{button.disabled=false}
  };
  $("issue").onclick=async e=>{
    const button=e.currentTarget,msg=$("issued"),box=$("generated"),link=$("giftLink");
    box.hidden=true;button.disabled=true;
    const id=$("recipient").value.trim().toUpperCase(),amount=Number($("amount").value);
    try{
      const gift=await issueGift($("adminKey").files[0],id,amount);
      link.value=location.origin+location.pathname+"?v=43#gift="+gift;
      msg.textContent=id+" · "+amount.toLocaleString()+" 코인 · 아래 링크만 전달하세요.";
      box.hidden=false;setLabel("copyGift","링크 복사");
    }catch{msg.textContent="인증 파일, 받는 ID, 금액(1~100만)을 확인하세요."}
    finally{button.disabled=false}
  };
}

function renderHome(panel=homePanel) {
  if(lobby&&!duel&&panel!=="duel")leaveRoom();
  if(screen==="home"&&!duel)mode="story";
  if(panel==="deploy"&&!profile.job)panel="hero";
  if(panel!=="hero")vaultChoice=null;
  if(panel!==homePanel)$("panel").scrollTop=0;
  homePanel=panel;
  show("home",true); show("hud",false); setModal(false);
  updateSaveStatus();
  $("profile").textContent=`Lv. ${level()}　·　${profile.coins} 코인　·　합금 ${profile.credits}　·　작전 ${profile.cleared}/3`;
  $("quality").hidden=!touch;
  $("quality").textContent=profile.economy?"화질 · 성능":"화질 · 고화질";
  $("sound").textContent=profile.muted?"소리 꺼짐":"소리 켜짐";
  show("panel",!!panel);
  const root=$("panel");
  if(!panel)root.replaceChildren();
  $("hero").textContent=profile.job?orders[profile.job-1][0]+" · 성장 "+spare():"직업 선택";
  if(panel==="vault")vaultPanel(root);
  if(panel==="hero")heroPanel(root);
  if(panel==="gifts")giftPanel(root);
  if(panel==="duel"&&!lobby)showDuel(root);
  if(panel==="modes"){
    root.innerHTML='<div class="panel-head"><h2>특별 작전</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="row"><div><h3>생존전</h3><p>끝없는 증원 · 최고 '+profile.survival+'웨이브</p></div><button id="survive">시작</button></div><div class="row"><div><h3>보스 러시</h3><p>보스 3연전 · '+(profile.rush?"최단 "+profile.rush+"초":"미완료")+'</p></div><button id="rush">시작</button></div>';
    $("survive").onclick=()=>{mode="survival";requestStart(0)};
    $("rush").onclick=()=>{mode="rush";requestStart(0)};
  }
  if(panel==="deploy"){
    root.innerHTML='<div class="panel-head"><h2>일식의 계승자</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="operation-art" role="img" aria-label="일식 수호자"></div>'+
      '<button id="build">'+orders[profile.job-1][0]+' · 성장점 '+spare()+' · 장비 관리</button>'+
      chapters.map((chapter,i)=>{
        const records=profile.distinctions[i]||[];
        const score=profile.best[i]||records.length?`<div class="record">기록 ${profile.best[i]||"—"}초 · 훈장 ${records.length}/3${profile.eliteBest[i]?" · 정예 "+profile.eliteBest[i]+"초":""}</div>`:"";
        const elite=profile.cleared>i?`<button data-sector="${i}" data-elite title="적 체력 증가 · 증원 · 합금 보상 45% 증가">정예</button>`:"";
        return `<div class="row"><div><h3>0${i+1} · ${fates[i][0]}</h3><p>${chapter.area}　${profile.history[i]?fates[i][profile.history[i]+2]:""}</p><p>${chapter.goals.filter(Boolean).map(goal=>goalInfo[goal.kind].label).join(" · ")}<br>${chapter.boss}</p>${score}</div><div class="sector-actions"><button data-sector="${i}" ${profile.cleared<i?"disabled":""}>${profile.cleared<i?"잠김":"진입"}</button>${elite}</div></div>`;
      }).join("");
    $("build").onclick=()=>renderHome("hero");
    root.querySelectorAll("[data-sector]").forEach(button=>button.onclick=()=>chapterCouncil(+button.dataset.sector,button.hasAttribute("data-elite")));
  }
  if(panel==="shop"){
    root.innerHTML='<div class="panel-head"><h2>무기 상점</h2><button class="quiet" data-panel-back>돌아가기</button></div><p>보유 '+profile.coins+' 코인 · 처치 즉시 획득 · 구매 시 자동 장착</p>'+
      market.map(({slot,gun,price},i)=>{
        const owned=profile.owned.includes(i),using=profile.loadout[slot]===i;
        return '<div class="row"><div><h3>'+gun.name+'</h3><p>'+(slot?'보조 · 단발':'주무기 · 연사')+' · 피해 '+gun.power+' · '+gun.ammo+'발</p></div><button data-buy="'+i+'" '+(using||!owned&&profile.coins<price?'disabled':'')+'>'+(using?'장착 중':owned?'장착':price+' 코인')+'</button></div>';
      }).join("");
    root.querySelectorAll("[data-buy]").forEach(btn=>btn.onclick=()=>purchase(+btn.dataset.buy));
  }
  if(panel==="forge"){
    root.innerHTML=`<div class="panel-head"><h2>장비 공방</h2><button class="quiet" data-panel-back>돌아가기</button></div><p>합금 ${profile.credits} · 채집한 합금으로 장비를 영구 강화할 수 있어.</p>`+
      mods.map(mod=>{
        const rank=profile[mod.key], price=mod.price*(rank+1);
        return `<div class="row"><div><h3>${mod.name}　${rank}/${mod.max}</h3><p>${mod.desc}</p></div><button data-mod="${mod.key}" ${rank>=mod.max||profile.credits<price?"disabled":""}>${rank>=mod.max?"최대":price+" 합금"}</button></div>`;
      }).join("")+'<h3>전술 특성</h3><p>Lv. 2부터 하나를 장착할 수 있어.</p>'+
      talents.map(perk=>`<div class="row"><div><strong>${perk.name}</strong><p>${perk.desc}</p></div><button data-talent="${perk.key}" ${level()<2||profile.talent===perk.key?"disabled":""}>${profile.talent===perk.key?"장착 중":"장착"}</button></div>`).join("")+
      '<h3>수호자 유물</h3><p>각 작전을 처음 클리어하면 유물이 하나씩 열린다.</p>'+
      relics.map((relic,i)=>`<div class="row"><div><strong>${relic.name}</strong><p>${relic.desc}</p></div><button data-relic="${i}" ${i>=profile.cleared||i===profile.relic?"disabled":""}>${i>=profile.cleared?"잠김":i===profile.relic?"장착 중":"장착"}</button></div>`).join("");
    root.querySelectorAll("[data-mod]").forEach(button=>button.onclick=()=>{
      const mod=mods.find(entry=>entry.key===button.dataset.mod);
      const price=mod.price*(profile[mod.key]+1);
      if(profile[mod.key]>=mod.max || profile.credits<price) return;
      profile.credits-=price; profile[mod.key]++;
      save(); sound(580,.20,.09,"sine",1.5); renderHome();
    });
    root.querySelectorAll("[data-talent]").forEach(button=>button.onclick=()=>{
      if(level()<2) return;
      profile.talent=button.dataset.talent; save(); renderHome();
    });
    root.querySelectorAll("[data-relic]").forEach(button=>button.onclick=()=>{
      const index=+button.dataset.relic;
      if(index>=profile.cleared) return;
      profile.relic=index; save(); renderHome();
    });
  }
  const back=root.querySelector?.("[data-panel-back]");
  if(panel&&back) back.onclick=()=>{ renderHome(""); $(panel==="shop"?"shop":panel==="forge"?"forge":"deploy").focus?.(); };
}
function enterHome(panel="deploy") {
  leaveRoom();
  retireRunVisuals();
  if(renderer?.ctx){renderer=null;arena=null;previewAssets=null}
  screen="home"; run=null;
  releaseLook();
  clearInput(); renderHome(panel);
}
let previewAssets=null;
function primeMobileArena(){
  if(renderer||entryPending||screen!=="home"||document.hidden) return;
  try{ init3D(); }catch{ return; }
  const zone=Math.min(2,profile.cleared);
  makeArena(zone);
  camera.position.set(3.8,eyeHeight,8);
  camera.rotation.set(-.045,.12,0);
  camera.updateMatrixWorld();
  cullArena();
  previewAssets={index:zone,elite:false};
  prepareEffects(previewAssets);
  // Link the shared weapon/actor program while the actual rigs are built.
  const sample=new T.Mesh(new T.BufferGeometry(),mobileRigidMaterial());
  sample.geometry.setAttribute("color",new T.Uint8BufferAttribute([0,0,0,0],4,true));
  scene.add(sample);
  renderer.compile(scene,camera);
  scene.remove(sample);
  renderer.compile(viewScene,viewCamera);
  renderer.getContext().flush();
  modelGun(0);
  held.position.set(Math.min(.348,viewCamera.aspect*.334),-.277,-.34);
  held.rotation.set(0,.24,.084);
  animateReload({slot:0,reload:0,muzzle:0});
  selectGunFaces();
  warmEncounterAssets(previewAssets);
  renderer.getContext().flush();
}
function requestStart(index,elite=false){
  if(!touch){ start(index,elite); return; }
  if(entryPending) return;
  entryPending=true;
  $("home").inert=true; $("hud").inert=true; $("modal").inert=true;
  show("loading",true);
  async function enter(){
    try {
      start(index,elite);
      if(screen==="play"){
        $("hud").inert=true;
        await settleOpening(run);
      }
    }
    finally{
      last=performance.now();
      entryPending=false; show("loading",false);
      if(screen!=="graphics"){
        $("home").inert=false; $("modal").inert=false;
        $("hud").inert=screen==="pause"||screen==="upgrade"||screen==="result";
      }
    }
  }
  requestAnimationFrame(enter);
}
// Warm the first-hit stream in the first real framebuffer, out of sight.
const openingSparks=Array(11).fill({x:3,y:1.32,z:3,size:.08,tint:new T.Color(0xffcc83)});
// Measure actual presentation before starting the clock or enabling player controls.
async function settleOpening(session){
  const begin=performance.now();
  const gl=renderer.getContext();
  function markFrame(){
    const marker=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
    return marker;
  }
  let fence=markFrame();
  try{
    // A complete first-shot draw is hidden behind the loading panel. Resolve
    // its fence before submitting the clean opening frame for presentation.
    for(let pass=0;pass<2;pass++){
      if(!pass||!fence) await new Promise(resolve=>requestAnimationFrame(resolve));
      else await new Promise(resolve=>setTimeout(resolve,4));
      while(fence&&performance.now()-begin<1800&&
            gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
        if(screen!=="play"||run!==session||graphicsLost) return;
        await new Promise(resolve=>setTimeout(resolve,4));
      }
      if(screen!=="play"||run!==session||graphicsLost) return;
      if(fence){ gl.deleteSync(fence); fence=null; }
      if(!pass){
        renderFrame();
        fence=markFrame();
      }
    }
  }finally{ if(fence) gl.deleteSync(fence); }
}
function start(index,elite=false) {
  if(!Number.isInteger(index)||index<0||index>2||index>profile.cleared||elite&&index>=profile.cleared) return;
  try { if(!renderer) init3D(); }
  catch {
    renderHome("deploy");
    const message=document.createElement("p");
    message.className="loot";
    message.setAttribute("role","alert");
    message.textContent="이 브라우저에서 3D 전장을 열 수 없어. 아래에서 다시 진입하거나 전초기지로 돌아갈 수 있어.";
    $("panel").querySelector(".panel-head").after(message);
    return;
  }
  if(graphicsLost){ onGraphicsLost(); return; }
  if(touch){
    if(onlineMatch()&&!renderer.ctx){mobileRatio=initialScale();fitCombatViewport()}
    resolutionFrames=0; resolutionTime=0; fastFrames=0; frameMs=17;
    missedRefreshes=0; slowWindows=0;
  }
  retireRunVisuals();
  const preview=previewAssets;
  previewAssets=null;
  if(preview?.index!==index){
    if(preview) releaseEffects(preview);
    makeArena(index);
  }
  modelGun(0);
  const maxHp=124+((mode==="story"||mode==="dungeon")&&profile.sky[0]?15:0)+profile.armor*26+(level()-1)*7;
  run={
    index, elite, wave:0, combatants:[], traces:[], bullets:[], hazards:[], sparks:[],
    player:{x:3.8,z:8,hp:maxHp,maxHp,mag:weapons.map(w=>w.ammo),slot:0,reload:0,shot:0,kick:0,spray:0,
      dash:0,dashTime:0,dashX:0,dashZ:0,pulse:0,repair:0,charges:2,moving:false,
      muzzle:0, recoilPitch:0, recoilYaw:0, reloadTotal:0, reloadStage:0, emptyReload:false, adsBlend:0, stride:0, hitConfirm:0,cases:[]},
    clock:0, between:0, kills:0, reward:0, notice:0, flash:0, shake:0, boss:null, objective:null, radarAt:-1, hudAt:-1, ready:touch, repairs:0,
    augments:{damage:0,pulse:0}
  };
  if(mode==="story"||mode==="dungeon"){
    run.vault=mode==="dungeon";
    if(run.vault)vaultScenery(index);
    if(!profile.job)profile.job=1;
    run.hero={glyphs:[],storm:0,bloom:0,fury:0,route:run.vault?0:questRoute,seals:0,twin:0,spirit:profile.sky[1]?35:20,eclipse:0,casts:0,guard:0,retaliate:0,regen:5,boost:0,moon:0,next:0};
  }
  if(run.hero&&armEnabled&&pvpAccess.allowed){
    run.arm=armModel??=makeArm();viewScene.add(run.arm.root);
    run.hero.spirit=100;run.slant=1;
  }
  show("inkSky",false);
  show("artFlash",false);
  document.querySelector('[data-act="pulse"]').textContent=run.hero?art()[0]:"펄스";
  if(preview?.index===index){
    run.sparkMesh=preview.sparkMesh;
    run.mobileFx=preview.mobileFx;
  }else prepareEffects(run);
  clearInput(); input.yaw=-.12; input.pitch=-.045;
  screen="play"; show("home",false); setModal(false); show("hud",true);
  $("sector").textContent=run.vault?vaults[index][0]:chapters[index].area+(elite?" · 정예":"");
  sound(190,.34,.12,"triangle",2.2);
  if(run.hero)advance();else challengeWave(); poseCamera(0);
  if(touch){
    weaponAudio();
    if(!onlineMatch())warmEncounterAssets(run);else{modelGun(1);modelGun(0)}
  }
  if(touch&&entryPending){
    gunRig.flash.visible=true;
    try{renderFrame(openingSparks);}
    finally{gunRig.flash.visible=false;}
  }else renderFrame();
  updateHud(); show("ready",!run.ready);
}
function prepareEffects(assets){
  if(touch){
    assets.mobileFx=createMobileEffects();
    assets.sparkMesh=mobileParticles();
  }else{
    assets.sparkMesh=new T.InstancedMesh(shape("oct"),material(0xffffff,true),216);
    assets.sparkMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    assets.sparkMesh.setColorAt(0,new T.Color(0xffffff));
  }
  assets.sparkMesh.count=0; assets.sparkMesh.frustumCulled=false;
  effectLayer.add(assets.sparkMesh);
}
function primeEffects(assets,draw){
  const instances=assets.mobileFx.list;
  const preview={x:3.32,y:1.39,z:4,size:.38,tint:new T.Color(0xffcc83)};
  streamParticles(assets.sparkMesh,[preview],[{...preview,life:1}]);
  const sample=new T.Matrix4();
  for(const pool of instances){
    pool.visible=true;
    // The opening rifle shot draws exactly one tracer. Drivers can
    // specialize a single-instance draw separately from a burst.
    pool.count=pool===assets.mobileFx.pools.tracers?1:2;
    for(let i=0;i<pool.count;i++){
      sample.makeScale(.38,.38,.38).setPosition(3.2+i*.05,1.4,4);
      pool.setMatrixAt(i,sample);
      pool.setColorAt(i,preview.tint);
    }
    pool.instanceMatrix.needsUpdate=true;
    pool.instanceColor.needsUpdate=true;
  }
  damageOverlay.material.uniforms.strength.value=0;
  damageOverlay.visible=true;
  try{
    draw();
  }finally{
    damageOverlay.visible=false;
    for(const pool of instances){ pool.count=0; pool.visible=false; }
    assets.sparkMesh.visible=false;
  }
}
function primeDrawPaths(){
  // Three uploads each geometry's full buffers before drawing its range.
  // A few triangles suffice to initialize each rig's vertex layout.
  const ranges=new Map();
  function limit(obj){
    const geo=obj.geometry;
    if(!geo?.userData.rigidBatch||ranges.has(geo)) return;
    ranges.set(geo,geo.drawRange.count);
    geo.setDrawRange(0,Math.min(36,geo.drawRange.count));
  }
  actorLayer.traverse(limit);
  held.traverse(limit);
  // Upload complete instance buffers but only sample each static batch.
  // Restore the culling result before the first visible frame.
  const samples=arena.userData.mobileBatches||[];
  for(const entry of samples){
    entry.warmCount=entry.batch.geometry.drawRange.count;
    entry.batch.geometry.setDrawRange(0,Math.min(4*entry.faces.length,entry.warmCount));
  }
  try{ drawLayers(); }
  finally{
    for(const entry of samples) entry.batch.geometry.setDrawRange(0,entry.warmCount);
    for(const [geo,count] of ranges) geo.setDrawRange(0,count);
  }
}
function warmEncounterAssets(assets){
  if(renderer.ctx)return;
  const tier=duel?0:profile.weapon>=4?2:profile.weapon>=2?1:0;
  const key=assets.index+":"+tier+":"+assets.elite;
  if(warmedEncounters.has(key)) return;
  const offer=chapters[assets.index];
  const types=new Set(offer.rounds.flat());
  if(assets.elite){ types.add("medic"); types.add("sniper"); }
  const precache=group(actorLayer);
  for(const type of types) precache.add(enemyTemplate(type));
  const rifle=gunRig;
  modelGun(1);
  const pistol=gunRig;
  held.add(rifle.g);
  if(!warmedEncounters.has(key)){
    // Upload the visible meshes under the loading panel before the first playable frame.
    const casing=caseModel();
    casing.position.set(.1,0,-.58);
    viewScene.add(casing);
    rifle.flash.visible=pistol.flash.visible=true;
    const viewport=renderer.getViewport(new T.Vector4());
    const scale=Math.min(1,96/Math.max(viewport.z,viewport.w));
    renderer.setViewport(0,0,viewport.z*scale,viewport.w*scale);
    try{
      // The menu has already linked the shared actor program.
      if(assets!==previewAssets) renderer.compile(actorLayer,camera,scene);
      renderer.compile(held,viewCamera,viewScene);
      primeEffects(assets,primeDrawPaths);
    }finally{ renderer.setViewport(viewport); }
    rifle.flash.visible=pistol.flash.visible=false;
    viewScene.remove(casing);
    const gl=renderer.getContext();
    if(!gl.isContextLost()){
      warmedEncounters.add(key);
    }
  }
  precache.clear();
  actorLayer.remove(precache);
  held.remove(pistol.g);
  gunRig=rifle;
}
function retireRunVisuals(){
  if(run?.arm){viewScene.remove(run.arm.root);held.visible=true;show("inkSky",false)}
  if(!run) return;
  removeAltar();
  disposeHazards();
  for(const casing of run.player.cases) viewScene.remove(casing.g);
  releaseEffects(run);
}
function releaseEffects(assets){
  if(assets.squad)for(const {batch} of assets.squad){actorLayer.remove(batch);batch.dispose()}
  effectLayer.remove(assets.sparkMesh);
  if(assets.mobileFx) assets.sparkMesh.geometry.dispose();
  else assets.sparkMesh.dispose();
  if(assets.mobileFx){
    const {pools,warningFill}=assets.mobileFx;
    for(const pool of Object.values(pools)){ effectLayer.remove(pool); pool.dispose(); }
    warningFill.dispose();
  }
  if(assets.hall){
    actorLayer.remove(assets.hall);
    assets.hall.traverse(m=>{if(m.geometry?.userData.rigidBatch)m.geometry.dispose()});
  }
  const guardian=assets.boss||assets.reserveBoss;
  if(guardian){
    actorLayer.remove(guardian.g);
    guardian.g.traverse(item=>{
      if(item.geometry?.userData.rigidBatch) item.geometry.dispose();
    });
  }
}
const spawnPoints=[[-11.1,-6.15],[11.1,-6.15],[0,-9],[-10,-9],[9,-9],[-14,1],[14,1]];
function advance() {
  run.wave++; run.between=0;
  if(run.vault){run.curseTime=5;if(run.wave===3)run.wave=4}
  if(run.hero)run.hero.storm=run.hero.bloom=run.hero.fury=0;
  if(run.hero){run.hero.bash=false;run.hero.twin=0;run.player.pulse=0;run.hero.moon=run.hero.eclipse=run.hero.guard=run.hero.boost=0}
  installGoal(run.vault?null:run.wave===1?{kind:run.hero.route===1?"recover":"destroy",points:[[-9,-1],[9,-1]]}:chapters[run.index].goals[run.wave-1]);
  if(run.wave===4){
    const chapter=chapters[run.index];
    const hp=Math.round(chapter.hp*(run.elite?1.30:1)*(run.hero?.route===2?.8:1));
    const model=run.reserveBoss||guardianModel(run.index);
    if(run.reserveBoss){ actorLayer.add(model.g); run.reserveBoss=null; }
    const enemy={...model,x:0,z:-7.1,hp,max:hp,phase:1,time:2.1,attack:0,stun:0,flash:0};
    run.boss=enemy;
    beginBossArrival(enemy,run.vault?{boss:vaults[run.index][1]+"의 수문장",color:vaults[run.index][4]}:chapter);
  }else{
    const baseline=run.vault?(run.wave===1?["shield","runner","sniper","runner","sentry"]:["medic","sentry","shield","runner","sniper","shield"]):chapters[run.index].rounds[run.wave-1];
    const list=run.elite?[...baseline,run.wave===2?"medic":"sniper"]:baseline;
    const boost=(run.vault?1.75:1.26)+run.index*.18+(run.wave-1)*.09+(run.elite?.27:0);
    run.combatants=list.map((type,i)=>{
      const [x,z]=(i>=spawnPoints.length?[4.5,-10.2]:spawnPoints[(i+run.wave-1)%spawnPoints.length]);
      const hp=Math.round(foes[type].hp*boost);
      const g=ordinaryModel(type); g.position.set(x,0,z);
      return {type,x,z,hp,max:hp,g,legs:[g.getObjectByName("stride-1"),g.getObjectByName("stride1")],stride:0,strafe:i%2?1:-1,attack:.9+i*.22,flash:0,wind:0};
    });
    announce(run.vault?vaults[run.index][0]+" · "+run.wave+"구역":run.objective?goalInfo[run.objective.kind].tip:`교전 ${run.wave} / 3`,run.objective?3:1.3);
  }
}
function beginBossArrival(boss,chapter){
  const halo=group(effectLayer);
  halo.position.set(boss.x,0,boss.z);
  ring(halo,chapter.color,0,.065,0,2.8);
  ring(halo,chapter.color,0,.08,0,4.1);
  const beam=mesh(halo,"oct",chapter.color,0,3,0,.20,5.1,.20,true);
  boss.arrival={elapsed:0,duration:reduceMotion.matches?.9:2.1,halo,beam};
  boss.g.position.set(boss.x,0,boss.z);
  boss.g.rotation.y=Math.atan2(run.player.x-boss.x,run.player.z-boss.z);
  boss.g.scale.setScalar(boss.scale*(reduceMotion.matches?1:.68));
  boss.coreGroup.scale.z=.52;
  if(!reduceMotion.matches) boss.crown.scale.x=.42;
  $("notice").textContent="";
  const banner=$("boss-arrival");
  banner.style.setProperty("--arrival-accent",`#${chapter.color.toString(16).padStart(6,"0")}`);
  $("arrival-name").textContent=chapter.boss;
  $("arrival-status").textContent=run.index===2?"극대노 · 코어 과부하":"수호자 접근";
  sound(run.index===2?82:56,.92,.17,"triangle",.60);
}
function stepBossArrival(boss,dt){
  const {arrival}=boss;
  arrival.elapsed=Math.min(arrival.duration,arrival.elapsed+dt);
  const progress=arrival.elapsed/arrival.duration;
  const landing=1-Math.pow(1-progress,2);
  const shade=boss.ink;
  arrival.halo.scale.setScalar(.72+landing*.44);
  arrival.beam.scale.y=5.1*(1-progress)+.22;
  boss.g.position.y=0;boss.g.position.z=boss.z-(reduceMotion.matches?0:2.4*(1-landing));
  boss.g.rotation.z=reduceMotion.matches?0:(1-landing)*.20;
  boss.g.scale.setScalar(boss.scale*(reduceMotion.matches?1:.68+landing*.32));
  boss.coreGroup.scale.z=.52+landing*.48;
  if(!reduceMotion.matches) boss.crown.scale.x=.42+.58*landing;
  if(progress<1) return;
  effectLayer.remove(arrival.halo);
  boss.arrival=null;
  boss.time=1.25;
  run.shake=reduceMotion.matches?0:.48;
  waveEffect(boss.x,boss.z,8.5,shade,.55);
  burst(boss.x,.65,boss.z,shade,24);
  if(run.index===2) waveEffect(boss.x,boss.z,11.5,0xffa358,.69);
  sound(74,.43,.17,"triangle",.46);
  if(run.hero)spawnAltar(1);else announce("전장 포격 경계 · 근거리 약점 공격",1.45);
}
function installGoal(config) {
  $("objective-markers").replaceChildren?.();
  run.objective=null;
  if(!config) return;
  const {kind,points}=config, {shade}=goalInfo[kind];
  const nodes=points.map(([x,z])=>{
    const g=group(actorLayer); g.position.set(x,0,z);
    const base=mesh(g,"post",0x2d494e,0,.12,0,kind==="hold"?1.05:.75,.24,kind==="hold"?1.05:.75);
    base.material=textured(0x2d494e,false);
    const range=kind==="hold"?2.55:kind==="recover"?1.28:.68;
    ring(g,shade,0,.055,0,range);
    ring(g,shade,0,.12,0,.52);
    const crystal=mesh(g,"oct",shade,0,.91,0,.62,kind==="destroy"?1.12:.8,.62,true);
    if(kind!=="recover") for(const s of [-1,1]){
      const brace=box(g,0x69848b,s*.38,.53,0,.13,.87,.17);
      brace.rotation.z=s*.27;
    }
    if(kind==="destroy") mesh(g,"post",0x3d3156,0,.44,0,.48,.67,.48);
    const label=document.createElement?.("div");
    if(label){ label.className="objective-marker"; $("objective-markers").append(label); }
    return {kind,type:"relay",x,z,g,crystal,range,label,hp:kind==="destroy"?foes.relay.hp:0,done:false};
  });
  run.objective={kind,nodes,progress:0,required:5.2+run.index*.75,inside:false,contested:false};
}
function completeNode(node) {
  if(node.done) return;
  node.done=true;gainSpirit(18);
  node.label?.remove();
  actorLayer.remove(node.g);
  const shade=goalInfo[node.kind].shade;
  burst(node.x,.95,node.z,shade,17);
  waveEffect(node.x,node.z,2.8,shade,.39);
  bank(12+run.index*5,18);
  sound(410,.29,.085,"sine",1.82);
}
function goalStep(dt) {
  const goal=run.objective;
  if(!goal) return true;
  const p=run.player;
  for(const node of goal.nodes){
    if(node.done) continue;
    node.crystal.rotation.y+=dt*1.7;
    node.crystal.position.y=.95+Math.sin(run.clock*4+node.x)*.12;
    if(goal.kind==="recover" && dist(p,node)<=node.range) completeNode(node);
    if(goal.kind==="hold"){
      goal.inside=dist(p,node)<=node.range;
      goal.contested=run.combatants.some(enemy=>enemy.hp>0&&dist(enemy,node)<node.range+.5);
      if(goal.inside&&!goal.contested) goal.progress=Math.min(goal.required,goal.progress+dt);
      if(goal.progress>=goal.required) completeNode(node);
    }
  }
  return goal.nodes.every(node=>node.done);
}
function announce(text, time=1.8) { $("notice").textContent=text; run.notice=time; }
function clearInput() {
  const pointers=[[$("world"),drag?.id],[$("stick"),stickId],[$("touch-fire"),fireId]];
  drag=null; stickId=null; fireId=null;
  for(const [element,id] of pointers) if(id!=null&&element.hasPointerCapture?.(id)) element.releasePointerCapture(id);
  if(duel)duel.focus=null;
  keys.clear(); input.shoot=false; input.tap=0; input.ads=false; input.stickX=0; input.stickY=0; input.manualLook=0;
  $("touch-aim").setAttribute("aria-pressed","false");
  $("cross").classList.remove("ads","scope");
  if(run) run.zoomed=null;
  resetPad();
}
function captureLook() {
  if(touch || !document.hasFocus?.() || document.pointerLockElement===$("world")) return;
  try { $("world").requestPointerLock?.()?.catch?.(()=>{}); } catch {}
}
function beginCombat() {
  if(screen!=="play" || run.ready) return;
  run.ready=true; show("ready",false);
  $("world").focus?.();
  captureLook();
}
function releaseLook() {
  if(document.pointerLockElement===$("world")) document.exitPointerLock?.();
  input.lock=false;
}
function setModal(visible){
  show("modal",visible);
  $("hud").inert=visible;
  if(visible){
    const heading=$("modalbody").querySelector?.("h2");
    if(heading){ heading.id="modal-title"; heading.tabIndex=-1; heading.focus({preventScroll:true}); }
  }
}
function onGraphicsLost(event){
  event?.preventDefault();
  graphicsLost=true;

  warmedEncounters.clear();
  if(interruptedScreen!==null) return;
  interruptedScreen=screen;
  screen="graphics"; releaseLook(); clearInput();
  $("home").inert=true; $("hud").inert=true; $("modal").inert=true;
  $("graphics-resume").disabled=true;
  $("graphics-status").textContent="3D 화면이 끊겨 전투를 멈췄어. 화면이 복구되면 이어서 할 수 있어.";
  show("graphics-recovery",true);
  $("graphics-title").focus?.({preventScroll:true});
}
function onGraphicsRestored(){
  graphicsLost=false;
  if(touch) fitCombatViewport();
  if(interruptedScreen!==null){
    $("graphics-status").textContent="3D 화면이 복구됐어.";
    $("graphics-resume").disabled=false;
  }
}
function exitGraphics(toHome=false){
  if(interruptedScreen===null||(!toHome&&graphicsLost)) return;
  screen=interruptedScreen; interruptedScreen=null;
  show("graphics-recovery",false);
  $("home").inert=false; $("modal").inert=false;
  if(toHome){ enterHome(); return; }
  setModal(screen==="pause"||screen==="upgrade"||screen==="result");
  if(screen==="play"&&run.ready){ $("world").focus?.(); captureLook(); }
}
function bank(credit,xp,defer=false) {
  if(run.elite) credit=Math.round(credit*1.45);
  const before=level();
  profile.credits+=credit; profile.xp+=xp; run.reward+=credit;
  if(run.hero&&level()>before){
    const p=run.player,bonus=(level()-before)*7;
    p.maxHp+=bonus;p.hp=Math.min(p.maxHp,p.hp+bonus+25);
    announce("레벨 상승 · Lv."+level()+" · 체력 회복",1.8);
  }
  if(!defer||!window.requestIdleCallback){ save(); return; }
  if(!savePending){
    savePending=true;
    window.requestIdleCallback(flushReward,{timeout:250});
  }
}
function finish(victory) {
  if(run.vault)return vaultEnd(victory);
  if(mode!=="story")return endMatch(mode==="survival"?"생존전 종료":"작전 종료");
  if(screen!=="play") return;
  const { index,clock,kills,reward,elite } = run;
  const firstClear=victory&&profile.cleared===index;
  const earned=[];
  if(victory){
    if(run.hero.seals>=2&&!profile.sky[index]){
      profile.sky[index]=true;run.hero.unlocked=true;
    }
    profile.history[index]=run.hero.route;
    bank(chapters[index].reward,180+index*90);
    const time=Math.max(1,Math.round(clock));
    profile.cleared=Math.max(profile.cleared,index+1);
    if(firstClear&&profile.relic<0) profile.relic=index;
    const times=elite?profile.eliteBest:profile.best;
    times[index]=Math.min(times[index]||Infinity,time);
    const records=profile.distinctions[index]||[];
    for(const [title,qualified] of [["완수",true],["신속 대응",clock<=chapters[index].par],["무수리",run.repairs===0]]){
      if(qualified&&!records.includes(title)){ records.push(title); earned.push(title); }
    }
    profile.distinctions[index]=records;
    if(earned.length) bank(earned.length*35,earned.length*24);
    save(); sound(440,.7,.14,"triangle",2);
  }else sound(70,.55,.13,"triangle",.44);
  screen="result"; releaseLook(); clearInput();
  $("modalbody").innerHTML=`<div class="eyebrow">${chapters[index].area}${elite?" · 정예":""}</div><h2>${victory?"작전 완료":"작전 실패"}</h2>${victory?epilogue():""}<p class="loot">✦ 별 제단 ${run.hero.seals}/3 ${run.hero.unlocked?" · "+constellations[index].join(" · ")+" 개방":""}</p><p>Lv. ${level()} · 성장점 ${spare()} · 기술 의뢰 ${Math.min(3,run.hero.casts)}/3</p><p>처치 ${kills} · 코인 +${run.earnedCoins||0} · 경과 ${Math.round(clock)}초 · 회수 합금 +${victory?run.reward:reward}</p>${firstClear?`<p class="loot">신규 유물 · ${relics[index].name}</p>`:""}${victory?`<p class="loot">훈장 ${profile.distinctions[index].length}/3${earned.length?" · 신규 "+earned.join(", "):""}</p><p>신속 대응 ${chapters[index].par}초 이내 · 무수리 ${run.repairs}회 사용</p>`:""}<div class="actions">
  ${victory && index<2?'<button class="primary" id="next">다음 작전</button>':""}<button id="retry">${victory?"다시 도전":"재도전"}</button><button id="return">전초기지</button><button id="result-forge">공방</button></div>`;
  setModal(true);
  const next=$("next"); if(next) next.onclick=()=>{enterHome("deploy");chapterCouncil(index+1)};
  $("retry").onclick=()=>requestStart(index,elite); $("return").onclick=()=>enterHome();
  $("result-forge").onclick=()=>enterHome("forge");
}
function stageGuardian(){
  if(!touch||run.reserveBoss||graphicsLost) return;
  const boss=run.reserveBoss=guardianModel(run.index);
  // Use the paused supply break to upload the full boss rig. Isolate it
  // from the playing field and keep the displayed frame untouched.
  const studio=new T.Scene(),lens=new T.PerspectiveCamera(55,1,.1,50);
  studio.fog=scene.fog;
  studio.add(boss.g,skyLight.clone(),artLight.clone(),dawnLight.clone());
  lens.position.set(0,3,14);
  const auto=renderer.autoClear;
  const target=renderer.getRenderTarget();
  const preview=new T.WebGLRenderTarget(16,16);
  try{
    renderer.setRenderTarget(preview);
    renderer.autoClear=true;
    renderer.render(studio,lens);
  }finally{
    renderer.setRenderTarget(target);
    renderer.autoClear=auto;
    studio.remove(boss.g);
    preview.dispose();
  }
}
function offerAugment() {
  screen="upgrade"; releaseLook();
  clearInput();
  if(run.wave===2)run.player.hp=Math.min(run.player.maxHp,run.player.hp+run.player.maxHp*.3);
  if(run.vault)vaultBreak();else camp();$("modalbody").scrollTop=0;
  setModal(true);
  stageGuardian();
}
function equipAugment(key) {
  if(screen!=="upgrade" || !fieldMods.some(mod=>mod.key===key)) return;
  if(key==="armor"){
    run.player.maxHp+=25; run.player.hp+=25;
  }else run.augments[key]++;
  screen="play"; setModal(false);
  sound(290,.27,.085,"triangle",2.1);
  advance(); updateHud(); captureLook();
}
function pause() {
  if(duel&&screen==="play"){if(confirm(duel.practice?"연습을 종료할까요?":"팀 대결에서 나갈까요? 방장이 나가면 경기가 종료돼요."))endMatch("대결 이탈");else clearInput();return}
  if(screen==="pause"){ screen="play"; setModal(false); if(run.ready){ $("world").focus?.(); captureLook(); } return; }
  if(screen!=="play") return;
  screen="pause"; releaseLook(); clearInput();
  $("modalbody").innerHTML=`<h2>일시 정지</h2><div class="actions"><button class="primary" id="resume">계속</button><button id="pause-sound">${profile.muted?"소리 켜기":"소리 끄기"}</button><button id="leave">전초기지</button></div>`;
  setModal(true); $("resume").onclick=pause; $("leave").onclick=()=>enterHome();
  $("pause-sound").onclick=()=>{
    profile.muted=!profile.muted; save();
    $("pause-sound").textContent=profile.muted?"소리 켜기":"소리 끄기";
  };
}
const eyeHeight=1.71;
function aimVector(yaw,pitch){
  return new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
}
function eye(){
  return new T.Vector3(run.player.x,eyeHeight,run.player.z);
}
function hitBox(origin,direction,min,max){
  let start=0,end=Infinity;
  for(const axis of ["x","y","z"]){
    const v=direction[axis],o=origin[axis];
    if(Math.abs(v)<.000001){ if(o<min[axis]||o>max[axis]) return Infinity; continue; }
    const near=(min[axis]-o)/v,far=(max[axis]-o)/v;
    start=Math.max(start,Math.min(near,far)); end=Math.min(end,Math.max(near,far));
    if(start>end) return Infinity;
  }
  return start;
}
function traceCover(origin,direction,limit){
  for(const box of shotCover[run.index]){
    const hit=hitBox(origin,direction,box.min,box.max);
    limit=Math.min(limit,hit);
  }
  if(direction.y<0) limit=Math.min(limit,-origin.y/direction.y);
  return limit;
}
function blocks(x,z,pad=0) {
  return layouts[run.index].some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+pad && Math.abs(z-cz)<d/2+pad);
}
function wallDistance(x,z,dx,dz,limit) {
  for(const [cx,cz,w,d] of layouts[run.index]){
    const ax=w/2, az=d/2;
    if((!dx&&Math.abs(x-cx)>ax)||(!dz&&Math.abs(z-cz)>az)) continue;
    const a=dx?(cx-ax-x)/dx:-Infinity, b=dx?(cx+ax-x)/dx:Infinity;
    const c=dz?(cz-az-z)/dz:-Infinity, e=dz?(cz+az-z)/dz:Infinity;
    const enter=Math.max(Math.min(a,b),Math.min(c,e),0);
    if(enter<=Math.min(Math.max(a,b),Math.max(c,e))) limit=Math.min(limit,enter);
  }
  return limit;
}
function clearLine(a,b) {
  const span=dist(a,b);
  return span<.07 || wallDistance(a.x,a.z,(b.x-a.x)/span,(b.z-a.z)/span,span)>=span-.08;
}
function move(entity, dx,dz,pad) {
  const x=clamp(entity.x+dx,-16.3+pad,16.3-pad);
  const z=clamp(entity.z+dz,-11.55+pad,11.55-pad);
  if(!blocks(x,entity.z,pad)) entity.x=x;
  if(!blocks(entity.x,z,pad)) entity.z=z;
}
function motion() {
  const x=+keys.has("KeyD")-keys.has("KeyA")+input.stickX;
  const z=+keys.has("KeyS")-keys.has("KeyW")+input.stickY;
  const size=Math.max(1,Math.hypot(x,z));
  const s=Math.sin(input.yaw),c=Math.cos(input.yaw);
  return {x:(x*c-z*s)/size,z:(x*s+z*c)/size};
}
function targets(){
  if(run.boss) return run.boss.arrival?[]:[run.boss];
  if(run.objective?.kind==="destroy") return [...run.combatants,...run.objective.nodes];
  return run.combatants;
}
function weakPoint(enemy){
  if(enemy===run.boss){
    return new T.Vector3(enemy.x+Math.sin(enemy.g.rotation.y)*enemy.scale*.12,guardianCoreHeight(enemy),enemy.z+Math.cos(enemy.g.rotation.y)*enemy.scale*.12);
  }
  return new T.Vector3(enemy.x,enemy.kind?enemy.crystal.position.y:1.61,enemy.z);
}
function sphereNear(origin,direction,point,radius){
  const offset=point.clone().sub(origin), forward=offset.dot(direction);
  const discriminant=radius*radius-(offset.lengthSq()-forward*forward);
  if(discriminant<0||forward<0) return Infinity;
  return Math.max(0,forward-Math.sqrt(discriminant));
}
function shootTrace(origin,direction,range) {
  let distance=traceCover(origin,direction,range), enemy, weak=false;
  for(const candidate of targets()){
    if(candidate.hp<=0||duel&&candidate.team===duel.team) continue;
    const boss=candidate===run.boss;
    const core=weakPoint(candidate);
    const head=sphereNear(origin,direction,core,boss?.24*candidate.scale:.214);
    const mid=boss?1.21*candidate.scale+candidate.g.position.y:1.008;
    const body=sphereNear(origin,direction,new T.Vector3(candidate.x,mid,candidate.z),boss?.60*candidate.scale:candidate.type==="shield"?.51:.39);
    if(head<distance && head<body+.78){ distance=head; enemy=candidate; weak=true; }
    else if(body<distance){ distance=body; enemy=candidate; weak=false; }
  }
  return {distance,enemy,weak};
}
// Online assistance turns the view only. Normal crosshair, recoil, spread and hit tests still apply.
// Track the rendered torso. Drop focus immediately if the current network
// position or the visible model goes behind cover.
let tracking=1;
const trackingModes=[
  {name:"부드럽게",speed:.58,gain:8,response:13,lead:.055},
  {name:"정밀 추적",speed:.94,gain:12,response:20,lead:.085},
  {name:"빠른 대응",speed:1.28,gain:15,response:24,lead:.095}
];
function followFocus(dt){
  const d=duel,p=run.player;
  if(!d)return;
  if(!input.auto||!canAssist()||!pvpAccess.active||!d.alive||d.locked>0||!p.hp||
     input.manualLook>0||p.dashTime>0||dt<=0||dt>.1){
    d.focus=null;return;
  }
  const f=d.focus,origin=eye(),forward=aimVector(input.yaw,input.pitch);
  const ads=p.adsBlend||0,dir=new T.Vector3(),snapshot=new T.Vector3();
  let best=null,score=Math.cos((f?11:7.5)*(1-.24*ads)*Math.PI/180);
  for(const e of run.combatants){
    const u=d.users[e.id];
    if(!u?.hp||e.team===d.team||!e.g.visible||(f&&(f.id!==e.id||f.life!==u.life)))continue;
    const v=e.g.position;
    dir.set(v.x,1.28,v.z).sub(origin);
    const distance=dir.length();
    if(distance<.45||distance>weapons[p.slot].range)continue;
    dir.multiplyScalar(1/distance);
    const alignment=dir.dot(forward);
    if(alignment<=score||traceCover(origin,dir,distance)<distance-.01)continue;
    snapshot.set(u.x,1.28,u.z).sub(origin);
    const range=snapshot.length();
    if(range<.45||Math.hypot(v.x-u.x,v.z-u.z)>2.4||
       traceCover(origin,snapshot.multiplyScalar(1/range),range)<range-.01)continue;
    best={id:e.id,life:u.life,x:v.x,z:v.z,distance};score=alignment;
  }
  if(!best){d.focus=null;return}
  if(!f){
    d.focus={...best,age:0,vx:0,vz:0,yawRate:0,pitchRate:0};return;
  }
  const dx=best.x-f.x,dz=best.z-f.z;
  if(Math.hypot(dx,dz)>1.6){d.focus=null;return}
  const mode=trackingModes[tracking],filter=1-Math.exp(-dt*14);
  f.vx+=(clamp(dx/dt,-9,9)-f.vx)*filter;
  f.vz+=(clamp(dz/dt,-9,9)-f.vz)*filter;
  f.x=best.x;f.z=best.z;f.age+=dt;
  const ramp=clamp((f.age-.04)/.12,0,1);
  const lead=Math.min(mode.lead,best.distance*.035/Math.max(.01,Math.hypot(f.vx,f.vz)))*ramp;
  dir.set(f.x+lead*f.vx,1.28,f.z+lead*f.vz).sub(origin);
  const length=dir.length();
  if(traceCover(origin,dir.normalize(),length)<length-.01)dir.set(f.x,1.28,f.z).sub(origin).normalize();
  const delta=Math.atan2(dir.x,-dir.z)-input.yaw;
  const yaw=Math.atan2(Math.sin(delta),Math.cos(delta)),pitch=Math.asin(dir.y)-input.pitch;
  const error=Math.hypot(yaw,pitch),dead=.0016-.0007*ads;
  const gain=ramp*Math.min(mode.gain,mode.speed*(1-.18*ads)/Math.max(.001,error));
  const weight=1-Math.exp(-dt*mode.response);
  f.yawRate+=(yaw*gain-f.yawRate)*weight;
  f.pitchRate+=(pitch*gain-f.pitchRate)*weight;
  // Brake each axis at the target, including when a strafe reverses.
  const turn=(rate,gap)=>Math.sign(gap)*clamp(Math.sign(gap)*rate*dt,0,Math.max(0,Math.abs(gap)-dead));
  input.yaw+=turn(f.yawRate,yaw);
  input.pitch=clamp(input.pitch+turn(f.pitchRate,pitch),-1.05,1.16);
}
function aimPoint() {
  const p=run.player, weapon=weapons[p.slot];
  const origin=eye(), forward=aimVector(input.yaw,input.pitch);
  if(!duel&&input.auto&&input.manualLook<=0){
    let best, rating=Infinity;
    for(const enemy of targets()){
      if(enemy.hp<=0) continue;
      const point=weakPoint(enemy), delta=point.sub(origin), span=delta.length();
      if(span>weapon.range || span<.12) continue;
      const direction=delta.multiplyScalar(1/span), alignment=forward.dot(direction);
      if(alignment<(touch?.28:.68) || traceCover(origin,direction,span)<span-.18) continue;
      const score=span*(1-alignment)+span*.045+(enemy.kind?3:0);
      if(score<rating){ best=direction; rating=score; }
    }
    if(best){
      const yaw=Math.atan2(best.x,-best.z);
      const pitch=Math.asin(best.y);
      const error=Math.atan2(Math.sin(yaw-input.yaw),Math.cos(yaw-input.yaw));
      return {direction:best,lock:true,error,pitch};
    }
  }
  return {direction:aimVector(input.yaw+p.recoilYaw,input.pitch+p.recoilPitch),lock:false};
}
function guardianCoreHeight(enemy) { return 1.98*enemy.scale+enemy.g.position.y; }
function swap(slot=1-run.player.slot) {
  const p=run.player;
  if(slot===p.slot) return;
  p.slot=slot; p.reload=0; p.kick=0; p.spray=0; p.shot=.21; p.aimTime=p.adsBlend=0; p.muzzle=0; modelGun(slot);
  sound(224,.09,.055,"square",.6);
}
function reload() {
  if(armOn())return;
  const p=run.player, w=weapons[p.slot];
  if(p.reload>0 || p.mag[p.slot]===w.ammo) return;
  p.reload=w.reload*(!duel&&profile.talent==="quick"?.72:1);
  p.reloadTotal=p.reload; p.reloadStage=0; p.emptyReload=p.mag[p.slot]===0;
}
function dash() {
  const p=run.player;
  if(p.dash>0||duel&&(!p.hp||duel.locked>0))return;
  const m=motion(), size=Math.hypot(m.x,m.z);
  p.dashX=size>.1?m.x/size:Math.sin(input.yaw); p.dashZ=size>.1?m.z/size:-Math.cos(input.yaw);
  p.dash=!duel&&profile.talent==="dash"?1.3:2;
  if(profile.relic===2) p.pulse=Math.max(0,p.pulse-1.2);
  if(run.hero&&equipped(5))p.hp=Math.min(p.maxHp,p.hp+12);
  if(run.hero)pathDash();
  p.dashTime=.23; sound(91,.23,.1,"triangle",2.7);
  burst(p.x,.28,p.z,color.aqua,9);
}
function repair() {
  if(duel)return;
  const p=run.player;
  if(!p.charges||p.repair>0||p.hp>=p.maxHp-1) return;
  p.charges--; p.repair=1.4; p.hp=Math.min(p.maxHp,p.hp+54+profile.armor*4);
  run.repairs++;
  burst(p.x,1,p.z,color.aqua,16); sound(260,.29,.09,"sine",2.5);
}
function pulse() {
  if(duel)return;
  const p=run.player;
  if(p.pulse>0||run.boss?.arrival) return;
  if(run.hero){if(!entryPending)invoke();return}
  p.pulse=7.3-profile.pulse*.65-run.augments.pulse*.8;
  const power=66+profile.pulse*22+run.augments.pulse*28;
  waveEffect(p.x,p.z,6.9,color.aqua,.38);
  sound(120,.42,.16,"sawtooth",.29);
  for(const enemy of targets()) if(enemy.hp>0 && dist(enemy,p)<6.9){
    if(enemy===run.boss){ enemy.stun=enemy.exposureDuration=2.1; damage(enemy,power); }
    else { enemy.wind=0; enemy.attack=1.45; damage(enemy,power); }
  }
  const nearby=run.bullets.filter(b=>dist(b,p)<7);
  for(const b of nearby){ if(b.g) effectLayer.remove(b.g); b.life=0; }
}
function harm(value) {
  const p=run.player;
  if(p.dashTime>0||screen!=="play") return;
  const h=run.hero;
  if(h)value*=(1-profile.raids[0]*.02)*(h.guard>0?.4:1)*(equipped(3)?.85:1);
  p.hp=Math.max(0,p.hp-value*(1-profile.armor*.055));
  if(h&&p.hp&&h.retaliate<=0&&(profile.job===1||equipped(4))){
    h.retaliate=1.2;
    const e=living()[0];
    if(e)heroStrike(e,(profile.job===1?.14:0)+(equipped(4)?.11:0),p,0xffbb62);
  }
  run.flash=.33; run.shake=.17;
  sound(65,.13,.11,"square",.6);
  if(p.hp===0) finish(false);
}
function damage(enemy, amount, weak=false) {
  if(enemy.hp<=0||enemy.arrival) return;
  enemy.hp=Math.max(0,enemy.hp-amount); enemy.flash=.14;
  const boss=enemy===run.boss;
  burst(enemy.x,boss?guardianCoreHeight(enemy):.91,enemy.z,weak?0xffde9e:color.aqua,weak?7:3);
  if(weak || enemy.hp===0) sound(weak?685:295,.11,.063,"sine",.5);
  if(enemy.hp>0) return;
  if(enemy.kind){ completeNode(enemy); return; }
  run.kills++;gainSpirit(12);
  const coins=Math.round((boss?100+run.index*50:10+run.index*3)*(run.elite?1.5:1));
  profile.coins+=coins;run.earnedCoins=(run.earnedCoins||0)+coins;
  run.coinUntil=run.clock+1.4;run.lastCoins=coins;
  burst(enemy.x,boss?2:.85,enemy.z,0xffc44c,boss?22:6);
  if(boss) save();
  if(boss){
    burst(enemy.x,3,enemy.z,0xffad67,42); waveEffect(enemy.x,enemy.z,13,0xffbc7a,.65);
    enemy.cast=null;removeAltar();
    run.between=1.1; run.shake=.9;
    clearEnemyFire();
    return;
  }
  if(run.hero&&profile.job===2)run.player.pulse=Math.max(0,run.player.pulse-1);
  actorLayer.remove(enemy.g);
  bank(10+run.index*3,18+run.index*4,touch);
  const p=run.player;
  p.hp=Math.min(p.maxHp,p.hp+(profile.talent==="vamp"?12:5)+(profile.relic===0?5:0));
  burst(enemy.x,.8,enemy.z,foes[enemy.type].color,17);
}
function fire(aim) {
  const p=run.player, w=weapons[p.slot];
  if((duel&&(!p.hp||duel.locked>0))||p.reload>0||p.shot>0||run.boss?.arrival) return false;
  if(armOn())return cut(aim);
  if(!p.mag[p.slot]){ reload(); return true; }
  p.mag[p.slot]--; p.shot=w.delay;
  const accuracy=(1-.68*p.adsBlend)*(p.moving?1.68:1);
  const assist=aim.lock?.12:1;
  const spread=w.spread*(.28+p.kick*.95)*accuracy*assist;
  const pattern=w.pattern[p.spray%w.pattern.length]*accuracy*assist;
  const direction=aim.direction;
  const yaw=Math.atan2(direction.x,-direction.z)+pattern*w.spread*.42+(Math.random()-.5)*spread;
  const pitch=Math.asin(direction.y)+(Math.random()-.5)*spread;
  const ray=aimVector(yaw,pitch), origin=eye();
  const hit=shootTrace(origin,ray,w.range);
  const end=origin.clone().addScaledVector(ray,hit.distance);
  const muzzle=origin.clone().addScaledVector(ray,Math.min(.68,hit.distance));
  muzzle.y-=.19*(1-p.adsBlend)+.034;
  muzzle.x+=Math.cos(input.yaw)*.19*(1-p.adsBlend);
  muzzle.z+=Math.sin(input.yaw)*.19*(1-p.adsBlend);
  p.spray++;
  if(hit.distance>.8) tracer(muzzle.x,muzzle.y,muzzle.z,end.x,end.y,end.z,w.color,.045,p.slot===0?.018:.023);
  const snap=p.slot===0?.019:.033;
  p.kick=clamp(p.kick+w.recoil,0,1.45);
  p.recoilPitch=Math.min(.095,p.recoilPitch+snap*(input.ads?.69:1));
  p.recoilYaw+=pattern*.009+(Math.random()-.5)*.007;
  p.muzzle=p.slot===0?.047:.072;
  ejectCase(p);
  run.shake=Math.max(run.shake,p.slot===0?.09:.12);
  gunshot(p.slot);
  if(!hit.enemy){
    if(hit.distance<w.range-.1){ burst(end.x,end.y,end.z,color.gold,5); shotImpact("wall"); }
    return true;
  }
  const {enemy,weak}=hit;
  p.hitConfirm=weak?.19:.12;
  if(duel){
    const d=duel,me=d.users[d.id],v=d.users[enemy.id];
    if(d.host){me.x=p.x;me.z=p.z;referee(me.id,v.id,p.slot,weak,me.life,v.life)}
    else sendTeam(lobby.link,{kind:"hit",at:run.clock,target:v.id,slot:p.slot,weak,life:me.life,victimLife:v.life});
    shotImpact(weak?"core":"body");return true;
  }
  let factor=weak?1.48:1;
  if(enemy===run.boss) factor=enemy.stun>0?(weak?2.0:1.2):(weak?1.26:.5);
  const armored=enemy.type==="shield"&&!weak&&shieldCovers(enemy,p);
  if(armored) factor*=.55;
  const relicBonus=weak&&profile.relic===1?1.19:1;
  let damageValue=w.power*factor*relicBonus*(1+profile.weapon*.17+(level()-1)*.035+run.augments.damage*.14);
  if(enemy===run.boss){
    const protection=bossProtection(enemy,p);
    const limit=enemy.max*(p.slot===0?.026:.057)*(enemy.stun>0?1.32:1);
    damageValue=Math.min(damageValue,limit)*protection;
  }
  if(run.hero)damageValue*=1+profile.raids[2]*.04;
  if(run.hero?.boost>0&&equipped(6))damageValue*=1.6;
  const remaining=enemy.hp;
  if(enemy===run.boss)gainSpirit(weak?3:1);
  if(weak&&enemy===run.boss)interruptBoss(enemy,1);
  damage(enemy,damageValue,weak);
  const impactType=weak?"core":armored?"armor":"body";
  shotImpact(impactType);
  burst(end.x,end.y,end.z,weak?0xffcc83:armored?0x81c6ff:0xff9170,weak?8:4);
  showImpact(enemy,Math.round(Math.min(remaining,damageValue)),weak,armored);
  return true;
}
const spareCases=[];
let brassTemplate;
function caseModel(){
  if(!brassTemplate){
    const shell=new T.Group();
    mesh(shell,"post",0xd49749,0,0,0,.029,.073,.029);
    mesh(shell,"post",0xffcc76,0,-.034,0,.033,.006,.033);
    mesh(shell,"post",0x39251b,0,.0366,0,.024,.001,.024);
    combineRigidMeshes(shell);
    brassTemplate=shell;
  }
  return brassTemplate.clone();
}
function ejectCase(p){
  const x=held.position.x+.13, y=held.position.y+.035;
  // The shell moves right and towards the camera. If it starts outside
  // the right plane, the entire arc stays outside a portrait viewport.
  if(touch&&x-.05>.63/viewCamera.projectionMatrix.elements[0]) return;
  const casing=spareCases.pop()||{g:caseModel()};
  casing.x=x; casing.y=y; casing.age=0;
  casing.g.position.set(x,y,-.58);
  casing.g.rotation.set(0,0,0);
  viewScene.add(casing.g);
  p.cases.push(casing);
}
function shieldCovers(enemy,source){
  const bearing=Math.atan2(source.x-enemy.x,source.z-enemy.z);
  return Math.cos(bearing-enemy.g.rotation.y)>=.45;
}

function tracer(x,y,z,ex,ey,ez,shade,life,thickness) {
  const a=new T.Vector3(x,y,z), b=new T.Vector3(ex,ey,ez);
  const d=b.clone().sub(a);
  const rotation=new T.Quaternion();
  const length=d.length();
  if(length>.01) rotation.setFromUnitVectors(new T.Vector3(0,0,1),d.multiplyScalar(1/length));
  if(touch){
    run.traces.push({x:(x+ex)/2,y:(y+ey)/2,z:(z+ez)/2,life,rotation,length,thickness,tint:new T.Color(shade)});
    return;
  }
  const g=mesh(effectLayer,"box",shade,(x+ex)/2,(y+ey)/2,(z+ez)/2,thickness,thickness,length,true);
  g.quaternion.copy(rotation);
  run.traces.push({g,life});
}
function burst(x,y,z,shade,count) {
  const limit=touch?96:run.sparkMesh.instanceMatrix.count;
  // Reserve room for fresh impacts even when a finishing shot triggers
  // several overlapping bursts. Leave boss and hazard effects intact.
  const compact=touch&&mobileRatio<=.55&&!run.boss;
  const allowed=Math.min(limit-run.sparks.length,touch?Math.ceil(count*(compact?.28:mobileRatio<.9?.43:.65)):count);
  const tint=new T.Color(shade);
  for(let i=0;i<allowed;i++){
    run.sparks.push({x,y,z,tint,size:(compact?.10:.08)+Math.random()*.14,vx:(Math.random()-.5)*7,vy:.6+Math.random()*5,vz:(Math.random()-.5)*7,life:.16+Math.random()*(compact?.21:.36)});
  }
}
function waveEffect(x,z,r,shade,life) {
  if(touch){ run.traces.push({x,z,r,life,total:life,tint:new T.Color(shade)}); return; }
  const g=ring(effectLayer,shade,x,.10,z,.3);
  run.traces.push({g,life,total:life,r});
}
function shootOrb(source,angle,speed,value,shade) {
  const x=source.x, z=source.z;
  const g=touch?null:mesh(effectLayer,"sphere",shade,x,.85,z,.33,.33,.33,true);
  run.bullets.push({x,z,g,tint:touch?new T.Color(shade):null,dx:Math.sin(angle)*speed,dz:Math.cos(angle)*speed,life:4,damage:value});
}
function bulletStep(dt) {
  for(const shot of run.bullets){
    shot.life-=dt;
    if(shot.life<=0) continue;
    const distance=Math.hypot(shot.dx,shot.dz)*dt;
    if(!distance) continue;
    const dx=shot.dx*dt/distance,dz=shot.dz*dt/distance;
    const stop=wallDistance(shot.x,shot.z,dx,dz,distance);
    const hit=projectileContact(shot,run.player,dx,dz);
    const traveled=Math.min(stop,hit);
    shot.x+=dx*traveled; shot.z+=dz*traveled;
    if(hit<=stop){ shot.life=0; harm(shot.damage); }
    else if(stop<distance||Math.abs(shot.x)>17||Math.abs(shot.z)>12){
      shot.life=0; burst(shot.x,.85,shot.z,0xffa56d,3);
    }
    shot.g?.position.set(shot.x,.85,shot.z);
    if(screen!=="play") break;
  }
  let kept=0;
  for(const shot of run.bullets){
    if(shot.life>0) run.bullets[kept++]=shot;
    else if(shot.g) effectLayer.remove(shot.g);
  }
  run.bullets.length=kept;
}
function projectileContact(shot,p,dx,dz){
  const x=p.x-shot.x,z=p.z-shot.z, length2=x*x+z*z, radius2=.57*.57;
  if(length2<=radius2) return 0;
  const along=x*dx+z*dz, across2=length2-along*along;
  if(along<=0||across2>=radius2) return Infinity;
  return along-Math.sqrt(Math.max(0,radius2-across2));
}
function hazard(type,x,z,size,delay,value,angle=0,length=45) {
  if(touch){
    const warning={type,x,z,size,delay,total:delay,value,angle,length};
    run.hazards.push(warning);
    return warning;
  }
  const g=group(effectLayer), shade=0xff7849;
  g.position.set(x,.064,z);
  const mat=new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
  const isLine=type==="line", isRing=type==="ring";
  const fill=new T.Mesh(shape(isLine?"box":isRing?"ring":"disk"),mat); g.add(fill);
  let edge;
  if(isLine){
    g.rotation.y=angle;
    fill.scale.set(size*2,.012,length);
    for(const side of [-1,1]) box(g,shade,side*size,.012,0,.055,.024,length,true);
  } else {
    fill.rotation.x=-Math.PI/2;
    fill.scale.setScalar(size);
    edge=ring(g,shade,0,.006,0,isRing?size-2.5:size);
    if(isRing) ring(g,shade,0,.006,0,size);
  }
  const warning={type,x,z,size,g,fill,edge,delay,total:delay,value,angle,length};
  run.hazards.push(warning);
  return warning;
}
function disposeHazards() {
  if(!run) return;
  for(const h of run.hazards){
    disposeWarning(h);
  }
  run.hazards=[];
}
function disposeWarning(h) {
  if(!h.g) return;
  effectLayer.remove(h.g); h.fill.material.dispose();
}
function clearEnemyFire(){
  for(const bullet of run.bullets) if(bullet.g) effectLayer.remove(bullet.g);
  run.bullets=[];
  disposeHazards();
}
function warningCovers(h,p){
  const dx=p.x-h.x,dz=p.z-h.z;
  if(h.type==="line"){
    return Math.abs(dx*Math.cos(h.angle)-dz*Math.sin(h.angle))<h.size &&
      Math.abs(dx*Math.sin(h.angle)+dz*Math.cos(h.angle))<h.length/2;
  }
  const d=Math.hypot(dx,dz);
  return d<h.size&&(h.type!=="ring"||d>h.size-2.5);
}
function hazardStep(dt) {
  for(const h of run.hazards){
    if(h.source?.hp===0){ h.delay=0; disposeWarning(h); continue; }
    h.delay-=dt;
    const progress=clamp(1-h.delay/h.total,0,1);
    if(h.fill) h.fill.material.opacity=.12+progress*.35;
    if(h.delay>0) continue;
    const p=run.player;
    if(warningCovers(h,p)&&(!h.source||clearLine(h.source,p))) harm(h.value);
    if(h.type==="line"){
      const vx=Math.sin(h.angle)*h.length/2,vz=Math.cos(h.angle)*h.length/2;
      tracer(h.x-vx,.32,h.z-vz,h.x+vx,.32,h.z+vz,0xff975a,.19,h.size*.65);
    }else{
      waveEffect(h.x,h.z,h.size,0xffa359,.27);
      burst(h.x,.13,h.z,0xffac66,h.type==="ring"?9:5);
    }
    disposeWarning(h);
    sound(78,.21,.065,"sawtooth",.45);
    if(screen!=="play") break;
  }
  run.hazards=run.hazards.filter(h=>h.delay>0);
}
// A single interleaved upload carries both types of moving effect. Positive
// radii are round enemy shots, negative radii are diamond-shaped sparks.
function mobileParticles(){
  const geometry=new T.InstancedBufferGeometry();
  // The third component projects the same perimeter onto a diamond for
  // sparks. Rasterize the silhouette instead of discarding pixel corners.
  const perimeter=[],faces=[];
  for(let i=0;i<12;i++){
    const x=Math.cos(tau*i/12),y=Math.sin(tau*i/12);
    perimeter.push(x,y,1/(Math.abs(x)+Math.abs(y)));
    if(i>=2) faces.push(0,i-1,i);
  }
  geometry.setAttribute("position",new T.Float32BufferAttribute(perimeter,3));
  geometry.setIndex(faces);
  const stream=new T.InstancedInterleavedBuffer(new Float32Array((96+112)*7),7);
  stream.setUsage(T.StreamDrawUsage);
  geometry.setAttribute("centerRadius",new T.InterleavedBufferAttribute(stream,4,0));
  geometry.setAttribute("tint",new T.InterleavedBufferAttribute(stream,3,4));
  geometry.instanceCount=0;
  if(!cache.has("mobile-particles")) cache.set("mobile-particles",new T.ShaderMaterial({
    toneMapped:false,
    vertexShader:`
      attribute vec4 centerRadius;
      attribute vec3 tint;
      varying vec3 effectColor;
      void main(){
        vec4 center=modelViewMatrix*vec4(centerRadius.xyz,1.);
        center.xy+=position.xy*max(centerRadius.w,-centerRadius.w*position.z);
        gl_Position=projectionMatrix*center;
        effectColor=tint;
      }`,
    fragmentShader:`
      varying vec3 effectColor;
      void main(){
        gl_FragColor=vec4(effectColor,1.);
      }`
  }));
  return new T.Mesh(geometry,cache.get("mobile-particles"));
}
const particleColors=new WeakMap();
function streamParticles(mesh,sparks,bullets){
  const geometry=mesh.geometry,stream=geometry.attributes.centerRadius.data;
  const data=stream.array;
  let cursor=0;
  function put(x,y,z,r,tint){
    if(cursor>=data.length) return;
    data[cursor++]=x; data[cursor++]=y; data[cursor++]=z; data[cursor++]=r;
    let rgb=particleColors.get(tint);
    if(!rgb){
      rgb=tint.clone().convertLinearToSRGB();
      particleColors.set(tint,rgb);
    }
    data[cursor++]=rgb.r; data[cursor++]=rgb.g; data[cursor++]=rgb.b;
  }
  for(const b of bullets) if(b.life>0) put(b.x,.85,b.z,.198,b.tint);
  for(const s of sparks) put(s.x,s.y,s.z,-.65*s.size,s.tint);
  geometry.instanceCount=cursor/7;
  mesh.visible=cursor>0;
  if(cursor){
    stream.clearUpdateRanges();
    stream.addUpdateRange(0,cursor);
    stream.needsUpdate=true;
  }
}
// Tracers, floor markings and attack warnings share one shader. Their tint
// is constant per instance, so convert to display colour before rasterizing.
function effectSurface(alpha=1){
  if(alpha===1&&cache.has("effect-surface")) return cache.get("effect-surface");
  const surface=new T.ShaderMaterial({
    transparent:alpha<1,depthWrite:alpha===1,toneMapped:false,
    uniforms:{alpha:{value:alpha}},
    vertexShader:`
      #include <colorspace_pars_fragment>
      uniform float alpha;
      varying vec4 tint;
      void main(){
        tint=sRGBTransferOETF(vec4(instanceColor,alpha));
        gl_Position=projectionMatrix*(modelViewMatrix*(instanceMatrix*vec4(position,1.)));
      }`,
    fragmentShader:`varying vec4 tint;
      void main(){gl_FragColor=tint;}`
  });
  if(alpha===1) cache.set("effect-surface",surface);
  return surface;
}
function createMobileEffects() {
  const bright=effectSurface();
  const warningFill=effectSurface(.30);
  const neutral=new T.Color(0xffffff);
  function instance(kind,shade,count){
    const g=new T.InstancedMesh(shape(kind),shade,count);
    g.setColorAt(0,neutral);
    g.count=0; g.frustumCulled=false; g.instanceMatrix.setUsage(T.DynamicDrawUsage);
    effectLayer.add(g); return g;
  }
  const pools={discs:instance("disk",warningFill,48),
    bands:instance("floorEdge",warningFill,48),lines:instance("floorStripe",warningFill,48),
    borders:instance("floorEdge",bright,96),rails:instance("floorStripe",bright,96),tracers:instance("box",bright,36)};
  return {pools,list:Object.values(pools),warningFill,transform:new T.Object3D(),tint:new T.Color()};
}
function uploadRange(attribute,count,start=0){
  // If several culls precede a draw, retain any edits not yet uploaded.
  const pending=attribute.updateRanges[0];
  let end=(start+count)*attribute.itemSize;
  let offset=start*attribute.itemSize;
  if(pending){
    offset=Math.min(offset,pending.start);
    end=Math.max(end,pending.start+pending.count);
    attribute.clearUpdateRanges();
  }
  attribute.addUpdateRange(offset,end-offset);
  attribute.needsUpdate=true;
}
function uploadInstances(pool){
  uploadRange(pool.instanceMatrix,pool.count);
  uploadRange(pool.instanceColor,pool.count);
}
function updateMobileEffects() {
  const fx=run.mobileFx;
  if(!fx) return;
  const {pools,transform,tint}=fx;
  for(const pool of fx.list){
    pool.count=0;
    pool.userData.moved=pool===pools.tracers;
  }
  function put(pool,x,y,z,sx,sy,sz,rx,ry,shade,stationary=false){
    const i=pool.count;
    if(i>=pool.instanceMatrix.count) return;
    pool.setColorAt(i,shade);
    pool.count++;
    // A warning stays in place while its tint brightens. Keep its transform
    // on the GPU until the warning changes or moves to a different slot.
    const slots=pool.userData.slots??=[];
    const cached=slots[i];
    if(stationary&&cached&&cached.x===x&&cached.y===y&&cached.z===z&&
      cached.sx===sx&&cached.sy===sy&&cached.sz===sz&&cached.rx===rx&&cached.ry===ry) return;
    slots[i]=stationary?{x,y,z,sx,sy,sz,rx,ry}:null;
    pool.userData.moved=true;
    transform.position.set(x,y,z); transform.rotation.set(rx,ry,0); transform.scale.set(sx,sy,sz);
    transform.updateMatrix(); pool.setMatrixAt(i,transform.matrix);
  }
  for(const trace of run.traces){
    if(trace.r){
      const radius=clamp(1-trace.life/trace.total,.035,1)*trace.r;
      put(pools.borders,trace.x,.10,trace.z,radius,radius,radius,-Math.PI/2,0,trace.tint);
    }else if(trace.rotation&&pools.tracers.count<pools.tracers.instanceMatrix.count){
      const i=pools.tracers.count++;
      transform.position.set(trace.x,trace.y,trace.z);
      transform.quaternion.copy(trace.rotation);
      transform.scale.set(trace.thickness,trace.thickness,trace.length);
      transform.updateMatrix();
      pools.tracers.setMatrixAt(i,transform.matrix);
      pools.tracers.setColorAt(i,trace.tint);
    }
  }
  for(const h of run.hazards){
    const strength=.60+clamp(1-h.delay/h.total,0,1)*.4;
    tint.setHex(0xff7849).multiplyScalar(strength);
    const fill=mobileRatio>=.88||run.hazards.length<=3||warningCovers(h,run.player)||
      (h.type!=="line"&&Math.abs(Math.hypot(h.x-run.player.x,h.z-run.player.z)-h.size)<1.6);
    if(h.type==="line"){
      if(fill) put(pools.lines,h.x,.064,h.z,h.size*2,.014,h.length,0,h.angle,tint,true);
      for(const side of [-1,1]){
        const edge=side*h.size;
        put(pools.rails,h.x+Math.cos(h.angle)*edge,.079,h.z-Math.sin(h.angle)*edge,.055,.022,h.length,0,h.angle,tint,true);
      }
      continue;
    }
    const pool=h.type==="ring"?pools.bands:pools.discs;
    if(fill) put(pool,h.x,.064,h.z,h.size,h.size,h.size,-Math.PI/2,0,tint,true);
    if(h.type==="ring"){
      const inner=h.size-2.5;
      put(pools.borders,h.x,.074,h.z,inner,inner,inner,-Math.PI/2,0,tint,true);
    }
    put(pools.borders,h.x,.073,h.z,h.size,h.size,h.size,-Math.PI/2,0,tint,true);
  }
  for(const pool of fx.list){
    pool.visible=pool.count>0;
    if(!pool.visible) continue;
    if(pool.userData.moved) uploadInstances(pool);
    else uploadRange(pool.instanceColor,pool.count);
  }
}
function seek(enemy,p,dt) {
  const config=foes[enemy.type];
  const direction=Math.atan2(p.x-enemy.x,p.z-enemy.z);
  const preferred=enemy.type==="sniper"?11:enemy.type==="medic"?8.8:enemy.type==="sentry"?8:enemy.type==="shield"?4.8:1.15;
  const span=dist(enemy,p);
  const sight=clearLine(enemy,p);
  if(span<preferred && sight){
    if(enemy.type==="runner"||enemy.type==="shield") return;
    const side=enemy.strafe, retreat=span<preferred*.55?.65:0;
    const dx=Math.cos(direction)*side-Math.sin(direction)*retreat;
    const dz=-Math.sin(direction)*side-Math.cos(direction)*retreat;
    const step=config.speed*.67*dt;
    if(blocks(enemy.x+dx*.55,enemy.z+dz*.55,.48)) enemy.strafe=-side;
    else move(enemy,dx*step,dz*step,.48);
    return;
  }
  const offsets=[0,.66,-.66,1.24,-1.24,1.68,-1.68];
  const angle=offsets.map(off=>direction+off).find(a=>!blocks(enemy.x+Math.sin(a)*.92,enemy.z+Math.cos(a)*.92,.45));
  if(angle===undefined) return;
  let dx=Math.sin(angle),dz=Math.cos(angle);
  for(const other of run.combatants){
    if(other===enemy||other.hp<=0) continue;
    const gap=dist(enemy,other);
    if(gap>.01&&gap<1.38){
      const weight=(1.38-gap)/gap;
      dx+=(enemy.x-other.x)*weight; dz+=(enemy.z-other.z)*weight;
    }
  }
  const speed=config.speed*(1.19+run.index*.12+(mode==="survival"?Math.min(.6,run.stage*.045):0));
  move(enemy,dx*speed*dt,dz*speed*dt,.48);
}
function normalStep(dt) {
  const p=run.player;
  for(const e of run.combatants){
    if(e.hp<=0) continue;
    e.attack-=dt; e.flash=Math.max(0,e.flash-dt);
    const facing=Math.atan2(p.x-e.x,p.z-e.z);
    if(e.type==="shield"){
      const delta=facing-e.g.rotation.y;
      e.g.rotation.y+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*1.85,dt*1.85);
    }else e.g.rotation.y=facing;
    const d=dist(e,p), aligned=clearLine(e,p);
    if(e.type==="runner"){
      if(e.attack<=0 && d<2 && aligned){
        hazard("disk",p.x,p.z,1.37,.43,13+run.index*2);
        e.attack=1.04; e.wind=.43;
      }
    }else if(e.type==="medic"&&e.attack<=0){
      const ally=run.combatants.find(other=>other!==e&&other.hp>0&&other.hp<other.max-12&&dist(e,other)<9&&clearLine(e,other));
      if(ally){
        ally.hp=Math.min(ally.max,ally.hp+24+run.index*4);
        tracer(e.x,1,e.z,ally.x,1,ally.z,0x75f7c3,.30,.05);
        burst(ally.x,.95,ally.z,0x75f7c3,9);
      }else if(d<13 && aligned) shootOrb(e,e.g.rotation.y,8.2,8+run.index,0x75f7c3);
      e.attack=2.06; e.wind=.23;
    }else if(e.type==="sniper"&&e.attack<=0&&d<19&&aligned){
      const angle=e.g.rotation.y, length=d+3;
      const laser=hazard("line",e.x+Math.sin(angle)*length/2,e.z+Math.cos(angle)*length/2,.59,.92,23+run.index*2,angle,length);
      laser.source=e;
      tracer(e.x,1.04,e.z,p.x,1.33,p.z,0xff784d,.88,.025);
      sound(395,.13,.075,"triangle",1.8);
      e.attack=2.86; e.wind=.96;
    }else if(e.type!=="sniper"&&e.type!=="medic"&&e.attack<=0 && d<15 && aligned){
      const a=e.g.rotation.y;
      shootOrb(e,a,10.6+run.index*.9,10+run.index*2,foes[e.type].color);
      if(e.type==="sentry"&&run.index>0) shootOrb(e,a+.16,9.1,8,foes[e.type].color);
      e.attack=e.type==="shield"?1.88:1.29; e.wind=.23;
    }
    e.wind=Math.max(0,e.wind-dt);
    const oldX=e.x,oldZ=e.z;
    if(!e.wind) seek(e,p,dt);
    const traveled=Math.hypot(e.x-oldX,e.z-oldZ);
    e.stride+=traveled*5.2;
    const swing=reduceMotion.matches?0:Math.sin(e.stride)*Math.min(.46,traveled/Math.max(.0001,dt)*.16);
    for(let j=0;j<2;j++) e.legs[j].rotation.x+=((j?1:-1)*swing-e.legs[j].rotation.x)*Math.min(1,dt*19);
    e.g.position.set(e.x,Math.abs(swing)*.046,e.z);
    e.g.rotation.x=-e.flash*.38;
  }
  run.combatants=run.combatants.filter(e=>e.hp>0);
  const secured=goalStep(dt);
  if(secured&&!run.combatants.length && run.between===0){
    run.between=2.55;
    clearEnemyFire();
    bank(23+run.index*7,32);
    p.hp=Math.min(p.maxHp,p.hp+28);
    if(run.wave===3) p.charges=Math.max(p.charges,1);
    announce(run.wave===3?"교전 완료 · 수호자 접근 중":"구간 확보 · 체력 회복 +28",2.15);
    sound(312,.36,.10,"triangle",1.8);
  }
}
function bossProtection(e,p){
  // Distant fire loses effectiveness gradually. Pulse opens the core up close.
  return e.stun>0?1:1-.55*clamp((dist(e,p)-9)/6,0,1);
}
function guardPosition(e,p,dt){
  if(e.stun>0){ e.anchor=null; return; }
  if(!e.anchor||dist(e.anchor,p)>1.65) e.anchor={x:p.x,z:p.z,elapsed:0};
  e.anchor.elapsed+=dt;
  e.counter=Math.max(0,(e.counter||0)-dt);
  if(e.counter>0||e.anchor.elapsed<(dist(e,p)>11?.85:1.65)) return;
  hazard("disk",p.x,p.z,2.1,.92,27+run.index*4);
  announce("위치 노출 · 주황 원 밖으로 이동",.95);
  e.counter=2.55; e.anchor=null;
}
function bossStep(dt) {
  const e=run.boss,p=run.player, k=run.index;
  if(e.arrival){ stepBossArrival(e,dt); return; }
  if(e.hp<=0){ e.g.rotation.z+=dt*.68; e.g.position.y-=dt*1.8; e.g.scale.multiplyScalar(1-dt*.9); return; }
  e.flash=Math.max(0,e.flash-dt);
  e.stun=Math.max(0,e.stun-dt);
  const targetPhase=e.hp/e.max>.68?1:e.hp/e.max>.34?2:3;
  const phase=run.hero?Math.min(e.phase+1,targetPhase):targetPhase;
  if(phase>e.phase){
    p.charges=Math.min(3,p.charges+1);
    e.cast=null;e.riteTime=3.8;
    e.phase=phase; e.time=1.65; e.stun=e.exposureDuration=.8; run.shake=.55;
    clearEnemyFire();
    waveEffect(e.x,e.z,13,chapters[k].color,.66); burst(e.x,3,e.z,0xffb060,30);
    announce(phase===2?"페이즈 2 · 약점 노출":"페이즈 3 · 과부하",1.65);
    sound(68,.6,.16,"sawtooth",2.5);
    spawnAltar(phase);
  }
  if(bossRite(e,p,dt))return;
  guardPosition(e,p,dt);
  // Ground marks are fixed at cast time throughout the arena, including behind cover.
  e.salvo=(e.salvo??3.4)-dt;
  if(e.salvo<=0&&e.stun<=0){
    hazard("disk",p.x,p.z,2.45,1.18,24+k*4);
    if(phase>=2) hazard("disk",clamp(p.x+(p.x>0?-3:3),-16,16),p.z,1.85,1.62,22+k*4);
    e.salvo=6.2-phase*.55-k*.32;
    announce("전장 포격 · 표식에서 이탈",1.2);
  }
  e.x=Math.sin(run.clock*(.39+phase*.12))*(k===0?2.5:4.2);
  e.g.position.set(e.x,0,e.z);
  e.g.rotation.y=Math.atan2(p.x-e.x,p.z-e.z);
  e.legs.forEach((leg,i)=>leg.rotation.x=reduceMotion.matches?0:Math.sin(run.clock*10)*(i?1:-1)*.18);
  e.time-=dt;
  if(e.time>0 || e.stun>0) return;
  const a=Math.atan2(p.x-e.x,p.z-e.z), power=16+k*5+phase*2;
  const wind=Math.max(.58,1.21-k*.15-phase*.095);
  const moveType=[0,4,1,2,3][(e.attack++)%5];
  if(moveType===0){
    announce("열선 절단 · 주황 선에서 이탈");
    hazard("line",(p.x+e.x)/2,(p.z+e.z)/2,1.22+k*.25,wind,power+4,a);
    if(k===2&&phase>1) hazard("line",p.x,p.z,1.05,wind+.55,power,a+Math.PI/2);
  }else if(moveType===1){
    announce("낙하 표식 · 원 밖으로 이동");
    hazard("disk",p.x,p.z,2+k*.44,wind,power);
    if(phase>1) for(const s of [-1,1]) hazard("disk",clamp(p.x+s*4,-14,14),p.z+1.5,1.65,wind+.35,power);
  }else if(moveType===2){
    announce("산탄 파동 · 엄폐물 뒤로");
    const width=2+k+phase;
    for(let n=-width;n<=width;n++) shootOrb(e,a+n*.15,8.8+k*1.5,12+k*3,0xffa858);
    if(phase>1) hazard("ring",e.x,e.z,8+phase,wind+.38,power);
  }else if(moveType===3){
    announce("외곽 충격파 · 대시로 통과");
    hazard("ring",e.x,e.z,7.5,wind,power);
    hazard("ring",e.x,e.z,12.3,wind+.48,power);
    if(k>0) hazard("ring",e.x,e.z,17,wind+.96,power);
  }else signatureAttack(e,p,wind,power);
  e.time=(k===0?2.71:k===1?2.56:2.39)-phase*.21;
}
function signatureAttack(boss,player,wind,power) {
  if(run.index===0){
    announce("교량 절단 · 선 사이의 빈 통로로");
    for(const x of [-8,0,8]) hazard("line",x,0,1.82,wind+.37,power,0,33);
    return;
  }
  if(run.index===1){
    announce("성소 봉쇄 · 폭발이 지난 칸으로 이동");
    const lanes=player.x<0?[-10,-4,3]:[-3,4,10];
    for(let i=0;i<lanes.length;i++){
      hazard("line",lanes[i],0,2.22,wind+.24+i*.42,power,0,33);
    }
    return;
  }
  announce("일식 붕괴 · 원형 표식과 중앙 열선을 피해");
  for(let i=0;i<5;i++){
    const a=(i/5)*tau+run.clock*.15;
    const x=clamp(player.x+Math.cos(a)*4.1,-14,14), z=clamp(player.z+Math.sin(a)*4.1,-10,10);
    hazard("disk",x,z,2.2,wind+.6+(i%2)*.23,power-3);
  }
  const angle=Math.atan2(player.x-boss.x,player.z-boss.z);
  hazard("line",(player.x+boss.x)/2,(player.z+boss.z)/2,1.37,wind+.18,power,angle);
}
function visualStep(dt) {
  let kept=0;
  for(const fx of run.traces){
    fx.life-=dt;
    if(fx.life<=0){
      if(fx.g) effectLayer.remove(fx.g);
      continue;
    }
    if(fx.r&&fx.g) fx.g.scale.setScalar(clamp(1-fx.life/fx.total,.035,1)*fx.r);
    run.traces[kept++]=fx;
  }
  run.traces.length=kept;
  kept=0;
  for(const spark of run.sparks){
    spark.life-=dt;
    if(spark.life<=0) continue;
    spark.x+=spark.vx*dt; spark.y+=spark.vy*dt; spark.z+=spark.vz*dt;
    spark.vy-=10*dt; spark.size*=1-dt*2.9;
    run.sparks[kept++]=spark;
  }
  run.sparks.length=kept;
}
const sparkTransform=new T.Matrix4();
function syncSparks(sparks=run.sparks){
  const {sparkMesh}=run;
  if(touch){ streamParticles(sparkMesh,sparks,run.bullets); return; }
  sparkMesh.count=sparks.length;
  sparkMesh.visible=sparks.length>0;
  for(let i=0;i<sparks.length;i++){
    const spark=sparks[i];
    sparkTransform.makeScale(spark.size,spark.size,spark.size);
    sparkTransform.setPosition(spark.x,spark.y,spark.z);
    sparkMesh.setMatrixAt(i,sparkTransform);
    sparkMesh.setColorAt(i,spark.tint);
  }
  if(sparks.length) uploadInstances(sparkMesh);
}
function updateHud(includeRadar=true) {
  const p=run.player, w=weapons[p.slot], boss=run.boss;
  spiritHud();
  if(run.hero&&boss)setLabel("wallet",paths[profile.job-1][profile.paths[profile.job-1]][0]+" · 제단 "+run.hero.seals+"/3");
  else if(run.hero)setLabel("wallet","Lv."+level()+" "+orders[profile.job-1][0]+" · "+(run.hero.casts>=3?"의뢰 완료":"기술 "+run.hero.casts+"/3")+" · "+profile.coins+" ◈");
  else if(!duel)setLabel("wallet","◈ "+profile.coins+" 코인"+(run.clock<run.coinUntil?"  +"+run.lastCoins:""));
  if(duel){
    const d=duel,remaining=[0,1].map(t=>d.users.filter(u=>u.team===t&&u.hp>0).length);
    setLabel("sector",(d.practice?"AI · ":"")+d.size+"v"+d.size+" · "+sideName[d.team]+" 팀 · "+d.round+"R");
    if(!d.practice&&lobby?.rtt&&run.clock>=(d.pingAt||0)){
      d.pingAt=run.clock+1;d.ping=" · "+Math.round(lobby.rtt)+" ms";
    }
    const ping=d.ping||"";
    setLabel("wallet","블루 "+d.score[0]+" : "+d.score[1]+" 레드 · 3선승"+ping);
    const waiting=d.host&&d.users.some(u=>!u.out&&!d.ready.has(u.id));
    setLabel("objective",waiting?"전장 준비 "+d.ready.size+" / "+(2*d.size):d.locked>0?"준비 "+Math.ceil(d.locked):(!p.hp?"탈락 · ":"")+(d.deciding?"연장전":Math.ceil(d.seconds)+"초")+" · 생존 "+remaining.join(" : "));
  }else if(mode==="survival")setLabel("objective","생존전 "+run.stage+"차 · 남은 적 "+run.combatants.length);
  else setLabel("objective",boss?(boss.arrival?"수호자 접근 중":"지휘관의 헬멧을 조준"):`교전 ${run.wave}/${run.vault?2:3} · 남은 적 ${run.combatants.length}`);
  show("boss-arrival",!!boss?.arrival);
  if(boss?.arrival) $("arrival-progress").style.transform=`scaleX(${boss.arrival.elapsed/boss.arrival.duration})`;
  if(mode==="rush")setLabel("sector","보스 러시 "+run.stage+" / 3");
  const goal=run.objective;
  show("goal",!!goal);
  show("goal-track",goal?.kind==="hold");
  if(goal){
    const completed=goal.nodes.filter(node=>node.done).length;
    if(goal.kind==="hold"){
      const progress=Math.round(goal.progress/goal.required*100);
      setLabel("goal",`중계기 점령 ${progress}%${completed?" · 완료":goal.contested?" · 적 접근":goal.inside?" · 점령 중":""}`);
      $("goal-track").firstElementChild.style.transform=`scaleX(${progress/100})`;
    }else setLabel("goal",`${goalInfo[goal.kind].label} ${completed}/${goal.nodes.length}`);
    updateGoalMarkers(goal);
  }else if(run.hero?.altar){
    const a=run.hero.altar;
    setLabel("objective","✦ "+a.task+" · "+Math.ceil(a.time)+"초");
    updateGoalMarkers(a.marker);
  }else show("bearing",false);
  show("rite",!!boss?.cast);
  if(boss?.cast){
    setLabel("riteName",rites[run.index]+" · Q / E 또는 약점 "+boss.cast.hits+"/3 · "+boss.cast.left.toFixed(1)+"초");
    $("riteTime").style.transform="scaleX("+boss.cast.left/3.2+")";
  }
  show("bossbar",!!boss);
  if(boss){
    setLabel("bossname",(run.vault?vaults[run.index][1]+"의 수문장":chapters[run.index].boss)+" · "+Math.ceil(boss.hp).toLocaleString("ko-KR"));
    const winding=!boss.arrival&&boss.hp>0&&boss.time<=.68&&boss.stun<=0;
    setLabel("phase",`P${boss.phase} / 3${boss.stun>0?" · 약점 노출":winding?" · 충전":bossProtection(boss,p)<.95?" · 원거리 방어":""}`);
    const bar=$("bossbar"),state=boss.stun>0?"open":winding?"charging":String(boss.phase);
    if(bar.dataset.state!==state) bar.dataset.state=state;
    if(boss.stun>0) $("exposure").style.transform=`scaleX(${boss.stun/(boss.exposureDuration||2.1)})`;
    else if(winding) $("exposure").style.transform=`scaleX(${clamp(1-boss.time/.68,0,1)})`;
    $("bosshp").style.transform=`scaleX(${boss.hp/boss.max})`;
  }
  setLabel("health",Math.ceil(p.hp)+" / "+p.maxHp);
  $("hp").style.transform=`scaleX(${p.hp/p.maxHp})`;
  setLabel("skills",duel?"대시 "+(p.dash>0?p.dash.toFixed(1):"준비"):`대시 ${p.dash>0?p.dash.toFixed(1):"준비"}　${run.hero?"Q "+art()[0]:"펄스"} ${p.pulse>0?p.pulse.toFixed(1):"준비"}　수리 ${p.charges}`);
  setLabel("touch-fire",armOn()?"해":"발사");
  setLabel("ammo",armOn()?"해 · ∞":p.reload>0?`장전 ${p.reload.toFixed(1)}`:`${p.mag[p.slot]} / ${w.ammo}`);
  setLabel("gunname",armOn()?"적월의 팔":w.name+(p.adsBlend>.97?(p.slot===0?" · 2.5×":" · 1.5×"):""));
  setLabel("auto",duel&&!canAssist()?"오토 제한":input.auto?(duel?trackingModes[tracking].name:"오토 ON"):(duel?"보조 OFF":"오토 OFF"));
  const auto=$("auto");
  if(auto.getAttribute("aria-pressed")!==String(input.auto)) auto.setAttribute("aria-pressed",String(input.auto));
  if(!touch) $("hit").style.opacity=String(run.flash);
  updateCombatFeedback();
  if(includeRadar) updateRadar();
}
function showImpact(enemy,damage,weak,armored=false){
  const previous=run.impact;
  const combined=previous?.enemy===enemy&&previous.until>run.clock?previous.damage+damage:damage;
  run.impact={enemy,damage:combined,weak,armored,until:run.clock+(enemy.hp<=0?.84:.48)};
}
function updateCombatFeedback(){
  const p=run.player, impact=run.impact;
  let countdown=Infinity;
  for(const warning of run.hazards) if(warning.delay>0&&warning.delay<countdown&&warning.source?.hp!==0&&
      warningCovers(warning,p)&&(!warning.source||clearLine(warning.source,p))) countdown=warning.delay;
  const danger=Number.isFinite(countdown)&&!run.between;
  show("danger",danger);
  if(danger){
    setLabel("danger-time",`${Math.max(.1,countdown).toFixed(1)}초`);
    $("danger-fill").style.transform=`scaleX(${clamp(1-countdown/1.6,0,1)})`;
  }
  const visible=impact?.until>run.clock;
  show("impact",visible);
  if(visible){
    const label=impact.enemy.hp<=0?"격파":impact.weak?"약점":impact.armored?"장갑":"";
    setLabel("impact",label?`${label} · ${impact.damage}`:String(impact.damage));
    $("impact").classList.toggle("weak",impact.weak||impact.enemy.hp<=0);
    const kind=impact.enemy.hp<=0?"kill":impact.armored?"armor":impact.weak?"core":"body";
    if($("impact").dataset.kind!==kind) $("impact").dataset.kind=kind;
  }
  const states={repair:!duel&&p.charges>0&&p.repair===0&&p.hp<p.maxHp-1,pulse:!duel&&p.pulse===0&&!run.boss?.arrival,dash:p.dash===0,
    reload:!p.reload&&p.mag[p.slot]<weapons[p.slot].ammo};
  if(touch) for(const [action,ready] of Object.entries(states)){
    const button=touchControls.get(action);
    if(button&&button.disabled===ready) button.disabled=!ready;
  }
}
function updateGoalMarkers(goal) {
  const direction=camera.getWorldDirection(new T.Vector3());
  let visibleMarkers=0, closest=null, nearest=Infinity;
  for(const node of goal.nodes){
    if(node.done||!node.label) continue;
    const spot=new T.Vector3(node.x,1.55,node.z);
    const forward=spot.clone().sub(camera.position).dot(direction);
    const projected=spot.project(camera);
    const visible=forward>.2&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.85;
    node.label.hidden=!visible;
    const distance=dist(node,run.player);
    if(distance<nearest){ nearest=distance; closest=node; }
    if(!visible) continue;
    visibleMarkers++;
    node.label.style.left=`${(projected.x*.5+.5)*100}%`;
    node.label.style.top=`${(.5-projected.y*.5)*100}%`;
    node.label.textContent=`${goalInfo[goal.kind].label} · ${Math.ceil(distance)}m`;
  }
  const bearing=$("bearing");
  bearing.hidden=visibleMarkers>0||!closest;
  if(!bearing.hidden){
    const p=run.player, delta=Math.atan2(closest.x-p.x,p.z-closest.z)-input.yaw;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    const arrow=Math.abs(angle)>2.4?"↶":Math.abs(angle)<.28?"↑":angle>0?"→":"←";
    bearing.textContent=`${arrow} ${goalInfo[goal.kind].label} · ${Math.ceil(nearest)}m`;
  }
}
function updateRadar() {
  if(run.clock<run.radarAt) return;
  run.radarAt=run.clock+.085;
  // Keep the tiny radar on a CPU-backed canvas where supported, so its
  // periodic repaint need not switch away from the WebGL context.
  const canvas=$("radar"),ctx=canvas.getContext?.("2d",{willReadFrequently:touch});
  if(!ctx) return;
  const {width,height}=canvas, scale=4.55;
  const sx=x=>width*.5+x*scale, sz=z=>height*.5+z*scale;
  ctx.clearRect(0,0,width,height);
  ctx.strokeStyle="#7fb9ab"; ctx.lineWidth=2;
  ctx.strokeRect(sx(-16.5),sz(-11.6),33*scale,23.2*scale);
  ctx.fillStyle="#75898e";
  for(const [x,z,w,d] of layouts[run.index]) ctx.fillRect(sx(x-w/2),sz(z-d/2),w*scale,d*scale);
  for(const hazard of run.hazards){
    ctx.save();ctx.translate(sx(hazard.x),sz(hazard.z)); ctx.strokeStyle="#ff9c69"; ctx.lineWidth=1.5;
    if(hazard.type==="line"){
      ctx.rotate(-hazard.angle); ctx.strokeRect(-hazard.size*scale,-hazard.length*scale*.5,2*hazard.size*scale,hazard.length*scale);
    }else{
      ctx.beginPath();ctx.arc(0,0,hazard.size*scale,0,tau);ctx.stroke();
    }
    ctx.restore();
  }
  for(const enemy of targets()){
    if(!enemy.hp) continue;
    if(enemy.kind) continue;
    ctx.fillStyle=duel?(enemy.team===0?"#45baff":"#ff624a"):enemy===run.boss?"#ffc17c":enemy.type==="medic"?"#75f7c3":"#ef866f";
    ctx.beginPath(); ctx.arc(sx(enemy.x),sz(enemy.z),enemy===run.boss?6:3.2,0,tau); ctx.fill();
  }
  for(const node of run.objective?.nodes||run.hero?.altar?.marker.nodes||[]){
    if(node.done) continue;
    ctx.save(); ctx.translate(sx(node.x),sz(node.z));ctx.rotate(Math.PI/4);
    ctx.fillStyle=run.hero?.altar?"#ffc259":"#8af3e0"; ctx.fillRect(-3.7,-3.7,7.4,7.4);ctx.restore();
  }
  ctx.save(); ctx.translate(sx(run.player.x),sz(run.player.z)); ctx.rotate(input.yaw);
  ctx.fillStyle="#8affdd"; ctx.beginPath(); ctx.moveTo(0,-7); ctx.lineTo(4,4); ctx.lineTo(-4,4); ctx.closePath(); ctx.fill(); ctx.restore();
}
function ramp(start,end,t) {
  const v=clamp((t-start)/(end-start),0,1);
  return v*v*(3-2*v);
}
function animateReload(p) {
  const rifle=p.slot===0, active=p.reload>0;
  const t=active?1-p.reload/p.reloadTotal:0;
  const lean=ramp(0,rifle?.18:.13,t)*(1-ramp(rifle?.82:.78,1,t));
  const extraction=ramp(rifle?.14:.08,rifle?.43:.27,t);
  const seating=1-ramp(rifle?.53:.34,rifle?.69:.60,t);
  const travel=extraction*seating;
  const clear=t>(rifle?.40:.24)&&t<(rifle?.49:.33);
  const magDrop=rifle?.31:.37;
  const wrist=gunRig.hands[0], support=gunRig.hands[1], mag=gunRig.magazine;
  wrist.position.set(.056,rifle?-.233:-.213,rifle?-.441:-.404);
  wrist.rotation.set(rifle?.16:.24,0,rifle?.025:-.12);
  mag.visible=!clear;
  mag.position.set((rifle?-.12:-.065)*travel,gunRig.magY-magDrop*travel,gunRig.magZ+(rifle?.17:.088)*travel);
  mag.rotation.set((rifle?-.69:.23)*travel,(rifle?.19:-.11)*travel,(rifle?-.23:.18)*travel);
  const reach=ramp(.04,rifle?.19:.16,t)*(1-ramp(rifle?.87:.78,1,t));
  const cycle=p.emptyReload?ramp(rifle?.68:.59,rifle?.84:.74,t)*(1-ramp(rifle?.85:.78,rifle?.98:.91,t)):0;
  if(rifle){
    support.position.set(-.112+reach*.074+mag.position.x*.8,-.104-reach*.09-travel*.24+cycle*.24,-.922+reach*.279+travel*.11+cycle*.15);
    support.rotation.set(.36-travel*.60, .46+reach*.41, -.27-reach*.30);
    gunRig.action.position.z=p.muzzle>0?p.muzzle*.42:cycle*.07;
  }else{
    support.position.set(-.079+reach*.037+mag.position.x*.5,-.226-reach*.045-travel*.19+cycle*.34,-.431+reach*.066+cycle*.058);
    support.rotation.set(-.03+cycle*.87,.28-reach*.35,.22+travel*.32-cycle*.6);
    const slideBack=p.mag[1]===0&&(!active||t<.76)? .093:0;
    gunRig.action.position.z=Math.max(slideBack,p.muzzle*1.55,cycle*.083);
  }
  return {lean,cycle};
}
function poseCamera(dt) {
  const p=run.player, sway=p.moving?1:0;
  setAmmoGauge(p);
  const aim=input.ads&&!p.reload&&!p.dashTime&&!run.boss?.arrival;
  const travel=p.slot===0?.205:.155;
  p.aimTime=clamp((p.aimTime??0)+(aim?1:-1.35)*dt/(reduceMotion.matches?.06:travel),0,1);
  p.adsBlend=ramp(0,1,p.aimTime);
  // Magnification is the ratio of focal lengths, not of FOV angles.
  const magnification=1+(p.slot===0?1.5:.5)*p.adsBlend;
  const fov=(p.adsBlend?360/Math.PI*Math.atan(Math.tan(67*Math.PI/360)/magnification):67)+(p.dashTime>0?4:0);
  if(camera.fov!==fov){ camera.fov=fov; camera.updateProjectionMatrix(); }
  const opticFov=55+((p.slot===0?16:36)-55)*p.adsBlend;
  if(viewCamera.fov!==opticFov){ viewCamera.fov=opticFov; viewCamera.updateProjectionMatrix(); }
  p.stride+=dt*(p.dashTime>0?18:p.moving?12:2);
  const bob=reduceMotion.matches?0:Math.sin(p.stride)*sway*(1-p.adsBlend*.97);
  const shake=reduceMotion.matches?0:run.shake*.022;
  camera.position.set(p.x+Math.cos(input.yaw)*bob*.026,eyeHeight+Math.abs(bob)*.027+(Math.random()-.5)*shake,p.z+Math.sin(input.yaw)*bob*.026);
  camera.rotation.set(input.pitch+p.recoilPitch,-input.yaw-p.recoilYaw,-bob*.006);
  camera.updateMatrixWorld();
  const {lean,cycle}=animateReload(p);
  const amount=p.adsBlend;
  const lower=run.boss?.arrival&&!reduceMotion.matches?Math.sin((run.boss.arrival.elapsed/run.boss.arrival.duration)*Math.PI)*.097:0;
  const rifle=p.slot===0, hipX=Math.min(rifle?.348:.265,viewCamera.aspect*(rifle?.334:.276));
  const hipY=rifle?-.277:-.238;
  held.position.set(hipX*(1-amount)+bob*.011-lean*(rifle?.106:.082),
    hipY+(-gunRig.sight-hipY)*amount-Math.abs(bob)*.014+lean*(rifle?.068:.095)-lower,
    (rifle?-.34:-.50)+amount*(rifle?.28:.23)+p.kick*.037+lean*(rifle?-.042:.07));
  held.rotation.set(p.kick*(rifle?.038:.126)*(1-amount*(rifle?.91:.76))+lean*(rifle?.27:.49)+cycle*.07+bob*.007,
    (rifle?.24:.14)*(1-amount)+lean*(rifle?.41:-.41), .084*(1-amount)+lean*(rifle?.43:-.63));
  gunRig.flash.visible=p.muzzle>0;
  gunRig.flash.scale.setScalar(.65+p.muzzle*9);
  gunRig.flash.rotation.z=run.clock*9;
  if(touch&&viewScene.userData.key) viewScene.userData.key.intensity=3.8+Math.min(2.2,p.muzzle*35);
  gunRig.flashLight.intensity=p.muzzle*92;
  poseArm(p);
  if(touch&&!armOn()){
    const stable=!p.reload&&!p.kick&&!p.moving&&!run.boss?.arrival&&p.aimTime===0&&!input.ads;
    if(!stable||run.lastGun!==gunRig||run.lastAspect!==viewCamera.aspect)selectGunFaces();
    run.lastGun=stable?gunRig:null;run.lastAspect=viewCamera.aspect;
  }
  for(const casing of p.cases){
    casing.age+=dt;
    casing.g.position.x=casing.x+casing.age*(.7+casing.age);
    casing.g.position.y=casing.y+casing.age*.71-casing.age*casing.age*3.8;
    casing.g.position.z=-.58+casing.age*.18;
    casing.g.rotation.set(casing.age*21,casing.age*15,casing.age*24);
  }
  while(p.cases.length&&p.cases[0].age>.48){
    const casing=p.cases.shift();
    viewScene.remove(casing.g);
    spareCases.push(casing);
  }
}
function drawLayers(){
  if(frontPass){
    // Depth-test the opaque weapon before shading scenery behind it. Keep
    // the lens and damage vignette in the last pass for correct blending.
    const gl=renderer.getContext(),sky=scene.background;
    const mask=viewCamera.layers.mask;
    renderer.setClearColor(sky);
    scene.background=null;
    try{
      renderer.autoClear=true;
      gl.depthRange(0,.125);
      renderer.render(viewScene,viewCamera);
      renderer.autoClear=false;
      gl.depthRange(.125,1);
      renderer.render(scene,camera);
      gl.depthRange(0,.125);
      viewCamera.layers.set(1);
      viewScene.matrixWorldAutoUpdate=false;
      renderer.render(viewScene,viewCamera);
    }finally{
      gl.depthRange(0,1);
      viewScene.matrixWorldAutoUpdate=true;
      scene.background=sky;
      viewCamera.layers.mask=mask;
    }
    return;
  }
  renderer.autoClear=true;
  renderer.render(scene,camera);
  renderer.autoClear=false;
  renderer.clearDepth();
  renderer.render(viewScene,viewCamera);
}
// A single depth-tested draw under all moving bodies, below the warning rings.
const groundTransform=new T.Matrix4(),shadowScale=new T.Vector3();
function contactMaterial(){
  if(!cache.has("contact"))cache.set("contact",new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:"varying vec2 p; void main(){p=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
    fragmentShader:"varying vec2 p; void main(){float d=max(0.,1.-dot(p,p));gl_FragColor=vec4(.008,.017,.026,.72*d*d);}"
  }));
  return cache.get("contact");
}
function contactShadows(){
  const shadows=arena.userData.contact;
  shadows.count=0;
  const boss=run.boss;
  for(let i=0;i<run.combatants.length+(boss?1:0);i++){
    const enemy=run.combatants[i]||boss;
    if(enemy.hp<=0||!enemy.g.parent)continue;
    const size=enemy===boss?boss.scale*2.1:enemy.type==="shield"?2.7:2.1;
    groundTransform.makeScale(size,1,size*.83).setPosition(enemy.x,.031,enemy.z);
    if(shadows.count>=48)break;
    shadows.setMatrixAt(shadows.count++,groundTransform);
    if(shadows.count<48&&!profile.economy){
      const s=enemy===boss?boss.scale:1;
      groundTransform.makeRotationY(.644).scale(shadowScale.set(.82*s,1,2.22*s)).setPosition(enemy.x+.57*s,.026,enemy.z+.76*s);
      shadows.setMatrixAt(shadows.count++,groundTransform);
    }
  }
  if(shadows.count) shadows.instanceMatrix.needsUpdate=true;
}
function renderFrame(previewSparks){
  if(renderer.ctx){drawCanvasMatch();return}
  syncSquad();
  contactShadows();
  if(touch){
    cullArena();
    damageOverlay.visible=run.flash>0;
    damageOverlay.material.uniforms.strength.value=run.flash;
  }
  syncSparks(previewSparks);
  updateMobileEffects();
  if(previewSparks&&touch) previewTracer(run,previewSparks[0].tint);
  drawLayers();
}
function previewTracer(assets,tint){
  const {pools,transform}=assets.mobileFx;
  const trace=pools.tracers;
  transform.position.set(3.2,1.4,3);
  transform.rotation.set(0,0,0);
  transform.scale.set(.018,.018,1);
  transform.updateMatrix();
  trace.setMatrixAt(0,transform.matrix);
  trace.setColorAt(0,tint);
  trace.count=1;trace.visible=true;
  uploadInstances(trace);
}
function step(dt,present=true) {
  const p=run.player;
  look((+keys.has("ArrowRight")-keys.has("ArrowLeft"))*dt,(+keys.has("ArrowDown")-keys.has("ArrowUp"))*dt,1.9);
  input.manualLook=Math.max(0,input.manualLook-dt);
  run.clock+=dt; run.notice-=dt;
  if(run.notice<=0 && $("notice").textContent) $("notice").textContent="";
  run.flash=Math.max(0,run.flash-dt*1.5); run.shake=Math.max(0,run.shake-dt*1.2);
  for(const name of ["shot","dash","dashTime","pulse","repair","muzzle","hitConfirm"]) p[name]=Math.max(0,p[name]-dt);
  p.recoilPitch*=Math.exp(-dt*10); p.recoilYaw*=Math.exp(-dt*13);
  p.kick=Math.max(0,p.kick-dt*1.8);
  if(!p.kick) p.spray=0;
  if(p.reload>0){
    p.reload=Math.max(0,p.reload-dt);
    const progress=1-p.reload/p.reloadTotal;
    const beats=reloadBeats[p.slot];
    while(p.reloadStage<beats.length&&progress>=beats[p.reloadStage][0]){
      reloadClick(p.slot,p.reloadStage,p.emptyReload); p.reloadStage++;
    }
    if(!p.reload) p.mag[p.slot]=weapons[p.slot].ammo;
  }
  const m=duel&&(!p.hp||duel.locked>0)?{x:0,z:0}:motion(), speed=input.ads?5.1:7.95;
  p.moving=Math.hypot(m.x,m.z)>.12;
  if(p.dashTime>0) move(p,p.dashX*24*dt,p.dashZ*24*dt,.47);
  else move(p,m.x*speed*dt,m.z*speed*dt,.47);
  if(duel&&!p.hp)p.dashTime=0;
  if(duel&&input.auto)followFocus(dt);
  const aim=duel?null:aimPoint();
  run.hasAimLock=!!aim?.lock;
  if(aim?.lock){
    const follow=1-Math.exp(-dt*(touch?16:12));
    input.yaw+=aim.error*follow;
    input.pitch+=(aim.pitch-input.pitch)*follow;
  }
  const manualFire=p.slot===0?(input.shoot||input.tap>0):input.tap>0;
  if(manualFire&&(!duel||duel.alive)){
    const assisted=aim?.lock&&Math.abs(aim.error)<.075&&Math.abs(aim.pitch-input.pitch)<.065;
    const fired=fire(assisted?aim:{direction:aimVector(input.yaw+p.recoilYaw,input.pitch+p.recoilPitch),lock:false});
    if(fired) input.tap=0;
  }
  input.tap=Math.max(0,input.tap-dt);
  if(duel&&!duel.alive)return;
  if(run.domain)domainStep(dt);
  if(run.hero)heroStep(dt);
  if(run.vault)vaultStep(dt);
  if(duel)duelStep(dt);else if(run.boss)bossStep(dt);else normalStep(dt);
  if(run.between>0){
    run.between=Math.max(0,run.between-dt);
    if(!run.between){
      if(mode==="survival"||mode==="rush"){
        if(mode==="rush"&&run.stage===3){endMatch("보스 러시 성공");return}
        challengeWave();return;
      }
      if(run.boss){ finish(true); return; }
      offerAugment(); return;
    }
  }
  hazardStep(dt);
  if(screen==="play") bulletStep(dt);
  visualStep(dt);
  if(present&&screen==="play") presentCombat(dt);
}
function presentCombat(dt){
  const p=run.player;
  poseCamera(dt);
  const cross=$("cross");
  const state=p.hitConfirm>0?2:run.hasAimLock?1:0;
  if(run.reticle!==state){
    run.reticle=state;
    cross.style.color=state===2?"#ffcc86":state===1?"#8cffe3":"#dcfffa";
    cross.classList.toggle("confirmed",state===2);
  }
  const sight=p.adsBlend>.97?p.slot+1:0;
  if(run.zoomed!==sight){
    run.zoomed=sight;
    cross.classList.toggle("ads",!!sight);
    cross.classList.toggle("scope",sight===1);
  }
  // The hit marker overrides spread. Avoid invalidating its CSS on every shot.
  if(state!==2){
    const spread=p.kick*5+(p.moving?2:0);
    const radius=touch?Math.round(spread*2)*.5:spread;
    if(run.spread!==radius){
      run.spread=radius;
      cross.style.setProperty("--spread",radius+"px");
    }
  }
  if(run.clock>=run.hudAt){
    run.hudAt=run.clock+(touch?.062:.036);
    // Stagger canvas painting and text updates, with a deadline on slow screens.
    updateHud(!touch||run.clock-run.radarAt>=.035);
  }else if(touch&&run.clock>=run.radarAt) updateRadar();
}
// Avoid stacking expensive draws behind a busy GPU. Simulation and input
// stay live while the preceding frame is being presented.
function onlineDrawReady(d,ms){
  const fence=d.fence;
  if(fence){
    const gl=renderer.getContext();
    if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED&&ms-d.drawAt<500)return false;
    gl.deleteSync(fence);d.fence=null;
  }
  return !(d.locked>0&&ms-d.drawAt<120&&input.yaw===d.drawYaw&&input.pitch===d.drawPitch);
}
// The timer and RAF share a single cursor. If rendering stalls, keep
// movement, hit reporting and round transitions running without double steps.
function simulateOnline(match,now){
  let remaining=Math.min(.12,(now-match.simAt)/1000);
  if(remaining<=0)return;
  match.simAt=now;
  while(remaining>.00001&&screen==="play"&&match.alive){
    const dt=Math.min(.025,remaining);
    step(dt,false);remaining-=dt;
  }
}
function frame(ms){
  const elapsed=Math.max(0,ms-last); last=ms;
  if(screen==="play"&&!entryPending){
    if(duel&&!duel.practice&&run.ready){
      simulateOnline(duel,performance.now());
      if(screen==="play")presentCombat(Math.min(.15,elapsed/1000));
    }else if(run.ready){
      if(!renderer.ctx)adjustMobileResolution(elapsed);
      let remaining=Math.min(.066,elapsed/1000||0);
      const simulated=remaining;
      while(screen==="play"&&remaining>.00001){
        const dt=Math.min(.033,remaining);
        step(dt,false); remaining-=dt;
      }
      if(screen==="play"&&simulated>0) presentCombat(simulated);
    }
    if(screen!=="play"){requestAnimationFrame(frame);return}
    if(duel&&!duel.practice){
      if(onlineDrawReady(duel,ms)){
        // RAF can run smoothly while GPU fences skip draws. Track submitted frames.
        if(!renderer.ctx&&!duel.locked&&duel.drawAt!=null)
          adjustMobileResolution(Math.min(120,ms-duel.drawAt));
        renderFrame();
        duel.drawAt=ms;duel.drawYaw=input.yaw;duel.drawPitch=input.pitch;
        const gl=renderer.getContext();
        if(gl.fenceSync){duel.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
      }
    }else renderFrame();
  }
  requestAnimationFrame(frame);
}
const actions={reload,swap,dash,pulse,repair};
function controlCode(event) {
  if(event.code&&event.code!=="Unidentified") return event.code;
  const key=event.key||"";
  if(key===" ") return "Space";
  if(/^[a-z]$/i.test(key)) return "Key"+key.toUpperCase();
  if(/^[0-9]$/.test(key)) return "Digit"+key;
  return key;
}
window.addEventListener("keydown",event=>{
  const code=controlCode(event);
  if(code==="Tab"&&(screen==="graphics"||screen==="pause"||screen==="upgrade"||screen==="result")){
    const dialog=$(screen==="graphics"?"graphics-recovery":"modal");
    const buttons=Array.from(dialog.querySelectorAll("button:not(:disabled)"));
    const active=buttons.indexOf(document.activeElement);
    if(buttons.length&&(active<0||(event.shiftKey?active===0:active===buttons.length-1))){
      event.preventDefault(); buttons[event.shiftKey?buttons.length-1:0].focus();
    }
    return;
  }
  if(code==="Escape"&&!event.repeat){ pause(); return; }
  if(screen!=="play") return;
  const stop=["Space","KeyW","KeyA","KeyS","KeyD","Digit1","Digit2","KeyQ","KeyE","KeyF","KeyR","KeyM","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"];
  if(stop.includes(code)) event.preventDefault();
  if(stop.includes(code)) beginCombat();
  keys.add(code);
  if(event.repeat) return;
  const binding={KeyR:reload,KeyQ:pulse,KeyE:awaken,KeyF:repair,Space:dash,Digit1:()=>swap(0),Digit2:()=>swap(1),KeyM:toggleAuto};
  binding[code]?.();
});
window.addEventListener("keyup",event=>keys.delete(controlCode(event)));
function look(dx,dy,sensitivity) {
  if(!Number.isFinite(dx)||!Number.isFinite(dy)) return;
  if(duel&&input.auto&&(dx||dy)){duel.focus=null;input.manualLook=Math.max(input.manualLook,.115)}
  const scale=sensitivity/(1+run.player.adsBlend*(run.player.slot===0?1.5:.5));
  input.yaw+=dx*scale;
  input.pitch=clamp(input.pitch-dy*scale,-1.05,1.16);
}
document.addEventListener("pointerlockchange",()=>{
  const wasLocked=input.lock;
  input.lock=document.pointerLockElement===$("world");
  if(wasLocked&&!input.lock&&screen==="play"){if(duel)clearInput();else pause()}
});
window.addEventListener("mousemove",event=>{
  if(screen==="play"&&(input.lock||event.buttons&&event.target===$("world"))) look(event.movementX,event.movementY,.0023);
});
$("world").addEventListener("mousedown",event=>{
  if(screen!=="play") return;
  event.preventDefault();
  if(!run.ready){ beginCombat(); if(event.button!==2) return; }
  if(!input.lock) captureLook();
  if(event.button===0){ input.shoot=true; input.tap=.18; }
  if(event.button===2) input.ads=true;
});
$("world").addEventListener("pointerdown",event=>{
  if(screen!=="play") return;
  if(event.pointerType==="touch"){
    if(event.clientX<innerWidth*.46&&event.clientY>innerHeight*.23&&stickId===null){startPad(event);return}
    if(drag) return;
    event.preventDefault();
    $("world").setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  }
});
$("world").addEventListener("pointermove",event=>{
  if(screen!=="play" || drag?.id!==event.pointerId) return;
  if(Math.abs(event.clientX-drag.x)+Math.abs(event.clientY-drag.y)>1) input.manualLook=.19;
  look(event.clientX-drag.x,event.clientY-drag.y,.0061);
  drag.x=event.clientX; drag.y=event.clientY;
});
$("world").addEventListener("lostpointercapture",event=>{ if(drag?.id===event.pointerId) drag=null; });
window.addEventListener("mouseup",event=>{
  if(event.button===0) input.shoot=false;
  if(event.button===2) input.ads=false;
});
$("world").addEventListener("contextmenu",event=>event.preventDefault());
window.addEventListener("blur",()=>{ if(screen==="play"&&!duel) pause(); else clearInput(); });
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&screen==="play"){if(duel)clearInput();else pause()} });
const stick=$("stick");
let stickOriginX=0,stickOriginY=0;
function resetPad(){
  stick.style.removeProperty("left");stick.style.removeProperty("top");stick.style.removeProperty("bottom");
  stick.classList.remove("moving");stick.firstElementChild.style.transform="";
}
function steer(event){
  const radius=stick.offsetWidth*.325;
  let dx=event.clientX-stickOriginX,dy=event.clientY-stickOriginY;
  const length=Math.hypot(dx,dy);
  if(length>radius){
    stickOriginX+=dx*(1-radius/length);stickOriginY+=dy*(1-radius/length);
    dx*=radius/length;dy*=radius/length;
  }
  const strength=clamp((length-4)/(radius-4),0,1), size=Math.hypot(dx,dy)||1;
  input.stickX=dx/size*strength;input.stickY=dy/size*strength;
  stick.style.left=(stickOriginX-stick.offsetWidth/2)+"px";
  stick.style.top=(stickOriginY-stick.offsetHeight/2)+"px";stick.style.bottom="auto";
  stick.firstElementChild.style.transform="translate("+dx+"px,"+dy+"px)";
}
function startPad(event){
  if(screen!=="play"||entryPending||stickId!==null)return;
  event.preventDefault();stickId=event.pointerId;
  stickOriginX=event.clientX;stickOriginY=event.clientY;
  stick.setPointerCapture(stickId);stick.classList.add("moving");steer(event);
}
stick.onpointerdown=startPad;
stick.onpointermove=e=>{if(e.pointerId===stickId)steer(e)};
function releaseStick(e){
  if(e.pointerId!==stickId)return;
  stickId=null;input.stickX=input.stickY=0;resetPad();
}
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=releaseStick;
function instantAction(button,fn){
  button.onpointerdown=e=>{
    if(e.button!==0||button.disabled||entryPending||screen!=="play")return;
    e.preventDefault();e.stopPropagation();
    fn();
  };
  button.onclick=e=>{if(e.detail===0&&!e.pointerType&&!button.disabled&&!entryPending&&screen==="play")fn()};
}
const touchControls=new Map();
$("touch").querySelectorAll("[data-act]").forEach(button=>{
  touchControls.set(button.dataset.act,button);
  instantAction(button,()=>actions[button.dataset.act]());
});
const fireButton=$("touch-fire");
instantAction($("touch-aim"),()=>{
  if(screen!=="play"||entryPending) return;
  input.ads=!input.ads;
  $("touch-aim").setAttribute("aria-pressed",String(input.ads));
});
fireButton.onpointerdown=event=>{
  if(screen!=="play"||fireId!==null) return;
  event.preventDefault();fireId=event.pointerId;
  fireButton.setPointerCapture(event.pointerId); input.shoot=true; input.tap=.18;
};
fireButton.onpointerup=fireButton.onpointercancel=fireButton.onlostpointercapture=event=>{
  if(fireId!==event.pointerId) return;
  fireId=null; input.shoot=false;
  if(event.type==="pointercancel") input.tap=0;
};
$("pause").onclick=pause;
$("graphics-resume").onclick=()=>exitGraphics();
$("graphics-home").onclick=()=>exitGraphics(true);
$("ready").onclick=beginCombat;
$("gun").onclick=()=>{
  if(screen!=="play") return;
  swap(); poseCamera(0); updateHud();
};
function toggleAuto() {
  if(duel){
    if(!canAssist())return;
    pvpAccess.toggle();input.auto=pvpAccess.active;duel.focus=null;
    if(screen==="play")updateHud();return;
  }
  input.auto=!input.auto; profile.autoAim=input.auto; save();
  if(screen==="play") updateHud();
}
instantAction($("spirit"),awaken);
instantAction($("auto"),toggleAuto);
$("gifts").onclick=()=>renderHome("gifts");
$("versus").onclick=()=>renderHome("duel");
$("extra").onclick=()=>renderHome("modes");
$("vault").onclick=()=>renderHome("vault");
$("hero").onclick=()=>renderHome("hero");
$("deploy").onclick=()=>{
  if(touch&&homePanel!=="deploy") weaponAudio();
  renderHome(homePanel==="deploy"?"":"deploy");

};
$("quality").onclick=()=>{profile.economy=!profile.economy;save();if(renderer)resize();renderHome();};
$("shop").onclick=()=>renderHome(homePanel==="shop"?"":"shop");
$("forge").onclick=()=>renderHome(homePanel==="forge"?"":"forge");
$("sound").onclick=()=>{ profile.muted=!profile.muted; save(); renderHome(); sound(380,.11,.07); };
renderHome(typeof location!=="undefined"&&location.hash.startsWith("#gift=")?"gifts":typeof location!=="undefined"&&/^#room=[A-Z2-9]{6}$/i.test(location.hash)?"duel":homePanel);
if(touch){
  if(window.requestIdleCallback) window.requestIdleCallback(primeMobileArena,{timeout:450});
  else setTimeout(primeMobileArena,80);
}
requestAnimationFrame(frame);
