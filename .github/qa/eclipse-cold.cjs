const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium,devices}=require('playwright');
const url='https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/';
const code=file=>execFileSync('git',['show','6455a05:eclipse-front/'+file],{maxBuffer:1048576});
async function cold(fresh) {
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({...devices['Pixel 7']});const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const original=requestAnimationFrame.bind(window), queue=[];
    window.requestAnimationFrame=callback=>{queue.push(callback);return queue.length;};
    window.measureFirst=async()=>{
      const windows=[];
      let last=0,hpAt=0,drawAt=0;
      const start=performance.now();
      for(let i=0;i<42;i++){
        await new Promise(resolve=>original(now=>{
          const callbacks=queue.splice(0);
          for(const callback of callbacks)callback(now);
          if(i>2&&last)windows.push(now-last);
          last=now; resolve();
        }));
      }
      drawAt=performance.now()-start;
      hpAt=run.player.hp;
      const sorted=windows.slice().sort((a,b)=>a-b);
      return {p50:sorted[Math.ceil(sorted.length*.5)-1],p95:sorted[Math.ceil(sorted.length*.95)-1],long:windows.filter(n=>n>=100).length,count:windows.length,duration:drawAt,hp:hpAt,ammo:run.player.mag[0],ratio:renderer.getPixelRatio()};
    };
  });
  await p.route(/\/eclipse-front\/(?:game\.js|style\.css)?(?:\?.*)?$/,async route=>{
    const name=new URL(route.request().url()).pathname.split('/').at(-1)||'index.html';
    const type=name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'application/javascript';
    await route.fulfill({status:200,contentType:type+'; charset=utf-8',body:fresh?fs.readFileSync('eclipse-front/'+name):code(name)});
  });
  assert.equal((await p.goto(url)).status(),200);
  await p.locator('#deploy').tap();
  const start=Date.now();
  await p.getByRole('button',{name:'진입',exact:true}).tap();
  await p.locator('#touch-fire').waitFor({state:'visible'});
  await p.locator('#loading').waitFor({state:'hidden'});
  const load=Date.now()-start;
  const result=await p.evaluate(()=>measureFirst());
  assert.deepEqual(errors,[]);
  console.log((fresh?'COLD_NEW ':'COLD_PREVIOUS ')+JSON.stringify({load,...result}));
 }finally{await browser.close();}
}
(async()=>{await cold(false);await cold(true);})().catch(e=>{console.error(e);process.exitCode=1;});

