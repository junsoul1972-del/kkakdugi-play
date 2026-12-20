const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium,devices}=require('playwright');
const url='https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/';
const code=file=>execFileSync('git',['show','039ca2d:eclipse-front/'+file],{maxBuffer:1048576});
async function cold(fresh) {
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({...devices['Pixel 7']});const errors=[];
  p.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text()))errors.push(m.text())});p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const original=requestAnimationFrame.bind(window), windows=[];
    let last=0,readyAt=0,spikes=[],cpu=0,prior=0;
    window.measureFirst=new Promise(resolve=>{
      window.requestAnimationFrame=callback=>original(now=>{
        const play=callback.name==="frame" && !entryPending && screen==="play";
        const begin=performance.now();callback(now);if(play){prior=cpu;cpu=Math.round(performance.now()-begin);}
        if(!play)return;performance.mark("gameframe"+(last?windows.length+1:0));
        if(last){windows.push(now-last);if(now-last>=95)spikes.push([windows.length,Math.round(now-last),run.player.mag[0],run.kills,run.bullets.length,prior,cpu,run.sparks.length,mobileRatio]);}
        else readyAt=now;
        last=now;
        if(windows.length===90){
          const stats=list=>{
            const sorted=list.slice().sort((a,b)=>a-b);
            return {p50:sorted[Math.ceil(sorted.length*.5)-1],p95:sorted[Math.ceil(sorted.length*.95)-1],long:list.filter(n=>n>=100).length,count:list.length,max:sorted.at(-1)};
          };
          resolve({spikes,first:stats(windows.slice(0,39)),all:stats(windows),duration:now-readyAt,hp:run.player.hp,ammo:run.player.mag[0],kills:run.kills,ratio:renderer.getPixelRatio()});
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
  const cd=await p.context().newCDPSession(p);
  const events=[];
  cd.on('Tracing.dataCollected',({value})=>events.push(...value));
  await cd.send("Tracing.start",{categories:'devtools.timeline,blink.user_timing,gpu,viz,cc,renderer.scheduler,toplevel,disabled-by-default-gpu.service',options:'record-continuously'});
  const opened=Date.now();assert.equal((await p.goto(url)).status(),200);
  await p.locator('#deploy').tap();
  const start=Date.now();
  await p.getByRole('button',{name:'진입',exact:true}).tap();
  await p.locator('#touch-fire').waitFor({state:'visible'});
  await p.locator('#loading').waitFor({state:'hidden'});
  const load=Date.now()-start;
  const result=await p.evaluate(()=>measureFirst);
  const done=new Promise(r=>cd.once('Tracing.tracingComplete',r));await cd.send("Tracing.end");await done;
  const names=new Map(events.filter(e=>e.name==="thread_name").map(e=>[e.tid,e.args.name]));
  const frames=events.filter(e=>/^gameframe[0-9]+$/.test(e.name)).sort((a,b)=>a.ts-b.ts).slice(0,91);
  const gaps=frames.slice(1).map((e,i)=>({start:frames[i].ts,end:e.ts,n:i+1,d:e.ts-frames[i].ts})).sort((a,b)=>b.d-a.d);
  for(const g of gaps.slice(0,2)){
    const busy=events.filter(e=>e.dur>7500&&e.ts<=g.end&&e.ts+e.dur>=g.start&&e.dur<1e6).sort((a,b)=>b.dur-a.dur);
    const detail=busy.slice(0,20).map(e=>[names.get(e.tid),e.name,Math.round((e.ts-g.start)/1000),Math.round(e.dur/1000),Math.round((e.tdur||0)/1000),e.args?.src_func]);
    console.log('GAP '+JSON.stringify([g.n,Math.round(g.d/1000),detail]));
  }
  assert.ok(result.kills>0);
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("eclipse-front-save-v1")||"{}").xp>=18);
  assert.deepEqual(errors,[]);
  console.log((fresh?'COLD_NEW ':'COLD_PREVIOUS ')+JSON.stringify({load,total:start+load-opened,...result}));
 }finally{await browser.close();}
}
(async()=>{for(let i=0;i<3;i++)await cold(true);})().catch(e=>{console.error(e);process.exitCode=1;});







