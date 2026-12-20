const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium,devices}=require('playwright');
const url='https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/';
const code=file=>execFileSync('git',['show','2fcaa7f:eclipse-front/'+file],{maxBuffer:1048576});
async function cold(fresh) {
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({...devices['Pixel 7'],viewport:{width:932,height:430}});const errors=[];
  p.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text()))errors.push(m.text())});p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    let pressed=0,opened=0;
    document.addEventListener("click",event=>{
      if(event.target.closest("[data-sector]"))pressed=performance.now();
    },true);
    window.addEventListener("DOMContentLoaded",()=>{
      const loader=document.getElementById("loading");
      new MutationObserver(()=>{ if(pressed&&loader.hidden&&!opened)opened=performance.now(); }).observe(loader,{attributes:true,attributeFilter:["hidden"]});
    });
    const original=requestAnimationFrame.bind(window), windows=[];
    let last=0,readyAt=0,spikes=[],cpu=0,prior=0;
    window.measureFirst=new Promise(resolve=>{
      window.requestAnimationFrame=callback=>original(now=>{
        const play=callback.name==="frame" && !entryPending && screen==="play";
        const begin=performance.now();callback(now);if(play){prior=cpu;cpu=Math.round(performance.now()-begin);}
        if(!play)return;
        if(last){windows.push(now-last);if(now-last>=40)spikes.push([windows.length,Math.round(now-last),run.player.mag[0],run.kills,run.bullets.length,prior,cpu,run.sparks.length,mobileRatio]);}
        else readyAt=now;
        last=now;
        if(windows.length===90){
          const stats=list=>{
            const sorted=list.slice().sort((a,b)=>a-b);
            return {p50:sorted[Math.ceil(sorted.length*.5)-1],p95:sorted[Math.ceil(sorted.length*.95)-1],long:list.filter(n=>n>=100).length,count:list.length,max:sorted.at(-1)};
          };
          resolve({spikes,tap:Math.round(opened-pressed),nav:Math.round(opened),first:stats(windows.slice(0,39)),all:stats(windows),duration:now-readyAt,hp:run.player.hp,ammo:run.player.mag[0],kills:run.kills,ratio:renderer.getPixelRatio()});
        }
      });
    });
  });
  await p.route(/\/(cover|guardian)\.(png|jpg)$/,route=>route.fulfill({path:"eclipse-front/"+new URL(route.request().url()).pathname.split("/").at(-1)}));
  await p.route(/\/eclipse-front\/(?:game\.js|style\.css)?(?:\?.*)?$/,async route=>{
    const name=new URL(route.request().url()).pathname.split('/').at(-1)||'index.html';
    const type=name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'application/javascript';
    await route.fulfill({status:200,contentType:type+'; charset=utf-8',body:fresh?fs.readFileSync('eclipse-front/'+name):code(name)});
  });
  const opened=Date.now();assert.equal((await p.goto(url)).status(),200);
  await p.locator('#deploy').tap();
  const start=Date.now();
  await p.getByRole('button',{name:'진입',exact:true}).tap();
  await p.locator('#touch-fire').waitFor({state:'visible'});
  await p.locator('#loading').waitFor({state:'hidden'});
  const load=Date.now()-start;
  const result=await p.evaluate(()=>measureFirst);
  assert.ok(result.kills>0&&result.tap>0&&result.nav>=result.tap);
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("eclipse-front-save-v1")||"{}").xp>=18);
  if(fresh){
    const audioStats=await p.evaluate(async()=>{
      const fire=document.querySelector("#touch-fire").getBoundingClientRect(); const skills=document.querySelector(".touch-actions").getBoundingClientRect(); if(fire.right>skills.left)throw Error("fire overlap");pause();
      if(audio.state!=="running")throw Error(audio.state);
      const analyser=audio.createAnalyser();
      analyser.fftSize=4096;weaponBus.connect(analyser);
      const peaks=[];
      for(const slot of [0,1]){
        await new Promise(r=>setTimeout(r,320));
        gunshot(slot);
        await new Promise(r=>setTimeout(r,80));
        const data=new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(data);
        peaks.push(Math.max(...data.map(Math.abs)));
      }
      return {bank:shotBank?.duration,peaks,gl:renderer.getContext().getContextAttributes().desynchronized,radar:document.getElementById("radar").getContext("2d").getContextAttributes().willReadFrequently};
    });
    console.log('SOUND '+JSON.stringify(audioStats));
    assert.ok(audioStats.bank>=1.19);assert.ok(audioStats.peaks.every(n=>n>.002));
  }
  assert.deepEqual(errors,[]);
  console.log((fresh?'COLD_NEW ':'COLD_PREVIOUS ')+JSON.stringify({load,total:start+load-opened,...result}));
 }finally{await browser.close();}
}
(async()=>{for(let i=0;i<4;i++){await cold(i%2===1);await cold(i%2===0);}})().catch(e=>{console.error(e);process.exitCode=1;});
