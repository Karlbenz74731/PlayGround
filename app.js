const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={coins:4280,gems:86,energy:38,level:7,name:'Mia',needs:{Hunger:78,Hygiene:92,Energie:64,Freude:85,Sozial:71}};
const activityText={Entspannen:'Sofa mag ich!',Kochen:'Das riecht lecker.',Lesen:'Was für eine Geschichte.',Gärtnern:'Die Blumen wachsen!',Sport:'Ein kleines Workout.',Schlafen:'Gute Nacht!',Spazieren:'Frische Luft ist schön.'};
function fmt(n){return n.toLocaleString('de-DE')}
function sync(){ $('#coins').textContent=fmt(state.coins);$('#gems').textContent=fmt(state.gems);$('#energy').textContent=state.energy+'/50';$('#level').textContent=state.level }
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1800)}
function openPanel(title,html){$('#panelTitle').textContent=title;$('#panelContent').innerHTML=html;$('#panel').classList.add('open')}
function closePanel(){ $('#panel').classList.remove('open') }
$('#closePanel').onclick=closePanel;

function lifePanel(){
  const needs=Object.entries(state.needs).map(([k,v])=>`<div class="need"><div class="need-icon">${{Hunger:'🍎',Hygiene:'🛁',Energie:'⚡',Freude:'🌟',Sozial:'💬'}[k]}</div><div class="track"><div class="fill" style="width:${v}%"></div></div><span>${v}%</span></div>`).join('');
  openPanel('Mein Leben',`<div class="needs">${needs}</div><div class="grid" style="margin-top:18px">${actionCard('🛋️','Entspannen','-5 Min.')}${actionCard('🍳','Kochen','+ Hunger')}${actionCard('📖','Lesen','+ Freude')} ${actionCard('🌷','Gärtnern','+ Soziales')}</div>`)
}
function actionCard(icon,title,sub){return `<button class="card" data-action-card="${title}"><div class="emoji">${icon}</div><b>${title}</b><small>${sub}</small></button>`}
function buildPanel(){const items=[['🛋️','Kuschelsessel','420'],['🛏️','Himmelbett','680'],['🪴','Palme','180'],['📺','Flachbild-TV','540'],['🪑','Esstisch','320'],['🖼️','Kunstdruck','150'],['🔥','Kamin','780'],['🌻','Blumenbeet','95'],['🎮','Spielkonsole','600']];openPanel('Bauen',`<div class="grid">${items.map((x,i)=>`<button class="card buy-item" data-price="${x[2]}" data-name="${x[1]}"><div class="emoji">${x[0]}</div><b>${x[1]}</b><small>● ${fmt(+x[2])}</small></button>`).join('')}</div>`)}
function shopPanel(){openPanel('Shop',`<div class="grid">${actionCard('☀️','Sonnenpaket','◆ 120')}${actionCard('🎁','Überraschungsbox','◆ 30')}${actionCard('👗','Neuer Look','● 900')}${actionCard('⚡','Energie voll','◆ 10')}${actionCard('🏡','Gartenset','● 1.200')}${actionCard('🐶','Kleine Maus','◆ 45')}</div>`)}
function socialPanel(){openPanel('Soziales',`<div class="grid"><button class="card"><div class="emoji">👩🏽</div><b>Lea</b><small>Beste Freundin</small></button><button class="card"><div class="emoji">👨🏻</div><b>Jonas</b><small>Nachbar</small></button><button class="card"><div class="emoji">👩🏼‍🦱</div><b>Emilia</b><small>Künstlering</small></button></div><button class="card" style="width:100%;margin-top:12px"><b>Neue Nachbarn entdecken</b><small>Suche im Viertel</small></button>`)}
function morePanel(){openPanel('Mehr',`<div class="grid">${actionCard('📷','Fotos','23 Bilder')}${actionCard('🎯','Aufgaben','4 offen')}${actionCard('🏆','Erfolge','12 von 40')}${actionCard('👤','Profil','Mia bearbeiten')}${actionCard('⚙️','Einstellungen','Sprache & Sound')}${actionCard('❓','Hilfe','Spieltipps')}</div>`)}

$$('.nav-btn').forEach(btn=>btn.onclick=()=>{ $$('.nav-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const p=btn.dataset.panel;if(p==='leben')lifePanel();if(p==='build')buildPanel();if(p==='shop')shopPanel();if(p==='social')socialPanel();if(p==='more')morePanel()});

document.addEventListener('click',e=>{
 const a=e.target.closest('[data-action-card]'); if(a){const name=a.dataset.actionCard;const ch=$('#character');ch.dataset.action='happy';$('#bubble').querySelector('span').textContent=name;$('#bubble').querySelector('.bubble-icon').textContent=a.querySelector('.emoji').textContent;toast(activityText[name]||'Toll gemacht!');setTimeout(()=>ch.dataset.action='idle',2100);if(name==='Kochen'||name==='Gärtnern')state.needs.Hunger=Math.min(100,state.needs.Hunger+8);if(name==='Entspannen'||name==='Lesen')state.needs.Freude=Math.min(100,state.needs.Freude+8);if(name==='Lesen')state.level=Math.min(99,state.level+1);sync();closePanel();}
 const item=e.target.closest('.buy-item');if(item){const price=+item.dataset.price;if(state.coins>=price){state.coins-=price;sync();item.classList.add('selected');toast(`${item.dataset.name} gekauft!`)}else toast('Nicht genug Münzen')}
});
$('#profileBtn').onclick=()=>{openPanel('Profil',`<div style="text-align:center;padding:12px"><div style="font-size:72px">🧑🏻</div><h3>${state.name} Sommerfeld</h3><p>Level ${state.level} • 3 Häuser • 1 Haustier</p><button class="card" style="width:100%;height:65px"><b>Aussehen bearbeiten</b></button></div>`)};
$('#cameraBtn').onclick=()=>{toast('Foto aufgenommen! 📷')};
$('#homeBtn').onclick=()=>{buildPanel()};
$('#bubble').onclick=lifePanel;
$('#character').onclick=()=>{toast('Mia ist bereit für ein Abenteuer')};
setInterval(()=>{state.needs.Energie=Math.max(35,state.needs.Energie-1);if(state.level>1){}},60000);
sync();lifePanel();
