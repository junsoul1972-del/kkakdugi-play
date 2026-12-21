const {chromium,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
for(const kind of ['mobile','pc','cpu']){
const p=await b.newPage(kind==='mobile'?{...devices['Pixel 7'],viewport:{width:932,height:430},deviceScaleFactor:1}:{viewport:{width:1200,height:720}});
const errors=[];p.setDefaultTimeout(8000);
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack)});
p.on('console',e=>{if(/Shader Error|GL_INVALID/.test(e.text()))errors.push(e.text())});
await p.addInitScript(kind=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);if(kind==='cpu'){const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:ctx.call(this,t,...a)}}},kind);
await p.route('https://capture.test/**',r=>r.fulfill({path:'eclipse-front/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.route('**/match',r=>{errors.push('unexpected relay');r.abort()});
await p.goto('https://capture.test/');
const click=async sel=>p.locator(sel)[kind==='mobile'?'tap':'click']();
for(const n of kind==='mobile'?[1,2,3,4,5]:[5]){
await click('#versus');await click('[data-size="'+n+'"]');await p.selectOption('#botLevel',String((n-1)%3));await click('#practice');
const check=await p.evaluate(n=>{
 profile.muted=true;const coins=profile.coins;
 if(!duel?.practice||duel.users.length!==2*n)throw Error('setup '+screen);
 const tick=()=>{step(1/45,false);if(screen==='play'&&++i%6===0)presentCombat(6/45)};let i=0;
 for(let j=0;j<110;j++)tick();renderFrame();
 if(duel.locked||run.player.mag[0]!==26)throw Error('ready');
 input.shoot=true;tick();input.shoot=false;
 if(run.player.mag[0]!==25)throw Error('manual fire');
 for(let j=0;j<110;j++)tick();renderFrame();
 return [coins,run.combatants.length,!!renderer.ctx];
},n);
assert.equal(check[1],2*n-1);assert.equal(check[2],kind==='cpu');
if(kind==='mobile'&&n===5){await p.waitForTimeout(180);const data=(await p.screenshot({type:'jpeg',quality:86})).toString('base64');for(let i=0;i<data.length;i+=6200)console.log('SHOT '+data.slice(i,i+6200))}
const result=await p.evaluate(n=>{
 for(let i=0;i<45*380&&screen==='play';i++){
 if(n===1&&!duel.locked){
 const t=duel.users[1],a=run.player;
 input.yaw=Math.atan2(t.x-a.x,a.z-t.z)-a.recoilYaw;
 input.pitch=Math.atan2(1.61-eyeHeight,dist(t,a))-a.recoilPitch;
 input.ads=true;input.shoot=clearLine(a,t);
 }
 step(1/45,false);if(i%18===0&&screen==='play')presentCombat(.04);
 }
 return [screen,duel.score,profile.coins,duel.users.reduce((a,b)=>a+b.kills,0),run.clock]
},n);
if(n===1)assert.equal(result[1][0],3);console.log('OUTCOME',kind,n,JSON.stringify(result));assert.equal(result[0],'result');assert.equal(Math.max(...result[1]),3);assert.equal(check[0],result[2]);assert(result[3]>0);
if(n===5){await click('#rematch');assert(await p.evaluate(()=>screen==='play'&&duel.round===1&&duel.users.length===10));await p.evaluate(()=>endMatch('테스트'))}
await click('#back30');assert(await p.evaluate(()=>!duel&&screen==='home'&&!lobby&&mode==='story'));
}
if(kind!=='cpu'){await click('#deploy');await click('[data-sector="0"]');await p.waitForFunction(()=>screen==='play'&&!entryPending);assert(await p.evaluate(()=>run.combatants.length>0&&mode==='story'))}
assert.deepEqual(errors,[]);console.log('PASS',kind);await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
