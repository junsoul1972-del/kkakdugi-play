const {chromium,devices}=require("playwright"),assert=require("node:assert/strict");
const base="https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/",n=Number(process.env.N||1),peers=[],errors=[];
const q=(a,t=.5)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*t)];
const act=async(p,s)=>p.locator(s)[p.phone?'tap':'click']({timeout:10000});
async function make(browser,i){
 const phone=(n+i)%2===1;
 const p=await browser.newPage({...phone?devices["Pixel 7"]:{},viewport:phone?{width:844,height:390}:{width:960,height:540},deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write']});
 peers[i]=p;p.phone=phone;p.setDefaultTimeout(19000);
 p.on('pageerror',e=>{errors.push(e.message);console.log("ERROR",i,e.message.slice(0,150))});
 p.on('response',r=>{if(r.url().includes('/match')&&!r.ok())console.log('ERROR status',r.status())});
 p.on('requestfailed',r=>{if(r.url().endsWith('/match'))console.log("ERROR relay",r.failure()?.errorText)});
 p.on('console',m=>{if(/CORS|Shader Error|GL_INVALID/.test(m.text()))console.log('ERROR',m.text().split('#')[0].slice(0,140))});
 await p.addInitScript(()=>{
 window.times=[];const f=window.fetch;window.fetch=async(...a)=>{let t=performance.now();const r=await f(...a);if(String(a[0]).endsWith('/match'))times.push(Math.round(performance.now()-t));return r};
 });
 if(!process.env.LIVE)await p.route(base+'**',r=>r.fulfill({path:'eclipse-front/'+(new URL(r.request().url()).pathname.split('/').at(-1)||'index.html')}));
 return p;
}
async function test(b){
 const pages=await Promise.all(Array.from({length:n*2},(_,i)=>make(b,i))),host=pages[0];
 await host.goto(base);await act(host,'#versus');await act(host,'[data-size="'+n+'"]');await act(host,'#host');await host.locator("#invite").waitFor();
 await act(host,'#invite');await host.waitForFunction(()=>document.querySelector('#invite')?.textContent.includes('완료'));
 const url=await host.evaluate(()=>navigator.clipboard.readText());
 assert(url.startsWith(locationSafe())&&/#room=[A-Z2-9]{6}$/.test(url));
 function locationSafe(){return base}
 await Promise.all(pages.slice(1).map(async p=>{
 await p.goto(url);assert.equal(await p.inputValue('#room'),url.split('=')[2]);await act(p,'#join');await p.locator('#invite').waitFor();
 }));
 await host.waitForFunction(()=>document.querySelector('#battle')?.disabled===false);
 console.log("ROOM",n,host.phone);
 await act(host,'#battle');
 await Promise.all(pages.map(p=>p.waitForFunction(()=>typeof duel!=="undefined"&&duel?.alive&&!duel.locked,null,{timeout:55000})));
 console.log("START",n);
 const roster=await Promise.all(pages.map(p=>p.evaluate(()=>[duel.id,duel.team,duel.users.length,!!renderer.ctx])));
 console.log("ROSTER",JSON.stringify(roster));assert.equal(new Set(roster.map(r=>r[0])).size,n*2);
 const guest=pages[1];const id=roster[1][0];let t=Date.now();
 await guest.evaluate(()=>{input.stickX=.76});
 await host.waitForFunction(i=>Math.abs(duel.users[i].x-duel.users[i].spawn.x)>.25,id);
 await guest.evaluate(()=>{input.stickX=0});
 console.log("MOVE",n,Date.now()-t);
 const stats=(await Promise.all(pages.map(p=>p.evaluate(()=>times)))).flat();
 console.log("PASS",n,'RTT',q(stats),q(stats,.95),stats.length);assert.deepEqual(errors,[]);
}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{await test(b)}catch(e){console.log('ERROR',e.message.split('https')[0].slice(0,260),e.stack.split('\n').filter(x=>x.includes('capture.cjs:')).at(-1));for(let p of peers.filter(Boolean))console.log('DIAG',await p.evaluate(()=>[document.querySelector('#net')?.innerText,typeof screen==='string'?screen:'',typeof duel!=='undefined'&&duel?.score,document.querySelector('#modal-title')?.textContent,window.times?.slice(-3)]).catch(()=>null));process.exitCode=1}
finally{await Promise.allSettled(peers.map(p=>p.evaluate(()=>{if(typeof lobby!=='undefined'&&lobby)closeRelay(lobby)})));await new Promise(r=>setTimeout(r,500));await b.close()}})();
