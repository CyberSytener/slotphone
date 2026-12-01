// M2 reference; isolated from production.
import {kernel} from "./slot-kernel.mjs";
function createCombat(kernel){
  const clone=x=>JSON.parse(JSON.stringify(x));
  function freeze(x){if(x&&typeof x==="object"&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;}
  const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const need=(ok,msg)=>{if(!ok)throw new Error(msg);};
  const defaults=freeze({id:"combat_candidate_v01",tick_rate:20,capacity:6,queue_capacity:8,spin_cost_milli:1000,energy_cap_milli:5000,start_energy_milli:3000,recovery_interval_ticks:100,recovery_milli:1000,pity_after_misses:2,max_wave_ticks:2400,arena_length:1000,base_hp:100,first_clear_bonus:0});
  function validateRules(r){
    for(const k of ["tick_rate","capacity","spin_cost_milli","energy_cap_milli","recovery_interval_ticks","recovery_milli","max_wave_ticks","arena_length","base_hp"])need(int(r[k],1,1000000),"INVALID_RULE_"+k);
    need(int(r.queue_capacity,8,10000)&&int(r.start_energy_milli,0,r.energy_cap_milli)&&r.spin_cost_milli<=r.energy_cap_milli,"INVALID_RESOURCE_RULES");
    need(r.pity_after_misses===null||int(r.pity_after_misses,0,1000000),"INVALID_PITY");
    need(int(r.first_clear_bonus,0,1000000),"INVALID_BONUS");
  }
  function validateDef(d,enemy=false){
    need(d&&typeof d.id==="string"&&/^[a-z][a-z0-9_]*$/.test(d.id),"INVALID_DEF_ID");
    for(const k of ["hp","period_ticks"])need(int(d[k],1,1000000),"INVALID_"+k);
    for(const k of ["attack","range","speed"])need(int(d[k],0,1000000),"INVALID_"+k);
    if(enemy)for(const k of ["base_damage","kill_energy_milli"])need(int(d[k],0,1000000),"INVALID_"+k);
  }
  const active=s=>s.units.filter(u=>u.team==="hero").length;
  function makeEmitter(s,events,seq){return (type,payload={})=>{events.push({event_id:s.run_id+":"+s.next_event_id++,run_id:s.run_id,tick:s.tick,seq,type,payload:clone(payload)});};}
  function createRun({run_id,seed,heroes,enemies,owned,roster_ids,weights={},waves,rules={},credits=0,first_clear=true}){
    need(typeof run_id==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(run_id),"INVALID_RUN_ID");
    const r={...defaults,...rules};validateRules(r);
    need(int(credits,0,Number.MAX_SAFE_INTEGER-1000000000),"INVALID_CREDITS");
    const catalog=kernel.catalogFrom(heroes);
    const roster=kernel.freezeRoster(catalog,owned,roster_ids,weights,roster_ids.length);
    const hero_defs={},enemy_defs={};
    for(const h of heroes){validateDef(h);hero_defs[h.id]=clone(h);}
    for(const e of enemies){validateDef(e,true);need(!Object.hasOwn(enemy_defs,e.id)&&!["constructor","prototype","__proto__"].includes(e.id),"DUP_ENEMY");enemy_defs[e.id]=clone(e);}
    need(Array.isArray(waves)&&waves.length>0&&waves.length<=100,"INVALID_WAVES");
    const schedule=waves.map(w=>{
      need(int(w.reward,0,1000000)&&Array.isArray(w.spawns)&&w.spawns.length>0&&w.spawns.length<=10000,"INVALID_WAVE");
      const spawns=w.spawns.map((p,i)=>{need(Object.hasOwn(enemy_defs,p.enemy_id)&&int(p.at,1,r.max_wave_ticks),"INVALID_SPAWN");return {...p,order:i};}).sort((a,b)=>a.at-b.at||a.order-b.order);
      return {reward:w.reward,spawns};
    });
    const s={schema_version:1,run_id,status:"running",revision:0,last_command_seq:0,processed_ids:[],rules:r,roster:clone(roster),hero_defs,enemy_defs,waves:schedule,first_clear:Boolean(first_clear),slot:clone(kernel.initialState(seed)),tick:0,wave_index:0,wave_tick:0,spawn_cursor:0,base_hp:r.base_hp,energy_milli:r.start_energy_milli,recovery_counter:0,next_unit_id:1,next_event_id:1,units:[],spawn_queue:[],last_spin:null,settled_wave_ids:[],credits,earned_credits:0,terminal_reason:null,metrics:{spins:0,matches:0,summons:0,expired:0,kills:0,leaks:0}};
    const events=[],emit=makeEmitter(s,events,0);emit("RunStarted");emit("WaveStarted",{wave_index:0});check(s);
    return freeze({state:s,events});
  }
  function spawn(s,team,id,source,emit){
    const d=team==="hero"?s.hero_defs[id]:s.enemy_defs[id];
    const u={instance_id:s.next_unit_id++,definition_id:id,team,hp:d.hp,max_hp:d.hp,x:team==="hero"?0:s.rules.arena_length,cooldown_ticks:0,temporary_rank:0,attack:d.attack,period_ticks:d.period_ticks,range:d.range,speed:d.speed,base_damage:d.base_damage??0,kill_energy_milli:d.kill_energy_milli??0,source:source??null};
    // Permanent level is frozen for future stat tables; M2 uses level-1 fixture stats.
    s.units.push(u);
    if(team==="hero"){s.metrics.summons++;emit("SummonApplied",{...source,unit_id:u.instance_id,hero_id:id});}
    else emit("EnemySpawned",{unit_id:u.instance_id,enemy_id:id});
  }
  function drain(s,emit){while(s.spawn_queue.length&&active(s)<s.rules.capacity){const q=s.spawn_queue.shift();spawn(s,"hero",q.hero_id,q,emit);}}
  function gain(s,n,emit,reason){const prior=s.energy_milli;s.energy_milli=Math.min(s.rules.energy_cap_milli,prior+n);if(s.energy_milli!==prior)emit("EnergyRecovered",{amount:s.energy_milli-prior,reason});}
  function end(s,emit,reason){
    s.status="terminal";s.terminal_reason=reason;
    if(s.spawn_queue.length){s.metrics.expired+=s.spawn_queue.length;emit("SummonsExpired",{requests:s.spawn_queue});s.spawn_queue=[];}
    emit("RunEnded",{reason,earned_credits:s.earned_credits});
  }
  function check(s){
    need(int(s.energy_milli,0,s.rules.energy_cap_milli)&&int(s.base_hp,0,s.rules.base_hp),"RESOURCE_INVARIANT");
    need(active(s)<=s.rules.capacity&&s.spawn_queue.length<=s.rules.queue_capacity,"CAPACITY_INVARIANT");
    need(new Set(s.units.map(u=>u.instance_id)).size===s.units.length,"DUP_UNIT");
    const allowed=new Set(s.roster.map(r=>r.hero_id));
    need(s.units.every(u=>int(u.hp,1,u.max_hp)&&int(u.x,0,s.rules.arena_length)&&(u.team!=="hero"||allowed.has(u.definition_id))),"UNIT_INVARIANT");
    need(s.spawn_queue.every(q=>allowed.has(q.hero_id))&&new Set(s.spawn_queue.map(q=>q.spin_id+":"+q.line_id)).size===s.spawn_queue.length,"QUEUE_INVARIANT");
    need(s.metrics.matches===s.metrics.summons+s.spawn_queue.length+s.metrics.expired,"SUMMON_ACCOUNTING");
    need(int(s.credits,0,Number.MAX_SAFE_INTEGER)&&int(s.earned_credits,0,s.credits)&&new Set(s.settled_wave_ids).size===s.settled_wave_ids.length,"REWARD_INVARIANT");
  }
  function simulateTick(s,emit){
    s.tick++;s.wave_tick++;
    if(++s.recovery_counter>=s.rules.recovery_interval_ticks){s.recovery_counter=0;gain(s,s.rules.recovery_milli,emit,"timer");}
    drain(s,emit);
    const w=s.waves[s.wave_index];
    while(s.spawn_cursor<w.spawns.length&&w.spawns[s.spawn_cursor].at<=s.wave_tick){spawn(s,"enemy",w.spawns[s.spawn_cursor++].enemy_id,null,emit);}
    const snapshot=s.units.map(u=>({...u})).sort((a,b)=>a.instance_id-b.instance_id);
    const byId=new Map(s.units.map(u=>[u.instance_id,u])),damage=new Map(),attacks=[];
    for(const u of snapshot){
      const live=byId.get(u.instance_id);live.cooldown_ticks=Math.max(0,u.cooldown_ticks-1);
      // Nearest by distance then lower ID; snapshot prevents ordering bias.
      let target=null,dist=Infinity;
      for(const v of snapshot){if(v.team===u.team)continue;const d=Math.abs(v.x-u.x);if(d<dist){dist=d;target=v;}}
      if(target&&dist<=u.range){if(live.cooldown_ticks===0){damage.set(target.instance_id,(damage.get(target.instance_id)||0)+u.attack);attacks.push({attacker_id:u.instance_id,target_id:target.instance_id,damage:u.attack});live.cooldown_ticks=u.period_ticks;}}
      else if(target||u.team==="enemy"){const goal=target?target.x:0,step=Math.min(u.speed,Math.abs(goal-u.x));live.x=u.x+Math.sign(goal-u.x)*step;}
    }
    for(const att of attacks)emit("AttackResolved",att);
    for(const [id,n] of damage){const u=byId.get(id);u.hp=Math.max(0,u.hp-n);}
    const survivors=[];
    for(const u of s.units){
      if(u.hp===0){emit("UnitDied",{unit_id:u.instance_id,team:u.team});if(u.team==="enemy"){s.metrics.kills++;gain(s,u.kill_energy_milli,emit,"kill");}}
      else if(u.team==="enemy"&&u.x===0){s.metrics.leaks++;const amount=Math.min(s.base_hp,u.base_damage);s.base_hp-=amount;emit("BaseDamaged",{unit_id:u.instance_id,amount,base_hp:s.base_hp});}
      else survivors.push(u);
    }
    s.units=survivors;
    if(s.base_hp===0){end(s,emit,"base_destroyed");return;}
    if(s.spawn_cursor===w.spawns.length&&!s.units.some(u=>u.team==="enemy")){
      const key=s.run_id+":"+s.wave_index;need(!s.settled_wave_ids.includes(key),"DUP_WAVE_REWARD");
      const final=s.wave_index===s.waves.length-1,reward=w.reward+(final&&s.first_clear?s.rules.first_clear_bonus:0);
      s.settled_wave_ids.push(key);s.earned_credits+=reward;s.credits+=reward;
      emit("WaveSettled",{wave_index:s.wave_index,reward,credits:s.credits});
      if(final){end(s,emit,"victory");return;}
      s.wave_index++;s.wave_tick=0;s.spawn_cursor=0;emit("WaveStarted",{wave_index:s.wave_index});
    }else if(s.wave_tick>=s.rules.max_wave_ticks){end(s,emit,"timeout");return;}
    drain(s,emit);
  }
  function dispatch(state,cmd){
    const reject=reason=>({ok:false,reason,state,events:[]});
    if(!cmd||typeof cmd.command_id!=="string"||cmd.command_id.length<1||cmd.command_id.length>128||cmd.run_id!==state.run_id)return reject("INVALID_COMMAND");
    if(state.processed_ids.includes(cmd.command_id))return reject("ALREADY_PROCESSED");
    if(cmd.expected_revision!==state.revision||cmd.seq!==state.last_command_seq+1)return reject("STALE_OR_OUT_OF_ORDER");
    if(!["RequestSpin","Tick","Pause","Resume","Abandon"].includes(cmd.type))return reject("UNKNOWN_COMMAND");
    if(state.status==="terminal")return reject("FINISHED");
    if(cmd.type==="Resume"?state.status!=="paused":cmd.type!=="Abandon"&&state.status!=="running")return reject("INVALID_PHASE");
    const s=clone(state),events=[],emit=makeEmitter(s,events,cmd.seq);
    if(cmd.type==="RequestSpin"){
      if(s.energy_milli<s.rules.spin_cost_milli)return reject("NO_ENERGY");
      drain(s,emit);
      if(s.rules.queue_capacity-s.spawn_queue.length<kernel.PAYLINES.length)return reject("CAPACITY");
      s.energy_milli-=s.rules.spin_cost_milli;s.metrics.spins++;
      const spin=kernel.spin(s.roster,s.slot,{pity_after_misses:s.rules.pity_after_misses});
      s.slot=clone(spin.next_state);
      const spin_id=s.run_id+":spin:"+s.metrics.spins;
      s.last_spin={spin_id,board:spin.board,paylines:spin.paylines,pity_applied:spin.pity_applied,energy_after:s.energy_milli};
      emit("EnergyDebited",{amount:s.rules.spin_cost_milli,energy_after:s.energy_milli});
      emit("SpinResolved",s.last_spin);
      for(const line of spin.paylines){const q={spin_id,line_id:line.line_id,hero_id:line.hero_id};s.spawn_queue.push(q);s.metrics.matches++;emit("SummonQueued",q);}
      drain(s,emit);
    }else if(cmd.type==="Tick")simulateTick(s,emit);
    else if(cmd.type==="Pause"){s.status="paused";emit("StateChanged",{status:s.status});}
    else if(cmd.type==="Resume"){s.status="running";emit("StateChanged",{status:s.status});}
    else end(s,emit,"abandoned");
    s.revision++;s.last_command_seq=cmd.seq;s.processed_ids.push(cmd.command_id);
    check(s);return freeze({ok:true,state:s,events});
  }
  function command(s,type,id=s.run_id+":cmd:"+(s.last_command_seq+1)){return {command_id:id,run_id:s.run_id,seq:s.last_command_seq+1,expected_revision:s.revision,type};}
  return Object.freeze({defaults,createRun,dispatch,command,check});
}
export const combat=createCombat(kernel);
