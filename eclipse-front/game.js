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
  { key:"pulse", name:"보석 각인", desc:"펄스 피해 +22, 재사용 0.65초 단축", price:90, max:5 }
];
const talents = [
  { key:"vamp", name:"흡수", desc:"처치할 때 체력 추가 회복" },
  { key:"quick", name:"속전", desc:"재장전 28% 단축" },
  { key:"dash", name:"기동", desc:"대시 재사용 35% 단축" }
];
const fieldMods = [
  { key:"armor", name:"예비 장갑판", desc:"이번 작전 최대 체력 +25 · 즉시 체력 +25" },
  { key:"damage", name:"고출력 탄창", desc:"이번 작전 총기 피해 +14%" },
  { key:"pulse", name:"공명 축전지", desc:"이번 작전 펄스 피해 +28 · 재사용 0.8초 단축" }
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
    coins:integer(data.coins,1e12),owned,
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
    const map=weapon?(metalGrain ||=grain(false)):(panelGrain ||=grain(true));
    const appearance=touch?(weapon?new T.MeshPhongMaterial({color:shade,map,specular:0x515b60,shininess:25}):
      new T.MeshLambertMaterial({color:shade,map})):new T.MeshStandardMaterial({
      color:shade,map,bumpMap:map,bumpScale:weapon?.008:.035,
      metalness:weapon?.48:.30,roughness:weapon?.49:.7,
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
function init3D() {
  const canvas=$("world");
  const options={canvas,antialias:true,alpha:false,powerPreference:"high-performance"};
  if(touch){
    const context=canvas.getContext("webgl2",{antialias:true,alpha:false,depth:true,stencil:false,
      powerPreference:options.powerPreference,desynchronized:false});
    if(context) options.context=context;
  }
  renderer=new T.WebGLRenderer(options);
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
  artLight=new T.DirectionalLight(0xbfe9ff,2.1); artLight.position.set(-12,21,5);
  dawnLight=new T.DirectionalLight(0xffb77d,3.45); dawnLight.position.set(13,7,-14);
  scene.add(skyLight,artLight,dawnLight);
  viewScene=new T.Scene();
  viewCamera=new T.PerspectiveCamera(55,1,.04,12);
  viewScene.add(new T.HemisphereLight(0xe2f6ff,0x505465,2.3));
  const key=new T.DirectionalLight(0xffe7c3,3.8); key.position.set(2,4,2);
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
  if(touch){mobileRatio=Math.min(devicePixelRatio,mobileCeiling(profile.economy?850000:2150000));renderer.setDrawingBufferSize(innerWidth,innerHeight,mobileRatio);fitCombatViewport();}
}
// Keep the allocated drawing buffer on downshifts. The same number of
// pixels as setPixelRatio is rendered into its bottom-left corner. Scale
// the canvas around that corner so the HUD and touch surface stay aligned.
function fitCombatViewport(){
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
function mobileCeiling(pixels=profile.economy?1150000:3000000){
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
    const floor=Math.min(devicePixelRatio,profile.economy?.82:mobileCeiling(1550000));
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
function makeArena(n) {
  if (arena) {
    for(const entry of arena.userData.mobileBatches||[]) entry.batch.geometry.dispose();
    for(const item of arena.children) if(item.isInstancedMesh) item.dispose();
    arena.sky.geometry.dispose(); arena.sky.material.dispose(); scene.remove(arena.sky);
    scene.remove(arena,actorLayer,effectLayer);
  }
  arena=group(scene); actorLayer=group(scene); effectLayer=group(scene);
  const sky=[0x12353b,0x132831,0x31212b][n];
  scene.background=new T.Color(sky); scene.fog=new T.Fog(sky,31,105);
  // Reuse the same shader variant. The weapon camera ends at 12, well
  // before the world fog starts at 31.
  if(touch) viewScene.fog=scene.fog;
  const atmosphere=new T.SphereGeometry(85,touch?24:32,touch?12:16);
  const dome=new T.Mesh(atmosphere,mobileSkyMaterial(atmosphere,sky));
  dome.renderOrder=10; scene.add(dome); arena.sky=dome;
  if(!touch) box(arena,0x151f28,0,-2.1,0,35,1.35,25);
  for (let ix=0;ix<12;ix++) for(let iz=0;iz<8;iz++) {
    const shade=[0x2c4249,0x324950,0x293d46,0x364b50][(ix*23+iz*17+ix*iz)%4];
    const x=(ix-5.5)*2.79,z=(iz-3.5)*2.96;
    deckPlate(shade,x,-.1,z,2.74,.19,2.9).material=textured(shade,false);
    deckPlate(0x516067,x+.68,.006,z-1.18,1.22,.009,.025);
    if((ix+iz)%3===0){
      deckPlate(0x283338,x-1.19,.014,z+.79,.17,.025,.52);
      deckPlate(0x6b8490,x-1.19,.035,z+.63,.095,.014,.075);
    }
  }
  deckPlate(0x17252e,0,-.75,0,34,1.25,24);
  for (const side of [-1,1]) {
    box(arena,color.dark,side*17.2,.22,0,.85,1.1,24);
    box(arena,color.gold,side*16.9,.8,0,.08,.07,23,true);
    box(arena,color.dark,0,.2,side*12.1,34,.75,.8);
    box(arena,color.gold,0,.59,side*11.95,33,.05,.07,true);
    for(let i=0;i<9;i++){
      const z=i*3-12;
      box(arena,color.dark,side*18.3,-4,z,1.9,7,1.9);
      box(arena,0x32535b,side*19.3,-5,z,.72,8,1.5);
      box(arena,color.gold,side*18.3,-1.6,z,1.95,.1,.31,true);
    }
    for(let i=0;i<15;i++){
      const x=side*(23+(i*17%24)), z=i*5.2-47, h=12+(i*19%29);
      mesh(arena,"mast",0x243743,x,-10,z,3.2+i%4,h,3.9);
      const roof=h*.5-10;
      mesh(arena,"post",0x14232a,x,roof,z,3+i%4,.67,3.7);
      mesh(arena,"post",0x506573,x,roof+.83,z,.22,1.66,.22);
      mesh(arena,"post",0xff9763,x,roof+1.72,z,.2,.15,.2,true);
      box(arena,0x29434a,x+side*1.8,-10,z-1.5,.65,h*.98,.52);
      box(arena,i%3?0x54b7a8:0xffa852,x-side*2,-9,z+.8,.10,h*.63,.079,true);
    }
  }
  // Staggered refinery towers open the horizon between gantries.
  for(let i=-7;i<=7;i++){
    const x=i*5.6,z=-25-(i*i%5)*4,h=4+(i*17+149)%11;
    const r=2.7+(i+9)%3, paint=i%2?0x48565f:0x344652;
    mesh(arena,"mast",paint,x,h*.5-3,z,r,h+6,r);
    mesh(arena,"sphere",paint,x,h-.1,z,r*.72,1.56,r*.72);
    mesh(arena,"post",0x24353c,x,h+1,z,.46,2.1,.46);
    mesh(arena,"post",0xff7944,x,h+2.08,z,.29,.21,.29,true);
    for(const y of [h*.3,h-.78]){
      mesh(arena,"post",0x152b34,x,y,z,r*1.06,.6,r*1.06);
      mesh(arena,"post",i%3?0xffb66a:0x9edce6,x,y+.07,z,r*1.07,.07,r*1.07,true);
    }
    for(const side of [-1,1])mesh(arena,"post",0x748089,x+side*r*.34,h*.42-1,z+r*.37,.17,h+1,.17);
  }
  for(const side of [-1,1]){
    const anchor=side*(n===0?13:11);
    for(let i=0;i<7;i++){
      const dx=-side*(1+i*1.46),dy=-4.7;
      const cable=mesh(arena,"post",0x35434a,anchor+dx*.5,7.05,-14.5,.064,Math.hypot(dx,dy),.064);
      cable.rotation.z=-Math.atan2(dx,dy);
    }
    mesh(arena,"post",0x4e6571,anchor-side*5.38,4.68,-14.5,.26,10.4,.26).rotation.z=Math.PI/2;
    for(const y of [1.25,1.58])mesh(arena,"post",0x636e73,side*9,y,-16,.28,18,.28).rotation.z=Math.PI/2;
  }
  for(const side of [-1,1]){
    for(let i=0;i<8;i++){
      const x=side*(19+i*2.8), z=-13-i*3.2;
      box(arena,0x3d5660,x,4.2,z,1.13,15,.92);
      box(arena,0x17262e,x,8.7,z,1.32,1.65,1.24);
      box(arena,color.gold,x,.95,z+.48,.12,5,.065,true);
      box(arena,0x78979c,x,4.8,z+1.8,.24,.25,3.6).rotation.x=.24;
    }
    for(let i=0;i<13;i++){
      const z=11.4-i*1.85;
      box(arena,0x455a65,side*17.35,1.35,z,.16,1.21,.19);
      box(arena,0x253e45,side*17.35,1.05,z-.86,.12,.095,1.75);
    }
  }
  for(const [x,z,w,d] of layouts[n]){
    const h=coverHeight(w,d), front=z+d/2;
    shell(arena,0x18282e,x,.07,z,w+.32,.12,d+.32);
    shell(arena,0x41525a,x,h/2,z,w,h,d).material=textured(color.dark,false);
    shell(arena,0x778389,x,h-.04,z,w*.98,.135,d*.96);
    box(arena,color.gold,x,h*.74,front+.02,w*.77,.052,.04,true);
    shell(arena,0x43515a,x,h*.46,front+.008,w*.78,h*.48,.042);
    box(arena,0x15242a,x,h*.46,front+.035,w*.66,h*.33,.023);
    for(let j=-2;j<=2;j++){
      box(arena,0x617784,x+j*w*.097,h*.47,front+.055,.032,h*.19,.026).rotation.z=-.48;
    }
    for(const edge of [-1,1]){
      box(arena,0xffbe69,x+w*.4*edge,h*.53,front+.12,.063,h*.19,.024,true);
      mesh(arena,"post",0x687178,x+w*.4*edge,h*.5,front+.035,.16,h*.85,.16);
      shell(arena,0x48616a,x+w*.5*edge,h*.56,z,.09,h*.7,d*.60);
      for(const y of [.23,.79])mesh(arena,"post",0xa3acac,x+w*.4*edge,h*y,front+.114,.069,.04,.069).rotation.x=Math.PI/2;
      for(let j=0;j<3;j++)box(arena,0x212e36,x+(w*.5+.05)*edge,h*(.44+.093*j),z,.018,h*.037,d*.43);
    }
    for(let i=0;i<5;i++) box(arena,0x314752,x-w*.31+i*w*.15,h+.027,z,w*.065,.017,d*.76);
  }
  for(const r of [1.25,2.35,3.9]){
    if(touch) mesh(arena,"floorEdge",0x4a8882,0,.045,-6.8,r,r,r,true).rotation.x=-Math.PI/2;
    else ring(arena,0x4a8882,0,.045,-6.8,r);
  }
  for(const side of [-1,1]) for(let i=0;i<6;i++) box(arena,0x4f8e88,side*(3+i*1.7),.035,9.4,.8,.021,.093,true);
  for(const side of [-1,1]){
    const x=side*5.25;
    box(arena,0x121e28,x,.043,0,.47,.012,22);
    box(arena,0xffb862,x,.054,0,.061,.009,22,true);
    for(let i=0;i<11;i++){
      box(arena,0x89ada9,x+side*.14,.056,i*2-10,.10,.008,.8);
    }
  }
  makeLandmark(arena,n);
  batchStatic(arena,n);
  const shadows=new T.InstancedMesh(shape("floorStripe"),contactMaterial(),16);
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
  const batches=arena.userData.mobileBatches;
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
  uniforms.metalMap={value:metalGrain ||=grain(false)};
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
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        float finishId=color.a*2.;
        surface=vec3(uv*4.,finishId);
        baseLight=color.rgb;
        highlight=vec3(0.);
        if(finishId<1.5){
          vec3 n=normalize(normalMatrix*normal);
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
    const key=touch&&finish&&finish!=="panel-grain"?"rigid":(finish||child.material);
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
const gunFinish={dark:0x1b2731, steel:0x586b79, bare:0xadc2c1, polymer:0x2b383e, grip:0x202931, accent:0xda9451, glass:0x68adab};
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
  const tier=profile.weapon>=4?2:profile.weapon>=2?1:0;
  const id=slot+":"+tier+":"+profile.loadout[slot];
  if(weaponRigs.has(id)){
    gunRig=weaponRigs.get(id); held.add(gunRig.g); return;
  }
  const g=group(held), magazine=group(g), action=group(g);
  const data=slot===0?rifleModel(g,magazine,action):pistolModel(g,magazine,action);
  finishWeapon(g,action,slot,tier);
  const variant=profile.loadout[slot];
  if(variant>=2){
    const finish=[0,0,0x9b693d,0x947e58,0x485a3f,0x7c4940][variant];
    for(const sign of [-1,1]){
      const trim=mesh(g,"bevel",finish,sign*(slot?.027:.043),slot?.024:.012,slot?-.071:-.18,.012,.038,slot?.118:.25);
      trim.material=textured(finish,true);
    }
    if(variant===4) mesh(magazine,"post",0x3e4740,0,-.135,-.10,.168,.14,.168).rotation.z=Math.PI/2;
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
  const trim=[0x69e5d6,0x86efff,0xffc268][tier];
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
  const steel=0x879a9c, dark=0x273338, finish=[0x4a777b,0x6dcaca,0xf2b767][tier];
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
function profileShell(parent,shade,rows,metal=true,sides=touch?12:20){
  const pos=[],uv=[],idx=[];
  for(let i=0;i<rows.length;i++){
    const [y,w,d,x=0,z=0]=rows[i];
    for(let j=0;j<=sides;j++){
      const t=j*tau/sides;
      pos.push(x+w*Math.sin(t),y,z+d*Math.cos(t));uv.push(j/sides,i/(rows.length-1));
      if(i&&j){const b=i*(sides+1)+j,a=b-sides-1;idx.push(a-1,a,b,b,b-1,a-1)}
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,textured(shade,metal));parent.add(m);return m;
}
function suitPart(g,shade,a,b,r,d=r){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)),l=axis.length();
  const item=profileShell(g,shade,[[0,.01,.01],[.08*l,r*.76,d*.78],[l*.29,r,d],[l*.7,r*.9,d*.93],[.96*l,r*.64,d*.68],[l,.01,.01]],true, touch?8:12);
  item.position.set(...a);item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());return item;
}
function buildEnemyModel(type){
  const g=new T.Group(),shield=type==="shield",medic=type==="medic",fast=type==="runner",sniper=type==="sniper";
  const coat={runner:0x77513e,medic:0x697763,shield:0x495563,sentry:0x706552,sniper:0x454e40}[type];
  const dark=0x222528,steel=0x52585a,hide=0x46392f,accent=foes[type].color;
  const pad=(col,x,y,z,w,h,d)=>mesh(g,"hull",col,x,y,z,w,h,d);
  profileShell(g,coat,[[.69,.09,.09],[.78,.227,.159],[.96,.178,.147],[1.19,.222,.155],[1.39,.265,.146],[1.47,.147,.11],[1.48,.06,.06]],false);
  profileShell(g,dark,[[.94,.17,.145],[.99,.213,.172],[1.34,.255,.20],[1.41,.19,.154],[1.42,.11,.13]]);
  profileShell(g,coat,[[1.01,.16,.117,0,.077],[1.10,.194,.123,0,.076],[1.31,.18,.128,0,.081],[1.385,.123,.105,0,.06]],false);
  for(let j=-2;j<=2;j++){
    const pouch=mesh(g,"bevel",hide,j*.079,.999,.204-Math.abs(j)*.018,.072,.148,.076);
    pouch.rotation.y=j*.17;
    mesh(g,"shell",steel,j*.079,1.026,.244-Math.abs(j)*.018,.052,.015,.008);
  }
  const pack=mesh(g,"bevel",medic?0x7d8270:coat,0,1.192,-.198,.393,.437,.215);pack.material=textured(coat,false);
  for(const s of [-1,1]){
    const leg=group(g);leg.name="stride"+s;leg.position.set(.114*s,.84,0);
    const shift=s*.087;
    suitPart(leg,coat,[0,.036,0],[s*.051,-.411,shift+.05],.124,.131);
    suitPart(leg,coat,[s*.051,-.36,shift+.05],[s*.089,-.784,shift-.05],.098,.11);
    mesh(leg,"hull",dark,s*.055,-.406,shift+.126,.171,.191,.09);
    mesh(leg,"hull",steel,s*.055,-.392,shift+.154,.134,.114,.06);
    mesh(leg,"bevel",coat,s*.124,-.215,shift,.104,.16,.158);
    mesh(leg,"hull",dark,s*.087,-.758,shift+.019,.177,.153,.304);
    mesh(leg,"shell",0x191b1b,s*.087,-.812,shift+.029,.16,.051,.254);
    suitPart(leg,hide,[s*.084,-.719,shift-.03],[s*.080,-.568,shift-.035],.097);
    const elbow=[s*.36,1.025,s>0?.012:.123],hand=s>0?[.134,1.183,.345]:[-.066,1.166,.557];
    suitPart(g,coat,[s*.211,1.405,-.022],elbow,.106,.118);
    suitPart(g,coat,elbow,hand,.089,.082);
    pad(dark,...hand,.139,.118,.16);
    pad(steel,s*.282,1.339,-.014,.198,.197,.268);
    suitPart(g,hide,[s*.143,1.435,.071],[s*.179,1.099,.185],.032,.024);
    mesh(g,"shell",accent,s*.303,1.343,.125,.079,.021,.017,true);
  }
  pad(dark,0,1.495,0,.193,.206,.18);
  profileShell(g,hide,[[1.389,.108,.089],[1.436,.169,.147],[1.498,.139,.14],[1.53,.105,.105]],false);
  profileShell(g,0x2a2b29,[[1.473,.07,.085,0,.035],[1.515,.106,.113,0,.047],[1.603,.132,.143,0,.018],[1.714,.119,.129],[1.765,.036,.058]],false);
  profileShell(g,sniper?coat:steel,[[1.621,.154,.179,0,-.016],[1.649,.166,.195],[1.71,.157,.172],[1.775,.122,.136],[1.809,.058,.07],[1.815,.001,.001]]);
  for(const s of [-1,1]){
    pad(dark,.144*s,1.609,-.025,.059,.145,.102);
    pad(0x13191b,.061*s,1.615,.144,.135,.067,.067);
    pad(0x566468,.061*s,1.622,.158,.104,.035,.048);
    pad(steel,.083*s,1.538,.124,.054,.064,.052);
  }
  mesh(g,"shell",dark,0,1.672,.178,.076,.067,.028);
  if(sniper) profileShell(g,coat,[[.53,.303,.088,0,-.254],[1.18,.341,.132,0,-.185],[1.48,.245,.125,0,-.137],[1.74,.16,.093,0,-.105]],false);
  if(medic){for(const [w,h] of [[.136,.038],[.038,.136]])mesh(g,"shell",accent,0,1.319,.215,w,h,.016,true)}
  const gun=group(g);gun.position.set(.074,1.22,.36);gun.rotation.y=-.27;gun.rotation.x=fast?.5:.07;
  mesh(gun,"bevel",dark,0,0,0,.087,.109,.452);
  mesh(gun,"post",steel,0,.01,.264,.063,sniper?.62:.386,.063).rotation.x=Math.PI/2;
  mesh(gun,"post",dark,0,.01,sniper?.56:.44,.079,.118,.079).rotation.x=Math.PI/2;
  mesh(gun,"shell",dark,0,-.102,.05,.062,.171,.096).rotation.x=.22;
  mesh(gun,"post",dark,0,.085,-.027,.069,sniper?.205:.1,.069).rotation.x=Math.PI/2;
  if(shield){
    const plate=profileShell(g,steel,[[.39,.18,.034],[.47,.315,.054],[1.35,.315,.055],[1.435,.215,.037]]);
    plate.position.set(-.31,0,.624);plate.rotation.y=-.23;
    for(let i=-2;i<=2;i++) mesh(g,"shell",dark,-.31+i*.093,1.257,.686+i*.022,.068,.065,.018);
    mesh(g,"shell",accent,-.31,.65,.683,.24,.029,.022,true);
  }
  return g;
}
function coreCorona(k,palette){
  const id="core-corona:"+k;
  if(!cache.has(id))cache.set(id,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    uniforms:{tint:{value:new T.Color(palette).convertLinearToSRGB()},power:{value:.65}},
    vertexShader:`varying vec2 p;
      void main(){
        p=position.xy*2.;
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy*vec2(5.6,3.7);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`varying vec2 p;
      uniform vec3 tint;
      uniform float power;
      void main(){
        vec2 v=p*vec2(1.52,1.);
        float radius2=dot(v,v);
        float falloff=max(0.,1.-radius2);
        float beam=max(0.,1.-abs(p.y)*23.)*(1.-abs(p.x));
        float rim=max(0.,1.-abs(radius2-.16)*30.);
        float a=.46*falloff*falloff*falloff+.68*beam*beam+.24*rim*rim;
        gl_FragColor=vec4(tint,power*a);
      }`
  }));
  const halo=new T.Mesh(shape("inlay"),cache.get(id));
  halo.position.set(0,2.99,1.79);
  halo.frustumCulled=false;
  return halo;
}
function guardianModel(k) {
  const g=group(actorLayer),coreGroup=group(g),crown=group(g);
  const palette=chapters[k].color,dark=0x1a2025,steel=[0x5b6b70,0x535968,0x633a35][k],trim=[0xb89b6d,0xa7abb1,0xc7874a][k];
  const plate=(color,rows)=>profileShell(g,color,rows,true,touch?18:32);
  // A broad cuirass over an articulated waist, with recessed chest socket.
  plate(dark,[[.82,.38,.45],[1.12,1.11,.68],[1.92,.93,.67],[2.45,1.33,.87],[3.35,1.74,.93],[3.86,1.44,.72],[4.08,.61,.53],[4.11,.29,.34]]);
  for(let n=0;n<5;n++){
    const y=1.04+n*.255,w=1.21-.095*Math.sin(n*.9);
    plate(n===0?trim:steel,[[y,w,.78],[y+.061,w+.084,.84],[y+.275,w-.084,.77],[y+.319,w-.18,.65]]);
  }
  for(const s of [-1,1]){
    const shoulder=1.92*s,elbow=2.72*s;
    suitPart(g,dark,[s*.62,1.51,0],[s*.95,.19,.16],.594,.58);
    suitPart(g,steel,[s*.95,.83,.41],[s*1.1,-.18,.5],.465,.37);
    mesh(g,"hull",dark,s*1.04,.024,.51,.95,.54,1.34);
    suitPart(g,steel,[s*1.1,3.52,0],[s*2.43,3.68,.05],.77,.91);
    suitPart(g,dark,[shoulder,3.63,0],[elbow,2.34,.12],.615,.635);
    suitPart(g,steel,[elbow,2.61,.09],[s*3.13,1.02,.75],.61,.61);
    for(let i=0;i<3;i++){
      const x=shoulder+s*i*.27,y=3.19+i*.19;
      const armor=plate(i===1?trim:steel,[[y,.81,.86],[y+.09,.866,.9],[y+.4,.79,.855],[y+.71,.52,.58],[y+.8,.015,.018]]);
      armor.position.x=x;armor.rotation.z=-s*.09;
      for(let j=-2;j<=2;j++) mesh(g,"hull",trim,x+j*.224+s*y*.09,y+.14,.89-.068*j*j,.085,.084,.056);
    }
    for(let i=0;i<6;i++){
      const a=s*(.48+i*.128),y=2.26+i*.236;
      suitPart(g,i===5?trim:steel,[a,y,.77],[s*(1.43+i*.081),y+.43,.36],.226,.29);
    }
    mesh(g,"hull",dark,s*3.17,1.10,.85,.81,.84,.87);
    for(let i=0;i<4;i++){
      const x=s*(2.91+.181*i),h=.38+Math.abs(i-1.5)*.14;
      suitPart(g,steel,[x,1.27,1.02],[x,h+.26,1.26],.13);
      suitPart(g,trim,[x,h+.33,1.26],[x-s*.066,h,1.089],.094);
    }
    for(let j=0;j<3+k;j++){
      const x=s*(1.54+j*.394),y=3.56-j*.22;
      const tip=s*(2.13+j*.56),rise=1.64+k*.37-j*.11;
      suitPart(crown,steel,[x,y,-.6],[tip,y+rise*.55,-.93],.27,.31);
      suitPart(crown,j%2?steel:trim,[tip,y+rise*.46,-.93],[tip+s*(.28+.18*k),y+rise,-1.1],.158,.186);
    }
  }
  plate(steel,[[3.78,.32,.43],[4.05,.52,.52],[4.41,.605,.56],[4.73,.51,.53],[4.91,.29,.36],[4.96,.01,.01]]);
  plate(dark,[[3.92,.241,.23,0,.35],[4.18,.41,.26,0,.4],[4.49,.51,.214,0,.39],[4.53,.32,.154,0,.4]]);
  for(let s of [-1,1]){
    const eye=mesh(g,"hull",palette,s*.212,4.365,.61,.32,.063,.085,true);eye.rotation.z=s*.18;
    suitPart(g,trim,[0,4.444,.64],[s*.617,4.57,.33],.106);
    suitPart(g,steel,[s*.49,4.38,.436],[s*.284,3.917,.49],.149);
    const end=[s*(k===0?.81:k===1?1.45:1.22),5.03+.4*k,-.14];
    suitPart(crown,trim,[s*.39,4.5,.05],end,.17);
    suitPart(crown,trim,end,[end[0]-s*.33,end[1]+.49,-.21],.103);
  }
  for(let i=-3;i<=3;i++) suitPart(g,steel,[i*.079,4.254,.637],[i*.057,3.936,.582],.029);
  for(const [r,z,c] of [[.883,.934,trim],[.77,1.04,dark],[.662,1.151,steel],[.556,1.267,trim]]){
    mesh(g,"ring",c,0,3,z,r,r,2.64);
  }
  for(let j=0;j<18;j++){
    const a=j*tau/18;
    suitPart(g,j%3?steel:trim,[Math.sin(a)*.606,3+Math.cos(a)*.606,1.215],[Math.sin(a)*.917,3+Math.cos(a)*.917,.926],.096);
  }
  coreGroup.position.y=3;
  mesh(coreGroup,"hull",palette,0,0,1.22,.93,.93,.54,true);
  mesh(coreGroup,"hull",0xfff5d4,0,0,1.474,.35,.35,.11,true);
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    mesh(coreGroup,"shell",dark,.355*Math.sin(a),.355*Math.cos(a),1.435,.044,.243,.08).rotation.z=-a;
  }
  const light=new T.PointLight(palette,15,9,2);light.position.set(0,3,1.8);
  if(!touch)g.add(light);
  const scale=[.78,1,1.13][k];g.scale.setScalar(scale);
  combineRigidMeshes(g);
  const corona=coreCorona(k,palette);g.add(corona);
  return {g,coreGroup,crown,light,scale,corona};
}
function renderHome(panel=homePanel) {
  homePanel=panel;
  show("home",true); show("hud",false); setModal(false);
  updateSaveStatus();
  $("profile").textContent=`Lv. ${level()}　·　${profile.coins} 코인　·　합금 ${profile.credits}　·　작전 ${profile.cleared}/3`;
  $("quality").hidden=!touch;
  $("quality").textContent=profile.economy?"화질 · 성능":"화질 · 고화질";
  $("sound").textContent=profile.muted?"소리 꺼짐":"소리 켜짐";
  show("panel",!!panel);
  const root=$("panel");
  if(panel==="deploy"){
    root.innerHTML='<div class="panel-head"><h2>작전 선택</h2><button class="quiet" data-panel-back>돌아가기</button></div><div class="operation-art" role="img" aria-label="일식 수호자"></div>'+
      chapters.map((chapter,i)=>{
        const records=profile.distinctions[i]||[];
        const score=profile.best[i]||records.length?`<div class="record">기록 ${profile.best[i]||"—"}초 · 훈장 ${records.length}/3${profile.eliteBest[i]?" · 정예 "+profile.eliteBest[i]+"초":""}</div>`:"";
        const elite=profile.cleared>i?`<button data-sector="${i}" data-elite title="적 체력 증가 · 증원 · 합금 보상 45% 증가">정예</button>`:"";
        return `<div class="row"><div><h3>${chapter.area}</h3><p>${chapter.goals.filter(Boolean).map(goal=>goalInfo[goal.kind].label).join(" · ")}<br>${chapter.boss}</p>${score}</div><div class="sector-actions"><button data-sector="${i}" ${profile.cleared<i?"disabled":""}>${profile.cleared<i?"잠김":"진입"}</button>${elite}</div></div>`;
      }).join("");
    root.querySelectorAll("[data-sector]").forEach(button=>button.onclick=()=>requestStart(+button.dataset.sector,button.hasAttribute("data-elite")));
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
  retireRunVisuals();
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
  const maxHp=124+profile.armor*26+(level()-1)*7;
  run={
    index, elite, wave:0, combatants:[], traces:[], bullets:[], hazards:[], sparks:[],
    player:{x:3.8,z:8,hp:maxHp,maxHp,mag:weapons.map(w=>w.ammo),slot:0,reload:0,shot:0,kick:0,spray:0,
      dash:0,dashTime:0,dashX:0,dashZ:0,pulse:0,repair:0,charges:2,moving:false,
      muzzle:0, recoilPitch:0, recoilYaw:0, reloadTotal:0, reloadStage:0, emptyReload:false, adsBlend:0, stride:0, hitConfirm:0,cases:[]},
    clock:0, between:0, kills:0, reward:0, notice:0, flash:0, shake:0, boss:null, objective:null, radarAt:-1, hudAt:-1, ready:touch, repairs:0,
    augments:{damage:0,pulse:0}
  };
  if(preview?.index===index){
    run.sparkMesh=preview.sparkMesh;
    run.mobileFx=preview.mobileFx;
  }else prepareEffects(run);
  clearInput(); input.yaw=-.12; input.pitch=-.045;
  screen="play"; show("home",false); setModal(false); show("hud",true);
  $("sector").textContent=chapters[index].area+(elite?" · 정예":"");
  sound(190,.34,.12,"triangle",2.2);
  advance(); poseCamera(0);
  if(touch){
    weaponAudio();
    warmEncounterAssets(run);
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
  const tier=profile.weapon>=4?2:profile.weapon>=2?1:0;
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
  if(!run) return;
  disposeHazards();
  for(const casing of run.player.cases) viewScene.remove(casing.g);
  releaseEffects(run);
}
function releaseEffects(assets){
  effectLayer.remove(assets.sparkMesh);
  if(assets.mobileFx) assets.sparkMesh.geometry.dispose();
  else assets.sparkMesh.dispose();
  if(assets.mobileFx){
    const {pools,warningFill}=assets.mobileFx;
    for(const pool of Object.values(pools)){ effectLayer.remove(pool); pool.dispose(); }
    warningFill.dispose();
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
  installGoal(chapters[run.index].goals[run.wave-1]);
  if(run.wave===4){
    const chapter=chapters[run.index];
    const hp=Math.round(chapter.hp*(run.elite?1.30:1));
    const model=run.reserveBoss||guardianModel(run.index);
    if(run.reserveBoss){ actorLayer.add(model.g); run.reserveBoss=null; }
    const enemy={...model,x:0,z:-7.1,hp,max:hp,phase:1,time:2.1,attack:0,stun:0,flash:0};
    run.boss=enemy;
    beginBossArrival(enemy,chapter);
  }else{
    const baseline=chapters[run.index].rounds[run.wave-1];
    const list=run.elite?[...baseline,run.wave===2?"medic":"sniper"]:baseline;
    const boost=1.08+run.index*.13+(run.wave-1)*.09+(run.elite?.27:0);
    run.combatants=list.map((type,i)=>{
      const [x,z]=(i>=spawnPoints.length?[4.5,-10.2]:spawnPoints[(i+run.wave-1)%spawnPoints.length]);
      const hp=Math.round(foes[type].hp*boost);
      const g=ordinaryModel(type); g.position.set(x,0,z);
      return {type,x,z,hp,max:hp,g,legs:[g.getObjectByName("stride-1"),g.getObjectByName("stride1")],stride:0,strafe:i%2?1:-1,attack:.9+i*.22,flash:0,wind:0};
    });
    announce(run.objective?goalInfo[run.objective.kind].tip:`교전 ${run.wave} / 3`,run.objective?3:1.3);
  }
}
function beginBossArrival(boss,chapter){
  const halo=group(effectLayer);
  halo.position.set(boss.x,0,boss.z);
  ring(halo,chapter.color,0,.065,0,2.8);
  ring(halo,chapter.color,0,.08,0,4.1);
  const beam=mesh(halo,"oct",chapter.color,0,3,0,.20,5.1,.20,true);
  boss.arrival={elapsed:0,duration:reduceMotion.matches?.9:2.1,halo,beam};
  boss.g.position.set(boss.x,reduceMotion.matches?.28:7.4,boss.z);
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
  const shade=chapters[run.index].color;
  arrival.halo.scale.setScalar(.72+landing*.44);
  arrival.beam.scale.y=5.1*(1-progress)+.22;
  boss.g.position.y=reduceMotion.matches?.28:7.4*(1-landing)+.28*landing;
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
  announce("전장 포격 경계 · 가까이서 코어 공격",1.45);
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
  node.done=true;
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
  keys.clear(); input.shoot=false; input.tap=0; input.ads=false; input.stickX=0; input.stickY=0; input.manualLook=0;
  $("touch-aim").setAttribute("aria-pressed","false");
  $("cross").classList.remove("ads","scope");
  if(run) run.zoomed=null;
  $("stick").firstElementChild.style.transform="";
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
  profile.credits+=credit; profile.xp+=xp; run.reward+=credit;
  if(!defer||!window.requestIdleCallback){ save(); return; }
  if(!savePending){
    savePending=true;
    window.requestIdleCallback(flushReward,{timeout:250});
  }
}
function finish(victory) {
  if(screen!=="play") return;
  const { index,clock,kills,reward,elite } = run;
  const firstClear=victory&&profile.cleared===index;
  const earned=[];
  if(victory){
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
  $("modalbody").innerHTML=`<div class="eyebrow">${chapters[index].area}${elite?" · 정예":""}</div><h2>${victory?"작전 완료":"작전 실패"}</h2><p>처치 ${kills} · 코인 +${run.earnedCoins||0} · 경과 ${Math.round(clock)}초 · 회수 합금 +${victory?run.reward:reward}</p>${firstClear?`<p class="loot">신규 유물 · ${relics[index].name}</p>`:""}${victory?`<p class="loot">훈장 ${profile.distinctions[index].length}/3${earned.length?" · 신규 "+earned.join(", "):""}</p><p>신속 대응 ${chapters[index].par}초 이내 · 무수리 ${run.repairs}회 사용</p>`:""}<div class="actions">
  ${victory && index<2?'<button class="primary" id="next">다음 작전</button>':""}<button id="retry">${victory?"다시 도전":"재도전"}</button><button id="return">전초기지</button><button id="result-forge">공방</button></div>`;
  setModal(true);
  const next=$("next"); if(next) next.onclick=()=>requestStart(index+1);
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
  $("modalbody").innerHTML=`<div class="eyebrow">구간 ${run.wave} 확보</div><h2>현장 보급 선택</h2>`+
    fieldMods.map(mod=>`<div class="row"><div><h3>${mod.name}</h3><p>${mod.desc}</p></div><button data-field="${mod.key}">장착</button></div>`).join("");
  $("modalbody").querySelectorAll("[data-field]").forEach(button=>button.onclick=()=>equipAugment(button.dataset.field));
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
    return new T.Vector3(enemy.x+Math.sin(enemy.g.rotation.y)*enemy.scale*1.5,guardianCoreHeight(enemy),enemy.z+Math.cos(enemy.g.rotation.y)*enemy.scale*1.5);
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
    if(candidate.hp<=0) continue;
    const boss=candidate===run.boss;
    const core=weakPoint(candidate);
    const head=sphereNear(origin,direction,core,boss?.53*candidate.scale:.214);
    const mid=boss?2.15*candidate.scale+candidate.g.position.y:1.008;
    const body=sphereNear(origin,direction,new T.Vector3(candidate.x,mid,candidate.z),boss?1.85*candidate.scale:candidate.type==="shield"?.51:.39);
    if(head<distance && head<body+.78){ distance=head; enemy=candidate; weak=true; }
    else if(body<distance){ distance=body; enemy=candidate; weak=false; }
  }
  return {distance,enemy,weak};
}
function aimPoint() {
  const p=run.player, weapon=weapons[p.slot];
  const origin=eye(), forward=aimVector(input.yaw,input.pitch);
  if(input.auto&&input.manualLook<=0){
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
function guardianCoreHeight(enemy) { return 3*enemy.scale+enemy.g.position.y; }
function swap(slot=1-run.player.slot) {
  const p=run.player;
  if(slot===p.slot) return;
  p.slot=slot; p.reload=0; p.kick=0; p.spray=0; p.shot=.21; p.aimTime=p.adsBlend=0; p.muzzle=0; modelGun(slot);
  sound(224,.09,.055,"square",.6);
}
function reload() {
  const p=run.player, w=weapons[p.slot];
  if(p.reload>0 || p.mag[p.slot]===w.ammo) return;
  p.reload=w.reload*(profile.talent==="quick"?.72:1);
  p.reloadTotal=p.reload; p.reloadStage=0; p.emptyReload=p.mag[p.slot]===0;
}
function dash() {
  const p=run.player;
  if(p.dash>0) return;
  const m=motion(), size=Math.hypot(m.x,m.z);
  p.dashX=size>.1?m.x/size:Math.sin(input.yaw); p.dashZ=size>.1?m.z/size:-Math.cos(input.yaw);
  p.dash=profile.talent==="dash"?1.3:2;
  if(profile.relic===2) p.pulse=Math.max(0,p.pulse-1.2);
  p.dashTime=.23; sound(91,.23,.1,"triangle",2.7);
  burst(p.x,.28,p.z,color.aqua,9);
}
function repair() {
  const p=run.player;
  if(!p.charges||p.repair>0||p.hp>=p.maxHp-1) return;
  p.charges--; p.repair=1.4; p.hp=Math.min(p.maxHp,p.hp+54+profile.armor*4);
  run.repairs++;
  burst(p.x,1,p.z,color.aqua,16); sound(260,.29,.09,"sine",2.5);
}
function pulse() {
  const p=run.player;
  if(p.pulse>0||run.boss?.arrival) return;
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
  p.hp=Math.max(0,p.hp-value*(1-profile.armor*.055));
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
  run.kills++;
  const coins=Math.round((boss?100+run.index*50:10+run.index*3)*(run.elite?1.5:1));
  profile.coins+=coins;run.earnedCoins=(run.earnedCoins||0)+coins;
  run.coinUntil=run.clock+1.4;run.lastCoins=coins;
  burst(enemy.x,boss?2:.85,enemy.z,0xffc44c,boss?22:6);
  if(boss) save();
  if(boss){
    burst(enemy.x,3,enemy.z,0xffad67,42); waveEffect(enemy.x,enemy.z,13,0xffbc7a,.65);
    run.between=1.1; run.shake=.9;
    clearEnemyFire();
    return;
  }
  actorLayer.remove(enemy.g);
  bank(10+run.index*3,18+run.index*4,touch);
  const p=run.player;
  p.hp=Math.min(p.maxHp,p.hp+(profile.talent==="vamp"?12:5)+(profile.relic===0?5:0));
  burst(enemy.x,.8,enemy.z,foes[enemy.type].color,17);
}
function fire(aim) {
  const p=run.player, w=weapons[p.slot];
  if(p.reload>0||p.shot>0||run.boss?.arrival) return false;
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
  const remaining=enemy.hp;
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
  const speed=config.speed*(1.09+run.index*.09);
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
        e.attack=1.19; e.wind=.43;
      }
    }else if(e.type==="medic"&&e.attack<=0){
      const ally=run.combatants.find(other=>other!==e&&other.hp>0&&other.hp<other.max-12&&dist(e,other)<9&&clearLine(e,other));
      if(ally){
        ally.hp=Math.min(ally.max,ally.hp+24+run.index*4);
        tracer(e.x,1,e.z,ally.x,1,ally.z,0x75f7c3,.30,.05);
        burst(ally.x,.95,ally.z,0x75f7c3,9);
      }else if(d<13 && aligned) shootOrb(e,e.g.rotation.y,8.2,8+run.index,0x75f7c3);
      e.attack=2.4; e.wind=.23;
    }else if(e.type==="sniper"&&e.attack<=0&&d<19&&aligned){
      const angle=e.g.rotation.y, length=d+3;
      const laser=hazard("line",e.x+Math.sin(angle)*length/2,e.z+Math.cos(angle)*length/2,.59,.92,23+run.index*2,angle,length);
      laser.source=e;
      tracer(e.x,1.04,e.z,p.x,1.33,p.z,0xff784d,.88,.025);
      sound(395,.13,.075,"triangle",1.8);
      e.attack=3.15; e.wind=.96;
    }else if(e.type!=="sniper"&&e.type!=="medic"&&e.attack<=0 && d<15 && aligned){
      const a=e.g.rotation.y;
      shootOrb(e,a,10.6+run.index*.9,10+run.index*2,foes[e.type].color);
      if(e.type==="sentry"&&run.index>0) shootOrb(e,a+.16,9.1,8,foes[e.type].color);
      e.attack=e.type==="shield"?2.12:1.47; e.wind=.23;
    }
    e.wind=Math.max(0,e.wind-dt);
    const oldX=e.x,oldZ=e.z;
    if(!e.wind) seek(e,p,dt);
    const traveled=Math.hypot(e.x-oldX,e.z-oldZ);
    e.stride+=traveled*5.2;
    const swing=reduceMotion.matches?0:Math.sin(e.stride)*Math.min(.46,traveled/Math.max(.0001,dt)*.16);
    for(let j=0;j<2;j++) e.legs[j].rotation.x+=((j?1:-1)*swing-e.legs[j].rotation.x)*Math.min(1,dt*19);
    e.g.position.set(e.x,Math.abs(swing)*.046,e.z);
    e.g.scale.setScalar(e.flash>0?1+e.flash*.46:1);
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
  const phase=e.hp/e.max>.68?1:e.hp/e.max>.34?2:3;
  if(phase>e.phase){
    p.charges=Math.min(3,p.charges+1);
    e.phase=phase; e.time=1.65; e.stun=e.exposureDuration=.8; run.shake=.55;
    clearEnemyFire();
    waveEffect(e.x,e.z,13,chapters[k].color,.66); burst(e.x,3,e.z,0xffb060,30);
    announce(phase===2?"페이즈 2 · 코어 개방":"페이즈 3 · 과부하",1.65);
    sound(68,.6,.16,"sawtooth",2.5);
  }
  guardPosition(e,p,dt);
  // Ground marks are fixed at cast time throughout the arena, including behind cover.
  e.salvo=(e.salvo??3.4)-dt;
  if(e.salvo<=0&&e.stun<=0){
    hazard("disk",p.x,p.z,2.45,1.18,24+k*4);
    if(phase>=2) hazard("disk",clamp(p.x+(p.x>0?-3:3),-16,16),p.z,1.85,1.62,22+k*4);
    e.salvo=7.2-phase*.52-k*.32;
    announce("전장 포격 · 표식에서 이탈",1.2);
  }
  e.x=Math.sin(run.clock*(.39+phase*.12))*(k===0?2.5:4.2);
  e.g.position.set(e.x,.28+Math.sin(run.clock*2.45)*.20,e.z);
  e.g.rotation.y=Math.atan2(p.x-e.x,p.z-e.z);
  const charge=clamp(1-e.time/.68,0,1);
  const exposed=e.stun>0?1:0;
  e.corona.material.uniforms.power.value=.48+exposed*.42+charge*.45+e.flash*1.6;
  const aperture=1+exposed*.19+charge*.095+e.flash*.46;
  e.coreGroup.scale.set(aperture,aperture,exposed?1.10:1);
  e.crown.scale.x+=(1+(phase-1)*.095+charge*.08-e.crown.scale.x)*Math.min(1,dt*7);
  if(!reduceMotion.matches){
    e.crown.rotation.z=Math.sin(run.clock*1.5)*.085;
    e.coreGroup.rotation.z+=dt*(.35+phase*.38+charge*2.4)*(k===1?-1:1);
  }
  e.light.intensity=e.stun>0?27:14+e.flash*60+Math.sin(run.clock*6)*3;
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
  e.time=(k===0?2.95:k===1?2.78:2.55)-phase*.21;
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
  setLabel("wallet","◈ "+profile.coins+" 코인"+(run.clock<run.coinUntil?"  +"+run.lastCoins:""));
  setLabel("objective",boss?(boss.arrival?"수호자 접근 중":"수호자의 가슴 코어를 조준"):`교전 ${run.wave}/3 · 남은 적 ${run.combatants.length}`);
  show("boss-arrival",!!boss?.arrival);
  if(boss?.arrival) $("arrival-progress").style.transform=`scaleX(${boss.arrival.elapsed/boss.arrival.duration})`;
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
  }else show("bearing",false);
  show("bossbar",!!boss);
  if(boss){
    setLabel("bossname",chapters[run.index].boss+" · "+Math.ceil(boss.hp).toLocaleString("ko-KR"));
    const winding=!boss.arrival&&boss.hp>0&&boss.time<=.68&&boss.stun<=0;
    setLabel("phase",`P${boss.phase} / 3${boss.stun>0?" · 코어 노출":winding?" · 충전":bossProtection(boss,p)<.95?" · 원거리 방어":""}`);
    const bar=$("bossbar"),state=boss.stun>0?"open":winding?"charging":String(boss.phase);
    if(bar.dataset.state!==state) bar.dataset.state=state;
    if(boss.stun>0) $("exposure").style.transform=`scaleX(${boss.stun/(boss.exposureDuration||2.1)})`;
    else if(winding) $("exposure").style.transform=`scaleX(${clamp(1-boss.time/.68,0,1)})`;
    $("bosshp").style.transform=`scaleX(${boss.hp/boss.max})`;
  }
  setLabel("health",Math.ceil(p.hp)+" / "+p.maxHp);
  $("hp").style.transform=`scaleX(${p.hp/p.maxHp})`;
  setLabel("skills",`대시 ${p.dash>0?p.dash.toFixed(1):"준비"}　펄스 ${p.pulse>0?p.pulse.toFixed(1):"준비"}　수리 ${p.charges}`);
  setLabel("ammo",p.reload>0?`장전 ${p.reload.toFixed(1)}`:`${p.mag[p.slot]} / ${w.ammo}`);
  setLabel("gunname",w.name+(p.adsBlend>.97?(p.slot===0?" · 2.5×":" · 1.5×"):""));
  setLabel("auto",input.auto?"자동 조준 켜짐":"자동 조준 꺼짐");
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
  const states={repair:p.charges>0&&p.repair===0&&p.hp<p.maxHp-1,pulse:p.pulse===0&&!run.boss?.arrival,dash:p.dash===0,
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
    ctx.fillStyle=enemy===run.boss?"#ffc17c":enemy.type==="medic"?"#75f7c3":"#ef866f";
    ctx.beginPath(); ctx.arc(sx(enemy.x),sz(enemy.z),enemy===run.boss?6:3.2,0,tau); ctx.fill();
  }
  for(const node of run.objective?.nodes||[]){
    if(node.done) continue;
    ctx.save(); ctx.translate(sx(node.x),sz(node.z));ctx.rotate(Math.PI/4);
    ctx.fillStyle="#8af3e0"; ctx.fillRect(-3.7,-3.7,7.4,7.4);ctx.restore();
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
  gunRig.flashLight.intensity=p.muzzle*92;
  if(touch) selectGunFaces();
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
      renderer.render(viewScene,viewCamera);
    }finally{
      gl.depthRange(0,1);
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
const groundTransform=new T.Matrix4();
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
    const size=enemy===boss?boss.scale*5.8:enemy.type==="shield"?2.7:2.1;
    groundTransform.makeScale(size,1,size*.83).setPosition(enemy.x,.031,enemy.z);
    shadows.setMatrixAt(shadows.count++,groundTransform);
  }
  if(shadows.count) shadows.instanceMatrix.needsUpdate=true;
}
function renderFrame(previewSparks){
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
  const m=motion(), speed=input.ads?5.1:7.95;
  p.moving=Math.hypot(m.x,m.z)>.12;
  if(p.dashTime>0) move(p,p.dashX*24*dt,p.dashZ*24*dt,.47);
  else move(p,m.x*speed*dt,m.z*speed*dt,.47);
  const aim=aimPoint();
  run.hasAimLock=aim.lock;
  if(aim.lock){
    const follow=1-Math.exp(-dt*(touch?16:12));
    input.yaw+=aim.error*follow;
    input.pitch+=(aim.pitch-input.pitch)*follow;
  }
  const manualFire=p.slot===0?(input.shoot||input.tap>0):input.tap>0;
  if(manualFire){
    const assisted=aim.lock&&Math.abs(aim.error)<.075&&Math.abs(aim.pitch-input.pitch)<.065;
    const fired=fire(assisted?aim:{direction:aimVector(input.yaw+p.recoilYaw,input.pitch+p.recoilPitch),lock:false});
    if(fired) input.tap=0;
  }
  input.tap=Math.max(0,input.tap-dt);
  if(run.boss) bossStep(dt); else normalStep(dt);
  if(run.between>0){
    run.between=Math.max(0,run.between-dt);
    if(!run.between){
      if(run.boss){ finish(true); return; }
      if(run.wave<3){ offerAugment(); return; }
      advance();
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
function frame(ms){
  const elapsed=Math.max(0,ms-last); last=ms;
  if(screen==="play"&&!entryPending){
    if(run.ready){
      adjustMobileResolution(elapsed);
      let remaining=Math.min(.066,elapsed/1000||0);
      const simulated=remaining;
      while(screen==="play"&&remaining>.00001){
        const dt=Math.min(.033,remaining);
        step(dt,false); remaining-=dt;
      }
      if(screen==="play"&&simulated>0) presentCombat(simulated);
    }
    renderFrame();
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
  const stop=["Space","KeyW","KeyA","KeyS","KeyD","Digit1","Digit2","KeyQ","KeyF","KeyR","KeyM","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"];
  if(stop.includes(code)) event.preventDefault();
  if(stop.includes(code)) beginCombat();
  keys.add(code);
  if(event.repeat) return;
  const binding={KeyR:reload,KeyQ:pulse,KeyF:repair,Space:dash,Digit1:()=>swap(0),Digit2:()=>swap(1),KeyM:toggleAuto};
  binding[code]?.();
});
window.addEventListener("keyup",event=>keys.delete(controlCode(event)));
function look(dx,dy,sensitivity) {
  if(!Number.isFinite(dx)||!Number.isFinite(dy)) return;
  const scale=sensitivity/(1+run.player.adsBlend*(run.player.slot===0?1.5:.5));
  input.yaw+=dx*scale;
  input.pitch=clamp(input.pitch-dy*scale,-1.05,1.16);
}
document.addEventListener("pointerlockchange",()=>{
  const wasLocked=input.lock;
  input.lock=document.pointerLockElement===$("world");
  if(wasLocked&&!input.lock&&screen==="play") pause();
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
window.addEventListener("blur",()=>{ if(screen==="play") pause(); else clearInput(); });
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&screen==="play") pause(); });
const stick=$("stick");
function steer(event) {
  const r=stick.getBoundingClientRect();
  const dx=event.clientX-r.left-r.width/2,dz=event.clientY-r.top-r.height/2;
  const range=33, size=Math.max(range,Math.hypot(dx,dz));
  input.stickX=dx/size; input.stickY=dz/size;
  stick.firstElementChild.style.transform=`translate(${input.stickX*range}px,${input.stickY*range}px)`;
}
stick.onpointerdown=event=>{ if(screen!=="play"||stickId!==null) return; stickId=event.pointerId; stick.setPointerCapture(stickId); steer(event); };
stick.onpointermove=event=>{ if(stickId===event.pointerId) steer(event); };
function releaseStick(event){ if(stickId!==event.pointerId) return; stickId=null; input.stickX=0; input.stickY=0; stick.firstElementChild.style.transform=""; }
stick.onpointerup=releaseStick; stick.onpointercancel=releaseStick; stick.onlostpointercapture=releaseStick;
const touchControls=new Map();
$("touch").querySelectorAll("[data-act]").forEach(button=>{
  touchControls.set(button.dataset.act,button);
  button.onclick=()=>{ if(screen==="play") actions[button.dataset.act](); };
});
const fireButton=$("touch-fire");
$("touch-aim").onclick=()=>{
  if(screen!=="play"||entryPending) return;
  input.ads=!input.ads;
  $("touch-aim").setAttribute("aria-pressed",String(input.ads));
};
fireButton.onpointerdown=event=>{
  if(screen!=="play"||fireId!==null) return;
  fireId=event.pointerId;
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
  input.auto=!input.auto; profile.autoAim=input.auto; save();
  if(screen==="play") updateHud();
}
$("auto").onclick=toggleAuto;
$("deploy").onclick=()=>{
  if(touch&&homePanel!=="deploy") weaponAudio();
  renderHome(homePanel==="deploy"?"":"deploy");

};
$("quality").onclick=()=>{profile.economy=!profile.economy;save();if(renderer)resize();renderHome();};
$("shop").onclick=()=>renderHome(homePanel==="shop"?"":"shop");
$("forge").onclick=()=>renderHome(homePanel==="forge"?"":"forge");
$("sound").onclick=()=>{ profile.muted=!profile.muted; save(); renderHome(); sound(380,.11,.07); };
renderHome();
if(touch){
  if(window.requestIdleCallback) window.requestIdleCallback(primeMobileArena,{timeout:450});
  else setTimeout(primeMobileArena,80);
}
requestAnimationFrame(frame);
