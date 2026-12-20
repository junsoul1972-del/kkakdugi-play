const assert = require('node:assert/strict');
const fs = require('node:fs');
const oldGame=require('node:child_process').execFileSync('git',['show','0d530ef:eclipse-front/game.js'],{maxBuffer:1024*1024});
const {execFileSync}=require('node:child_process');

const { chromium, devices } = require('playwright');
const address = 'https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/';

async function benchmark(browser, candidate) {
  const context = await browser.newContext({ ...devices['Pixel 7'] });
  try {
    await context.addInitScript(() => {
      window.qaFrame = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => fn.name==="frame"?0:qaFrame(fn);
    });
    const page = await context.newPage();
    const issues=[];page.on('pageerror',e=>issues.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text()))issues.push(m.text())});
    await page.route(/\/(cover|guardian)\.(png|jpg)$/,route=>route.fulfill({path:"eclipse-front/"+new URL(route.request().url()).pathname.split("/").at(-1)}));
    if(candidate) await page.route(/\/eclipse-front\/(?:game\.js|style\.css)?(?:\?.*)?$/, async route => {
      const file=new URL(route.request().url()).pathname.split('/').at(-1)||'index.html'; const type=file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/javascript'; await route.fulfill({status:200,contentType:type+'; charset=utf-8',body:fs.readFileSync('eclipse-front/'+file)});
    });
    if(!candidate) await page.route(/\/eclipse-front\/game\.js/,route=>route.fulfill({status:200,contentType:'application/javascript',body:oldGame}));
    assert.equal((await page.goto(address)).status(),200);
    await page.locator('#forge').tap();
    await page.getByRole('button',{name:'돌아가기',exact:true}).tap();
    assert.ok(await page.locator('#forge').isVisible());
    await page.locator('#deploy').tap();
    await page.getByRole('button',{name:'돌아가기',exact:true}).tap();
    await page.locator('#deploy').tap();
    await page.getByRole('button',{name:'진입',exact:true}).tap();
    await page.locator('#touch-fire').waitFor({state:'visible'});
    await page.locator('#loading').waitFor({state:'hidden'});
    assert.equal(await page.locator('#auto').getAttribute('aria-pressed'),'true');
    if(candidate){
      const prepared=await page.evaluate(()=>({ratio:mobileRatio,pistol:weaponRigs.size,guardian:!!run.reserveBoss,visible:run.reserveBoss?.g.parent!==null}));
      assert.ok(prepared.ratio>=1&&prepared.ratio<=1.55&&prepared.pistol>=2&&!prepared.guardian,JSON.stringify(prepared));
      console.log('PREPARED '+JSON.stringify(prepared));
      const deck=await page.evaluate(()=>{
        const batches=arena.userData.mobileBatches;
        const floor=batches.find(b=>b.faces.length===6);
        const gl=renderer.getContext();
        renderFrame();
        const w=gl.drawingBufferWidth,h=Math.floor(gl.drawingBufferHeight*.3),pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        let bright=0;
        for(let i=0;i<pixels.length;i+=4)if(pixels[i]+pixels[i+1]+pixels[i+2]>45)bright++;
        return {lit:bright/(w*h),gun:gunRig.solids.map(m=>[m.geometry.drawRange.count,m.geometry.index.count]),tiles:floor?.bounds.length,depth:Array.from(gl.getParameter(gl.DEPTH_RANGE)),glError:gl.getError(),programs:renderer.info.programs.length};
      });
      console.log("DECK "+JSON.stringify(deck));assert.ok(deck.gun.some(([n,total])=>n<total));assert.ok(deck.lit>.65,JSON.stringify(deck));assert.equal(deck.tiles,257);assert.deepEqual(deck.depth,[0,1]);assert.equal(deck.glError,0);
      const culling=await page.evaluate(()=>{
        const orientation=camera.quaternion.clone(),counts=[];
        for(let step=0;step<24;step++){
          camera.rotation.y=step*Math.PI/12;camera.updateMatrixWorld();cullArena();
          const actual=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let total=0,drawn=0;
          for(const {batch,bounds,indices,vertices,faces} of arena.userData.mobileBatches){
            total+=bounds.length;drawn+=batch.geometry.drawRange.count/faces.length;
            let n=0;
            for(let i=0;i<bounds.length;i++){
              if(!arenaFrustum.intersectsSphere(bounds[i].sphere)){ if(actual.intersectsSphere(new T.Sphere(bounds[i].sphere.center,bounds[i].base)))throw Error("visible object missing");continue;}
              const geo=batch.geometry;
              const pt=j=>new T.Vector3().fromBufferAttribute(geo.attributes.position,i*vertices+faces[j]);
              for(let j=0;j<faces.length;j+=6){
                const a=pt(j),b=pt(j+1),c=pt(j+2);
                const plane=new T.Plane().setFromCoplanarPoints(a,b,c);
                if(n*6>=geo.drawRange.count||indices[n]!==i*vertices+j/6*4){
                  if(plane.distanceToPoint(camera.position)>-.0001)throw Error("front face lost");
                  continue;
                }
                if(plane.distanceToPoint(camera.position)<-cullTravel-.002)throw Error("backface retained");
                for(let q=0;q<6;q++){
                  const id=geo.index.array[n*6+q];
                  if(id!==i*vertices+faces[j+q])throw Error("wrong baked face");
                  const point=pt(j+q);
                  if(point.distanceTo(bounds[i].sphere.center)>bounds[i].base+.0001)throw Error("world position");
                  if(!Number.isFinite(geo.attributes.lit.getX(id)+geo.attributes.shade.getY(id)))throw Error("invalid surface");
                }
                n++;
              }
            }
            if(n*6!==batch.geometry.drawRange.count)throw Error("missing geometry");
          }
          counts.push([drawn,total]);
        }
        camera.quaternion.copy(orientation);camera.updateMatrixWorld();renderFrame();
        return counts;
      });
      console.log("CULLING "+JSON.stringify(culling));
      assert.ok(culling.every(([n,total])=>n>0&&n<total));
    }

    if(candidate){
      const touchState=await page.evaluate(()=>({health:run.player.hp,wave:run.wave,charge:run.player.charges}));
      const lossExtension=await page.evaluate(()=>{
        window.testContext=renderer.getContext().getExtension('WEBGL_lose_context');
        if(!testContext)return false;
        testContext.loseContext(); return true;
      });
      assert.ok(lossExtension,'Chromium context-loss extension unavailable');
      await page.getByRole('heading',{name:'3D 화면 복구'}).waitFor({state:'visible'});
      assert.ok(await page.locator('#graphics-resume').isDisabled());
      await page.evaluate(()=>testContext.restoreContext());
      await page.waitForFunction(()=>!document.getElementById('graphics-resume').disabled);
      await page.locator('#graphics-resume').tap();
      assert.deepEqual(await page.evaluate(()=>({health:run.player.hp,wave:run.wave,charge:run.player.charges})),touchState);
      assert.equal(await page.locator('#hud').getAttribute('inert'),null);
      await page.setViewportSize({width:839,height:412});
      assert.ok(await page.evaluate(()=>{
        const visible=id=>{const r=document.getElementById(id).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;};
        return visible('stick')&&visible('touch-fire')&&visible('pause');
      }));
      const viewportCheck=await page.evaluate(()=>{
        resize();
        const gl=renderer.getContext(),world=renderer.domElement;
        const old=mobileRatio;
        const widths=[];
        for(const ratio of [.85,.64,.93,old]){
          mobileRatio=ratio;fitCombatViewport();renderFrame();
          const r=world.getBoundingClientRect(),v=gl.getParameter(gl.VIEWPORT);
          if(Math.abs(r.left)>.05||Math.abs(r.bottom-innerHeight)>.05||
             Math.abs(r.width*v[2]/world.width-innerWidth)>.1||Math.abs(r.height*v[3]/world.height-innerHeight)>.1)
            throw Error("cropped viewport "+JSON.stringify([Array.from(v),r,innerWidth,innerHeight,world.width,world.height]));
          if(v[2]<Math.floor(ratio*innerWidth)||v[3]<Math.floor(ratio*innerHeight))throw Error("lowered pixel count");
          widths.push(world.width);
        }
        return widths;
      });
      assert.equal(new Set(viewportCheck).size,1);
      console.log("VIEWPORT "+JSON.stringify(viewportCheck));
      await page.setViewportSize({width:412,height:839});
      await page.locator('#auto').tap();
      assert.equal(await page.locator('#auto').getAttribute('aria-pressed'),'false');
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('eclipse-front-save-v1')).autoAim),false);
      await page.locator('#auto').tap();
      const bearing=await page.evaluate(()=>{
        advance();
        const node=run.objective.nodes[0];
        input.yaw=Math.atan2(node.x-run.player.x,run.player.z-node.z)+Math.PI;
        poseCamera(0); updateHud();
        const result=[$('bearing').hidden,$('bearing').textContent];
        const blocker={x:0,z:0,g:{rotation:{y:0}}};
        if(!shieldCovers(blocker,{x:0,z:5}) || shieldCovers(blocker,{x:0,z:-5})) throw Error('Shield angle');
        start(0);
        return result;
      });
      assert.equal(bearing[0],false);
      assert.match(bearing[1],/점령.*m/);
      console.log('RECOVERY '+JSON.stringify({webglRestored:true,landscape:true,prefs:true,offscreenGoal:true,shieldAngle:true}));
      const stick=await page.locator('#stick').boundingBox();
      const session=await page.context().newCDPSession(page);
      const point={x:Math.round(stick.x+stick.width*.74),y:Math.round(stick.y+stick.height*.5)};
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      const held=await page.evaluate(()=>stickId!==null&&input.stickX>.2);
      assert.ok(held,'virtual joystick did not respond');
      await page.evaluate(()=>pause());
      assert.ok(await page.evaluate(()=>stickId===null&&input.stickX===0));
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.getByRole('button',{name:'계속',exact:true}).tap();
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      assert.ok(await page.evaluate(()=>stickId!==null&&input.stickX>.2));
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await session.detach();
      const regression=await page.evaluate(()=>{
        profile.muted=true;
        const expected=(show,detail)=>{if(!show)throw Error(detail);};
        const migrated=readProfile({xp:312,credits:540,cleared:2,best:[23,'<img>'],eliteBest:null,distinctions:{0:['완수','완수','<script>'],1:null},armor:99,relic:2,muted:true});
        expected(migrated.xp===312&&migrated.credits===540&&migrated.best[0]===23&&migrated.best[1]===null,'valid save fields lost');
        expected(migrated.distinctions[0].length===1&&migrated.armor===5&&migrated.relic===-1,'broken save fields not sanitized');
        const p=run.player;
        p.x=0;p.z=8;
        shootOrb({x:-2,z:8},Math.PI/2,160,10,0xffa858); bulletStep(.033);
        expected(p.hp===p.maxHp-10,'fast projectile skipped player');
        p.x=-7;p.z=2;
        const hp=p.hp;
        shootOrb({x:-7,z:-5},0,210,12,0xffa858); bulletStep(.04);
        expected(p.hp===hp,'projectile crossed cover');
        const sniper=run.combatants[0];
        const canceled=hazard('disk',p.x,p.z,2,.006,18);canceled.source=sniper;
        damage(sniper,sniper.hp); const afterKill=p.hp;
        hazardStep(.03);
        expected(p.hp===afterKill&&!run.hazards.length,'dead sniper warning still hit');
        const warning=hazard('disk',p.x,p.z,2,.4,18);
        updateCombatFeedback();
        expected(!$('danger').hidden&&$('danger-time').textContent==='0.4초','danger countdown missing');
        shootOrb({x:0,z:-4},0,9,10,0xffa858);
        for(const foe of run.combatants) damage(foe,foe.hp);
        normalStep(.028);
        expected(run.between>0&&!run.hazards.length&&!run.bullets.length,'enemy attack leaked beyond cleared wave');
        showImpact(sniper,24,true); updateCombatFeedback();
        expected($('impact').textContent==='격파 · 24','impact feedback missing');
        swap(1); input.auto=false; run.player.shot=.05; input.tap=.18;
        const ammo=run.player.mag[1]; step(.028);step(.028);step(.028);
        expected(run.player.mag[1]===ammo-1,'buffered tap lost on pistol cooldown');
        input.auto=true;
        profile=readProfile({muted:true});
        clearInput();
                for(let i=0;i<3;i++){
          run.index=i;
          for(const [x,z] of [...spawnPoints,[4.5,-10.2]]) expected(!blocks(x,z,.48),'spawn overlaps cover');
        }
        run.index=0;
        return {saved:true,projectile:true,remainingFire:true,feedback:true,fireBuffer:true,spawn:true};
      });
      console.log('REGRESSIONS '+JSON.stringify(regression));
      const details=await page.evaluate(()=>{
        const results=[];
        for(const slot of [1,0]){
          swap(slot);
          const p=run.player;
          for(const rounds of [weapons[slot].ammo,1,0]){
            p.mag[slot]=rounds;poseCamera(0);renderFrame();
            if(gunRig.gauge.level!==Math.ceil(rounds*5/weapons[slot].ammo))throw Error("wrong ammunition indicator");
            const geo=gunRig.gauge.geometry,leds=geo.userData.indicators;
            if(leds.length!==5)throw Error("broken display");
            for(const led of leds){
              const lit=led.bar<=gunRig.gauge.level,i=led.offset;
              const a=geo.attributes.color;
              if((Math.max(a.getX(i),a.getY(i),a.getZ(i))>.3)!==lit)throw Error("incorrect lamp");
            }
            results.push(gunRig.gauge.level);
          }
          p.mag[slot]=weapons[slot].ammo;
        }
        return results;
      });
      assert.deepEqual(details,[5,1,0,5,1,0]);console.log("INSTRUMENTS "+details);
      const arrival=await page.evaluate(()=>{
        profile.cleared=3; profile.muted=true;
        const report=[];
        for(let index=0;index<3;index++){
          start(index);
          for(let i=0;i<3;i++){for(const enemy of run.combatants)actorLayer.remove(enemy.g); advance();}
          const boss=run.boss, ammo=run.player.mag[0], hp=boss.hp, y=boss.g.position.y;
          damage(boss,100);
          if(boss.hp!==hp || targets().length || fire({direction:new T.Vector3(0,0,-1)})) throw Error('Boss arrival can be interrupted by fire');
          bossStep(.42); updateHud();
          if(!boss.arrival||boss.g.position.y>=y||$('boss-arrival').hidden) throw Error('Arrival did not animate');
          stepBossArrival(boss,3);
          updateHud();damage(boss,10);
          if(boss.arrival||targets()[0]!==boss||boss.hp!==hp-10||!$('boss-arrival').hidden||run.player.mag[0]!==ammo) throw Error('Boss did not become targetable on landing');
          const initial=boss.crown.scale.x;
          boss.hp=boss.max*.30; boss.time=1;for(let t=0;t<20;t++)bossStep(1/60);renderFrame();
          updateHud();if($("bossbar").dataset.state!=="open"||!$("exposure").style.transform.startsWith("scaleX("))throw Error("exposure timer");if(boss.phase!==3||boss.crown.scale.x<=initial||boss.coreGroup.scale.x<=1||Math.abs(boss.coreGroup.position.y-2.99)>.01)throw Error("phase armor");
          report.push({index:index+1,weaponProtected:true,descent:true,landed:true,iris:boss.coreGroup.scale.x,crown:boss.crown.scale.x});
        }
        profile=readProfile({muted:true}); start(0);
        return report;
      });
      console.log('ARRIVAL '+JSON.stringify(arrival));
    }
    if(process.env.LANDSCAPE==="1"){await page.setViewportSize({width:932,height:430}); await page.evaluate(()=>resize());}
    const report = await page.evaluate(async (full) => {
      let random = 128928;
      Math.random = () => { random = (Math.imul(1664525,random)+1013904223)>>>0; return random/4294967296; };
      profile=readProfile({muted:true});input.auto=true;start(0);random=128928;
      const records=[],intervals=[],scales=[],gaps=[],fullTimes=[],counts={};let lastFrame=0,previousPhase=0,flashes=0;
      async function playFrame(){
        const ms=await new Promise(r=>qaFrame(r)),dt=ms-lastFrame;
        const phase=run.boss?.phase||0;
        if(lastFrame){
          adjustMobileResolution(dt);
          if(previousPhase===3&&run.index===2){if(run.flash>0)flashes++;intervals.push(dt);scales.push(mobileRatio);if(dt>17)gaps.push([intervals.length,Math.round(dt),run.hazards.length,run.bullets.length,run.sparks.length,run.player.reload>0,run.flash>0,mobileRatio]);}
          fullTimes.push(dt);
        }
        lastFrame=ms;previousPhase=phase;
        const key=[run.index,run.wave,phase].join('/');
        counts[key]=(counts[key]||0)+1;
        activeFrame();renderFrame();if(typeof damageOverlay!=="undefined"&&damageOverlay.visible!==(run.flash>0))throw Error("damage overlay");
      }
      function exposed(target, position=run.player) {
        const from = new T.Vector3(position.x,eyeHeight,position.z);
        const delta=weakPoint(target).sub(from);
        const span=delta.length();
        return span>0 && span<weapons[run.player.slot].range-.4 && traceCover(from,delta.normalize(),span)>=span-.12;
      }
      function danger(x,z) {
        let score=0;
        for(const h of run.hazards) {
          if(h.delay>.83) continue;
          const dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz);
          let inside=d<h.size+.75;
          if(h.type==='ring')inside=inside&&d>h.size-3.08;
          if(h.type==='line')inside=Math.abs(dx*Math.cos(h.angle)-dz*Math.sin(h.angle))<h.size+.66 &&
            Math.abs(dx*Math.sin(h.angle)+dz*Math.cos(h.angle))<h.length*.5;
          if(inside)score+=40;
        }
        for(const b of run.bullets) {
          if(b.life<=0)continue;
          for(const t of [.08,.20,.35]){
            if(Math.hypot(x-(b.x+b.dx*t),z-(b.z+b.dz*t))<.85){score+=8;break;}
          }
        }
        return score;
      }
      function pathToward(destination) {
        const p=run.player, x0=Math.round(p.x), z0=Math.round(p.z);
        const queue=[{x:x0,z:z0,first:null}], visited=new Set([x0+','+z0]);
        let nearest=queue[0], best=dist(p,destination);
        for(let head=0;head<queue.length;head++){
          const current=queue[head], distance=dist(current,destination);
          if(distance<best){best=distance;nearest=current;}
          if(distance<.75)return current.first;
          for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
            const x=current.x+dx,z=current.z+dz, key=x+','+z;
            if(visited.has(key)||Math.abs(x)>15||Math.abs(z)>10||blocks(x,z,.53))continue;
            visited.add(key);const next={x,z};
            queue.push({x,z,first:current.first||next});
          }
        }
        return nearest.first;
      }
      let path=null, waypointAge=0, observeBoss=false;
      function drive(dt) {
        const p=run.player;
        const living=targets().filter(e=>e.hp>0);
        const enemies=living.filter(e=>!e.kind);
        const visible=living.filter(e=>exposed(e)).sort((a,b)=>dist(a,p)-dist(b,p)+(a.kind?5:0)-(b.kind?5:0));
        const goal=run.objective;
        const pending=goal?.nodes.find(n=>!n.done);
        const objective=goal?.kind !== 'destroy' && pending && (goal.kind==='recover'||enemies.length===0)?pending:null;
        const target=visible[0];
        const destination=objective||(!target?living.sort((a,b)=>dist(a,p)-dist(b,p))[0]:null);
        let moveX=0,moveZ=0;
        if(destination&&dist(destination,p)>.64){
          if(!path||waypointAge<=0||dist(path,p)<.34){path=pathToward(destination);waypointAge=.42;}
          waypointAge-=dt;
          if(path){moveX=path.x-p.x;moveZ=path.z-p.z;}
          if(!path||Math.hypot(moveX,moveZ)<.1){moveX=destination.x-p.x;moveZ=destination.z-p.z;}
        }
        const currentDanger=danger(p.x,p.z);
        if(currentDanger>0){
          const candidates=[];
          for(let i=0;i<16;i++){
            const a=i*Math.PI/8, dx=Math.cos(a),dz=Math.sin(a);
            for(const d of [1.25,2.6,4.1]){
              const x=p.x+dx*d,z=p.z+dz*d;
              if(Math.abs(x)>15.75||Math.abs(z)>10.9||[.45,.75,1].some(t=>blocks(p.x+dx*d*t,p.z+dz*d*t,.49)))continue;
              candidates.push({dx,dz,score:danger(x,z)+(target&&!exposed(target,{x,z})?4:0)+d*.5});
            }
          }
          const best=candidates.sort((a,b)=>a.score-b.score)[0];
          if(best&&best.score<currentDanger+2){moveX=best.dx;moveZ=best.dz;}
        }
        const aim=target||destination;
        if(aim){
          const aimSpot=aim.hp>0?weakPoint(aim):{x:aim.x,y:1,z:aim.z};
          input.yaw=Math.atan2(aimSpot.x-p.x,p.z-aimSpot.z);
          input.pitch=Math.atan2(aimSpot.y-eyeHeight,Math.hypot(aimSpot.x-p.x,aimSpot.z-p.z));
        }
        const size=Math.max(.8,Math.hypot(moveX,moveZ)), s=Math.sin(input.yaw), c=Math.cos(input.yaw);
        input.stickX=(moveX*c+moveZ*s)/size; input.stickY=(-moveX*s+moveZ*c)/size;
        if(currentDanger>=40&&p.dash<=0&&(Math.abs(moveX)+Math.abs(moveZ)>.1))dash();
        if(p.hp<p.maxHp-53)repair();
        if(!observeBoss&&p.pulse<=0&&living.some(e=>dist(e,p)<5.9)&&(living.length>1||run.boss))pulse();
      }
      function activeFrame() {
        if(screen==='play'){ drive(1/60); step(1/60); }
      }
      async function sample(name, mode='run') {
        const elapsed=[], calls=[], pixels=[];
        renderer.info.autoReset=false;
        let last=0;
        for(let i=0;i<25;i++){
          const time=await new Promise(resolve=>qaFrame(resolve));
          if(last&&i>5)elapsed.push(time-last);if(mode==="run"&&run.index===2&&run.boss?.phase===3&&(last||lastFrame))intervals.push(time-(last||lastFrame));
          if(last&&mode==='run')adjustMobileResolution(time-last);
          last=time;
          if(mode==='run')activeFrame();
          renderer.info.reset(); renderFrame();
          if(i>5){calls.push(renderer.info.render.calls);pixels.push(mobileRatio);}
        }
        renderer.info.autoReset=true;if(mode==="run"){lastFrame=last;previousPhase=run.boss?.phase||0;}
        const percentile=(values,p)=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
        records.push({name,p50:percentile(elapsed,.5),p95:percentile(elapsed,.95),calls:percentile(calls,.5),ratio:percentile(pixels,.5)});
      }
      async function runChapter(chapter) {
        const samples=new Set();lastFrame=0;previousPhase=0;
        if(!(chapter===0&&run.index===0&&run.wave===1&&run.clock===0&&screen==='play')) start(chapter);
        for(let n=0;n<11000;n++){
          if(screen==='result') return run.boss?.hp===0&&run.player.hp>0;
          if(screen==='upgrade'){ if(!run.reserveBoss||run.reserveBoss.g.parent) throw Error('Boss not staged at supply break'); equipAugment('armor'); path=null; continue; }
          if(run.wave===1&&!samples.has('first')){
            samples.add('first'); await sample('mission '+(chapter+1)+' / first');
          }
          if(chapter===2&&run.wave===3&&!samples.has('third')){
            samples.add('third'); await sample('mission 3 / third encounter');
          }
          const phase=run.boss?.phase;
          observeBoss=chapter===2&&!!phase&&!samples.has('boss '+phase);
          input.auto=!observeBoss;
          if(run.boss&&run.hazards.length&&!samples.has('boss '+phase)){
            samples.add('boss '+phase); await sample('boss '+(chapter+1)+' phase '+phase);
            observeBoss=false; input.auto=true;
          }
          if(full||chapter===2&&phase===3)await playFrame();else{activeFrame();lastFrame=0;}
        }
        return false;
      }
      for(let chapter=0;chapter<3;chapter++){
        if(chapter>0){
          for(const key of ['armor','weapon','pulse']){
            const mod=mods.find(m=>m.key===key);
            const price=(profile[key]+1)*mod.price;
            if(profile.credits>=price){profile.credits-=price;profile[key]++;}
          }
        }
        let passed=await runChapter(chapter);
        if(!passed){
          for(const key of ['armor','weapon'])if(profile.credits>=mods.find(m=>m.key===key).price*(profile[key]+1)){
            profile.credits-=mods.find(m=>m.key===key).price*(profile[key]+1); profile[key]++;
          }
          passed=await runChapter(chapter);
        }
        if(!passed)throw Error(JSON.stringify({chapter, screen, wave:run.wave,hp:run.player.hp,boss:run.boss?.hp,clock:run.clock,nodes:run.objective?.nodes.map(n=>n.done),enemies:run.combatants.map(e=>[e.type,e.hp,e.x,e.z]),player:[run.player.x,run.player.z],records}));
      }
      const sorted=intervals.slice().sort((a,b)=>a-b);
      const finalPhase={minScale:Math.min(...scales),maxScale:Math.max(...scales),campaignFPS:fullTimes.length*1000/fullTimes.reduce((a,b)=>a+b,0),flashes,gaps:gaps.slice(0,16),count:sorted.length,fps:1000*sorted.length/sorted.reduce((a,b)=>a+b,0),missed:sorted.filter(t=>t>17).length,p95:sorted[Math.ceil(.95*sorted.length)-1],max:sorted.at(-1),over100:sorted.filter(x=>x>=100).length,frames:fullTimes.length,allLong:fullTimes.filter(x=>x>=100).length,counts};
      if(!sorted.length)throw Error("no phase 3");
      // Recreate the final phase's densest scripted overlap for reproducible peak load.
      start(2); for(let i=0;i<3;i++){ for(const enemy of run.combatants) actorLayer.remove(enemy.g); for(const node of run.objective?.nodes||[]) actorLayer.remove(node.g); advance(); }
      if(run.boss.arrival){ stepBossArrival(run.boss,3); visualStep(.8); }
      run.boss.phase=3; run.boss.hp=run.boss.max*.23;
      run.boss.time=6; run.player.x=3; run.player.z=4; poseCamera(0);
      signatureAttack(run.boss,run.player,1.45,20);
      const pressure=run.hazards.length;
      mobileRatio=.78;if(typeof fitCombatViewport==="function")fitCombatViewport();else renderer.setPixelRatio(.78);
      for(let i=-8;i<=8;i++)shootOrb(run.boss,i*.13,8,13,0xffa858);
      burst(0,2,-5,0xff9755,65); visualStep(.025);
      renderFrame();
      const initial=run.mobileFx.pools.borders.instanceMatrix.version;
      for(let i=0;i<3;i++) await sample('enraged phase 3 overlap','overlap');
      const uploads=run.mobileFx.pools.borders.instanceMatrix.version-initial;
      if(run.sparkMesh.geometry.isInstancedBufferGeometry&&run.sparkMesh.geometry.instanceCount!==run.sparks.length+run.bullets.length)throw Error("particle count");
      const pools=run.mobileFx?.pools;
      const floorEffects={fill:pools?(pools.discs.count+pools.bands.count+pools.lines.count):null,outline:pools?(pools.borders.count+pools.rails.count):null};
      return {uploads,finalPhase,cleared:profile.cleared,pressure,records,floorEffects,device:[innerWidth,innerHeight,navigator.maxTouchPoints]};
    },true);
    console.log((candidate?(process.env.LANDSCAPE==='1'?'WIDE ':'CANDIDATE '):'BASELINE ')+JSON.stringify(report));
    assert.deepEqual(issues,[]);assert.equal(report.cleared,3);
    assert.equal(report.pressure,6);if(candidate)assert.equal(report.uploads,0);
    assert.ok(report.records.some(r=>r.name==='boss 3 phase 3'),'Did not sample live final phase');
    return report;
  } finally {
    await context.close();
  }
}

(async()=>{
  const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const baseline=process.env.LANDSCAPE==="1"?null:await benchmark(browser,false);
    const candidate=await benchmark(browser,true);
    if(!baseline)return;
    const median=report=>{
      const samples=report.records.filter(r=>r.name==='enraged phase 3 overlap');
      return {calls:samples[1].calls,p50:samples.map(s=>s.p50).sort((a,b)=>a-b)[1],p95:samples.map(s=>s.p95).sort((a,b)=>a-b)[1]};
    };
    console.log('PEAK_COMPARE '+JSON.stringify({baseline:median(baseline),candidate:median(candidate),floor:[baseline.floorEffects,candidate.floorEffects]}));
    assert.ok(candidate.floorEffects.outline>=baseline.floorEffects.outline);
    const opener=r=>r.records.find(item=>item.name==='mission 1 / first');
    assert.ok(opener(candidate).ratio>=.64&&opener(candidate).ratio<=1.55);
    console.log('START_COMPARE '+JSON.stringify({baseline:opener(baseline),candidate:opener(candidate)}));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
