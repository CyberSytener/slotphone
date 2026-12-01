// M3 reference, no production import.
import {kernel} from "./slot-kernel.mjs";
import {combat} from "./combat-engine.mjs";
function createProgression(kernel,combat){
  const clone=x=>JSON.parse(JSON.stringify(x));
  const freeze=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
  const need=(x,m)=>{if(!x)throw Error(m);};
  const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  // Pure, portable corruption detection, not authentication. Hash exact JSON UTF-16 code units.
  function checksum(str){let h=0xcbf29ce484222325n;for(let i=0;i<str.length;i++){h^=BigInt(str.charCodeAt(i));h=BigInt.asUintN(64,h*0x100000001b3n);}return h.toString(16).padStart(16,"0");}
  function catalog(content){
    const x=clone(content);
    need(typeof x.version==="string"&&x.version.length>0,"CONTENT_VERSION");
    const defs=kernel.catalogFrom(x.heroes);
    for(const h of x.heroes){
      need(integer(h.unlock_cost)&&Array.isArray(h.levels)&&h.levels.length===h.level_cap,"HERO_PRICE_OR_TABLE");
      for(let i=0;i<h.levels.length;i++){const l=h.levels[i];need(integer(l.hp,1,1000000)&&integer(l.attack,0,1000000)&&(i===h.levels.length-1?l.upgrade_cost===null:integer(l.upgrade_cost,1)),"LEVEL_TABLE");}
      for(const key of ["period_ticks","range","speed"])need(integer(h[key],key==="period_ticks"?1:0,1000000),"HERO_STAT");
      need(Array.isArray(h.requires_stages),"HERO_GATE");
    }
    const stageIds=new Set();
    for(const s of x.stages){need(typeof s.id==="string"&&/^[a-z][a-z0-9_]*$/.test(s.id)&&!stageIds.has(s.id),"STAGE_ID");stageIds.add(s.id);need(integer(s.min_power)&&Array.isArray(s.requires_heroes)&&Array.isArray(s.requires_stages)&&integer(s.first_clear_bonus,0,1000000),"STAGE_GATE");}
    for(const s of x.stages){need(s.requires_heroes.every(id=>Object.hasOwn(defs,id))&&s.requires_stages.every(id=>stageIds.has(id)&&id!==s.id),"UNKNOWN_GATE");}
    for(const h of x.heroes)need(h.requires_stages.every(id=>stageIds.has(id)),"UNKNOWN_HERO_GATE");
    need(Array.isArray(x.starter_ids)&&x.starter_ids.length===3,"STARTER_FIXTURE");
    const owned=Object.fromEntries(x.starter_ids.map(id=>[id,1]));kernel.freezeRoster(defs,owned,x.starter_ids);
    // Combat validates schedules when creating a run.
    return freeze({...x,fingerprint:checksum(JSON.stringify(x))});
  }
  const hero=(cat,id)=>cat.heroes.find(h=>h.id===id);
  const stage=(cat,id)=>cat.stages.find(s=>s.id===id);
  const power=p=>Object.values(p.owned_heroes).reduce((a,b)=>a+b,0);
  const stageOpen=(cat,p,id)=>{const s=stage(cat,id);return Boolean(s&&power(p)>=s.min_power&&s.requires_heroes.every(h=>Object.hasOwn(p.owned_heroes,h))&&s.requires_stages.every(d=>p.cleared_stage_ids.includes(d)));};
  function check(s){
    need(s.schema_version===1&&integer(s.revision)&&s.seq===s.revision&&integer(s.next_run,1),"STATE_HEADER");
    const p=s.profile;need(p&&integer(p.credits)&&p.owned_heroes&&Array.isArray(p.roster_ids),"PROFILE");
    need(Object.values(p.owned_heroes).every(v=>integer(v,1,10000))&&p.roster_ids.length===3&&new Set(p.roster_ids).size===3&&p.roster_ids.every(id=>Object.hasOwn(p.owned_heroes,id)),"OWNERSHIP");
    for(const field of ["cleared_stage_ids","claimed_first_clear_ids","settled_run_ids","processed_ids"]){need(Array.isArray(p[field])&&new Set(p[field]).size===p[field].length,"DUP_"+field);}
    need(p.claimed_first_clear_ids.every(id=>p.cleared_stage_ids.includes(id)),"FIRST_CLEAR");
    need(p.processed_ids.length===s.revision,"COMMAND_LEDGER");
    if(s.active_run){const r=s.active_run;need(typeof r.stage_id==="string"&&r.state.credits===p.credits,"WALLET_MIRROR");combat.check(r.state);need(r.state.roster.every(h=>p.owned_heroes[h.hero_id]===h.level),"FROZEN_OWNERSHIP");need((r.state.status==="terminal")===p.settled_run_ids.includes(r.state.run_id),"RUN_SETTLEMENT");}
    return true;
  }
  function initial(cat,profile_id="local"){
    need(typeof profile_id==="string"&&/^[A-Za-z0-9_-]{1,32}$/.test(profile_id),"PROFILE_ID");
    const s={schema_version:1,content_version:cat.version,content_fingerprint:cat.fingerprint,revision:0,seq:0,next_run:1,profile:{profile_id,credits:0,owned_heroes:Object.fromEntries(cat.starter_ids.map(id=>[id,1])),roster_ids:cat.starter_ids.slice().sort(),cleared_stage_ids:[],claimed_first_clear_ids:[],settled_run_ids:[],processed_ids:[]},active_run:null};
    check(s);return freeze(s);
  }
  function command(s,type,payload={},id="profile:"+s.profile.profile_id+":"+(s.seq+1)){return {command_id:id,seq:s.seq+1,expected_revision:s.revision,type,payload};}
  function reduce(cat,state,cmd){
    const reject=reason=>({ok:false,reason,state,events:[]});
    if(!cmd||typeof cmd.command_id!=="string"||cmd.command_id.length<1||cmd.command_id.length>128)return reject("INVALID_COMMAND");
    if(state.profile.processed_ids.includes(cmd.command_id))return reject("ALREADY_PROCESSED");
    if(cmd.expected_revision!==state.revision||cmd.seq!==state.seq+1)return reject("STALE_OR_OUT_OF_ORDER");
    if(state.content_version!==cat.version||state.content_fingerprint!==cat.fingerprint)return reject("CONTENT_MISMATCH_RESTORE_OR_MIGRATE");
    const s=clone(state),p=s.profile,q=cmd.payload||{},events=[];
    const emit=(type,payload={})=>events.push({event_id:"profile:"+p.profile_id+":"+cmd.seq+":"+events.length,type,payload:clone(payload)});
    const lobby=["SetRoster","UnlockHero","UpgradeHero","StartRun"];
    if(lobby.includes(cmd.type)&&s.active_run)return reject("RUN_ACTIVE");
    if(cmd.type==="SetRoster"){
      try{p.roster_ids=kernel.freezeRoster(kernel.catalogFrom(cat.heroes),p.owned_heroes,q.ids).map(x=>x.hero_id);}catch(e){return reject(String(e.message));}emit("RosterChanged",{ids:p.roster_ids});
    }else if(cmd.type==="UnlockHero"){
      const h=hero(cat,q.hero_id);if(!h)return reject("UNKNOWN_HERO");if(Object.hasOwn(p.owned_heroes,h.id))return reject("ALREADY_OWNED");if(!h.requires_stages.every(id=>p.cleared_stage_ids.includes(id)))return reject("LOCKED_HERO");if(p.credits<h.unlock_cost)return reject("INSUFFICIENT_CREDITS");
      p.credits-=h.unlock_cost;p.owned_heroes[h.id]=1;emit("CreditsDebited",{amount:h.unlock_cost});emit("HeroUnlocked",{hero_id:h.id});
    }else if(cmd.type==="UpgradeHero"){
      const h=hero(cat,q.hero_id);if(!h||!Object.hasOwn(p.owned_heroes,q.hero_id))return reject("NOT_OWNED");const level=p.owned_heroes[h.id];if(level>=h.level_cap)return reject("LEVEL_CAP");const cost=h.levels[level-1].upgrade_cost;if(p.credits<cost)return reject("INSUFFICIENT_CREDITS");
      p.credits-=cost;p.owned_heroes[h.id]++;emit("CreditsDebited",{amount:cost});emit("HeroUpgraded",{hero_id:h.id,level:level+1});
    }else if(cmd.type==="StartRun"){
      const def=stage(cat,q.stage_id);if(!stageOpen(cat,p,q.stage_id))return reject("STAGE_LOCKED");if(!integer(q.seed,1,0xffffffff))return reject("INVALID_SEED");
      const run_id=p.profile_id+"_"+s.next_run++;
      const scaled=cat.heroes.map(h=>{const l=h.levels[(p.owned_heroes[h.id]||1)-1];return {id:h.id,role:h.role,level_cap:h.level_cap,hp:l.hp,attack:l.attack,period_ticks:h.period_ticks,range:h.range,speed:h.speed};});
      const r=combat.createRun({run_id,seed:q.seed,heroes:scaled,enemies:cat.enemies,owned:p.owned_heroes,roster_ids:p.roster_ids,waves:def.waves,rules:{...cat.rules,...def.rules,first_clear_bonus:def.first_clear_bonus},credits:p.credits,first_clear:!p.claimed_first_clear_ids.includes(def.id)});
      s.active_run={stage_id:def.id,state:clone(r.state)};events.push(...r.events);
    }else if(cmd.type==="AcknowledgeResult"){
      if(!s.active_run||s.active_run.state.status!=="terminal")return reject("NO_RESULT");
      const run_id=s.active_run.state.run_id;s.active_run=null;emit("ResultAcknowledged",{run_id});
    }else if(["RequestSpin","Tick","Pause","Resume","Abandon"].includes(cmd.type)){
      if(!s.active_run)return reject("NO_RUN");
      const previous=s.active_run.state;
      if(q.run_id!==previous.run_id)return reject("WRONG_RUN");
      const r=combat.dispatch(previous,combat.command(previous,cmd.type,cmd.command_id));if(!r.ok)return reject(r.reason);
      const delta=r.state.earned_credits-previous.earned_credits;
      need(integer(delta)&&r.state.credits===p.credits+delta,"WALLET_DELTA");
      p.credits+=delta;s.active_run.state=clone(r.state);events.push(...r.events);
      if(r.state.status==="terminal"){
        need(!p.settled_run_ids.includes(r.state.run_id),"DUP_RUN_SETTLEMENT");p.settled_run_ids.push(r.state.run_id);
        if(r.state.terminal_reason==="victory"){
          const id=s.active_run.stage_id;
          if(!p.cleared_stage_ids.includes(id))p.cleared_stage_ids.push(id);
          if(!p.claimed_first_clear_ids.includes(id))p.claimed_first_clear_ids.push(id);
        }
      }
    }else return reject("UNKNOWN_COMMAND");
    s.revision++;s.seq++;p.processed_ids.push(cmd.command_id);check(s);return freeze({ok:true,state:s,events});
  }
  function encode(s){check(s);const payload=JSON.stringify(s);return JSON.stringify({schema_version:1,checksum:checksum(payload),payload});}
  function decode(raw){
    if(typeof raw!=="string")throw Error("MISSING_SAVE");
    let e;try{e=JSON.parse(raw);}catch{throw Error("MALFORMED_SAVE");}
    need(e&&e.schema_version===1,"UNSUPPORTED_SAVE_SCHEMA");need(typeof e.payload==="string"&&checksum(e.payload)===e.checksum,"CHECKSUM_MISMATCH");
    const s=JSON.parse(e.payload);check(s);return freeze(s);
  }
  function repository(storage){
    function inspect(name){const raw=storage.read(name);if(raw===null)return {name,raw,state:null,reason:"MISSING"};try{return {name,raw,state:decode(raw)};}catch(e){return {name,raw,state:null,reason:e.message};}}
    function load(){
      const p=inspect("primary"),b=inspect("backup");
      // Never silently downgrade a schema newer than we understand.
      if(p.reason==="UNSUPPORTED_SAVE_SCHEMA")throw Error("UNSUPPORTED_SAVE_SCHEMA_RESTORE_OR_MIGRATE");
      if(p.state&&b.state&&b.state.revision>p.state.revision)throw Error("REVISION_CONFLICT");
      if(p.state)return {state:p.state,recovered:false,warning:null};
      if(b.state)return {state:b.state,recovered:true,warning:"PRIMARY_INVALID_BACKUP_ROLLBACK"};
      if(p.raw===null&&b.raw===null)return null;
      throw Error("NO_VALID_SAVE_RESTORE_OR_MIGRATE");
    }
    function save(next,expectedRevision,allowRecovery=false){
      const current=load();need((current?.state.revision??null)===expectedRevision,"SAVE_REVISION_CONFLICT");
      need(next.revision===(expectedRevision===null?0:expectedRevision+1),"SAVE_REVISION_STEP");
      need(!current?.recovered||allowRecovery,"RECOVERY_CONFIRMATION_REQUIRED");
      const raw=encode(next);decode(raw);
      if(current&&!current.recovered)storage.replace("backup",encode(current.state));
      storage.replace("primary",raw);
      const verified=inspect("primary");need(verified.state&&verified.raw===raw,"SAVE_VERIFY_FAILED");
      return verified.state;
    }
    return {load,save};
  }
  function session(cat,repo){
    let loaded=repo.load(),s=loaded?.state??null,recovery=Boolean(loaded?.recovered),poisoned=false;
    function begin(profile_id="local"){need(!s,"PROFILE_EXISTS");try{s=repo.save(initial(cat,profile_id),null);return s;}catch(e){poisoned=true;throw e;}}
    function apply(cmd,confirmRecovery=false){
      need(s,"NO_PROFILE");need(!poisoned,"RELOAD_REQUIRED");
      if(recovery&&!confirmRecovery)return {ok:false,reason:"RECOVERY_CONFIRMATION_REQUIRED",state:s,events:[]};
      const r=reduce(cat,s,cmd);if(!r.ok)return r;
      try{const committed=repo.save(r.state,s.revision,confirmRecovery);s=committed;recovery=false;return {...r,state:s};}catch(e){poisoned=true;return {ok:false,reason:"STORAGE_ERROR_RELOAD_REQUIRED",detail:e.message,state:s,events:[]};}
    }
    // Persist a pause on reopen, before allowing ticks. Recovery requires explicit confirmation.
    function pauseOnOpen(confirmRecovery=false){if(s?.active_run?.state.status!=="running")return {ok:true,state:s,events:[]};return apply(command(s,"Pause",{run_id:s.active_run.state.run_id}),confirmRecovery);}
    return {get state(){return s;},get recovered(){return recovery;},get warning(){return recovery?loaded.warning:null;},begin,apply,pauseOnOpen};
  }
  return Object.freeze({catalog,initial,command,reduce,check,encode,decode,repository,session,stageOpen,power,checksum});
}
export const progression=createProgression(kernel,combat);
