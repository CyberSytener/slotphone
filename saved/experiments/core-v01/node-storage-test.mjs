import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {nodeStorage} from './node-storage.mjs';
const dir=mkdtempSync(join(tmpdir(),'pocket-beasts-'));
try{
  const a=nodeStorage(dir);assert.equal(a.read('primary'),null);
  a.replace('primary','first');assert.equal(nodeStorage(dir).read('primary'),'first');
  a.replace('backup',a.read('primary'));a.replace('primary','second');
  assert.equal(a.read('backup'),'first');assert.equal(a.read('primary'),'second');
  writeFileSync(join(dir,'primary.json.tmp'),'interrupted');assert.equal(nodeStorage(dir).read('primary'),'second');
  a.replace('primary','third');assert.equal(readFileSync(join(dir,'primary.json'),'utf8'),'third');assert.equal(existsSync(join(dir,'primary.json.tmp')),false);
  assert.throws(()=>a.read('../escape'),/INVALID_SLOT/);
  console.log('PASS: 8 filesystem assertions (real Linux temp directory; no power-loss test)');
}finally{rmSync(dir,{recursive:true,force:true});}
