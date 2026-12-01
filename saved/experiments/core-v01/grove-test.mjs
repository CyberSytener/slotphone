import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('preview-grove.html',import.meta.url),'utf8');const script=h.slice(h.indexOf("<script>")+8,h.lastIndexOf("</script>"));
const api=new Function(script.replace("createPreview(progression,fixtureContent).mount(document,window);","return {progression,combat,createPreview,fixtureContent};"))();
function runChecks(p,combat,app){
 const cat=app.cat,results=[],rows=[];
 const assert=(x,m)=>{if(!x)throw Error(m);};
 const ck=(id,fn)=>{try{fn();results.push({id,pass:true});}catch(e){results.push({id,pass:false,error:e.message});}};
 function play(seed,policy,initial=p.initial(cat)){
  let s=initial;
  const act=(type,payload)=>{const r=p.reduce(cat,s,p.command(s,type,payload));if(r.ok)s=r.state;return r;};
  assert(act("StartRun",{stage_id:"grove",seed}).ok,"start");
  let bossId=null,bossKilled=false,spawned=new Set(),bossView=false;
  for(let i=0;i<10000&&s.active_run.state.status==="running";i++){
   const r=s.active_run.state,q={run_id:r.run_id};
   if(policy==="aggressive"||policy==="reserve"&&r.units.filter(u=>u.team==="hero").length<3)act("RequestSpin",q);
   const step=act("Tick",q);assert(step.ok,step.reason);
   for(const e of step.events){if(e.type==="EnemySpawned"){spawned.add(e.payload.enemy_id);if(e.payload.enemy_id==="mushroom_lord")bossId=e.payload.unit_id;}if(e.type==="UnitDied"&&e.payload.unit_id===bossId)bossKilled=true;}
   if(!bossView&&s.active_run.state.units.some(u=>u.definition_id==="mushroom_lord"))bossView=app.arena(s.active_run.state).includes("grove-assets/enemies/mushroom_lord.svg");
  }
  const r=s.active_run.state;assert(r.status==="terminal","nonterminal");
  return {s,bossView,row:{seed,policy,outcome:r.terminal_reason,ticks:r.tick,spins:r.metrics.spins,credits:s.profile.credits,earned:r.earned_credits,base_hp:r.base_hp,bossKilled,spawned:[...spawned]}};
 }
 for(const policy of ["aggressive","reserve","no_spin"])for(let seed=1;seed<=12;seed++)rows.push(play(seed,policy).row);
 const first=play(1,"aggressive");
 ck("four-waves-and-four-enemy-types",()=>assert(cat.stages[0].waves.length===4&&first.row.spawned.length===4,"content"));
 ck("victory-requires-boss-death-in-samples",()=>assert(rows.filter(x=>x.outcome==="victory").length>0&&rows.every(x=>x.outcome!=="victory"||x.bossKilled),"boss bypass"));
 ck("no-input-cannot-win",()=>assert(rows.filter(x=>x.policy==="no_spin").every(x=>x.outcome!=="victory"),"idle victory"));
 ck("boss-leak-fatal",()=>{
  const d=cat.enemies.find(e=>e.id==="mushroom_lord");
  const heroes=cat.heroes.map(h=>({id:h.id,role:h.role,level_cap:h.level_cap,hp:h.levels[0].hp,attack:h.levels[0].attack,period_ticks:h.period_ticks,range:h.range,speed:h.speed}));
  let s=combat.createRun({run_id:"boss_leak",seed:1,heroes,enemies:[d],owned:Object.fromEntries(cat.starter_ids.map(id=>[id,1])),roster_ids:cat.starter_ids,waves:[{reward:150,spawns:[{enemy_id:d.id,at:1}]}]}).state;
  for(let i=0;i<500&&s.status==="running";i++)s=combat.dispatch(s,combat.command(s,"Tick")).state;
  assert(s.terminal_reason==="base_destroyed"&&s.earned_credits===0&&s.metrics.leaks===1,"boss leak awarded victory");
 });
 ck("first-clear-reward-once",()=>{
  assert(first.row.outcome==="victory"&&first.row.earned===355,"first reward");
  const ack=p.reduce(cat,first.s,p.command(first.s,"AcknowledgeResult"));assert(ack.ok,"ack");
  const repeat=play(1,"aggressive",ack.state);
  assert(repeat.row.outcome==="victory"&&repeat.row.earned===330&&repeat.row.credits===685,"duplicate first clear");
 });
 ck("boss-view-bound-to-domain",()=>assert(first.bossView&&app.battleShell(first.s).includes('id="boss-bar"'),"boss UI"));
 ck("replay-same-seed",()=>assert(JSON.stringify(first.row)===JSON.stringify(play(1,"aggressive").row),"replay"));
 ck("save-namespace-isolated",()=>{const m=new Map(),s=app.storageAdapter({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)});s.replace("primary","test");assert(m.has("pocket-beasts-grove-v2:primary")&&!m.has("pocket-beasts-preview-v1:primary"),"save namespace");});
 return {results,rows,summary:["aggressive","reserve","no_spin"].map(policy=>{const q=rows.filter(x=>x.policy===policy);return {policy,n:q.length,wins:q.filter(x=>x.outcome==="victory").length,boss_kills:q.filter(x=>x.bossKilled).length,mean_ticks:q.reduce((a,r)=>a+r.ticks,0)/q.length};})};
}
const report=runChecks(api.progression,api.combat,api.createPreview(api.progression,api.fixtureContent));console.log(JSON.stringify(report,null,2));if(report.results.some(x=>!x.pass))process.exitCode=1;
