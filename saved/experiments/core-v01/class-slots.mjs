import {kernel} from "./slot-kernel.mjs";
function createClassSlots(k){
 const classes=Object.freeze(["warrior","archer","cavalry","mage","spearman","healer"]);
 const skills=Object.freeze(["center_swap","reroll_cell","rotate_row","lock_cell"]);
 const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const require=(x,m)=>{if(!x)throw Error(m)};
 const frozen=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(frozen);Object.freeze(x)}return x};
 function matches(b,n=6){require(Array.isArray(b)&&b.length===9&&b.every(x=>classes.includes(x))&&(n===6||n===8),"BOARD");return k.evaluate(b).filter(x=>x.line_id<n).map(x=>({line_id:x.line_id,class_id:x.hero_id,cells:[...x.cells]}))}
 function init(seed,o={}){
  const lines=o.lines??6,pity=o.pity_after_misses??null,remaining=o.spins??20,weights={},charges={};
  require((lines===6||lines===8)&&(pity===null||integer(pity,1,1000))&&integer(remaining,1,1000000),"RULES");
  for(const id of classes){weights[id]=o.weights?.[id]??1;require(integer(weights[id],1,1000000),"WEIGHT")}
  for(const id of skills){charges[id]=o.charges?.[id]??(id==="center_swap"?1:0);require(integer(charges[id],0,1000),"CHARGES")}
  return frozen({version:1,rules:{lines,pity,weights},charges,remaining,rng:k.initialState(seed).rng_state_slot,revision:0,spin_id:0,misses:0,pending:null,next_lock:null});
 }
 function draw(rng,w){const d=k.bounded(rng,classes.reduce((s,c)=>s+w[c],0));let x=d.value;for(const id of classes){if(x<w[id])return {id,rng:d.state};x-=w[id]}throw Error("DRAW")}
 function guard(s,rev){require(s?.version===1&&s.revision===rev,"STALE")}
 function spin(s,rev){
  guard(s,rev);require(!s.pending&&s.remaining>0,"SPIN_BLOCKED");
  let rng=s.rng;const b=[];for(let i=0;i<9;i++){const d=draw(rng,s.rules.weights);rng=d.rng;b.push(d.id)}
  if(s.next_lock)b[s.next_lock.cell]=s.next_lock.class_id;
  const raw_board=[...b];let pity_applied=false;
  if(s.rules.pity!==null&&s.misses>=s.rules.pity&&!matches(b,s.rules.lines).length){
   const d=draw(rng,s.rules.weights);rng=d.rng;
   const lines=k.PAYLINES.slice(0,s.rules.lines).filter(l=>!s.next_lock||!l.includes(s.next_lock.cell)||d.id===s.next_lock.class_id);
   const p=k.bounded(rng,lines.length);rng=p.state;for(const i of lines[p.value])b[i]=d.id;pity_applied=true;
  }
  return frozen({...s,rng,revision:rev+1,spin_id:s.spin_id+1,remaining:s.remaining-1,next_lock:null,pending:{id:s.spin_id+1,raw_board,board:b,pity_applied,edits:[]}});
 }
 function apply(s,rev,id,a){
  guard(s,rev);require(s.pending?.id===id,"NO_PENDING");require(skills.includes(a?.skill)&&s.charges[a.skill]>0,"SKILL_UNAVAILABLE");
  const b=[...s.pending.board],c=a.cell;let rng=s.rng,next_lock=s.next_lock;const skill=a.skill;
  if(skill==="center_swap"){require(integer(c,0,8)&&c!==4&&b[c]!==b[4],"SWAP");[b[c],b[4]]=[b[4],b[c]]}
  if(skill==="reroll_cell"){require(integer(c,0,8),"CELL");const d=draw(rng,s.rules.weights);rng=d.rng;b[c]=d.id}
  if(skill==="rotate_row"){require(integer(a.row,0,2)&&[1,-1].includes(a.direction),"ROW");const j=3*a.row,old=b.slice(j,j+3);require(new Set(old).size>1,"NO_EFFECT");for(let i=0;i<3;i++)b[j+(i+a.direction+3)%3]=old[i]}
  if(skill==="lock_cell"){require(integer(c,0,8)&&s.remaining>0&&!next_lock,"LOCK");next_lock={cell:c,class_id:b[c]}}
  const edit=skill==="rotate_row"?{skill,row:a.row,direction:a.direction}:{skill,cell:c};
  return frozen({...s,rng,next_lock,revision:rev+1,charges:{...s.charges,[skill]:s.charges[skill]-1},pending:{...s.pending,board:b,edits:[...s.pending.edits,edit]}});
 }
 function settle(s,rev,id){guard(s,rev);require(s.pending?.id===id,"NO_PENDING");const summons=matches(s.pending.board,s.rules.lines).map(l=>({...l,summon_id:`${id}:${l.line_id}`}));return frozen({state:{...s,revision:rev+1,pending:null,misses:summons.length?0:s.misses+1},result:{spin_id:id,...s.pending,summons}})}
 return frozen({classes,skills,init,matches,spin,apply,settle});
}
export const classSlots=createClassSlots(kernel);
