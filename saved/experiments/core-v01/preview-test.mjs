import {progression} from "./progression-engine.mjs";
import {fixtureContent} from "./progression-fixture.mjs";
import {createPreview} from "./preview-app.mjs";
function previewChecks(app,progression){
 const results=[];const assert=(x,m)=>{if(!x)throw Error(m);};const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const test=(id,fn)=>{try{fn();results.push({id,pass:true});}catch(e){results.push({id,pass:false,error:e.message});}};
 function mem(){const d={};return {d,read:k=>d[k]??null,replace(k,v){d[k]=v;}};}
 function fresh(seed=42){const store=mem();return {store,c:app.createController(store,()=>seed)};}
 function play(c){c.start("grove");for(let i=0;i<5000&&c.view().state.active_run.state.status==="running";i++){const r=c.view().state.active_run.state;if(r.energy_milli>=r.rules.spin_cost_milli&&r.spawn_queue.length===0)c.runAction("RequestSpin");c.tick();}assert(c.view().state.active_run.state.terminal_reason==="victory","not victory");}
 test("new-profile-map",()=>{const {c}=fresh(),s=c.view().state;assert(s.profile.credits===0&&app.map(s).includes("Шепчущая роща")&&app.map(s).includes("disabled"),"map");});
 test("locked-stage",()=>{const {c}=fresh(),s=c.view().state;c.start("grove_deep");assert(c.view().state===s&&c.view().notice,"stage gate");});
 test("battle-shell-nine-cells",()=>{const {c}=fresh();c.start("grove");const s=c.view().state;assert(app.battleShell(s).includes('id="summon"')&&app.board(s.active_run.state).match(/class="cell /g).length===9,"board");});
 test("real-slot-and-queue",()=>{const {c}=fresh(7722);c.start("grove");c.runAction("RequestSpin");const r=c.view().state.active_run.state;assert(r.last_spin.paylines.length===8&&r.units.length===6&&r.spawn_queue.length===2&&app.board(r).match(/cell matched/g).length===9,"slot mismatch");assert(app.arena(r).includes("unit-hp"),"arena");});
 test("pause-stops-ticks",()=>{const {c}=fresh();c.start("grove");c.tick();c.pause();const s=c.view().state;c.tick();assert(c.view().state===s,"paused ticks");c.runAction("Resume");c.tick();assert(c.view().state.active_run.state.tick===2,"resume");});
 test("reopen-pauses-without-reroll",()=>{const {c,store}=fresh(7722);c.start("grove");c.runAction("RequestSpin");const r=c.view().state.active_run.state;const re=app.createController(store,()=>5),after=re.view().state.active_run.state;assert(after.status==="paused"&&same(r.last_spin,after.last_spin)&&same(r.spawn_queue,after.spawn_queue)&&same(r.slot,after.slot),"reopen");});
 test("full-game-loop",()=>{const {c,store}=fresh();play(c);const s=c.view().state;assert(s.profile.credits===175&&app.result(s).includes("175"),"reward");c.apply("AcknowledgeResult");c.apply("UpgradeHero",{hero_id:"capybara_paladin"});const re=app.createController(store,()=>42);assert(re.view().state.profile.credits===75&&re.view().state.profile.owned_heroes.capybara_paladin===2,"persistence");});
 test("unlock-keeps-roster",()=>{const {c}=fresh();play(c);c.apply("AcknowledgeResult");const s=c.view().state;c.apply("UnlockHero",{hero_id:"fox_assassin"});const a=c.view().state;assert(a.profile.credits===75&&same(a.profile.roster_ids,s.profile.roster_ids)&&app.collection(a).includes("Лиса"),"unlock");c.apply("SetRoster",{ids:["fox_assassin","duck_mage","turtle_guardian"]});assert(c.view().state.profile.roster_ids.includes("fox_assassin"),"roster");});
 test("recover-explicit",()=>{const {c,store}=fresh();c.start("grove");store.d.primary="bad";const re=app.createController(store,()=>42);assert(re.view().recovered,"no recovery");re.start("grove");assert(re.view().recovered&&re.view().state.active_run===null,"silent recovery");re.confirmRecovery();re.start("grove");assert(!re.view().recovered&&re.view().state.active_run,"recovery failure");});
 test("corrupt-no-reset",()=>{const {store}=fresh();store.d.primary="bad";store.d.backup="bad";const re=app.createController(store,()=>42);assert(re.view().fatal&&store.d.primary==="bad","silent reset");});
 test("storage-failure-no-publish",()=>{const {c,store}=fresh();const before=c.view().state;store.replace=()=>{throw Error("quota");};c.start("grove");assert(c.view().fatal&&c.view().state===before,"published failed state");});
 test("local-adapter-prefix",()=>{const m=new Map(),local={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},a=app.storageAdapter(local);a.replace("primary","x");assert(a.read("primary")==="x"&&m.has("pocket-beasts-preview-v1:primary"),"prefix");});
 return {passed:results.filter(x=>x.pass).length,results};
}
const report=previewChecks(createPreview(progression,fixtureContent),progression);console.log(JSON.stringify(report,null,2));if(report.passed!==report.results.length)process.exitCode=1;
