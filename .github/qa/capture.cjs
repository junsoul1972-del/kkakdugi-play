const {chromium,devices}=require("playwright-core"),fs=require("fs"),crypto=require("crypto"),assert=require("assert"),cp=require("child_process");
(async()=>{const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{
const k=crypto.generateKeyPairSync("ec",{namedCurve:"prime256v1"}),jwk=key=>JSON.stringify(key.export({format:"jwk"}));
for(const i of [0,1,2,3,4,5]){
const old=i===1||i===4,low=i===2||i===3;
const p=await b.newPage({...devices["Pixel 7"],viewport:{width:932,height:430},deviceScaleFactor:1});
const errors=[];p.on("pageerror",e=>{console.log('ERROR',e.stack);errors.push(e.message)});p.on('console',e=>{if(/Shader Error|GL_INVALID/.test(e.text())){errors.push(e.text());console.log('ERROR',e.text().slice(-400))}});
await p.addInitScript(()=>{const orig=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==="frame"?0:orig(f)});
await p.route("https://capture.test/**",r=>{const name=new URL(r.request().url()).pathname.slice(1)||"index.html";
if(/^(index.html|game.js|style.css)$/.test(name)){let body=old?cp.execFileSync("git",["show","eae00e5:eclipse-front/"+name],{encoding:"utf8"}):fs.readFileSync("eclipse-front/"+name,"utf8");return r.fulfill({body:body.replace(/const issuer=\{[^}]+\}/,"const issuer="+jwk(k.publicKey)),contentType:name==="game.js"?"application/javascript":name==="style.css"?"text/css":"text/html"})}
return r.fulfill({path:"eclipse-front/"+name})});
await p.addInitScript(low=>localStorage.setItem("eclipse-front-save-v1",JSON.stringify({muted:true,economy:low})),low);
await p.goto("https://capture.test/");
console.log("PASS metrics",i,await p.evaluate(old=>{
profile.muted=true;
lobby={id:0,host:true,size:5,teams:Array.from({length:10},(_,id)=>({id,team:id%2}))};
startTeam();clearInterval(duel.pump);duel.locked=0;
const gl=renderer.getContext(),buf=new Uint8Array(4);
renderer.info.autoReset=false;
let calls=0,tris=0,ms=[];
for(let i=0;i<24;i++){
 input.yaw=-.3+(i%10)*.018;poseCamera(1/60);renderer.info.reset();
 const t=performance.now();renderFrame();gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 if(i>=4){ms.push(performance.now()-t);calls+=renderer.info.render.calls;tris+=renderer.info.render.triangles}
}
if(!old&&!run.squad?.length)throw Error("no batches");
return [calls,tris,ms.reduce((a,b)=>a+b,0)/20,ms.sort((a,b)=>a-b)[10],mobileRatio,gl.getContextAttributes().antialias];
},old));
assert.deepEqual(errors,[]);if(i!==5){await p.close();continue}
await p.reload();const click=s=>p.locator(s).tap();
await click("#gifts");await click("#adminPanel summary");assert(!await p.locator('#inkEquip').isVisible());
await p.setInputFiles("#adminKey",{name:"test.json",mimeType:"application/json",buffer:Buffer.from(jwk(k.privateKey))});
await click("#enablePvp");await click("#inkEquip");
await p.evaluate(()=>{profile.job=1;profile.muted=true;start(0);updateHud();poseCamera(.016);renderFrame()});
const data=(await p.screenshot({type:"jpeg",quality:85})).toString('base64');for(let j=0;j<data.length;j+=6200)console.log("SHOT "+data.slice(j,j+6200));
await click("#spirit");await p.evaluate(()=>{
 if(!armOn()||!run.domain)throw Error("domain");
 const e=run.combatants[0];step(.016);if(e.hp===e.max)throw Error("damage");
 run.player.shot=0;fire({direction:aimVector(0,0)});if(run.player.shot!==.33)throw Error("cut");
 swap(1);poseCamera(.01);if(!held.visible||run.arm.root.visible)throw Error("swap");
 enterHome("");practiceTeam(5);if(run.arm||!held.visible)throw Error("leak");renderFrame()
});assert.deepEqual(errors,[]);console.log("PASS arm");await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error('ERROR',e);process.exitCode=1})
