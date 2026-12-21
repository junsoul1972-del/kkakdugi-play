const {chromium,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
for(const kind of ['pc','mobile']){
const p=await b.newPage(kind==='mobile'?{...devices['Pixel 7'],viewport:{width:932,height:430},deviceScaleFactor:1}:{viewport:{width:1200,height:720}});
const errors=[];p.setDefaultTimeout(18000);
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack)});
p.on('console',e=>{if(/Shader Error|GL_INVALID/.test(e.text()))errors.push(e.text())});
await p.addInitScript(kind=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);if(kind==='cpu'){const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:ctx.call(this,t,...a)}}},kind);
await p.route('https://capture.test/**',r=>r.fulfill({path:'eclipse-front/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.route('**/match',r=>{errors.push('unexpected relay');r.abort()});
await p.goto('https://capture.test/');
const click=async sel=>p.locator(sel)[kind==='mobile'?'tap':'click']();
await p.evaluate(()=>localStorage.setItem("eclipse-front-save-v1",JSON.stringify({coins:817,xp:160,weapon:2,muted:true})));
await p.reload();await click("#deploy");
assert.equal(await p.evaluate(()=>profile.coins),817);
for(let i=0;i<3;i++){
 const job=kind==='mobile'?[3,1,2][i]:[2,3,1][i];
 await click('[data-job="'+job+'"]');
 await click('[data-path="'+(kind==='pc'?0:1)+'"]');
 if(!i)await click('[data-grow="0"]');
 if(false){let data=(await p.screenshot({type:'jpeg',quality:86})).toString('base64');for(let k=0;k<data.length;k+=6200)console.log('SHOT '+data.slice(k,k+6200))}
 await click('#journey');await click('[data-sector="'+i+'"]:not([data-elite])');
 await click('[data-route="'+(kind==='mobile'?2:1)+'"]');
 await p.locator('#loading').waitFor({state:'hidden'});
 if(kind==='pc')await click('#ready');
 assert.equal(await p.evaluate(()=>run.objective.kind),kind==='mobile'?'destroy':'recover');
 for(let w=0;w<3;w++){
 await p.evaluate(()=>{const e=run.combatants[0];e.x=run.player.x;e.z=run.player.z-3;updateHud()});
 if(kind==='pc')await p.keyboard.press('q');else await click('[data-act="pulse"]');
 const res=await p.evaluate(()=>{
 step(.016);const hit=run.combatants.length===0||run.combatants.some(e=>e.hp<e.max)||run.kills>0;
 if(!hit||!run.hero.casts||run.hero.glyphs[0]?.id!==spec())throw Error('skill '+profile.job);
 for(const e of run.combatants)damage(e,e.hp);
 for(const n of run.objective.nodes)completeNode(n);
 for(let n=0;n<180&&screen==='play';n++)step(1/60,false);
 return [screen,run.hero.casts]});
 assert.deepEqual(res,['upgrade',w+1]);
 await click('[data-loot="'+(2*w+(kind==='mobile'?1:2))+'"]');
 }
 await p.evaluate(()=>{const e=run.boss;for(let n=0;n<150&&e.arrival;n++)step(1/60,false);
 updateHud();renderFrame();
 if($("radar").getBoundingClientRect().top<$("spirit").getBoundingClientRect().bottom)throw Error('overlap');
 if(run.hero.spirit!==100)throw Error('charge');});
 if(false){let data=(await p.screenshot({type:'jpeg',quality:88})).toString('base64');for(let k=0;k<data.length;k+=6200)console.log('SHOT '+data.slice(k,k+6200))}
 if(kind==='pc')await p.keyboard.press('e');else await click('#spirit');
 const result=await p.evaluate(()=>{
 const e=run.boss;if($('artFlash').hidden||!run.hero.glyphs.some(f=>f.ultimate&&f.id===spec())||e.hp===e.max||run.hero.spirit!==0)throw Error('awakening');
 const after=e.hp;for(let n=0;n<150&&e.arrival;n++)step(1/60,false);
 run.player.x=e.x;run.player.z=e.z+5;pulse();step(.016);
 if(e.hp===after)throw Error('boss skill');
 const h=run.hero,p=run.player;
 if(!h.altar||h.altar.phase!==1)throw Error('missing shrine');console.log('PASS initial shrine',profile.job,e.phase,h.pendingPhase);
 if(run.index===1){e.hp=.32*e.max;step(.016);step(.016);if(h.pendingPhase!==2)throw Error("queue")}
 p.x=h.altar.x;p.z=h.altar.z;step(.016);
 if(h.seals!==1)throw Error('walk');
 if(run.index!==1)e.hp=e.max*.60;step(.016);step(.016);
 if(!h.altar||h.altar.phase!==2)throw Error('phase2');
 p.x=h.altar.x;p.z=h.altar.z;p.dash=0;dash();step(.016);
 if(h.seals!==2)throw Error('dash');
 e.hp=e.max*.30;step(.016);p.dashTime=0;
 if(!h.altar||h.altar.phase!==3)throw Error('phase3');
 p.x=h.altar.x;p.z=h.altar.z;
 for(let n=0;n<65;n++)step(1/60,false);
 if(h.seals!==3||h.altar)throw Error('hold');
 damage(e,e.hp);
 for(let n=0;n<90&&screen==='play';n++)step(1/60,false);
 return [screen,profile.cleared,profile.history[run.index],profile.inventory.filter(Boolean).length]});
 assert.deepEqual(result,['result',i+1,kind==='mobile'?2:1,3]);console.log('PASS',kind,job,result);
 await p.reload();assert.equal(await p.evaluate(()=>profile.sky.filter(Boolean).length),i+1);assert.equal(await p.evaluate(()=>profile.paths[profile.job-1]),kind==='pc'?0:1);assert.equal(await p.evaluate(()=>profile.job),job);await click('#hero');
 if(i===2){assert.equal(await p.evaluate(()=>profile.inventory.reduce((a,b)=>a+b,0)),9);await click("#refund");assert.equal(await p.evaluate(()=>profile.ranks[0]),0);}
}
for(let i=0;i<3;i++){
 await p.reload();await click('#vault');await click('[data-vault="'+i+'"]');
 await p.locator('#loading').waitFor({state:'hidden'});if(kind==='pc')await click('#ready');
 for(let w=0;w<2;w++){
  await p.evaluate(()=>{if(!run.vault)throw Error('not dungeon');run.curseTime=0;step(.016);if(!run.hazards.length)throw Error('curse');for(const e of run.combatants)damage(e,e.hp);for(let n=0;n<180&&screen==='play';n++)step(1/60,false)});
  await click('[data-blessing="armor"]');
 }
 await p.evaluate(()=>{const e=run.boss;for(let n=0;n<150&&e.arrival;n++)step(1/60,false);
 e.riteTime=0;step(.016);if(!e.cast)throw Error('cast');
 run.player.x=0;run.player.z=2;input.yaw=0;input.pitch=.046;poseCamera(0);updateHud();renderFrame()});
 if(kind==='pc'&&i===2){let data=(await p.screenshot({type:'jpeg',quality:89})).toString('base64');for(let k=0;k<data.length;k+=6200)console.log('SHOT '+data.slice(k,k+6200))}
 await p.evaluate(()=>{const e=run.boss;
 if(run.index===1){for(let n=0;n<3;n++)interruptBoss(e,1)}else pulse();
 if(e.cast||e.stun<=0)throw Error("interrupt");
 e.stun=0;e.riteTime=0;step(.016);e.cast.left=.001;step(.016);if(!run.hazards.length)throw Error("rite effect");
 damage(e,e.hp);for(let n=0;n<90&&screen==='play';n++)step(1/60,false)});
 await click('#vaultBack');await p.reload();
 const gear=await p.evaluate(i=>[profile.raids[i],profile.runs[i],profile.cleared,profile.dust],i);
 if(gear[0]<2||gear[1]!==1||gear[2]!==3||gear[3]<2)throw Error('gear '+gear);
 console.log('PASS dungeon',kind,i,gear);
}
await p.evaluate(()=>{profile.raids[0]=2;profile.dust=12;save()});await click('#vault');await click('[data-temper="0"]');await p.reload();assert.deepEqual(await p.evaluate(()=>[profile.raids[0],profile.dust]),[3,0]);
await click('#extra');await click('#rush');await p.locator('#loading').waitFor({state:'hidden'});
assert.ok(await p.evaluate(()=>!!run.boss&&!run.hero));await p.reload();
await click('#versus');await click('#practice');assert.ok(await p.evaluate(()=>!!duel.practice&&!run.hero));
await p.evaluate(()=>localStorage.removeItem('eclipse-front-save-v1'));await p.reload();await click('#vault');await click('[data-vault="0"]');await click('[data-job="2"]');await click('#journey');await p.locator('#loading').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>run.vault),true);
assert.deepEqual(errors,[]);console.log('PASS',kind,'rush practice');await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error('ERROR',e);process.exitCode=1})
