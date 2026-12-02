import {classSlots} from "./class-slots.mjs";
function run(e){
 const checks=[];const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const ok=x=>{if(!x)throw Error("assert")};const test=(name,f)=>{try{f();checks.push({name,pass:true})}catch(x){checks.push({name,pass:false,error:String(x)})}};const rejects=f=>{let caught=false;try{f()}catch{caught=true}ok(caught)};
 const options={charges:{center_swap:2,reroll_cell:2,rotate_row:2,lock_cell:2},spins:4};
 const open=(seed=42,o=options)=>e.spin(e.init(seed,o),0);
 const pick=pred=>{for(let i=1;i<10000;i++){let s=open(i);if(pred(s))return s}throw Error("fixture")};
 test("classes",()=>ok(new Set(e.classes).size===6));
 test("six vs eight lines",()=>{const b=Array(9).fill("mage");ok(e.matches(b).length===6&&e.matches(b,8).length===8)});
 test("diagonal excluded",()=>{const b=["mage","archer","warrior","healer","mage","cavalry","spearman","warrior","mage"];ok(!e.matches(b).length&&e.matches(b,8).length===1)});
 test("replay",()=>ok(eq(open(),open())));
 test("invalid seed/rules",()=>{rejects(()=>e.init(0));rejects(()=>e.init(1,{lines:7}));rejects(()=>e.init(1,{weights:{mage:0}}))});
 test("budget and pending",()=>{const s=open();ok(s.remaining===3);rejects(()=>e.spin(s,s.revision))});
 for(const c of [0,1,2,3,5,6,7,8])test("swap "+c,()=>{const s=pick(x=>x.pending.board[c]!==x.pending.board[4]);const v=e.apply(s,s.revision,1,{skill:"center_swap",cell:c});const b=[...s.pending.board];[b[c],b[4]]=[b[4],b[c]];ok(eq(v.pending.board,b)&&v.rng===s.rng&&v.charges.center_swap===1&&eq(v.pending.raw_board,s.pending.raw_board))});
 test("illegal swap no mutation",()=>{const s=open();const before=JSON.stringify(s);rejects(()=>e.apply(s,s.revision,1,{skill:"center_swap",cell:4}));ok(before===JSON.stringify(s))});
 test("reroll deterministic",()=>{const s=open();const a={skill:"reroll_cell",cell:1},v=e.apply(s,s.revision,1,a);ok(eq(v,e.apply(s,s.revision,1,a))&&v.rng!==s.rng&&v.pending.board.every((x,i)=>i===1||x===s.pending.board[i]))});
 test("rotate",()=>{const s=pick(x=>new Set(x.pending.board.slice(0,3)).size>1);const v=e.apply(s,s.revision,1,{skill:"rotate_row",row:0,direction:1});const b=s.pending.board;ok(eq(v.pending.board,[b[2],b[0],b[1],...b.slice(3)])&&v.rng===s.rng)});
 test("lock preserved next spin",()=>{const s=open();const v=e.apply(s,s.revision,1,{skill:"lock_cell",cell:3});const z=e.settle(v,v.revision,1);const next=e.spin(z.state,z.state.revision);ok(next.pending.board[3]===s.pending.board[3]&&next.next_lock===null)});
 test("settle once on current state",()=>{const s=open();const z=e.settle(s,s.revision,1);ok(z.result.summons.length===e.matches(s.pending.board).length);rejects(()=>e.settle(z.state,z.state.revision,1));rejects(()=>e.settle(s,0,1))});
 test("reload pending",()=>{const s=open();const a={skill:"reroll_cell",cell:1};ok(eq(e.apply(s,s.revision,1,a),e.apply(JSON.parse(JSON.stringify(s)),s.revision,1,a)))});
 test("no charge",()=>{const s=open(42,{charges:{center_swap:0}});rejects(()=>e.apply(s,s.revision,1,{skill:"center_swap",cell:0}))});
 test("pity",()=>{let s=e.init(1,{spins:100,pity_after_misses:2});let seen=0;while(s.remaining){let v=e.spin(s,s.revision);if(s.misses>=2){ok(e.matches(v.pending.board).length>0);if(v.pending.pity_applied)seen++}s=e.settle(v,v.revision,v.spin_id).state}ok(seen>0)});
 const n=50000;let hits6=0,hits8=0,swapHits=0,lines6=0;let s=e.init(20261202,{spins:n});for(let i=0;i<n;i++){const v=e.spin(s,s.revision),b=v.pending.board,m=e.matches(b);hits6+=Number(m.length>0);hits8+=Number(e.matches(b,8).length>0);lines6+=m.length;if(!m.length){for(const c of [0,1,2,3,5,6,7,8]){const x=[...b];[x[4],x[c]]=[x[c],x[4]];if(e.matches(x).length){swapHits++;break}}}s=e.settle(v,v.revision,v.spin_id).state}
 return {checks,passed:checks.filter(x=>x.pass).length,n,hits6,hits8,swapHits,lines6,seed:20261202,notes:"Uniform draws, no pity, one hypothetical optimal swap per failed board, not a charge-limited playthrough. Tested exact function bodies in JS runtime; Node CLI and combat integration not run."}
}
const report=run(classSlots);console.log(JSON.stringify(report,null,2));if(report.passed!==report.checks.length)process.exitCode=1;
