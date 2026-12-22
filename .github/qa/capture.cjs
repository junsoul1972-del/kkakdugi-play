const {chromium,devices}=require("playwright-core"),fs=require("fs"),crypto=require("crypto"),assert=require("assert");
(async()=>{
 const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
 for(const mobile of [false,true]){
 const p=await b.newPage(mobile?{...devices["Pixel 7"],viewport:{width:932,height:430}}:{viewport:{width:1280,height:800}});
 const errors=[];p.on("pageerror",e=>{console.error(e);errors.push(e.message)});
 const pair=()=>crypto.generateKeyPairSync("ec",{namedCurve:"prime256v1"}),k=pair(),jwk=key=>JSON.stringify(key.export({format:"jwk"}));
 const js=fs.readFileSync("eclipse-front/game.js","utf8").replace(/const issuer=\{[^}]+\}/,"const issuer="+jwk(k.publicKey));
 await p.route("https://capture.test/**",r=>{const name=new URL(r.request().url()).pathname.slice(1)||"index.html";return r.fulfill(name==="game.js"?{body:js,contentType:"application/javascript"}:{path:"eclipse-front/"+name})});
 await p.goto("https://capture.test/");
 p.setDefaultTimeout(9000);
 const click=s=>p.locator(s)[mobile?"tap":"click"]();
 await click("#gifts");await click("#adminPanel summary");
 for(const key of [pair().privateKey,k.privateKey]){
 await p.setInputFiles("#adminKey",{name:"test.json",mimeType:"application/json",buffer:Buffer.from(jwk(key))});
 await click("#enablePvp");await p.waitForFunction(()=>!$("enablePvp").disabled);
 assert.equal(await p.evaluate(()=>pvpAccess.allowed),key===k.privateKey);
 }
 for(let i=0;i<3;i++){
 await click('[data-speed="'+i+'"]');
 console.log("PASS",mobile,i,await p.evaluate(i=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 check(tracking===i,"preset");
 const results=[];
 for(const fps of [30,60,120]){
 const dt=1/fps,u={id:1,x:4.8,z:-3,hp:100,life:1,team:1};
 const e={...u,g:{visible:true,position:new T.Vector3(u.x,0,u.z)}};
 duel={team:0,alive:true,locked:0,users:[null,u]};
 run={index:0,player:{x:4,z:7,hp:100,slot:0,dashTime:0,adsBlend:0},combatants:[e]};
 Object.assign(input,{auto:true,yaw:0,pitch:0,manualLook:0,shoot:false,tap:0});
 for(let t=0;t<fps;t++)followFocus(dt);
 check(Math.abs(input.yaw-Math.atan2(.8,10))<.005,"settle "+input.yaw);
 for(let t=1;t<=fps;t++){
 u.x=e.g.position.x=4.8-t*3/fps;
 const y=input.yaw;followFocus(dt);check(Math.abs(y-input.yaw)<1.3*dt,"speed");
 }
 check(Math.abs(input.yaw-Math.atan2(-2.2,10))<.053,"strafe "+input.yaw);
 results.push(input.yaw.toFixed(3));
 look(1,0,.0023);const y=input.yaw;followFocus(dt);check(!duel.focus&&input.yaw===y,"manual");
 input.manualLook=0;run.player.x=u.x=e.g.position.x=-7;u.z=e.g.position.z=-6;input.yaw=0;followFocus(dt);check(!duel.focus,"cover");
 run.player.x=u.x=e.g.position.x=4;e.team=0;followFocus(dt);check(!duel.focus,"team");
 e.team=1;followFocus(dt);check(duel.focus,"acquire");
 const angle=n=>input.yaw=n*Math.PI/180;
 angle(8);followFocus(dt);check(duel.focus,"retain");
 angle(10);followFocus(dt);check(!duel.focus&&input.auto,"release");
 angle(7);followFocus(dt);check(!duel.focus,"gap");
 angle(4);followFocus(dt);check(duel.focus,"return");
 const other={...u,id:2,x:4+13*Math.tan(input.yaw)};
 duel.users.push(other);run.combatants.push({...other,g:{visible:true,position:new T.Vector3(other.x,0,other.z)}});
 followFocus(dt);check(duel.focus.id===2&&duel.focus.yawRate===0,"new target");
 run.combatants.pop();angle(0);followFocus(dt);
 u.hp=0;followFocus(dt);check(!duel.focus&&!input.shoot&&!input.tap,"death");
 u.hp=100;duel.practice=true;followFocus(dt);check(!duel.focus,"practice");
 duel=null;input.pitch=0;e.x=4;e.z=-3;
 angle(8);check(aimPoint().lock,"solo acquire");
 angle(13);check(aimPoint().lock,"solo retain");
 angle(16);check(!aimPoint().lock&&input.auto,"solo release");
 angle(11);check(!aimPoint().lock,"solo gap");
 angle(4);check(aimPoint().lock,"solo return");
 look(.5,0,.003);check(!aimPoint().lock,"manual override");input.manualLook=0;
 run.player.adsBlend=1;angle(7);check(!aimPoint().lock,"zoom far");angle(2);check(aimPoint().lock,"zoom near");
 run=null;
 }
 return results;
 },i));
 }
 await click("#enablePvp");assert(!await p.evaluate(()=>pvpAccess.allowed));assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
