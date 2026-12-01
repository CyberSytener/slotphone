import {readFileSync,writeFileSync} from 'node:fs';
import {groveContent} from './grove-content.mjs';
function buildGrove(html,contentFn){
 function once(n,r){if(html.split(n).length!==2)throw Error("unexpected source "+n.slice(0,100));html=html.replace(n,()=>r);}
 once("function createPreview(progression,fixtureContent){",contentFn+"\nfunction createPreview(progression,fixtureContent){");
 once("const cat=progression.catalog(fixtureContent());","const cat=progression.catalog(groveContent(fixtureContent));");
 html=html.replaceAll("pocket-beasts-preview-v1:","pocket-beasts-grove-v2:");
 once("EXPERIMENT • M5 ART","EXPERIMENT • GROVE v2");
 once("<title>Pocket Beasts — M5 Art Preview</title>","<title>Pocket Beasts — Whispering Grove v2</title>");
 once('  function arena(r){',`  const enemyNames={mushroom:"Гриб-прислужник",thorn_slime:"Терновый слизень",spriggan:"Лесной спригган",mushroom_lord:"Giant Mushroom Lord"};
  const enemyIcons={mushroom:"🍄",thorn_slime:"🟢",spriggan:"🌿",mushroom_lord:"🍄"};
  function arena(r){`);
 once('icon=enemy?"🍄":meta(id)[2]','icon=enemy?(enemyIcons[id]??"🍄"):meta(id)[2]');
 once('${enemy?"foe":""}" style="left:','${enemy?"foe "+id:""}" style="left:');
 once('esc(enemy?"Гриб":meta(id)[0])','esc(enemy?(enemyNames[id]??id):meta(id)[0])');
 once('${enemy?icon:artwork(id,"battle",icon)}','${enemy?`<img class="pb-art pb-enemy" src="./grove-assets/enemies/${id}.svg" alt="" draggable="false" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="pb-fallback" hidden>${icon}</span>`:artwork(id,"battle",icon)}');
 once('<div class="forest-layer"></div><div class="trail"></div>','<div class="forest-layer"></div><div class="trail"></div>');
 once('<div class="meter"><i id="base-bar"></i></div><div class="arena"','<div class="meter"><i id="base-bar"></i></div><div id="boss-hud" class="boss-hud" hidden><div><strong>Giant Mushroom Lord</strong><span id="boss-health"></span></div><div class="meter"><i id="boss-bar"></i></div></div><div class="arena"');
 once('el("base-bar").style.width=(100*r.base_hp/r.rules.base_hp)+"%";',`el("base-bar").style.width=(100*r.base_hp/r.rules.base_hp)+"%";
        const boss=r.units.find(u=>u.definition_id==="mushroom_lord"&&u.team==="enemy");
        el("boss-hud").hidden=!boss;
        if(boss){el("boss-health").textContent=boss.hp+" / "+boss.max_hp;el("boss-bar").style.width=(100*boss.hp/boss.max_hp)+"%";}`);
 once('</style>',`\n/* Grove candidate: vector placeholders, separate terrain and enemies. */
.arena{background:#52794c url("./grove-assets/environment/forest.svg") center/cover no-repeat}.forest-layer,.trail{display:none}.foe{width:37px;z-index:2}.foe .unit-art{display:block;width:37px;height:40px}.foe.thorn_slime,.foe.thorn_slime .unit-art{width:46px}.foe.mushroom_lord{width:90px;z-index:3;transform:translate(-50%,-80%)}.foe.mushroom_lord .unit-art{width:90px;height:96px}.boss-hud{background:#452c32;border:1px solid #916056;border-radius:9px;padding:6px 9px;font-size:11px}.boss-hud[hidden]{display:none}.boss-hud>div:first-child{display:flex;justify-content:space-between;gap:6px;margin-bottom:4px;color:#f3d4ba}.boss-hud .meter i{background:#d6705d}.boss-hud .meter{height:7px}.stage-art{background:#597b48 url("./grove-assets/environment/forest.svg") center 45%/cover no-repeat}.stage-art>span{filter:drop-shadow(0 2px 4px #233b22);opacity:.9}
</style>`);
 return html;
}
writeFileSync(new URL('preview-grove.html',import.meta.url),buildGrove(readFileSync(new URL('preview-art.html',import.meta.url),'utf8'),groveContent.toString()));
