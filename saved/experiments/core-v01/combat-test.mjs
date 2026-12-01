import {kernel} from "./slot-kernel.mjs";
import {combat} from "./combat-engine.mjs";
function testCombat(k,c){
  const results=[],assert=(x,m)=>{if(!x)throw Error(m);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const test=(id,fn)=>{try{fn();results.push({id,pass:true});}catch(e){results.push({id,pass:false,error:String(e)});}};
  const heroes=[{id:"capybara_paladin",role:"melee",level_cap:20,hp:45,attack:10,period_ticks:12,range:35,speed:12},{id:"duck_mage",role:"ranged",level_cap:20,hp:25,attack:7,period_ticks:14,range:220,speed:8},{id:"turtle_guardian",role:"tank",level_cap:20,hp:80,attack:4,period_ticks:16,range:30,speed:8}];
  const enemies=[{id:"mushroom",hp:20,attack:5,period_ticks:16,range:25,speed:9,base_damage:15,kill_energy_milli:100}];
  const owned=Object.fromEntries(heroes.map(h=>[h.id,1])),ids=heroes.map(h=>h.id);
  const config={run_id:"fixture",seed:24,heroes,enemies,owned,roster_ids:ids,waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:10},{enemy_id:"mushroom",at:80}]},{reward:100,spawns:[{enemy_id:"mushroom",at:10},{enemy_id:"mushroom",at:30},{enemy_id:"mushroom",at:60}]}]};
  const newRun=(o={})=>c.createRun({...config,...o}).state;
  const act=(s,t)=>{const r=c.dispatch(s,c.command(s,t));assert(r.ok,"rejected "+t+" "+r.reason);return r;};
  const no=(s,t,reason)=>{const before=JSON.stringify(s),r=c.dispatch(s,c.command(s,t));assert(!r.ok&&r.reason===reason&&r.state===s&&same(s,JSON.parse(before))&&r.events.length===0,"bad rejection: "+r.reason);};
  let jackpotSeed=null;const roster=k.freezeRoster(k.catalogFrom(heroes),owned,ids);
  for(let seed=1;seed<=200000;seed++){if(k.spin(roster,k.initialState(seed),{pity_after_misses:null}).paylines.length===8){jackpotSeed=seed;break;}}
  test("S06-no-energy",()=>no(newRun({rules:{start_energy_milli:0}}),"RequestSpin","NO_ENERGY"));
  test("S06-paused",()=>{const s=act(newRun(),"Pause").state;no(s,"RequestSpin","INVALID_PHASE");no(s,"Tick","INVALID_PHASE");assert(act(s,"Resume").state.status==="running","resume");});
  test("S06-terminal",()=>no(act(newRun(),"Abandon").state,"RequestSpin","FINISHED"));
  test("S08-all-eight-and-capacity",()=>{assert(jackpotSeed!==null,"no jackpot fixture");const r=act(newRun({seed:jackpotSeed}),"RequestSpin");const s=r.state;assert(s.last_spin.paylines.length===8&&s.units.length===6&&s.spawn_queue.length===2&&s.metrics.matches===8,"lost line");assert(s.spawn_queue.map(q=>q.line_id).join()==="6,7","wrong FIFO");no(s,"RequestSpin","CAPACITY");assert(s.energy_milli===2000,"energy debit");});
  test("S08-drain-FIFO",()=>{let s=act(newRun({seed:jackpotSeed}),"RequestSpin").state; // test-only casualty fixture
    s=JSON.parse(JSON.stringify(s));s.units.shift();const r=act(s,"Tick");assert(r.events.some(e=>e.type==="SummonApplied"&&e.payload.line_id===6)&&r.state.spawn_queue[0].line_id===7,"FIFO not drained");});
  test("S08-expire-visible",()=>{const s=act(newRun({seed:jackpotSeed}),"RequestSpin").state,r=act(s,"Abandon");assert(r.state.metrics.expired===2&&r.state.spawn_queue.length===0&&r.events.some(e=>e.type==="SummonsExpired"),"unreported expiry");});
  test("S09-duplicate-and-stale",()=>{const s=newRun(),cmd=c.command(s,"RequestSpin"),r=c.dispatch(s,cmd);assert(r.ok,"spin");const d=c.dispatch(r.state,cmd);assert(!d.ok&&d.reason==="ALREADY_PROCESSED"&&d.state===r.state,"duplicate accepted");const stale=c.dispatch(r.state,{...cmd,command_id:"new"});assert(!stale.ok&&stale.reason==="STALE_OR_OUT_OF_ORDER"&&stale.state===r.state,"stale accepted");});
  test("S07-pity-through-controller",()=>{let s=newRun();s=act(s,"RequestSpin").state;s=act(s,"RequestSpin").state;const r=act(s,"RequestSpin");assert(r.state.last_spin.pity_applied&&r.state.last_spin.paylines.length>0&&r.state.energy_milli===0,"pity/debit");});
  function unit(id,team,x,over={}){return {instance_id:id,definition_id:team==="hero"?heroes[0].id:enemies[0].id,team,hp:10,max_hp:10,x,cooldown_ticks:0,temporary_rank:0,attack:5,period_ticks:3,range:25,speed:10,base_damage:15,kill_energy_milli:0,source:null,...over};}
  function combatFixture(units,opts={}){const s=JSON.parse(JSON.stringify(newRun(opts)));s.units=units;s.next_unit_id=Math.max(...units.map(u=>u.instance_id),0)+1;s.metrics.matches=s.metrics.summons=units.filter(u=>u.team==="hero").length;return s;}
  test("C01-melee-cooldown",()=>{let s=combatFixture([unit(1,"hero",100),unit(2,"enemy",120)]);let r=act(s,"Tick");s=r.state;assert(s.units.every(u=>u.hp===5&&u.cooldown_ticks===3),"first attack");s=act(s,"Tick").state;assert(s.units.every(u=>u.hp===5&&u.cooldown_ticks===2),"cooldown");});
  test("C01-ranged-attack",()=>{const s=combatFixture([unit(1,"hero",100,{definition_id:"duck_mage",range:220}),unit(2,"enemy",250,{range:25})]);const r=act(s,"Tick");assert(r.state.units.find(u=>u.instance_id===2).hp===5&&r.state.units.find(u=>u.instance_id===1).hp===10,"ranged behavior");});
  test("C02-simultaneous-death",()=>{const s=combatFixture([unit(1,"hero",100,{hp:5}),unit(2,"enemy",120,{hp:5})]);const r=act(s,"Tick");assert(r.state.units.length===0&&r.events.filter(e=>e.type==="UnitDied").length===2,"order bias");});
  test("C02-tie-break",()=>{const s=combatFixture([unit(1,"hero",100,{range:100}),unit(3,"enemy",110,{attack:0}),unit(2,"enemy",90,{attack:0})]);const r=act(s,"Tick");assert(r.events.find(e=>e.type==="AttackResolved"&&e.payload.attacker_id===1).payload.target_id===2,"tie not lowest ID");});
  test("C02-leak-once",()=>{let s=combatFixture([unit(1,"enemy",5,{speed:10})]);s=act(s,"Tick").state;assert(s.base_hp===85&&s.metrics.leaks===1&&s.units.length===0,"leak");s=act(s,"Tick").state;assert(s.base_hp===85&&s.metrics.leaks===1,"duplicate leak");});
  test("C03-settle-once",()=>{let s=combatFixture([unit(1,"hero",100),unit(2,"enemy",120,{hp:5,attack:0})],{waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:1}]}]});s.spawn_cursor=1;const r=act(s,"Tick");assert(r.state.status==="terminal"&&r.state.terminal_reason==="victory"&&r.state.credits===50&&r.state.settled_wave_ids.length===1,"settle");no(r.state,"Tick","FINISHED");});
  test("C04-base-death-priority",()=>{let s=combatFixture([unit(1,"enemy",5,{base_damage:100})],{waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:1}]}]});s.spawn_cursor=1;const r=act(s,"Tick");assert(r.state.terminal_reason==="base_destroyed"&&r.state.earned_credits===0,"false victory");});
  test("C05-timer-without-army",()=>{let s=newRun({rules:{start_energy_milli:0,recovery_interval_ticks:5},waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:20}]}]});for(let i=0;i<5;i++)s=act(s,"Tick").state;assert(s.energy_milli===1000&&s.units.length===0&&act(s,"RequestSpin").ok,"no recovery");});
  test("C06-timeout",()=>{let s=newRun({seed:jackpotSeed,rules:{max_wave_ticks:5},waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:1}]}],heroes:heroes.map(h=>({...h,speed:0,attack:0})),enemies:enemies.map(e=>({...e,speed:0,attack:0}))});s=act(s,"RequestSpin").state;for(let i=0;i<5;i++)s=act(s,"Tick").state;assert(s.terminal_reason==="timeout"&&s.metrics.expired===2&&s.earned_credits===0,"no timeout");});
  test("M2-frozen-pool-and-input",()=>{const o={...owned};const s=newRun({owned:o});o[ids[0]]=8;const before=JSON.stringify(s);const r=act(s,"RequestSpin");assert(same(s,JSON.parse(before))&&r.state.roster.every(x=>x.level===1)&&r.state.last_spin.board.every(x=>ids.includes(x)),"input mutated");});
  test("M2-two-wave-reward-and-abandon",()=>{let s=combatFixture([unit(1,"hero",100),unit(2,"enemy",120,{hp:5,attack:0})]);s.spawn_cursor=s.waves[0].spawns.length;s=act(s,"Tick").state;assert(s.wave_index===1&&s.credits===50,"wave transition");s=act(s,"Abandon").state;assert(s.credits===50&&s.earned_credits===50,"lost earlier reward");});
  function play(seed,policy="whenever"){
    let s=newRun({seed,run_id:"seed_"+seed});const events=[];
    for(let i=0;i<5000&&s.status==="running";i++){
      const want=policy==="whenever"||s.units.filter(u=>u.team==="hero").length<2;
      if(want){const r=c.dispatch(s,c.command(s,"RequestSpin"));if(r.ok){s=r.state;events.push(...r.events);}}
      if(s.status==="running"){const r=act(s,"Tick");s=r.state;events.push(...r.events);}
    }
    assert(s.status==="terminal","nonterminal run");c.check(s);
    return {state:s,events};
  }
  test("M2-replay",()=>assert(same(play(42),play(42)),"replay mismatch"));
  test("M2-event-ids",()=>{const {events}=play(42);assert(new Set(events.map(e=>e.event_id)).size===events.length,"duplicate events");});
  test("M2-snapshot-roundtrip",()=>{const s=act(newRun(),"RequestSpin").state;assert(same(act(s,"Tick"),act(JSON.parse(JSON.stringify(s)),"Tick")),"state roundtrip mismatch");});
  const samples=[];
  for(const policy of ["whenever","low_army"]){
    const runs=[];for(let seed=1;seed<=40;seed++){const {state:s}=play(seed,policy);runs.push({seed,reason:s.terminal_reason,ticks:s.tick,credits:s.earned_credits,...s.metrics});}
    samples.push({policy,n:runs.length,outcomes:runs.reduce((o,x)=>(o[x.reason]=(o[x.reason]||0)+1,o),{}),mean_spins:runs.reduce((n,x)=>n+x.spins,0)/runs.length,mean_ticks:runs.reduce((n,x)=>n+x.ticks,0)/runs.length,runs});
  }
  return {results,passed:results.filter(x=>x.pass).length,jackpotSeed,samples};
}
const report=testCombat(kernel,combat);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.results.length)process.exitCode=1;
