// M4 preview only; no production dependencies.
function createPreview(progression,fixtureContent){
  const cat=progression.catalog(fixtureContent());
  const heroNames={capybara_paladin:["Капибара","Паладин","🦫","#bd754e"],turtle_guardian:["Черепаха","Защитник","🐢","#6c9867"],duck_mage:["Утка","Маг","🦆","#9373bd"],fox_assassin:["Лиса","Ассасин","🦊","#c87344"],owl_engineer:["Сова","Инженер","🦉","#b9a165"],hamster_berserker:["Хомяк","Берсерк","🐹","#bd694f"]};
  const stageNames={grove:"Шепчущая роща",grove_deep:"Глубины рощи"};
  const messages={NO_ENERGY:"Недостаточно энергии",CAPACITY:"Очередь заполнена — дождитесь освобождения места",INVALID_PHASE:"Бой на паузе",RUN_ACTIVE:"Сначала завершите бой",INSUFFICIENT_CREDITS:"Недостаточно монет",LOCKED_HERO:"Сначала пройдите рощу",STAGE_LOCKED:"Территория закрыта",LEVEL_CAP:"Максимальный уровень",STORAGE_ERROR_RELOAD_REQUIRED:"Ошибка сохранения. Перезагрузите страницу.",CONTENT_MISMATCH_RESTORE_OR_MIGRATE:"Версия сохранения несовместима. Требуется миграция.",RECOVERY_CONFIRMATION_REQUIRED:"Подтвердите восстановление резервной копии."};
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const meta=id=>heroNames[id]??["?","?","?","#888"];
  function createController(storage,seedSource){
    let session=null, fatal="", notice="", approvedRecovery=false, events=[];
    try{
      session=progression.session(cat,progression.repository(storage));
      if(!session.state)session.begin("browser");
      if(session.state.content_version!==cat.version||session.state.content_fingerprint!==cat.fingerprint)throw Error("CONTENT_MISMATCH_RESTORE_OR_MIGRATE");
      if(!session.recovered){const r=session.pauseOnOpen();if(!r.ok)throw Error(r.reason);}
    }catch(e){fatal=messages[e.message]??"Не удалось открыть сохранение: "+e.message;}
    const view=()=>({state:session?.state??null,fatal,notice,recovered:Boolean(session?.recovered&&!approvedRecovery),events});
    function fail(msg){fatal=msg;events=[];return view();}
    function apply(type,payload={}){
      events=[];
      if(fatal||!session?.state)return view();
      if(session.recovered&&!approvedRecovery){notice=messages.RECOVERY_CONFIRMATION_REQUIRED;return view();}
      try{
        const s=session.state;
        const r=session.apply(progression.command(s,type,payload),approvedRecovery);
        if(!r.ok){
          if(r.reason==="STORAGE_ERROR_RELOAD_REQUIRED"||r.reason==="CONTENT_MISMATCH_RESTORE_OR_MIGRATE")return fail(messages[r.reason]??r.reason);
          if(type!=="Tick")notice=messages[r.reason]??r.reason;
        }else{events=r.events; if(type!=="Tick")notice="";if(type==="UnlockHero")notice="Герой открыт";if(type==="UpgradeHero")notice="Уровень повышен";if(type==="SetRoster")notice="Состав сохранён";}
      }catch(e){return fail("Ошибка ядра: "+e.message);}
      return view();
    }
    function runAction(type){const id=session?.state?.active_run?.state?.run_id;if(!id)return view();return apply(type,{run_id:id});}
    function confirmRecovery(){
      if(fatal||!session?.recovered)return view();
      approvedRecovery=true;notice="Резервная копия принята. Последняя операция могла быть потеряна.";
      if(session.state.active_run?.state.status==="running"){const r=runAction("Pause");if(!r.fatal)notice="Резервная копия принята. Бой приостановлен.";}
      return view();
    }
    function start(id){let seed;try{seed=seedSource();}catch(e){return fail("Генератор seed недоступен: "+e.message);}return apply("StartRun",{stage_id:id,seed});}
    function tick(){return !fatal&&!view().recovered&&session?.state?.active_run?.state?.status==="running"?runAction("Tick"):view();}
    function pause(){return session?.state?.active_run?.state?.status==="running"?runAction("Pause"):view();}
    return {view,apply,start,runAction,tick,pause,confirmRecovery,fail};
  }
  function storageAdapter(local,prefix="pocket-beasts-preview-v1:"){
    return {read(name){return local.getItem(prefix+name);},replace(name,value){local.setItem(prefix+name,value);}};
  }
  const btn=(action,label,disabled=false,extra="",klass="")=>`<button type="button" class="${klass}" data-action="${action}" ${extra} ${disabled?"disabled":""}>${esc(label)}</button>`;
  const badge=id=>{const [name,role,icon,color]=meta(id);return `<span class="token" style="--token:${color}" aria-label="${esc(name+" "+role)}">${icon}</span>`;};
  function header(s){return `<header><div class="brand"><span class="sigil">✦</span><div><small>EXPERIMENT • M4</small><strong>Pocket Beasts</strong></div></div><div class="money"><span>◈</span> <b id="credits">${s.profile.credits}</b></div></header>`;}
  function nav(screen){return `<nav aria-label="Навигация">${btn("map","Карта",false,"",screen==="map"?"selected":"")}${btn("collection","Коллекция",false,"",screen==="collection"?"selected":"")}</nav>`;}
  function map(s){
    const cards=cat.stages.map((d,i)=>{const open=progression.stageOpen(cat,s.profile,d.id),clear=s.profile.cleared_stage_ids.includes(d.id);return `<article class="stage ${i?"deep":""}"><div class="stage-art"><span>${i?"🌙":"🌲"}</span></div><div class="stage-info"><small>${clear?"ПРОЙДЕНО":open?"ДОСТУПНО":"ЗАКРЫТО"}</small><h2>${stageNames[d.id]}</h2><p>${d.waves.length} волн · ${d.waves.reduce((a,w)=>a+w.reward,0)} монет</p>${!open?`<p>Нужно: сила ${d.min_power}${d.requires_heroes.length?", "+d.requires_heroes.map(h=>meta(h)[0]).join(", "):""}${d.requires_stages.length?", пройти рощу":""}</p>`:""}${btn("start",open?"В бой":"Закрыто",!open,`data-id="${d.id}"`,"primary")}</div></article>`;}).join("");
    return `<section class="screen lobby"><p class="eyebrow">КАРТА МИРА</p><h1>В путь!</h1><div class="roster-strip">${s.profile.roster_ids.map(badge).join("")}<span>Отряд · 3 героя<br><small>Сила коллекции ${progression.power(s.profile)}</small></span></div>${cards}</section>${nav("map")}`;
  }
  function collection(s,draft){
    const p=s.profile,selected=draft??p.roster_ids;
    const cards=cat.heroes.map(h=>{const level=p.owned_heroes[h.id],owned=Boolean(level),on=selected.includes(h.id),cost=owned?h.levels[level-1].upgrade_cost:h.unlock_cost,gate=h.requires_stages.every(x=>p.cleared_stage_ids.includes(x)),[name,role]=meta(h.id),l=h.levels[(level??1)-1];return `<article class="hero-card ${owned?"":"locked"}"><div class="hero-head">${badge(h.id)}<div><h3>${name}</h3><small>${role} · ${owned?"ур. "+level:"закрыт"}</small></div></div><div class="stats"><span>HP ${l.hp}</span><span>ATK ${l.attack}</span></div>${owned?btn("upgrade",cost===null?"Макс. уровень":"Улучшить · "+cost,cost===null||p.credits<cost,`data-id="${h.id}"`):btn("unlock",gate?"Открыть · "+cost:"После рощи",!gate||p.credits<cost,`data-id="${h.id}"`)}${owned?btn("pick",on?"✓ В отряде":"В отряд",!on&&selected.length>=3,`data-id="${h.id}"`,on?"selected":""):""}</article>`;}).join("");
    const changed=JSON.stringify(selected.slice().sort())!==JSON.stringify(p.roster_ids.slice().sort());
    return `<section class="screen lobby"><p class="eyebrow">КОЛЛЕКЦИЯ</p><h1>Твои звери</h1><div class="roster-editor"><div class="roster-strip">${selected.map(badge).join("")}<span>${selected.length}/3 в составе</span></div><p>Уберите героя, затем добавьте другого. Слот использует только сохранённый состав.</p>${btn("save-roster","Сохранить состав",selected.length!==3||!changed,"","primary")}</div><div class="hero-grid">${cards}</div></section>${nav("collection")}`;
  }
  function battleShell(s){return `<section class="screen battle"><div class="battle-title"><div><p class="eyebrow">ПОЛЕ БОЯ</p><h2>${stageNames[s.active_run.stage_id]}</h2></div><button type="button" id="pause" data-action="pause">Пауза</button></div><div class="battle-stats"><span id="wave"></span><span id="base-label"></span></div><div class="meter"><i id="base-bar"></i></div><div class="arena" id="arena" aria-label="Поле боя"></div><div class="arena-caption"><span id="army"></span><span id="queue"></span></div><section class="altar"><div class="altar-head"><small>АЛТАРЬ ПРИЗЫВА</small><span id="energy"></span></div><div id="board" class="board"></div><p id="spin-note" class="spin-note" aria-live="polite"></p><button type="button" id="summon" class="primary summon" data-action="spin">ПРИЗВАТЬ · 1 ⚡</button><small id="blocked" class="blocked"></small></section><button type="button" class="subtle" data-action="abandon">Завершить забег</button></section>`;}
  function arena(r){
    const units=r.units.map(u=>{const enemy=u.team==="enemy",id=u.definition_id,icon=enemy?"🍄":meta(id)[2],left=8+u.x/r.rules.arena_length*84,top=40+(u.instance_id%4)*13+(enemy?0:5),hp=100*u.hp/u.max_hp;return `<div class="unit ${enemy?"foe":""}" style="left:${left}%;top:${top}%" title="${esc(enemy?"Гриб":meta(id)[0])} HP ${u.hp}/${u.max_hp}"><div class="unit-hp"><i style="width:${hp}%"></i></div><span>${icon}</span></div>`;}).join("");
    return `<div class="forest-layer"></div><div class="trail"></div><div class="base" title="База">🏰</div>${units}${r.status==="paused"?'<div class="pause-overlay">Пауза</div>':""}`;
  }
  function board(r){const b=r.last_spin?.board??Array(9).fill(null),matched=new Set((r.last_spin?.paylines??[]).flatMap(x=>x.cells));return b.map((id,i)=>`<div class="cell ${matched.has(i)?"matched":""}">${id?badge(id):'<span class="empty">✦</span>'}</div>`).join("");}
  function result(s){const r=s.active_run.state,won=r.terminal_reason==="victory",why={victory:"Все волны пройдены",base_destroyed:"База разрушена",timeout:"Время волны истекло",abandoned:"Забег завершён игроком"};return `<section class="screen result"><div class="result-emblem">${won?"✦":"◇"}</div><p class="eyebrow">${stageNames[s.active_run.stage_id]}</p><h1>${won?"Победа!":"Забег завершён"}</h1><p>${esc(why[r.terminal_reason]??r.terminal_reason)}</p><div class="reward"><small>ЗАРАБОТАНО</small><strong>◈ ${r.earned_credits}</strong><small>Уже зачислено в кошелёк</small></div><div class="result-stats"><span>Прокруток <b>${r.metrics.spins}</b></span><span>Призывов <b>${r.metrics.summons}</b></span><span>Побеждено <b>${r.metrics.kills}</b></span></div>${r.metrics.expired?`<p>${r.metrics.expired} ожидающих призывов истекли.</p>`:""}${btn("ack","В коллекцию",false,"","primary")}</section>`;}
  function mount(doc,win){
    const app=doc.getElementById("app");
    let ctrl;
    try{ctrl=createController(storageAdapter(win.localStorage),()=>{let n=0;do{n=win.crypto.getRandomValues(new Uint32Array(1))[0];}while(n===0);return n;});}
    catch(e){app.textContent="Локальное хранилище недоступно: "+e.message;return null;}
    let screen="map",draft=null,mode="",lastSpin=null,noticeTimer=0;
    const el=id=>doc.getElementById(id);
    function render(force=false){
      const v=ctrl.view(),s=v.state;
      if(v.fatal||!s){if(mode!=="fatal"){app.innerHTML=`<section class="screen result"><h1>Ошибка</h1><p>${esc(v.fatal||"Нет профиля")}</p><button data-action="reload">Перезагрузить</button></section>`;mode="fatal";}return;}
      if(v.recovered){if(mode!=="recovery"){app.innerHTML=`<section class="screen result"><h1>Восстановление</h1><p>Основное сохранение повреждено. Доступна предыдущая ревизия ${s.revision}. Последняя операция может быть потеряна.</p>${btn("recover","Принять резервную копию",false,"","primary")}</section>`;mode="recovery";}return;}
      const r=s.active_run?.state, next=r?(r.status==="terminal"?"result":"battle"):screen;
      if(force||mode!==next){mode=next;lastSpin=null;app.innerHTML=header(s)+(next==="battle"?battleShell(s):next==="result"?result(s):next==="collection"?collection(s,draft):map(s))+'<div id="notice" class="notice" role="status"></div>';}
      if(el("credits"))el("credits").textContent=s.profile.credits;
      if(next==="battle"){
        el("wave").textContent="Волна "+(r.wave_index+1)+" / "+r.waves.length;
        el("base-label").textContent="База "+r.base_hp+" / "+r.rules.base_hp;
        el("base-bar").style.width=(100*r.base_hp/r.rules.base_hp)+"%";
        el("arena").innerHTML=arena(r);
        el("army").textContent="Отряд "+r.units.filter(u=>u.team==="hero").length+"/"+r.rules.capacity;
        el("queue").textContent="Очередь "+r.spawn_queue.length+"/"+r.rules.queue_capacity;
        el("energy").textContent="⚡ "+(r.energy_milli/1000).toFixed(1)+" / "+r.rules.energy_cap_milli/1000;
        const spinId=r.last_spin?.spin_id??"initial";
        if(lastSpin!==spinId){el("board").innerHTML=board(r);el("spin-note").textContent=r.last_spin?(r.last_spin.pity_applied?"Защита от неудач · ":"")+(r.last_spin.paylines.length?r.last_spin.paylines.length+" комбинаций":"Нет комбинаций"):"Нажмите «Призвать»";lastSpin=spinId;}
        const blocked=r.status!=="running"?"Бой на паузе":r.energy_milli<r.rules.spin_cost_milli?"Энергия восстанавливается":r.rules.queue_capacity-r.spawn_queue.length<8?"Очередь заполнена":"";
        el("summon").disabled=Boolean(blocked);el("blocked").textContent=blocked||"Каждая линия призывает одного героя";
        el("pause").textContent=r.status==="paused"?"Продолжить":"Пауза";
      }
      if(el("notice")&&v.notice){el("notice").textContent=v.notice;el("notice").classList.add("show");if(force){win.clearTimeout(noticeTimer);noticeTimer=win.setTimeout(()=>{el("notice")?.classList.remove("show");},2500);}}
    }
    app.addEventListener("click",e=>{
      const b=e.target.closest("button[data-action]");if(!b||b.disabled)return;
      const act=b.dataset.action,id=b.dataset.id,v=ctrl.view(),s=v.state;
      if(act==="reload"){win.location.reload();return;}
      if(act==="recover"){ctrl.confirmRecovery();render(true);return;}
      if(v.fatal||v.recovered||!s)return;
      if(act==="map"||act==="collection"){screen=act;draft=null;render(true);return;}
      if(act==="start")ctrl.start(id);
      else if(act==="spin")ctrl.runAction("RequestSpin");
      else if(act==="pause")ctrl.runAction(s.active_run.state.status==="paused"?"Resume":"Pause");
      else if(act==="abandon"){if(!win.confirm("Завершить забег? Уже полученные награды сохранятся."))return;ctrl.runAction("Abandon");}
      else if(act==="ack"){ctrl.apply("AcknowledgeResult");screen="collection";draft=null;}
      else if(act==="unlock")ctrl.apply("UnlockHero",{hero_id:id});
      else if(act==="upgrade")ctrl.apply("UpgradeHero",{hero_id:id});
      else if(act==="pick"){draft=(draft??s.profile.roster_ids).slice();if(draft.includes(id))draft=draft.filter(x=>x!==id);else if(draft.length<3&&Object.hasOwn(s.profile.owned_heroes,id))draft.push(id);}
      else if(act==="save-roster"){const r=ctrl.apply("SetRoster",{ids:draft});if(!r.fatal&&r.events.some(e=>e.type==="RosterChanged"))draft=null;}
      render(true);
    });
    doc.addEventListener("visibilitychange",()=>{if(doc.hidden){ctrl.pause();render(true);}});
    win.addEventListener("pagehide",()=>ctrl.pause());
    win.addEventListener("storage",e=>{if(e.key===null||e.key.startsWith("pocket-beasts-preview-v1:")){ctrl.fail("Сохранение изменено в другой вкладке. Закройте её и перезагрузите эту страницу.");render(true);}});
    const timer=win.setInterval(()=>{if(doc.hidden)return;const before=ctrl.view();if(!before.fatal&&!before.recovered&&before.state?.active_run?.state?.status==="running"){ctrl.tick();render();}},50);
    render(true);return {controller:ctrl,stop:()=>win.clearInterval(timer)};
  }
  return {cat,createController,storageAdapter,map,collection,battleShell,arena,board,result,mount};
}
export {createPreview};
