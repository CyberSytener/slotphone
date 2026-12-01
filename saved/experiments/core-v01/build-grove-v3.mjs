import {readFileSync,writeFileSync} from 'node:fs';
function upgrade(html){
 function once(n,r){if(html.split(n).length!==2)throw Error("unexpected source "+n.slice(0,100));html=html.replace(n,()=>r);}
 // Data-driven opt-in candidate, existing preview remains unchanged.
 once('x.version="grove_candidate_v2";','x.version="grove_candidate_v3";');
 html=html.replaceAll("pocket-beasts-grove-v2:","pocket-beasts-grove-v3:");
 once('EXPERIMENT • GROVE v2','EXPERIMENT • GROVE v3');
 once('<title>Pocket Beasts — Whispering Grove v2</title>','<title>Pocket Beasts — Whispering Grove v3</title>');
 once('base_damage:100,kill_energy_milli:0}','base_damage:100,kill_energy_milli:0,boss:true,stomp:{radius:95,damage:10,windup:12,period:100,trigger_range:95}}');
 once('wave_tick:0,spawn_cursor:0,base_hp:', 'wave_tick:0,spawn_cursor:0,wave_kills:0,base_hp:');
 once('if(enemy)for(const k of ["base_damage","kill_energy_milli"])need(int(d[k],0,1000000),"INVALID_"+k);',`if(enemy)for(const k of ["base_damage","kill_energy_milli"])need(int(d[k],0,1000000),"INVALID_"+k);
    if(d.stomp){need(enemy&&d.boss===true,"STOMP_REQUIRES_BOSS");for(const k of ["radius","damage","windup","period","trigger_range"])need(int(d.stomp[k],1,1000000),"INVALID_STOMP_"+k);need(d.stomp.period>d.stomp.windup,"INVALID_STOMP_PERIOD");}`);
 once('source:source??null};','source:source??null,boss:d.boss===true,stomp:d.stomp??null,stomp_ready_tick:s.tick+(d.stomp?.period??0),stomp_due_tick:null,stomp_center:null};');
 once('const snapshot=s.units.map(u=>({...u})).sort((a,b)=>a.instance_id-b.instance_id);','const snapshot=s.units.map(u=>({...u})).sort((a,b)=>a.instance_id-b.instance_id);');
 once('const live=byId.get(u.instance_id);live.cooldown_ticks=Math.max(0,u.cooldown_ticks-1);',`const live=byId.get(u.instance_id);live.cooldown_ticks=Math.max(0,u.cooldown_ticks-1);
      if(u.stomp){
        if(u.stomp_due_tick!==null){
          if(s.tick>=u.stomp_due_tick){
            const targets=snapshot.filter(v=>v.team==="hero"&&Math.abs(v.x-u.stomp_center)<=u.stomp.radius);
            for(const v of targets)damage.set(v.instance_id,(damage.get(v.instance_id)||0)+u.stomp.damage);
            emit("BossStomp",{unit_id:u.instance_id,center:u.stomp_center,radius:u.stomp.radius,damage:u.stomp.damage,target_ids:targets.map(v=>v.instance_id)});
            live.stomp_due_tick=null;live.stomp_center=null;live.stomp_ready_tick=s.tick+u.stomp.period;
          }
          continue;
        }
        if(s.tick>=u.stomp_ready_tick&&snapshot.some(v=>v.team==="hero"&&Math.abs(v.x-u.x)<=u.stomp.trigger_range)){
          live.stomp_due_tick=s.tick+u.stomp.windup;live.stomp_center=u.x;
          emit("BossStompWarning",{unit_id:u.instance_id,center:u.x,radius:u.stomp.radius,due_tick:live.stomp_due_tick});
          continue;
        }
      }`);
 once('const survivors=[];', 'const survivors=[];let bossLeaked=false;');
 once('s.metrics.kills++;gain(s,u.kill_energy_milli,emit,"kill");','s.metrics.kills++;s.wave_kills++;gain(s,u.kill_energy_milli,emit,"kill");');
 once('s.metrics.leaks++;const amount=', 's.metrics.leaks++;if(u.boss)bossLeaked=true;const amount=');
 once('if(s.base_hp===0){end(s,emit,"base_destroyed");return;}', 'if(bossLeaked){end(s,emit,"boss_escaped");return;}if(s.base_hp===0){end(s,emit,"base_destroyed");return;}');
 once('const final=s.wave_index===s.waves.length-1,reward=w.reward+(final&&s.first_clear?s.rules.first_clear_bonus:0);',`const final=s.wave_index===s.waves.length-1;
      // Kills alone earn the ordinary wave payout; leaks can still advance a wave.
      need(int(s.wave_kills,0,w.spawns.length),"INVALID_WAVE_KILLS");
      const reward=Math.floor(w.reward*s.wave_kills/w.spawns.length)+(final&&s.first_clear?s.rules.first_clear_bonus:0);`);
 once('emit("WaveSettled",{wave_index:s.wave_index,reward,credits:s.credits});','emit("WaveSettled",{wave_index:s.wave_index,reward,credits:s.credits,kills:s.wave_kills,total:w.spawns.length});');
 once('s.wave_index++;s.wave_tick=0;s.spawn_cursor=0;','s.wave_index++;s.wave_tick=0;s.spawn_cursor=0;s.wave_kills=0;');
 once('need(int(s.energy_milli,0,s.rules.energy_cap_milli)&&int(s.base_hp,0,s.rules.base_hp),"RESOURCE_INVARIANT");','need(int(s.energy_milli,0,s.rules.energy_cap_milli)&&int(s.base_hp,0,s.rules.base_hp),"RESOURCE_INVARIANT");need(int(s.wave_kills,0,s.spawn_cursor),"WAVE_KILL_INVARIANT");');
 once('const units=r.units.map(u=>','const warning=r.units.filter(u=>u.stomp&&u.stomp_due_tick!==null).map(u=>`<div class="stomp-zone" style="left:${8+(u.stomp_center-u.stomp.radius)/r.rules.arena_length*84}%;width:${2*u.stomp.radius/r.rules.arena_length*84}%" aria-label="Зона удара босса"></div>`).join("");\n    const units=r.units.map(u=>');
 once('${units}${r.status==="paused"?','${warning}${units}${r.status==="paused"?');
 once('base_destroyed:"База разрушена",','base_destroyed:"База разрушена",boss_escaped:"Босс прорвался к базе",');
 once('el("boss-health").textContent=boss.hp+" / "+boss.max_hp;','el("boss-health").textContent=(boss.stomp_due_tick!==null?"Удар! · ":"")+boss.hp+" / "+boss.max_hp;');
 once('</style>','\n.stomp-zone{position:absolute;top:32%;height:67%;background:#f1774140;border:2px dashed #ffbe78;border-radius:45%;z-index:1;pointer-events:none}.boss-hud:has(+.arena .stomp-zone){border-color:#ffbe78}\n</style>');
 return html;
}
writeFileSync(new URL('preview-grove-v3.html',import.meta.url),upgrade(readFileSync(new URL('preview-grove.html',import.meta.url),'utf8')));
