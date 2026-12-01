// Engine-neutral reference only; no production import.
function createKernel(){
  const PAYLINES=Object.freeze([[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].map(Object.freeze));
  const RNG_VERSION="xorshift32-nonzero-v1";
  const MAX=0xffffffff;
  const validInt=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const validId=x=>typeof x==="string"&&/^[a-z][a-z0-9_]*$/.test(x)&&!["constructor","prototype","__proto__"].includes(x);
  function requireThat(ok,reason){if(!ok)throw new Error(reason);}
  function catalogFrom(rows){
    requireThat(Array.isArray(rows)&&rows.length>0,"INVALID_CATALOG");
    const catalog=Object.create(null);
    for(const row of rows){
      requireThat(row&&validId(row.id)&&!Object.hasOwn(catalog,row.id),"INVALID_OR_DUPLICATE_ID");
      requireThat(validId(row.role)&&validInt(row.level_cap,1,10000),"INVALID_HERO_DEF");
      catalog[row.id]=Object.freeze({id:row.id,role:row.role,level_cap:row.level_cap});
    }
    return Object.freeze(catalog);
  }
  function freezeRoster(catalog,owned,ids,weights={},size=3){
    requireThat(validInt(size,3,6)&&Array.isArray(ids)&&ids.length===size&&new Set(ids).size===size,"INVALID_ROSTER_SIZE_OR_DUPLICATE");
    const roster=ids.map(id=>{
      requireThat(validId(id)&&Object.hasOwn(catalog,id)&&Object.hasOwn(owned,id),"HERO_NOT_OWNED_OR_UNKNOWN");
      requireThat(validInt(owned[id],1,catalog[id].level_cap),"INVALID_LEVEL");
      const weight=Object.hasOwn(weights,id)?weights[id]:1;
      requireThat(validInt(weight,1,1000000),"INVALID_WEIGHT");
      return Object.freeze({hero_id:id,level:owned[id],weight});
    });
    return Object.freeze(roster.sort((a,b)=>a.hero_id<b.hero_id?-1:a.hero_id>b.hero_id?1:0));
  }
  function nextU32(state){
    requireThat(validInt(state,1,MAX),"INVALID_RNG_STATE");
    let x=state>>>0; x^=x<<13; x^=x>>>17; x^=x<<5;
    return x>>>0;
  }
  function bounded(state,n){
    requireThat(validInt(n,1,MAX),"INVALID_BOUND");
    const limit=MAX-MAX%n;
    do {state=nextU32(state);} while(state-1>=limit);
    return {value:(state-1)%n,state};
  }
  function choose(roster,state){
    const total=roster.reduce((s,x)=>s+x.weight,0);
    const draw=bounded(state,total);
    let r=draw.value;
    for(const x of roster){if(r<x.weight)return {hero_id:x.hero_id,state:draw.state};r-=x.weight;}
    throw new Error("UNREACHABLE_WEIGHT");
  }
  function evaluate(board){
    requireThat(Array.isArray(board)&&board.length===9&&board.every(validId),"INVALID_BOARD");
    const lines=[];
    for(let i=0;i<PAYLINES.length;i++){
      const cells=PAYLINES[i],id=board[cells[0]];
      if(cells.every(c=>board[c]===id))lines.push(Object.freeze({line_id:i,hero_id:id,cells}));
    }
    return Object.freeze(lines);
  }
  function validateFrozenRoster(roster){
    requireThat(Array.isArray(roster)&&validInt(roster.length,3,6),"INVALID_ROSTER");
    let previous="";
    for(const r of roster){
      requireThat(r&&validId(r.hero_id)&&r.hero_id>previous&&validInt(r.level,1,10000)&&validInt(r.weight,1,1000000),"INVALID_FROZEN_ROSTER");
      previous=r.hero_id;
    }
  }
  function spin(roster,state,options={}){
    validateFrozenRoster(roster);
    requireThat(state&&state.rng_version===RNG_VERSION&&validInt(state.rng_state_slot,1,MAX)&&validInt(state.miss_streak,0,MAX-1),"INVALID_SLOT_STATE");
    const threshold=Object.hasOwn(options,"pity_after_misses")?options.pity_after_misses:2;
    requireThat(threshold===null||validInt(threshold,0,MAX-1),"INVALID_PITY_THRESHOLD");
    let rng=state.rng_state_slot;
    const board=[];
    for(let i=0;i<9;i++){const d=choose(roster,rng);board.push(d.hero_id);rng=d.state;}
    const raw_board=Object.freeze(board.slice());
    let matches=evaluate(board),pity_applied=false;
    if(!matches.length&&threshold!==null&&state.miss_streak>=threshold){
      const hero=choose(roster,rng);rng=hero.state;
      const line=bounded(rng,PAYLINES.length);rng=line.state;
      for(const cell of PAYLINES[line.value])board[cell]=hero.hero_id;
      matches=evaluate(board);pity_applied=true;
    }
    return Object.freeze({raw_board,board:Object.freeze(board),paylines:matches,pity_applied,next_state:Object.freeze({rng_version:RNG_VERSION,rng_state_slot:rng,miss_streak:matches.length?0:state.miss_streak+1})});
  }
  function initialState(seed){requireThat(validInt(seed,1,MAX),"INVALID_SEED");return Object.freeze({rng_version:RNG_VERSION,rng_state_slot:seed,miss_streak:0});}
  return Object.freeze({PAYLINES,RNG_VERSION,catalogFrom,freezeRoster,nextU32,bounded,evaluate,spin,initialState});
}
export const kernel=createKernel();
