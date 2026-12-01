import {readFileSync,realpathSync,lstatSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
const here=new URL('.',import.meta.url);
const contract=JSON.parse(readFileSync(new URL('asset-contract.json',here),'utf8'));
const root=realpathSync(new URL('preview-assets/',here));
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const manifest=readFileSync(join(root,'manifest.json'));
need(sha(manifest)===contract.manifest_sha256,'MANIFEST_HASH');
const m=JSON.parse(manifest);
need(m.schema_version===1&&m.status==='candidate_only','MANIFEST_STATUS');
need(Array.isArray(m.assets)&&m.assets.length===contract.files.length,'ASSET_COUNT');
for(const e of contract.files){
 const records=m.assets.filter(r=>r.path===e.path);need(records.length===1,'MISSING_OR_DUP '+e.path);
 const r=records[0],p=resolve(root,e.path);
 need(p.startsWith(root+sep)&&realpathSync(p)===p&&!lstatSync(p).isSymbolicLink(),'PATH '+e.path);
 const b=readFileSync(p);
 need(b.length>=33&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString('ascii',12,16)==='IHDR','PNG '+e.path);
 need(b.readUInt32BE(16)===e.width&&b.readUInt32BE(20)===e.height&&b[25]===6&&r.width===e.width&&r.height===e.height,'GEOMETRY '+e.path);
 need(sha(b)===r.sha256,'SHA '+e.path);
 if(r.pivot_px)need(r.pivot_px.every((v,i)=>Number.isInteger(v)&&v>=0&&v<[e.width,e.height][i]),'PIVOT '+e.path);
}
console.log('PASS: '+contract.files.length+' candidate asset headers, geometry and SHA-256 hashes');
