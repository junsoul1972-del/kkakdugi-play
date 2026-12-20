const fs=require("fs"),{chromium,devices}=require("playwright");
(async()=>{
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({...devices['Pixel 7'],viewport:{width:932,height:430},deviceScaleFactor:1});
await p.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)});
p.on("pageerror",e=>console.error(e));
await p.route("https://capture.test/**",r=>r.fulfill({path:"eclipse-front/"+(new URL(r.request().url()).pathname.split('/').at(-1)||"index.html")}));
await p.goto("https://capture.test/");
await p.locator("#deploy").tap(); await p.getByRole("button",{name:"진입",exact:true}).tap();await p.locator("#loading").waitFor({state:'hidden'});
for(const name of ['field','boss']){
await p.evaluate(name=>{
profile.muted=true;
if(name==='boss'){
profile.cleared=3;start(2);for(let i=0;i<3;i++){for(const e of run.combatants)actorLayer.remove(e.g);advance();}
stepBossArrival(run.boss,3);run.boss.hp=run.boss.max*.30;
run.player.x=1;run.player.z=4;input.pitch=.15;input.yaw=-.09;
for(let i=0;i<12;i++)bossStep(1/60);
}else{for(let i=0;i<10;i++)step(1/60);}
poseCamera(0);updateHud(); renderFrame();
},name);
await p.waitForTimeout(250);
const data=(await p.screenshot({type:'jpeg',quality:88})).toString('base64');
for(let i=0;i<data.length;i+=6500)console.log('CAP_'+name+' '+data.slice(i,i+6500));
}
}finally{await browser.close()}
})()
