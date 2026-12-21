const {chromium,devices}=require("playwright"),assert=require("node:assert/strict");
const base="https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/",n=Number(process.env.N||1),peers=[],errors=[];
const q=(a,t=.5)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*t)];
const act=async(p,s)=>p.locator(s)[p.phone?'tap':'click']({timeout:10000});
async function make(browser,i){
 const phone=(n+i)%2===0;
 if(i===1){
 browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});global.other=browser
 }
 const p=await browser.newPage({...phone?devices["Pixel 7"]:{},viewport:phone?{width:844,height:390}:{width:960,height:540},deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write']});
 peers[i]=p;p.phone=phone;p.setDefaultTimeout(19000);
 p.on('pageerror',e=>{errors.push(e.message);console.log("ERROR",i,e.message.slice(0,150))});
 p.on('response',r=>{if(r.url().includes('/match')&&!r.ok())console.log('ERROR status',r.status())});
 p.on('requestfailed',r=>{if(r.url().endsWith('/match'))console.log("ERROR relay",r.failure()?.errorText)});
 p.on('console',m=>{if(/CORS|Shader Error|GL_INVALID/.test(m.text()))console.log('ERROR',m.text().split('#')[0].slice(0,140))});
 await p.addInitScript((i)=>{
 if(i>1){const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:ctx.call(this,t,...a)}}
 window.times=[];const f=window.fetch;window.fetch=async(...a)=>{let t=performance.now();const r=await f(...a);if(String(a[0]).endsWith('/match'))times.push(Math.round(performance.now()-t));return r};
 },i);
 if(!process.env.LIVE)await p.route(base+'**',r=>r.fulfill({path:'eclipse-front/'+(new URL(r.request().url()).pathname.split('/').at(-1)||'index.html')}));
 return p;
}
async function test(b){
 const pages=await Promise.all(Array.from({length:n*2},(_,i)=>make(b,i))),host=pages[0];
 await host.goto(base);assert.equal(await host.locator('script[src*="game.js"]').getAttribute("src"),"game.js?v=36");await act(host,'#versus');await act(host,'[data-size="'+n+'"]');await act(host,'#host');await host.locator("#invite").waitFor();
 await act(host,'#invite');await host.waitForFunction(()=>document.querySelector('#invite')?.textContent.includes('완료'));
 const url=await host.evaluate(()=>navigator.clipboard.readText());
 assert(url.startsWith(locationSafe()+'?v=36#')&&/#room=[A-Z2-9]{6}$/.test(url));
 function locationSafe(){return base}
 await Promise.all(pages.slice(1).map(async p=>{
 await p.goto(url);assert.equal(await p.locator('script[src*="game.js"]').getAttribute("src"),"game.js?v=36");assert.equal(await p.inputValue('#room'),url.split('=')[2]);await act(p,'#join');await p.locator('#invite').waitFor();
 }));
 await host.waitForFunction(()=>document.querySelector('#battle')?.disabled===false);
 console.log("ROOM",n,host.phone);
 await act(host,'#battle');
 await Promise.all(pages.map(p=>p.waitForFunction(()=>typeof duel!=="undefined"&&duel?.alive&&!duel.locked,null,{timeout:105000})));
 console.log("START",n);
 const roster=await Promise.all(pages.map(p=>p.evaluate(()=>[duel.id,duel.team,duel.users.length,!!renderer.ctx])));
 console.log("ROSTER",JSON.stringify(roster));assert.equal(new Set(roster.map(r=>r[0])).size,n*2);
 const guest=pages[1];const id=roster[1][0];let t=Date.now();
 await host.evaluate(id=>{
   const orig=receiveTeam;
   receiveTeam=(sender,msg)=>{orig(sender,msg);if(!window.arrived&&sender===id&&Math.abs(duel.users[id].x-duel.users[id].spawn.x)>.25)window.arrived=Date.now()}
 },id);
 const sent=await guest.evaluate(()=>{input.stickX=.76;return Date.now()});
 await host.waitForFunction(i=>Math.abs(duel.users[i].x-duel.users[i].spawn.x)>.25,id);
 await guest.evaluate(()=>{input.stickX=0});
 console.log("MOVE",n,Date.now()-t,"inputToState",(await host.evaluate(()=>window.arrived))-sent);
 const attack=async(team,round)=>{
   // Staggered lanes clear of the containers. Every change propagates through the normal relay.
   const roles=roster.map(([id,t])=>({id,t,lane:roster.filter(([j,k])=>k===t&&j<id).length}));
   await Promise.all(pages.map((p,i)=>p.evaluate(({lane,t})=>{
     const x=[3,-3,6,-6,0][lane],z=t?3.3:7.9;
     Object.assign(run.player,{x,z});input.yaw=t?Math.PI:0;input.pitch=0;input.ads=true;input.shoot=false;
   },roles[i])));
   await Promise.all(pages.map(p=>p.waitForFunction(()=>duel.users.every(u=>u.z>3&&u.z<8.2)&&duel.locked===0,null,{timeout:48000})));
   const begin=Date.now();
   const victim=pages.find((p,i)=>roles[i].t!==team);
   await victim.evaluate(()=>{window.damagedAt=null;
     if(!window.watchHp){window.watchHp=true;const poll=()=>{if(run?.player.hp<100&&!window.damagedAt)window.damagedAt=Date.now();if(duel?.alive)setTimeout(poll,12)};poll()}
   });
   const attackers=pages.filter((p,i)=>roles[i].t===team);
   await Promise.all(attackers.map(p=>p.evaluate(round=>{
    const aim=()=>{if(!duel?.alive||duel.round!==round||!run.player.hp){input.shoot=false;return}
     const a=run.player,t=run.combatants.filter(e=>e.team!==duel.team&&e.hp).sort((x,y)=>dist(a,x)-dist(a,y))[0];
     if(t){input.yaw=Math.atan2(t.x-a.x,a.z-t.z)-a.recoilYaw;input.pitch=Math.atan2(1.61-eyeHeight,dist(a,t))-a.recoilPitch;input.shoot=true}
     requestAnimationFrame(aim)
    };aim()
   },round)));
   await victim.waitForFunction(r=>duel.round!==r||!duel.alive||run.player.hp<100,round,{timeout:30000});
   const hit=Date.now()-begin,applied=(await victim.evaluate(()=>window.damagedAt))||0;
   await Promise.all(pages.map(p=>p.waitForFunction(r=>duel.round!==r||!duel.alive,round,{timeout:35000})));
   const states=await Promise.all(pages.map(p=>p.evaluate(()=>duel.score.join('-'))));assert.equal(new Set(states).size,1);
   console.log('ROUND',n,round,states[0],'firstHit',hit,'toHP',applied?applied-begin:null,'total',Date.now()-begin);
 };
 for(let i=1;i<=4;i++){
   await Promise.all(pages.map(p=>p.waitForFunction(r=>duel.round===r&&!duel.locked&&duel.alive,i,{timeout:32000})));
   await attack(i===2?0:1,i);
 }
 await Promise.all(pages.map(async(p,i)=>{assert.equal(await p.locator('#modal-title').innerText(),roster[i][1]?'팀 승리':'팀 패배');await act(p,'#back30');assert(await p.evaluate(()=>!duel&&!lobby&&screen==='home'))}));
 console.log("END",n);
 const stats=(await Promise.all(pages.map(p=>p.evaluate(()=>times)))).flat();
 console.log("PASS",n,'RTT',q(stats),q(stats,.95),stats.length);assert.deepEqual(errors,[]);
}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{await test(b)}catch(e){console.log('ERROR',e.message.split('https')[0].slice(0,260),e.stack.split('\n').filter(x=>x.includes('capture.cjs:')).at(-1));for(let p of peers.filter(Boolean))console.log('DIAG',JSON.stringify(await p.evaluate(()=>[document.querySelector('#net')?.innerText,typeof screen==='string'?screen:'',typeof duel!=='undefined'&&duel?.score,document.querySelector('#modal-title')?.textContent,window.times?.slice(-3),typeof duel!=="undefined"&&duel?.ready?.size,typeof duel!=="undefined"&&duel?.locked,typeof run!=="undefined"&&run?.clock]).catch(()=>null)));process.exitCode=1}
finally{await Promise.allSettled(peers.map(p=>p.evaluate(()=>{if(typeof lobby!=='undefined'&&lobby)closeRelay(lobby)})));await new Promise(r=>setTimeout(r,500));await global.other?.close();await b.close()}})();
