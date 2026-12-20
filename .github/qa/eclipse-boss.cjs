const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync}=require('node:child_process');
const oldGame=execFileSync('git',['show','ccf0c79:eclipse-front/game.js'],{maxBuffer:1024*1024});
const { chromium, devices } = require('playwright');
const address = 'https://junsoul1972-del.github.io/kkakdugi-play/eclipse-front/';

async function benchmark(browser, candidate) {
  const context = await browser.newContext({ ...devices['Pixel 7'] });
  try {
    await context.addInitScript(() => {
      window.qaFrame = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = () => 0;
    });
    const page = await context.newPage();
    page.on('pageerror', error => console.error('Page error:', error.message));
    await page.route(/\/eclipse-front\/game\.js/, async route => {
      await route.fulfill({status:200,contentType:'application/javascript',body:candidate?fs.readFileSync('eclipse-front/game.js'):oldGame});
    });
    assert.equal((await page.goto(address)).status(),200);
    await page.locator('#deploy').tap();
    await page.getByRole('button',{name:'진입',exact:true}).tap();
    assert.equal(await page.locator('#auto').getAttribute('aria-pressed'),'true');

    const report = await page.evaluate(async () => {
      let random = 128928;
      Math.random = () => { random = (Math.imul(1664525,random)+1013904223)>>>0; return random/4294967296; };
      profile.muted = true;
      const records=[];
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
        if(screen==='play'){ drive(.028); step(.028); }
      }
      async function sample(name, mode='run') {
        const elapsed=[], calls=[], pixels=[];
        renderer.info.autoReset=false;
        let last=0;
        for(let i=0;i<25;i++){
          const time=await new Promise(resolve=>qaFrame(resolve));
          if(last&&i>5)elapsed.push(time-last);
          if(last&&mode==='run')adjustMobileResolution(time-last);
          last=time;
          if(mode==='run')activeFrame();
          renderer.info.reset(); renderFrame();
          if(i>5){calls.push(renderer.info.render.calls);pixels.push(renderer.getPixelRatio());}
        }
        renderer.info.autoReset=true;
        const percentile=(values,p)=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
        records.push({name,p50:percentile(elapsed,.5),p95:percentile(elapsed,.95),calls:percentile(calls,.5),ratio:percentile(pixels,.5)});
      }
      async function runChapter(chapter) {
        const samples=new Set();
        start(chapter);
        for(let n=0;n<11000;n++){
          if(screen==='result') return run.boss?.hp===0&&run.player.hp>0;
          if(screen==='upgrade'){ equipAugment('armor'); path=null; continue; }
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
          activeFrame();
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
      // Recreate the final phase's densest scripted overlap for reproducible peak load.
      start(2); for(let i=0;i<3;i++){ for(const enemy of run.combatants) actorLayer.remove(enemy.g); for(const node of run.objective?.nodes||[]) actorLayer.remove(node.g); advance(); }
      run.boss.phase=3; run.boss.hp=run.boss.max*.23;
      run.boss.time=6; run.player.x=3; run.player.z=4; poseCamera(0);
      signatureAttack(run.boss,run.player,1.45,20);
      const pressure=run.hazards.length;
      renderer.setPixelRatio(.90);
      for(let i=-8;i<=8;i++)shootOrb(run.boss,i*.13,8,13,0xffa858);
      burst(0,2,-5,0xff9755,65); visualStep(.025);
      for(let i=0;i<3;i++) await sample('enraged phase 3 overlap','overlap');
      return {cleared:profile.cleared,pressure,records,device:[innerWidth,innerHeight,navigator.maxTouchPoints]};
    });
    console.log((candidate?'CANDIDATE ':'BASELINE ')+JSON.stringify(report));
    assert.equal(report.cleared,3);
    assert.equal(report.pressure,6);
    assert.ok(report.records.some(r=>r.name==='boss 3 phase 3'),'Did not sample live final phase');
    return report;
  } finally {
    await context.close();
  }
}

(async()=>{
  const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const base=await benchmark(browser,false);
    if(process.env.QA_CANDIDATE==='1'){
      const optimized=await benchmark(browser,true);
      const peak=r=>{const rows=r.records.filter(sample=>sample.name==='enraged phase 3 overlap'); return {p50:rows.map(x=>x.p50).sort((a,b)=>a-b)[1],p95:rows.map(x=>x.p95).sort((a,b)=>a-b)[1],calls:rows[1].calls,ratio:rows[1].ratio};};
      console.log('PEAK_COMPARE '+JSON.stringify({baseline:peak(base),optimized:peak(optimized)}));
      assert.ok(peak(optimized).calls<peak(base).calls*.92,'Boss rendering calls did not fall');
      assert.ok(peak(optimized).p50<=peak(base).p50,'Median peak frame time regressed');
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

