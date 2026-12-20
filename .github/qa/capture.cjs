const assert=require('node:assert/strict'),{chromium,devices}=require('playwright');
(async()=>{
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const mobile of [true,false]){
 const p=await browser.newPage(mobile?{...devices['Pixel 7'],viewport:{width:932,height:430},deviceScaleFactor:1}:{viewport:{width:1280,height:720}});
 const errors=[];
 p.on("pageerror",e=>{console.log("ERROR "+e);errors.push(String(e))});
 p.on('console',m=>{if(/Shader Error|GL_INVALID/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)});
 await p.route("https://capture.test/**",r=>r.fulfill({path:"eclipse-front/"+(new URL(r.request().url()).pathname.split('/').at(-1)||"index.html")}));
 await p.goto("https://capture.test/");
 const click=mobile?'tap':'click';
 await p.locator("#deploy")[click](); await p.locator('[data-sector="0"]').first()[click]();await p.locator("#loading").waitFor({state:'hidden'});
 if(!mobile){await p.locator("#ready").click();await p.mouse.move(640,360)}
 const advance=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)step(1/60);updateHud();renderFrame();return [camera.fov,viewCamera.fov,run.player.mag.slice(),input.ads,run.zoomed]},n);
 const snap=async name=>{await p.waitForTimeout(220);const b=(await p.screenshot({type:'jpeg',quality:90})).toString('base64');for(let i=0;i<b.length;i+=6500)console.log('CAP_'+name+' '+b.slice(i,i+6500))};
 for(const slot of [0,1]){
   await p.evaluate(slot=>{profile.muted=true;input.auto=false;swap(slot);input.yaw=-.12;input.pitch=-.045},slot);
   if(mobile)await p.locator('#touch-aim').tap();else await p.mouse.down({button:'right'});
   let a=await advance(24);console.log('OPTICS '+JSON.stringify([mobile,slot,a]));
   assert.equal(a[4],slot+1);assert(Math.abs(Math.tan(67*Math.PI/360)/Math.tan(a[0]*Math.PI/360)-(slot?1.5:2.5))<.005);
   await snap((mobile?'phone':'pc')+(slot?'P':'R'));
   if(mobile)await p.locator("#touch-fire").tap();else await p.mouse.click(640,360);
   const b=await advance(2);assert(b[2][slot]<a[2][slot]&&b[3]);
   await p.evaluate(()=>reload());const c=await advance(16);assert.equal(c[4],0);
   const d=await advance(150);assert.equal(d[4],slot+1);
   if(mobile)await p.locator('#touch-aim').tap();else await p.mouse.up({button:'right'});
   const e=await advance(24);console.log("OPTICS OUT "+JSON.stringify(e));assert(!e[3]&&e[0]===67&&e[1]===55);
 }
 if(mobile){
   for(const name of ['field','boss','guard']){
    await p.evaluate(name=>{
      profile.cleared=3;start(name==='boss'?2:0);input.auto=false;
      if(name==='boss'){
        for(let i=0;i<3;i++){for(const e of run.combatants)actorLayer.remove(e.g);advance();}
        stepBossArrival(run.boss,3);run.boss.hp=run.boss.max*.30;
        run.player.x=1;run.player.z=4;input.pitch=.15;input.yaw=-.09;
        for(let i=0;i<12;i++)bossStep(1/60);
      }else if(name==='guard'){
        for(const e of run.combatants)actorLayer.remove(e.g);
        run.combatants=['shield','runner','sniper'].map((type,i)=>{const g=ordinaryModel(type),x=3.8+(i-1)*2,z=4.7;g.position.set(x,0,z);return {g,x,z,type,hp:10,max:10}});
        input.yaw=0;input.pitch=-.13;
      }else{input.yaw=-.24;input.pitch=.025;}
      poseCamera(0);updateHud();renderFrame();
    },name);await snap(name)
   }
   await p.setViewportSize({width:412,height:839});await p.evaluate(()=>{resize();start(0);input.auto=true});
   await p.locator('#touch-aim').tap();let a=await advance(32);assert(a[2][0]<26&&a[3]);await snap("portrait");
 }
 assert.deepEqual(errors,[]);console.log("PASS "+mobile);await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
