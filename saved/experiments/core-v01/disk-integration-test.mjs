import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {progression as p} from './progression-engine.mjs';
import {fixtureContent} from './progression-fixture.mjs';
import {nodeStorage} from './node-storage.mjs';
const dir=mkdtempSync(join(tmpdir(),'pocket-beasts-integrated-'));
try{
  const cat=p.catalog(fixtureContent()),repo=p.repository(nodeStorage(dir));
  let ss=p.session(cat,repo);ss.begin();
  const act=(t,q={})=>{const r=ss.apply(p.command(ss.state,t,q));assert.equal(r.ok,true,r.reason);return r;};
  act('StartRun',{stage_id:'grove',seed:7722});
  const q={run_id:ss.state.active_run.state.run_id};const cmd=p.command(ss.state,'RequestSpin',q);
  assert.equal(ss.apply(cmd).ok,true);const paid=ss.state;
  ss=p.session(cat,p.repository(nodeStorage(dir)));assert.deepEqual(ss.state,paid);assert.equal(ss.apply(cmd).ok,false);
  assert.equal(ss.pauseOnOpen().ok,true);act('Resume',q);
  for(let i=0;i<5000&&ss.state.active_run.state.status==='running';i++){
    ss.apply(p.command(ss.state,'RequestSpin',q));act('Tick',q);
  }
  assert.equal(ss.state.active_run.state.terminal_reason,'victory');assert.equal(ss.state.profile.credits,175);
  act('AcknowledgeResult');act('UpgradeHero',{hero_id:'capybara_paladin'});
  ss=p.session(cat,p.repository(nodeStorage(dir)));assert.equal(ss.state.profile.credits,75);assert.equal(ss.state.profile.owned_heroes.capybara_paladin,2);
  writeFileSync(join(dir,'primary.json'),'corrupt');
  ss=p.session(cat,p.repository(nodeStorage(dir)));assert.equal(ss.recovered,true);assert.equal(ss.state.profile.credits,175);
  console.log('PASS: integrated disk cycle');
}finally{rmSync(dir,{recursive:true,force:true});}
