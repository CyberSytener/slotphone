import {kernel} from "./slot-kernel.mjs";
function runChecks(k){
  const results=[];
  const assert=(ok,msg)=>{if(!ok)throw new Error(msg);};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const test=(id,fn)=>{try{fn();results.push({id,pass:true});}catch(e){results.push({id,pass:false,error:String(e)});}};
  const rejects=(fn)=>{let threw=false;try{fn();}catch(e){threw=true;}assert(threw,"expected rejection");};
  const defs=[{id:"capybara_paladin",role:"melee",level_cap:20},{id:"duck_mage",role:"ranged",level_cap:20},{id:"turtle_guardian",role:"tank",level_cap:20},{id:"fox_assassin",role:"assassin",level_cap:20}];
  const cat=k.catalogFrom(defs);
  const ids=defs.slice(0,3).map(d=>d.id);
  const owned=Object.fromEntries(ids.map(id=>[id,1]));
  const roster=k.freezeRoster(cat,owned,ids);
  // Find a board with exactly each line using exhaustive ternary enumeration.
  const counts=Array(9).fill(0),fixtures=Array(8).fill(null);
  for(let i=0;i<3**9;i++){
    let x=i;const b=Array.from({length:9},()=>{const s=["a","b","c"][x%3];x=Math.floor(x/3);return s;});
    const m=k.evaluate(b);counts[m.length]++;
    if(m.length===1&&!fixtures[m[0].line_id])fixtures[m[0].line_id]=b;
  }
  for(let j=0;j<8;j++)test("S01-line-"+j,()=>{assert(fixtures[j],"missing fixture");assert(same(k.evaluate(fixtures[j]).map(m=>m.line_id),[j]),"wrong line");assert(same(k.evaluate(fixtures[j])[0].cells,k.PAYLINES[j]),"wrong cells");});
  test("S02-all-nine",()=>assert(k.evaluate(Array(9).fill("a")).length===8,"expected 8"));
  test("S02-overlap",()=>assert(same(k.evaluate(["a","a","a","b","a","c","d","e","a"]).map(m=>m.line_id),[0,6]),"overlapping lines"));
  test("S03-no-match",()=>assert(k.evaluate(["a","a","b","b","c","c","c","b","a"]).length===0,"unexpected match"));
  test("S04-rng-golden",()=>{let s=1;for(const n of [270369,67634689,2647435461]){s=k.nextU32(s);assert(s===n,"RNG mismatch");}});
  test("S04-replay",()=>{function run(){let s=k.initialState(20261201);return Array.from({length:200},()=>{const r=k.spin(roster,s);s=r.next_state;return r;});}assert(same(run(),run()),"nondeterministic");});
  test("S04-resume",()=>{const a=k.spin(roster,k.initialState(42));const b=k.spin(roster,a.next_state);assert(same(b,k.spin(roster,JSON.parse(JSON.stringify(a.next_state)))),"resume mismatch");});
  test("S04-order-invariance",()=>assert(same(k.spin(roster,k.initialState(11)),k.spin(k.freezeRoster(cat,owned,ids.slice().reverse()),k.initialState(11))),"order-dependent"));
  test("S05-unowned",()=>rejects(()=>k.freezeRoster(cat,owned,[ids[0],ids[1],"fox_assassin"])));
  test("S05-duplicate",()=>rejects(()=>k.freezeRoster(cat,owned,[ids[0],ids[0],ids[1]])));
  test("S05-invalid-size",()=>rejects(()=>k.freezeRoster(cat,owned,ids.slice(0,2))));
  test("S05-invalid-level-weight",()=>{rejects(()=>k.freezeRoster(cat,{...owned,[ids[0]]:0},ids));rejects(()=>k.freezeRoster(cat,owned,ids,{[ids[0]]:0}));});
  test("S05-snapshot",()=>{const p={...owned};const r=k.freezeRoster(cat,p,ids);p[ids[0]]=5;p.fox_assassin=1;assert(r.length===3&&r.find(x=>x.hero_id===ids[0]).level===1&&Object.isFrozen(r[0]),"snapshot mutated");});
  test("S05-no-foreign-symbols",()=>{let s=k.initialState(99);const allowed=new Set(ids);for(let i=0;i<1000;i++){const r=k.spin(roster,s);assert(r.board.every(x=>allowed.has(x))&&r.paylines.every(x=>allowed.has(x.hero_id)),"foreign symbol");s=r.next_state;}});
  test("S05-invalid-catalog",()=>{rejects(()=>k.catalogFrom([defs[0],defs[0]]));rejects(()=>k.catalogFrom([{id:"bad ID",role:"tank",level_cap:1}]));});
  let pitySeed=null;
  test("S07-three-raw-misses",()=>{for(let seed=1;seed<=10000;seed++){let s=k.initialState(seed);let trace=[];for(let i=0;i<3;i++){const r=k.spin(roster,s,{pity_after_misses:null});trace.push(r);s=r.next_state;}if(trace.every(r=>!r.paylines.length)){pitySeed=seed;break;}}assert(pitySeed!==null,"no fixture");let s=k.initialState(pitySeed);for(let i=0;i<2;i++){const r=k.spin(roster,s);assert(!r.pity_applied&&!r.paylines.length,"premature pity");s=r.next_state;}const r=k.spin(roster,s);assert(r.pity_applied&&k.evaluate(r.raw_board).length===0&&r.paylines.length>0&&r.next_state.miss_streak===0,"pity failed");});
  test("S07-disabled",()=>{assert(pitySeed!==null,"missing fixture");let s=k.initialState(pitySeed);for(let i=0;i<3;i++){const r=k.spin(roster,s,{pity_after_misses:null});assert(!r.pity_applied&&r.paylines.length===0,"disabled pity applied");s=r.next_state;}assert(s.miss_streak===3,"miss counter");});
  test("S07-natural-hit",()=>{let found=false;for(let seed=1;seed<=100;seed++){const s={...k.initialState(seed),miss_streak:2};const r=k.spin(roster,s);if(k.evaluate(r.raw_board).length){assert(!r.pity_applied&&same(r.board,r.raw_board),"natural match altered");found=true;break;}}assert(found,"no natural fixture");});
  test("PURE-input-unchanged",()=>{const s={...k.initialState(123),miss_streak:2};const before=JSON.stringify(s);k.spin(roster,s);assert(before===JSON.stringify(s),"mutated input");rejects(()=>k.spin(roster,s,{pity_after_misses:-1}));assert(before===JSON.stringify(s),"rejected mutation");});
  test("RNG-invalid",()=>{rejects(()=>k.initialState(0));rejects(()=>k.bounded(1,0));rejects(()=>k.spin(roster,{rng_version:"other",rng_state_slot:1,miss_streak:0}));});
  test("RNG-weighted",()=>{const weighted=k.freezeRoster(cat,owned,ids,{[ids[0]]:10});let s=k.initialState(17),num=0;for(let i=0;i<2000;i++){const r=k.spin(weighted,s,{pity_after_misses:null});num+=r.board.filter(x=>x===ids[0]).length;s=r.next_state;}assert(num/18000>0.80&&num/18000<0.87,"weight distribution");});
  test("MATH-N3-exact",()=>assert(counts.reduce((s,c,i)=>s+c*i,0)*9===8*3**9,"mean not 8/9"));
  return {results,fixtures,pitySeed,counts,total:counts.reduce((a,b)=>a+b,0),passed:results.filter(r=>r.pass).length};
}
function exactDistribution(n){
  // independent numeric enumeration; no pity, IID equal weights
  const b=Array(9).fill(0),counts=Array(9).fill(0),total=n**9;
  for(let i=0;i<total;i++){
    const m=Number(b[0]===b[1]&&b[1]===b[2])+Number(b[3]===b[4]&&b[4]===b[5])+Number(b[6]===b[7]&&b[7]===b[8])+Number(b[0]===b[3]&&b[3]===b[6])+Number(b[1]===b[4]&&b[4]===b[7])+Number(b[2]===b[5]&&b[5]===b[8])+Number(b[0]===b[4]&&b[4]===b[8])+Number(b[2]===b[4]&&b[4]===b[6]);
    counts[m]++;
    for(let j=0;j<9;j++){b[j]++;if(b[j]<n)break;b[j]=0;}
  }
  const lineSum=counts.reduce((s,c,i)=>s+c*i,0);
  if(lineSum*n*n!==8*total)throw new Error("enumeration mean mismatch");
  return {n,total,counts,p_match:(total-counts[0])/total,expected_lines:lineSum/total};
}
const report=runChecks(kernel);
const stats=[3,4,5,6].map(exactDistribution);
if(JSON.stringify(report.counts)!==JSON.stringify(stats[0].counts))throw new Error("independent enumeration mismatch");
console.log(JSON.stringify({report,stats},null,2));
if(report.passed!==report.results.length)process.exitCode=1;
