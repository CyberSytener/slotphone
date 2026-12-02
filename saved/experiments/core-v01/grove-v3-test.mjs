import {readFileSync} from 'node:fs';
const html=readFileSync(process.argv[2] ?? new URL('preview-grove-v3.html',import.meta.url),'utf8');const script=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>"));const api=new Function(script.replace("createPreview(progression,fixtureContent).mount(document,window);","return {progression,combat,createPreview,fixtureContent};"))();
function checks(api){
 const app=api.createPreview(api.progression,api.fixtureContent),p=api.progression,c=api.combat,cat=app.cat;
 const results=[],rows=[],assert=(ok,msg)=>{if(!ok)throw Error(msg);};
 function test(id,fn){try{fn();results.push({id,pass:true});}catch(e){results.push({id,pass:false,error:e.message});}}
 function play(seed,policy,initial=p.initial(cat)){
  let s=initial,warning=0,stomps=0,targets=0,bossId=null,bossKilled=false,warningVisible=false,settled=[];
  const act=(type,payload)=>{const r=p.reduce(cat,s,p.command(s,type,payload));if(r.ok)s=r.state;return r;};
  assert(act("StartRun",{stage_id:"grove",seed}).ok,"start");
  for(let i=0;i<10000&&s.active_run.state.status==="running";i++){
   const r=s.active_run.state,q={run_id:r.run_id};
   if(policy==="aggressive"||policy==="reserve"&&r.units.filter(u=>u.team==="hero").length<3)act("RequestSpin",q);
   const step=act("Tick",q);assert(step.ok,step.reason);
   for(const e of step.events){
    if(e.type==="EnemySpawned"&&e.payload.enemy_id==="mushroom_lord")bossId=e.payload.unit_id;
    if(e.type==="UnitDied"&&e.payload.unit_id===bossId)bossKilled=true;
    if(e.type==="BossStompWarning"){warning++;warningVisible ||= app.arena(s.active_run.state).includes("stomp-zone");}
    if(e.type==="BossStomp"){stomps++;targets+=e.payload.target_ids.length;}
    if(e.type==="WaveSettled")settled.push(e.payload);
   }
  }
  const r=s.active_run.state;assert(r.status==="terminal","nonterminal");
  return {s,row:{seed,policy,outcome:r.terminal_reason,ticks:r.tick,spins:r.metrics.spins,earned:r.earned_credits,base_hp:r.base_hp,bossKilled,warning,stomps,targets,warningVisible,settled}};
 }
 for(const policy of ["aggressive","reserve","no_spin"])for(let seed=1;seed<=12;seed++)rows.push(play(seed,policy).row);
 test("idle earns no credits",()=>assert(rows.filter(x=>x.policy==="no_spin").every(x=>x.earned===0&&x.outcome!=="victory"),"idle exploit"));
 test("all wave payouts proportional",()=>{for(const r of rows)for(const w of r.settled){const reward=cat.stages[0].waves[w.wave_index].reward;assert(w.reward===Math.floor(reward*w.kills/w.total)+(w.wave_index===3?25:0),"incorrect reward");}});
 test("victory requires boss death",()=>assert(rows.some(x=>x.outcome==="victory")&&rows.every(x=>x.outcome!=="victory"||x.bossKilled),"boss bypass"));
 test("warning precedes stomp in samples",()=>assert(rows.some(x=>x.stomps>0&&x.targets>0&&x.warningVisible)&&rows.every(x=>x.warning>=x.stomps),"no valid stomp"));
 const heroes=cat.heroes.map(h=>({id:h.id,role:h.role,level_cap:h.level_cap,hp:h.levels[0].hp,attack:h.levels[0].attack,period_ticks:h.period_ticks,range:h.range,speed:h.speed}));
 const boss=cat.enemies.find(e=>e.boss),owned=Object.fromEntries(cat.starter_ids.map(id=>[id,1]));
 function start(rules={},enemy=boss){return c.createRun({run_id:"fixture",seed:7722,heroes,enemies:[enemy],owned,roster_ids:cat.starter_ids,waves:[{reward:150,spawns:[{enemy_id:enemy.id,at:1}]}],rules}).state;}
 const step=(s,t="Tick")=>{const r=c.dispatch(s,c.command(s,t));assert(r.ok,r.reason);return r;};
 test("boss escape independent of base hp",()=>{let s=start({base_hp:500});for(let i=0;i<500&&s.status==="running";i++)s=step(s).state;assert(s.terminal_reason==="boss_escaped"&&s.base_hp===400&&s.earned_credits===0,"boss escape");});
 test("windup persists across serialize and pause",()=>{
  let s=start({arena_length:150}, {...boss,hp:1000,attack:0,stomp:{...boss.stomp,period:20,windup:12}});s=step(s,"RequestSpin").state;
  for(let i=0;i<100&&!s.units.some(u=>u.stomp_due_tick!==null);i++)s=step(s).state;
  const b=s.units.find(u=>u.boss);assert(b?.stomp_due_tick!==null,"no windup");
  const paused=step(s,"Pause").state;assert(!c.dispatch(paused,c.command(paused,"Tick")).ok,"paused tick");
  const restored=JSON.parse(JSON.stringify(paused));let a=step(paused,"Resume").state,d=step(restored,"Resume").state;
  let hits=0;while(a.tick<b.stomp_due_tick){const r=step(a),q=step(d);assert(JSON.stringify(r)===JSON.stringify(q),"resume mismatch");hits+=r.events.filter(e=>e.type==="BossStomp").length;a=r.state;d=q.state;}
  assert(hits===1,"stomp not exactly once");
 });
 test("stomp hits only radius and damage once",()=>{
  let s=JSON.parse(JSON.stringify(start({arena_length:1000}, {...boss,hp:1000,attack:0,stomp:{...boss.stomp,period:20,windup:12}})));
  s=JSON.parse(JSON.stringify(step(s,"RequestSpin").state));s=JSON.parse(JSON.stringify(step(s).state));
  const b=s.units.find(u=>u.boss),hs=s.units.filter(u=>u.team==="hero");b.x=500;b.stomp_due_tick=s.tick+1;b.stomp_center=500;hs.forEach((u,i)=>{u.x=i===0?500:100;u.attack=0;u.speed=0;});
  const hp=hs.map(u=>u.hp),r=step(s),ev=r.events.find(e=>e.type==="BossStomp");assert(ev?.payload.target_ids.length===1&&ev.payload.target_ids[0]===hs[0].instance_id,"radius");
  assert(r.state.units.find(u=>u.instance_id===hs[0].instance_id).hp===hp[0]-10&&r.state.units.find(u=>u.instance_id===hs[1].instance_id).hp===hp[1],"damage");
 });
 test("deterministic replay",()=>assert(JSON.stringify(play(1,"aggressive").row)===JSON.stringify(rows[0]),"replay"));
 test("first clear bonus only once",()=>{const w=rows.find(x=>x.policy==="aggressive"&&x.outcome==="victory");assert(w,"no win");const one=play(w.seed,"aggressive");const ack=p.reduce(cat,one.s,p.command(one.s,"AcknowledgeResult"));const two=play(w.seed,"aggressive",ack.state);assert(two.row.outcome==="victory"&&one.row.earned-two.row.earned===25,"first bonus");});
 test("isolated save prefix",()=>{const m=new Map(),s=app.storageAdapter({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)});s.replace("primary","test");assert(m.has("pocket-beasts-grove-v3:primary")&&!m.has("pocket-beasts-grove-v2:primary"),"prefix");});
 const summary=["aggressive","reserve","no_spin"].map(policy=>{const q=rows.filter(x=>x.policy===policy);return {policy,n:q.length,wins:q.filter(x=>x.outcome==="victory").length,mean_ticks:q.reduce((a,r)=>a+r.ticks,0)/q.length,mean_earned:q.reduce((a,r)=>a+r.earned,0)/q.length,stomps:q.reduce((a,r)=>a+r.stomps,0)};});
 return {results,summary,rows};
}
const r=checks(api);console.log(JSON.stringify(r,null,2));if(r.results.some(x=>!x.pass))process.exitCode=1;
