import {readFileSync,writeFileSync} from 'node:fs';
function decoratePreview(html){
  function once(n,r){if(html.split(n).length!==2)throw Error("unexpected preview source: "+n.slice(0,80));html=html.replace(n,()=>r);}
  once('  const badge=id=>{const [name,role,icon,color]=meta(id);return `<span class="token" style="--token:${color}" aria-label="${esc(name+" "+role)}">${icon}</span>`;};',`  const artwork=(id,kind,fallback)=>Object.hasOwn(heroNames,id)&&["reel","portrait","battle"].includes(kind)?\`<img class="pb-art pb-\${kind}" src="./preview-assets/heroes/\${id}/\${kind}.png" alt="" draggable="false" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="pb-fallback" hidden>\${fallback}</span>\`:\`<span class="pb-fallback">\${fallback}</span>\`;
  const badge=(id,kind="reel")=>{const [name,role,icon,color]=meta(id);return \`<span class="token \${kind==="portrait"?"portrait-token":""}" style="--token:\${color}" aria-label="\${esc(name+" "+role)}">\${artwork(id,kind,icon)}</span>\`;};`);
  html=html.replaceAll(".map(badge)",".map(id=>badge(id))");
  once('<div class="hero-head">${badge(h.id)}<div>','<div class="hero-head">${badge(h.id,"portrait")}<div>');
  once('<span>${icon}</span></div>`;}).join("");','<span class="unit-art">${enemy?icon:artwork(id,"battle",icon)}</span></div>`;}).join("");');
  once('</style>',`\n.pb-art{display:block;object-fit:contain;width:100%;height:100%;pointer-events:none}.pb-art[hidden],.pb-fallback[hidden]{display:none!important}.token{overflow:hidden;position:relative}.portrait-token{width:54px!important;aspect-ratio:4/5!important;flex-shrink:0}.hero-card{min-width:0}.hero-head>div{min-width:0}.hero-head h3{overflow-wrap:anywhere}.unit:not(.foe){width:62px;z-index:1;transform:translate(-50%,-75%)}.unit:not(.foe) .unit-art{display:block;width:62px;height:62px}.unit:not(.foe) .unit-hp{width:31px;margin:0 auto}.cell .token{width:min(100%,57px);border:0;background:transparent;box-shadow:none}.cell.matched .token{filter:drop-shadow(0 1px 2px #161c1c)}.arena .base{z-index:0}@media(max-width:370px){.portrait-token{width:45px!important}.unit:not(.foe),.unit:not(.foe) .unit-art{width:53px}.unit:not(.foe) .unit-art{height:53px}.cell .token{width:min(100%,50px)}}\n</style>`);
  once('<title>Pocket Beasts — M4 Preview</title>','<title>Pocket Beasts — M5 Art Preview</title>');
  once('EXPERIMENT • M4','EXPERIMENT • M5 ART');return html;
}
writeFileSync(new URL('preview-art.html',import.meta.url),decoratePreview(readFileSync(new URL('preview.html',import.meta.url),'utf8')));
