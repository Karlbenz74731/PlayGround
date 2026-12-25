import * as THREE from 'https://esm.sh/three@0.160.0';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const canvas = $('#gameCanvas');

const STORAGE_KEY = 'mein-leben4-mobile-v1';
const WORLDS = [
  { id:'sonnen', name:'Sonnenhügel', desc:'Warme Vorstadt mit sanften Hügeln und Starter-Grundstücken.', color:'#79c95f', sky:'#8fd3ff', accent:'#f4d57a', art:'🌻' },
  { id:'hafen', name:'Hafenblick', desc:'Küste, Promenade und moderne Apartments.', color:'#7bc9a8', sky:'#a7dcff', accent:'#7fd0ff', art:'⚓' },
  { id:'wald', name:'Waldtal', desc:'Ruhige Natur, viel Grün und gemütliche Häuser.', color:'#67b86b', sky:'#9ed9ff', accent:'#9ad18d', art:'🌲' },
];

const CATALOG = [
  { id:'bed', name:'Doppelbett', cat:'Schlaf', price:900, emoji:'🛏️', w:2, d:3, h:1, color:0xc98aa4, action:'sleep', need:'Energie', gain:35, label:'Schlafen' },
  { id:'sofa', name:'Sofa', cat:'Wohnen', price:450, emoji:'🛋️', w:3, d:1, h:1, color:0x7db6d8, action:'sit', need:'Spaß', gain:18, label:'Entspannen' },
  { id:'tv', name:'Flachbild-TV', cat:'Wohnen', price:700, emoji:'📺', w:2, d:1, h:1.2, color:0x444b57, action:'watch', need:'Spaß', gain:28, label:'Fernsehen' },
  { id:'fridge', name:'Kühlschrank', cat:'Küche', price:800, emoji:'🧊', w:1, d:1, h:2, color:0xdfe8ef, action:'eat', need:'Hunger', gain:30, label:'Snack holen' },
  { id:'stove', name:'Herd', cat:'Küche', price:600, emoji:'🍳', w:1, d:1, h:1, color:0xaab3bd, action:'cook', need:'Hunger', gain:40, label:'Kochen' },
  { id:'table', name:'Esstisch', cat:'Küche', price:300, emoji:'🪑', w:2, d:2, h:1, color:0xd6b48a, action:'eat', need:'Hunger', gain:15, label:'Essen' },
  { id:'shower', name:'Dusche', cat:'Bad', price:550, emoji:'🚿', w:1, d:1, h:2.1, color:0xb8dced, action:'shower', need:'Hygiene', gain:40, label:'Duschen' },
  { id:'toilet', name:'Toilette', cat:'Bad', price:250, emoji:'🚽', w:1, d:1, h:1, color:0xf2f6fa, action:'toilet', need:'Blase', gain:45, label:'Benutzen' },
  { id:'desk', name:'Schreibtisch', cat:'Lernen', price:350, emoji:'💻', w:2, d:1, h:1, color:0xcaa97a, action:'work', need:'Spaß', gain:10, label:'Lernen' },
  { id:'plant', name:'Zimmerpflanze', cat:'Deko', price:120, emoji:'🪴', w:1, d:1, h:1.2, color:0x5fa86a, action:'admire', need:'Spaß', gain:8, label:'Bewundern' },
  { id:'lamp', name:'Stehlampe', cat:'Deko', price:150, emoji:'🛋️', w:1, d:1, h:2, color:0xf4d88a, action:'admire', need:'Spaß', gain:5, label:'Licht an' },
  { id:'rug', name:'Teppich', cat:'Deko', price:180, emoji:'🟪', w:3, d:2, h:0.1, color:0xb28ad6, action:'admire', need:'Spaß', gain:4, label:'Ansehen' },
];

const DEFAULT_HOME = {
  name:'Startchalet', lotW:20, lotD:15, wallColor:'#f3ead8', floorColor:'#d8c7a0',
  items:[
    { uid:'i1', id:'bed', x:3, z:3, rot:0 },
    { uid:'i2', id:'sofa', x:10, z:4, rot:0 },
    { uid:'i3', id:'tv', x:10, z:7, rot:2 },
    { uid:'i4', id:'fridge', x:15, z:3, rot:0 },
    { uid:'i5', id:'stove', x:16, z:3, rot:0 },
    { uid:'i6', id:'table', x:15, z:6, rot:0 },
    { uid:'i7', id:'shower', x:3, z:10, rot:0 },
    { uid:'i8', id:'toilet', x:5, z:10, rot:0 },
    { uid:'i9', id:'plant', x:8, z:8, rot:0 },
  ]
};

const DEFAULT_SIM = {
  name:'Lina', surname:'Sommer', gender:'w', skin:'#efc39a', hair:'#6b4a34', hairStyle:'lang', outfit:'#59b6ea', pants:'#4a6fa8',
  height:1.0, weight:1.0, shoulder:1.0,
};

const DEFAULT_STATE = {
  money:20000, mode:'live', world:'sonnen', speed:1, timeMin:8*60, day:0,
  sim: structuredClone(DEFAULT_SIM),
  needs:{ Hunger:72, Energie:68, Spaß:65, Sozial:55, Hygiene:78, Blase:60 },
  wish:{ text:'Iss etwas Leckeres', need:'Hunger', progress:35 },
  home: structuredClone(DEFAULT_HOME),
  selectedCatalogId:'sofa',
  selectedPlacedUid:null,
  gallery: [],
};

let state = loadState();
function loadState(){
  try{ const raw=localStorage.getItem(STORAGE_KEY); if(raw){ const s=JSON.parse(raw); return { ...structuredClone(DEFAULT_STATE), ...s, sim:{...DEFAULT_STATE.sim,...s.sim}, needs:{...DEFAULT_STATE.needs,...s.needs}, wish:{...DEFAULT_STATE.wish,...s.wish}, home:{...structuredClone(DEFAULT_HOME),...s.home, items:(s.home?.items||DEFAULT_HOME.items).map(i=>({...i}))}, gallery:s.gallery||[] }; } }catch(e){}
  return structuredClone(DEFAULT_STATE);
}
function saveState(show=true){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); if(show) toast('Spielstand gespeichert.'); }

function uid(){ return 'i'+Math.random().toString(36).slice(2,9); }
function clamp(v,a,b){ return Math.max(a, Math.min(b,v)); }
function moneyText(n){ return n.toLocaleString('de-DE'); }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'), 1800); }
function currentWorld(){ return WORLDS.find(w=>w.id===state.world) || WORLDS[0]; }
function dayName(){ return ['Mo','Di','Mi','Do','Fr','Sa','So'][state.day%7]; }
function timeText(){ const h=Math.floor(state.timeMin/60)%24; const m=state.timeMin%60; return `${dayName()} ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; }
function moodText(){ const avg = Object.values(state.needs).reduce((a,b)=>a+b,0)/6; if(avg>70) return 'Sehr gut gelaunt'; if(avg>45) return 'Ganz okay'; if(avg>25) return 'Angespannt'; return 'Unglücklich'; }
function moodEmoji(){ const avg = Object.values(state.needs).reduce((a,b)=>a+b,0)/6; if(avg>70) return '😄'; if(avg>45) return '🙂'; if(avg>25) return '😕'; return '😫'; }

/* ---------- THREE setup ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 220);
camera.position.set(18, 17, 18);
camera.lookAt(0,0,0);
const hemi = new THREE.HemisphereLight(0xdff1ff, 0x7a8a5a, 0.75); scene.add(hemi);
const ambient = new THREE.AmbientLight(0xffffff, 0.35); scene.add(ambient);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.25); sun.position.set(24,34,14); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-30; sun.shadow.camera.right=30; sun.shadow.camera.top=30; sun.shadow.camera.bottom=-30; sun.shadow.camera.near=1; sun.shadow.camera.far=90;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xcfe2ff, 0.35); fill.position.set(-20,15,-10); scene.add(fill);

function makeTexture(draw, size=128){
  const c=document.createElement('canvas'); c.width=c.height=size; const ctx=c.getContext('2d'); draw(ctx,size);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t;
}
const grassTex = makeTexture((ctx,s)=>{ ctx.fillStyle='#6fae57'; ctx.fillRect(0,0,s,s); for(let i=0;i<1200;i++){ ctx.fillStyle=`rgba(${40+Math.random()*40},${100+Math.random()*60},${35+Math.random()*30},${0.12+Math.random()*0.18})`; ctx.fillRect(Math.random()*s,Math.random()*s,1,2+Math.random()*2);} });
grassTex.repeat.set(8,8);
const floorTex = makeTexture((ctx,s)=>{ ctx.fillStyle='#cdbb9a'; ctx.fillRect(0,0,s,s); ctx.strokeStyle='rgba(90,70,45,0.18)'; for(let y=0;y<s;y+=16){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(s,y); ctx.stroke(); } for(let i=0;i<400;i++){ ctx.fillStyle='rgba(80,60,40,0.05)'; ctx.fillRect(Math.random()*s,Math.random()*s,8,2);} });
const woodTex = makeTexture((ctx,s)=>{ ctx.fillStyle='#b8946c'; ctx.fillRect(0,0,s,s); for(let y=0;y<s;y+=10){ ctx.strokeStyle=`rgba(70,45,25,${0.08+Math.random()*0.12})`; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(s,y); ctx.stroke(); } for(let i=0;i<300;i++){ ctx.fillStyle='rgba(60,40,20,0.05)'; ctx.fillRect(Math.random()*s,Math.random()*s,16,1);} });
const wallTex = makeTexture((ctx,s)=>{ ctx.fillStyle='#efe8da'; ctx.fillRect(0,0,s,s); for(let i=0;i<1500;i++){ ctx.fillStyle=`rgba(120,100,80,${Math.random()*0.04})`; ctx.fillRect(Math.random()*s,Math.random()*s,2,2);} });

const lotGroup = new THREE.Group(); scene.add(lotGroup);
const objectGroup = new THREE.Group(); lotGroup.add(objectGroup);
let groundMesh, gridHelper, floorMesh, wallGroup = new THREE.Group(); lotGroup.add(wallGroup);
let simGroup = null;
let ghostMesh = null;
let raycaster = new THREE.Raycaster();
let pointer = new THREE.Vector2();

function resize(){
  const r = canvas.getBoundingClientRect();
  const w = Math.max(100, Math.floor(r.width)), h=Math.max(100, Math.floor(r.height));
  renderer.setSize(w,h,false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

function makeMat(color, opts={}){ return new THREE.MeshPhysicalMaterial({ color, roughness:0.68, metalness:0.05, clearcoat:0.08, clearcoatRoughness:0.7, ...opts }); }
function box(w,h,d,color,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), makeMat(color)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m; }
function cyl(rt,rb,h,color,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16), makeMat(color)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m; }

function rebuildLot(){
  lotGroup.clear(); objectGroup.clear(); wallGroup = new THREE.Group(); lotGroup.add(objectGroup); lotGroup.add(wallGroup);
  const wld = currentWorld();
  scene.background = new THREE.Color(wld.sky);
  scene.fog = new THREE.Fog(wld.sky, 30, 80);
  const W=state.home.lotW, D=state.home.lotD;
  const gTex = grassTex.clone(); gTex.repeat.set((W+6)/2,(D+6)/2); gTex.needsUpdate=true;
  groundMesh = new THREE.Mesh(new THREE.BoxGeometry(W+8,1,D+8), new THREE.MeshStandardMaterial({map:gTex, roughness:1, metalness:0}));
  groundMesh.position.y = -0.5; groundMesh.receiveShadow=true; lotGroup.add(groundMesh);
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(W+0.6,0.35,D+0.6), makeMat(0xc8c0b2,{roughness:0.95}));
  foundation.position.y = -0.02; foundation.receiveShadow=true; lotGroup.add(foundation);
  const fTex = floorTex.clone(); fTex.repeat.set(W/2,D/2); fTex.needsUpdate=true;
  floorMesh = new THREE.Mesh(new THREE.BoxGeometry(W,0.16,D), new THREE.MeshStandardMaterial({map:fTex,color:new THREE.Color(state.home.floorColor),roughness:0.85,metalness:0.02}));
  floorMesh.position.y = 0.18; floorMesh.receiveShadow=true; lotGroup.add(floorMesh);
  gridHelper = new THREE.GridHelper(Math.max(W,D), Math.max(W,D), 0xffffff, 0xffffff);
  gridHelper.position.y = 0.27; gridHelper.material.transparent=true; gridHelper.material.opacity=0.18; lotGroup.add(gridHelper);
  // room shell (back + left + partial front trim for realism)
  const wTex = wallTex.clone(); wTex.repeat.set(W/3,1); wTex.needsUpdate=true;
  const wallMat = new THREE.MeshStandardMaterial({map:wTex,color:new THREE.Color(state.home.wallColor),roughness:0.9,metalness:0.02});
  const back = new THREE.Mesh(new THREE.BoxGeometry(W,3.0,0.25), wallMat); back.position.set(0,1.65,-D/2+0.2); back.receiveShadow=true; back.castShadow=true; lotGroup.add(back); wallGroup.add(back);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.25,3.0,D), wallMat); left.position.set(-W/2+0.2,1.65,0); left.receiveShadow=true; left.castShadow=true; lotGroup.add(left); wallGroup.add(left);
  // baseboard
  const baseMat = makeMat(0xf2eee8,{roughness:0.7});
  const bb1 = new THREE.Mesh(new THREE.BoxGeometry(W-0.3,0.14,0.06), baseMat); bb1.position.set(0.1,0.32,-D/2+0.38); lotGroup.add(bb1);
  const bb2 = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.14,D-0.3), baseMat); bb2.position.set(-W/2+0.38,0.32,0.1); lotGroup.add(bb2);
  // window on back wall
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4,1.5,0.12), makeMat(0xe8eef3,{roughness:0.4,metalness:0.1})); winFrame.position.set(2.5,1.9,-D/2+0.28); lotGroup.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.1), new THREE.MeshStandardMaterial({color:0xb9d9f2,transparent:true,opacity:0.35,roughness:0.05,metalness:0.1})); winGlass.position.set(2.5,1.9,-D/2+0.35); lotGroup.add(winGlass);
  // exterior props
  const tree = new THREE.Group();
  tree.add(cyl(0.22,0.34,2.2,0x7a563f,0,1.1,0));
  const crown1=new THREE.Mesh(new THREE.SphereGeometry(1.1,18,18), makeMat(0x567f45,{roughness:1})); crown1.position.set(0,2.5,0); crown1.castShadow=true; tree.add(crown1);
  const crown2=new THREE.Mesh(new THREE.SphereGeometry(0.8,18,18), makeMat(0x6a9455,{roughness:1})); crown2.position.set(0.55,2.9,0.2); crown2.castShadow=true; tree.add(crown2);
  tree.position.set(-W/2-1.8,0, -D/2+1.8); lotGroup.add(tree);
  const bush=new THREE.Mesh(new THREE.SphereGeometry(0.7,16,16), makeMat(0x628d4f,{roughness:1})); bush.position.set(W/2+1.2,0.55,-1); bush.castShadow=true; lotGroup.add(bush);
  const path = new THREE.Mesh(new THREE.BoxGeometry(2.4,0.05,7), makeMat(0xbdb39a,{roughness:1})); path.position.set(-2,0.23,D/2+2.8); path.receiveShadow=true; lotGroup.add(path);

  rebuildObjects();
  rebuildSim();
  updateGhost();
}

function catalogById(id){ return CATALOG.find(c=>c.id===id); }
function itemToWorldPos(item){
  const def = catalogById(item.id); if(!def) return {x:0,z:0};
  const W=state.home.lotW, D=state.home.lotD;
  return { x: -W/2 + item.x + def.w/2, z: -D/2 + item.z + def.d/2 };
}

function buildFurnitureMesh(def){
  const g = new THREE.Group();
  const c = def.color;
  const baseH = 0.18;
  const add = (mesh)=>{ g.add(mesh); return mesh; };
  if(def.id==='bed'){
    add(box(def.w,0.45,def.d,c,0,0.35,0));
    add(box(def.w,0.9,0.2,0xcbb79b,0,0.75,-def.d/2+0.15));
    add(box(def.w-0.2,0.18,def.d-0.4,0xf6f1ea,0,0.65,0.1));
    add(box(0.6,0.12,0.4,0xffffff,-0.4,0.78,-0.7));
    add(box(0.6,0.12,0.4,0xffffff,0.4,0.78,-0.7));
  } else if(def.id==='sofa'){
    add(box(def.w,0.5,def.d,c,0,0.35,0));
    add(box(def.w,0.8,0.25,c,0,0.75,-def.d/2+0.15));
    add(box(0.25,0.6,def.d,c,-def.w/2+0.15,0.6,0));
    add(box(0.25,0.6,def.d,c,def.w/2-0.15,0.6,0));
  } else if(def.id==='tv'){
    add(box(def.w,1.1,0.1,0x22262d,0,1.1,0));
    add(box(def.w-0.15,0.85,0.05,0x6fb7ff,0,1.1,0.04));
    add(box(0.4,0.5,0.4,0x333843,0,0.25,0));
  } else if(def.id==='fridge'){
    add(box(def.w,def.h,def.d,c,0,def.h/2,0));
    add(box(0.05,0.5,0.05,0x99a6b2,def.w/2-0.1,1.2,def.d/2));
  } else if(def.id==='stove'){
    add(box(def.w,def.h,def.d,c,0,def.h/2,0));
    add(box(0.25,0.03,0.25,0x555b63,-0.2,def.h+0.02,-0.15));
    add(box(0.25,0.03,0.25,0x555b63,0.2,def.h+0.02,0.15));
  } else if(def.id==='table'){
    const top=add(box(def.w,0.12,def.d,0xffffff,0,0.9,0)); const wt=woodTex.clone(); wt.repeat.set(def.w,def.d); wt.needsUpdate=true; top.material=new THREE.MeshStandardMaterial({map:wt,color:new THREE.Color(c),roughness:0.6});
    [[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]].forEach(([x,z])=>add(cyl(0.08,0.08,0.9,0xb68f60,x,0.45,z)));
  } else if(def.id==='shower'){
    add(box(def.w,0.15,def.d,0xcfd8df,0,0.08,0));
    add(box(0.1,def.h,0.1,0xc0cad2,-def.w/2+0.1,def.h/2,-def.d/2+0.1));
    const glass = add(box(def.w,def.h,0.06,0xd9f1ff,0,def.h/2,-def.d/2+0.05)); glass.material.transparent=true; glass.material.opacity=0.35;
  } else if(def.id==='toilet'){
    add(box(0.8,0.5,0.8,0xf4f7fa,0,0.35,0));
    add(box(0.7,0.8,0.25,0xf4f7fa,0,0.9,-0.28));
  } else if(def.id==='desk'){
    add(box(def.w,0.1,def.d,c,0,0.9,0));
    [[-0.8,-0.35],[0.8,-0.35],[-0.8,0.35],[0.8,0.35]].forEach(([x,z])=>add(cyl(0.07,0.07,0.9,0xa8875f,x,0.45,z)));
    add(box(0.9,0.55,0.05,0x7fc8f2,0,1.25,-0.2));
  } else if(def.id==='plant'){
    add(cyl(0.28,0.22,0.45,0xc97c5d,0,0.22,0));
    const leaf=new THREE.Mesh(new THREE.SphereGeometry(0.45,14,14), makeMat(0x5fb46a)); leaf.position.y=0.85; leaf.castShadow=true; g.add(leaf);
  } else if(def.id==='lamp'){
    add(cyl(0.18,0.22,0.1,0x888f98,0,0.05,0)); add(cyl(0.05,0.05,1.8,0x999da3,0,0.95,0));
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.45,0.5,16,1,true), makeMat(0xf7de8e)); shade.position.y=1.85; shade.material.side=THREE.DoubleSide; g.add(shade);
  } else if(def.id==='rug'){
    add(box(def.w,0.06,def.d,c,0,0.05,0));
  } else {
    add(box(def.w,def.h,def.d,c,0,def.h/2,0));
  }
  // label dot for selection
  g.userData.defId = def.id;
  return g;
}

function rebuildObjects(){
  objectGroup.clear();
  for(const item of state.home.items){
    const def = catalogById(item.id); if(!def) continue;
    const mesh = buildFurnitureMesh(def);
    const pos = itemToWorldPos(item);
    mesh.position.set(pos.x, 0.2, pos.z);
    mesh.rotation.y = item.rot * Math.PI/2;
    mesh.userData.placedUid = item.uid;
    mesh.traverse(o=>{ o.userData.placedUid=item.uid; o.castShadow=true; o.receiveShadow=true; });
    // selection ring
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8,1.0,32), new THREE.MeshBasicMaterial({color:0x4ec0ff, transparent:true, opacity: state.selectedPlacedUid===item.uid?0.9:0}));
    ring.rotation.x = -Math.PI/2; ring.position.y = 0.03; ring.name='selectRing'; mesh.add(ring);
    objectGroup.add(mesh);
  }
}

function rebuildSim(){
  if(simGroup){ lotGroup.remove(simGroup); }
  simGroup = new THREE.Group();
  const s = state.sim;
  const skin = new THREE.Color(s.skin);
  const hair = new THREE.Color(s.hair);
  const shirt = new THREE.Color(s.outfit);
  const pants = new THREE.Color(s.pants);
  const height = 1.0 * s.height;
  const weight = 0.9 + (s.weight-1)*0.35;
  const shoulder = 0.9 + (s.shoulder-1)*0.25;
  const legH = 0.75*height;
  const torsoH = 0.75*height;
  const headR = 0.28*height;
  // legs
  const legGeo = new THREE.CylinderGeometry(0.11*weight,0.1*weight,legH,12);
  const legL = new THREE.Mesh(legGeo, makeMat(pants)); legL.position.set(-0.16*shoulder, legH/2, 0); legL.castShadow=true; simGroup.add(legL);
  const legR = legL.clone(); legR.position.x = 0.16*shoulder; simGroup.add(legR);
  // shoes
  const shoeGeo = new THREE.BoxGeometry(0.2*weight,0.12,0.32);
  const shoeL = new THREE.Mesh(shoeGeo, makeMat(0x555b66)); shoeL.position.set(-0.16*shoulder,0.06,0.05); simGroup.add(shoeL);
  const shoeR = shoeL.clone(); shoeR.position.x=0.16*shoulder; simGroup.add(shoeR);
  // torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62*shoulder*weight, torsoH, 0.32*weight), makeMat(shirt));
  torso.position.set(0, legH + torsoH/2, 0); torso.castShadow=true; simGroup.add(torso);
  // arms
  const armGeo = new THREE.BoxGeometry(0.16*weight, 0.7*height, 0.18*weight);
  const armL = new THREE.Mesh(armGeo, makeMat(shirt)); armL.position.set(-0.42*shoulder, legH + torsoH - 0.35*height, 0); armL.castShadow=true; simGroup.add(armL);
  const armR = armL.clone(); armR.position.x = 0.42*shoulder; simGroup.add(armR);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.1*weight,12,12), makeMat(skin)); handL.position.set(-0.42*shoulder, legH+torsoH-0.75*height,0.02); simGroup.add(handL);
  const handR = handL.clone(); handR.position.x=0.42*shoulder; simGroup.add(handR);
  // neck/head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.12*height,12), makeMat(skin)); neck.position.set(0, legH+torsoH+0.06,0); simGroup.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 18, 18), makeMat(skin)); head.position.set(0, legH+torsoH+0.12+headR,0); head.castShadow=true; simGroup.add(head);
  // hair
  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(headR*1.02, 18, 18, 0, Math.PI*2, 0, Math.PI/1.7), makeMat(hair));
  hairMesh.position.copy(head.position); hairMesh.position.y += 0.02; simGroup.add(hairMesh);
  if(s.hairStyle==='lang'){
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(headR*1.8, headR*1.8, headR*0.8), makeMat(hair));
    backHair.position.set(0, head.position.y-0.2, -0.18); simGroup.add(backHair);
  } else if(s.hairStyle==='kurz'){
    const top = new THREE.Mesh(new THREE.BoxGeometry(headR*1.6, headR*0.5, headR*1.4), makeMat(hair)); top.position.set(0, head.position.y+0.2,0); simGroup.add(top);
  } else if(s.hairStyle==='lockig'){
    for(let i=0;i<7;i++){ const p=new THREE.Mesh(new THREE.SphereGeometry(headR*0.35,10,10), makeMat(hair)); const a=i/7*Math.PI*2; p.position.set(Math.cos(a)*headR*0.8, head.position.y+0.1+Math.sin(i)*0.03, Math.sin(a)*headR*0.8); simGroup.add(p);} 
  }
  // face details
  [-0.08,0.08].forEach(x=>{
    const eye=new THREE.Mesh(new THREE.SphereGeometry(0.027,10,10), makeMat(0xffffff,{roughness:0.2}));
    eye.position.set(x, head.position.y+0.03, headR-0.03); simGroup.add(eye);
    const iris=new THREE.Mesh(new THREE.SphereGeometry(0.015,10,10), makeMat(0x4a5f75,{roughness:0.15}));
    iris.position.set(x, head.position.y+0.03, headR-0.008); simGroup.add(iris);
    const brow=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.015,0.02), makeMat(hair));
    brow.position.set(x, head.position.y+0.09, headR-0.02); simGroup.add(brow);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035,10,10), makeMat(skin)); nose.position.set(0, head.position.y-0.03, headR-0.005); nose.scale.set(0.8,1.1,1); simGroup.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055,0.011,8,16,Math.PI), makeMat(0x9a5a60)); smile.position.set(0, head.position.y-0.10, headR-0.025); smile.rotation.x=Math.PI; simGroup.add(smile);
  // ears
  [-1,1].forEach(dir=>{ const ear=new THREE.Mesh(new THREE.SphereGeometry(0.06,10,10), makeMat(skin)); ear.scale.set(0.5,1,0.8); ear.position.set(dir*(headR-0.01), head.position.y-0.02,0); simGroup.add(ear); });
  // collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.15,0.06,14), makeMat(0xf4f7fa)); collar.position.set(0, legH+torsoH+0.03,0); simGroup.add(collar);

  // plumbob
  const plumbob = new THREE.Mesh(new THREE.OctahedronGeometry(0.22,0), new THREE.MeshLambertMaterial({color:0x7cff5b, emissive:0x35b82a}));
  plumbob.position.set(0, legH+torsoH+headR*2+0.75, 0); plumbob.name='plumbob'; simGroup.add(plumbob);

  simGroup.position.set(-2,0.2,2);
  simGroup.userData.isSim = true;
  simGroup.traverse(o=>{o.castShadow=true;});
  lotGroup.add(simGroup);
}

function updateSimMoodVisual(){
  if(!simGroup) return;
  const p = simGroup.getObjectByName('plumbob');
  if(p){ const avg = Object.values(state.needs).reduce((a,b)=>a+b,0)/6; const col = avg>65?0x7cff5b:avg>35?0xffe169:0xff7b6a; p.material.color.setHex(col); p.material.emissive.setHex(col); p.material.emissiveIntensity=0.35; }
}

/* ---------- Interaction / Build ---------- */
function getGroundHit(clientX, clientY){
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX-rect.left)/rect.width)*2-1;
  pointer.y = -((clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([floorMesh, groundMesh].filter(Boolean));
  return hits[0] || null;
}
function getObjectHit(clientX, clientY){
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX-rect.left)/rect.width)*2-1;
  pointer.y = -((clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(objectGroup.children, true);
  for(const h of hits){
    let o=h.object; while(o){ if(o.userData.placedUid) return {uid:o.userData.placedUid, hit:h}; o=o.parent; }
  }
  return null;
}
function worldToGrid(x,z,def){
  const W=state.home.lotW, D=state.home.lotD;
  let gx = Math.round(x + W/2 - def.w/2);
  let gz = Math.round(z + D/2 - def.d/2);
  gx = clamp(gx, 0, W-def.w); gz = clamp(gz, 0, D-def.d);
  return {x:gx,z:gz};
}
function occupied(x,z,w,d,ignoreUid=null){
  return state.home.items.some(it=>{
    if(it.uid===ignoreUid) return false;
    const d2 = catalogById(it.id); if(!d2) return false;
    return !(x+w <= it.x || it.x+d2.w <= x || z+d <= it.z || it.z+d2.d <= z);
  });
}
function updateGhost(){
  if(ghostMesh){ lotGroup.remove(ghostMesh); ghostMesh=null; }
  if(state.mode!=='build' || !state.selectedCatalogId) return;
  const def = catalogById(state.selectedCatalogId); if(!def) return;
  ghostMesh = buildFurnitureMesh(def);
  ghostMesh.traverse(o=>{ if(o.material){ o.material = o.material.clone(); o.material.transparent=true; o.material.opacity=0.45; }});
  ghostMesh.visible=false;
  lotGroup.add(ghostMesh);
}
function placeOrMoveAt(clientX, clientY){
  const def = catalogById(state.selectedCatalogId); if(!def) return;
  const hit = getGroundHit(clientX,clientY); if(!hit) return;
  const g = worldToGrid(hit.point.x, hit.point.z, def);
  if(occupied(g.x,g.z,def.w,def.d,null)) { toast('Hier ist kein Platz.'); return; }
  if(state.money < def.price){ toast('Nicht genug Simoleons.'); return; }
  state.money -= def.price;
  state.home.items.push({ uid:uid(), id:def.id, x:g.x, z:g.z, rot:0 });
  state.selectedPlacedUid = state.home.items[state.home.items.length-1].uid;
  rebuildObjects(); renderHUD(); toast(`${def.name} platziert.`);
}
function moveSelectedTo(clientX,clientY){
  const item = state.home.items.find(i=>i.uid===state.selectedPlacedUid); if(!item) return;
  const def = catalogById(item.id); const hit=getGroundHit(clientX,clientY); if(!hit) return;
  const g=worldToGrid(hit.point.x, hit.point.z, def);
  if(occupied(g.x,g.z,def.w,def.d,item.uid)){ toast('Platz ist blockiert.'); return; }
  item.x=g.x; item.z=g.z; rebuildObjects();
}

canvas.addEventListener('pointermove', (e)=>{
  if(state.mode!=='build' || !ghostMesh) return;
  const def = catalogById(state.selectedCatalogId); if(!def) return;
  const hit=getGroundHit(e.clientX,e.clientY); if(!hit){ ghostMesh.visible=false; return; }
  const g=worldToGrid(hit.point.x, hit.point.z, def);
  const pos = {x: -state.home.lotW/2 + g.x + def.w/2, z: -state.home.lotD/2 + g.z + def.d/2};
  ghostMesh.visible=true; ghostMesh.position.set(pos.x,0.22,pos.z);
  const bad = occupied(g.x,g.z,def.w,def.d,null);
  ghostMesh.traverse(o=>{ if(o.material && o.material.color){ o.material.color.setHex(bad?0xff7777:0x77ddff); }});
});
canvas.addEventListener('pointerleave', ()=>{ if(ghostMesh) ghostMesh.visible=false; });

canvas.addEventListener('click', (e)=>{
  if(state.mode==='build'){
    const objHit = getObjectHit(e.clientX,e.clientY);
    if(state.buildTool==='move' && state.selectedPlacedUid){ moveSelectedTo(e.clientX,e.clientY); return; }
    if(objHit){
      state.selectedPlacedUid = objHit.uid; rebuildObjects(); renderBuildPanel(); return;
    }
    if(state.buildTool==='place') placeOrMoveAt(e.clientX,e.clientY);
    return;
  }
  if(state.mode==='live'){
    const objHit = getObjectHit(e.clientX,e.clientY);
    if(objHit){
      const item = state.home.items.find(i=>i.uid===objHit.uid);
      const def = item && catalogById(item.id);
      if(def) doAction(def);
      return;
    }
    // click ground to move sim
    const hit=getGroundHit(e.clientX,e.clientY);
    if(hit && simGroup){ moveSimTo(hit.point.x, hit.point.z); }
  }
});

function moveSimTo(x,z){
  const W=state.home.lotW, D=state.home.lotD;
  simTarget.x = clamp(x, -W/2+0.8, W/2-0.8);
  simTarget.z = clamp(z, -D/2+0.8, D/2-0.8);
  simTarget.active = true;
}
const simTarget = {x:0,z:0,active:false};

function doAction(def){
  const need = def.need;
  const before = state.needs[need] ?? 50;
  state.needs[need] = clamp(before + def.gain, 0, 100);
  // side effects
  if(def.action==='eat' || def.action==='cook') state.needs.Energie = clamp(state.needs.Energie + 4,0,100);
  if(def.action==='sleep') { state.timeMin = (state.timeMin + 8*60) % (24*60); state.day += (state.timeMin < 8*60?1:0); state.needs.Hunger = clamp(state.needs.Hunger-10,0,100); }
  if(def.action==='toilet') state.needs.Hygiene = clamp(state.needs.Hygiene-2,0,100);
  if(def.action==='watch' || def.action==='sit') state.needs.Sozial = clamp(state.needs.Sozial+3,0,100);
  // move sim near object
  const item = state.home.items.find(i=>i.id===def.id);
  if(item){ const p=itemToWorldPos(item); moveSimTo(p.x + 0.8, p.z + 0.8); }
  // wish progress
  if(state.wish && state.wish.need===need){ state.wish.progress = clamp(state.wish.progress + 30, 0, 100); if(state.wish.progress>=100){ state.money += 250; toast(`Wunsch erfüllt! +§250`); pickNewWish(); } }
  renderHUD();
  toast(`${state.sim.name} ${def.label.toLowerCase()}.`);
}
function pickNewWish(){
  const options = [
    {text:'Iss etwas Leckeres', need:'Hunger'},
    {text:'Mach ein Nickerchen', need:'Energie'},
    {text:'Hab etwas Spaß', need:'Spaß'},
    {text:'Frisch dich auf', need:'Hygiene'},
    {text:'Triff jemanden', need:'Sozial'},
    {text:'Geh auf Toilette', need:'Blase'},
  ];
  const pick = options[Math.floor(Math.random()*options.length)];
  state.wish = { ...pick, progress: 10 };
}

/* ---------- UI ---------- */
const NEED_META = {
  Blase:{color:'#88d8f0', icon:'WC'},
  Hunger:{color:'#e9a86a', icon:'Essen'},
  Energie:{color:'#9adf7a', icon:'Energie'},
  Spaß:{color:'#d59cf0', icon:'Spaß'},
  Sozial:{color:'#87b9f2', icon:'Sozial'},
  Hygiene:{color:'#8fe0cf', icon:'Hygiene'},
};

function renderHUD(){
  $('#money').textContent = moneyText(state.money);
  $('#worldLabel').textContent = `Welt: ${currentWorld().name}`;
  $('#lotBadge').textContent = `Grundstück: ${state.home.name} · ${state.home.lotW}x${state.home.lotD}`;
  $('#timeText').textContent = timeText();
  $('#speedBtn').textContent = state.speed===0?'⏸':state.speed===1?'▶':'▶▶';
  $('#simName').textContent = `${state.sim.name} ${state.sim.surname}`;
  $('#simMood').textContent = moodText();
  $('#portrait').textContent = moodEmoji();
  const needsEl = $('#needs');
  needsEl.innerHTML = Object.entries(state.needs).map(([k,v])=>{
    const meta=NEED_META[k]||{icon:k};
    const col = v>60?'#58c86a':v>30?'#e7c35a':'#e07a6a';
    return `<div class="need"><div class="ico" title="${k}">${meta.icon}</div><div class="bar"><div class="fill" style="width:${v}%;background:linear-gradient(90deg,${col},${col}dd)"></div></div><div class="val">${Math.round(v)}</div></div>`;
  }).join('');
  $('#wishText').textContent = state.wish.text;
  $('#wishFill').style.width = state.wish.progress + '%';
  updateSimMoodVisual();
}

function setMode(mode){
  state.mode = mode;
  $$('.mode-btn').forEach(b=>b.classList.toggle('active', b.dataset.mode===mode));
  updateGhost();
  renderBottom();
  if(mode==='build') { if(ghostMesh) ghostMesh.visible=false; }
  renderHUD();
}

function renderBottom(){
  const panel = $('#bottomPanel');
  if(state.mode==='live') return renderLivePanel(panel);
  if(state.mode==='build') return renderBuildPanel(panel);
  if(state.mode==='cas') return renderCASPanel(panel);
  if(state.mode==='gallery') return renderGalleryPanel(panel);
  if(state.mode==='worlds') return renderWorldsPanel(panel);
}
function renderLivePanel(panel= $('#bottomPanel')){
  const actions = [
    {name:'Mit Sim sprechen', emoji:'💬', run:()=>{ state.needs.Sozial=clamp(state.needs.Sozial+10,0,100); state.needs.Spaß=clamp(state.needs.Spaß+5,0,100); toast(`${state.sim.name} führt ein freundliches Gespräch.`); renderHUD(); }},
    {name:'Schnell snacken', emoji:'🥪', run:()=>{ state.needs.Hunger=clamp(state.needs.Hunger+18,0,100); state.money=Math.max(0,state.money-10); toast('Snack gegessen (-§10).'); renderHUD(); }},
    {name:'Aufräumen', emoji:'🧹', run:()=>{ state.needs.Spaß=clamp(state.needs.Spaß-2,0,100); state.money+=25; toast('Aufgeräumt. +§25'); renderHUD(); }},
    {name:'Karriere: Arbeiten', emoji:'💼', run:()=>{ state.needs.Energie=clamp(state.needs.Energie-12,0,100); state.needs.Spaß=clamp(state.needs.Spaß-5,0,100); state.money+=180; state.timeMin=(state.timeMin+120)%(24*60); toast('Arbeitsauftrag erledigt. +§180'); renderHUD(); }},
    {name:'Telefon: Freund einladen', emoji:'📱', run:()=>{ state.needs.Sozial=clamp(state.needs.Sozial+20,0,100); toast('Ein Freund kommt später vorbei.'); renderHUD(); }},
    {name:'Autonomie: Bedürfnis lösen', emoji:'✨', run:()=>autoNeed() },
  ];
  panel.innerHTML = `<div class="panel-title">Live-Modus <span>Klicke auf Objekte im Haus oder wähle eine Aktion</span></div>
    <div class="items">${actions.map((a,i)=>`<button class="item" data-live="${i}"><div class="emoji">${a.emoji}</div><b>${a.name}</b><small>Interaktion</small></button>`).join('')}</div>`;
  panel.querySelectorAll('[data-live]').forEach(btn=>btn.onclick=()=>actions[+btn.dataset.live].run());
}
function autoNeed(){
  const entries = Object.entries(state.needs).sort((a,b)=>a[1]-b[1]);
  const [need] = entries[0];
  const map = {Hunger:'fridge',Energie:'bed',Spaß:'tv',Sozial:'sofa',Hygiene:'shower',Blase:'toilet'};
  const def = catalogById(map[need]||'sofa');
  if(def) doAction(def);
}

function renderBuildPanel(panel=$('#bottomPanel')){
  state.buildTool = state.buildTool || 'place';
  const cats = ['Alle', ...new Set(CATALOG.map(c=>c.cat))];
  state.buildCat = state.buildCat || 'Alle';
  const list = CATALOG.filter(c=>state.buildCat==='Alle' || c.cat===state.buildCat);
  const selectedItem = state.home.items.find(i=>i.uid===state.selectedPlacedUid);
  panel.innerHTML = `
    <div class="panel-title">Bau-Modus <span>Objekte kaufen, platzieren, drehen, verschieben</span></div>
    <div class="row" style="margin-bottom:10px">
      ${['place','move'].map(t=>`<button class="pill ${state.buildTool===t?'active':''}" data-tool="${t}">${t==='place'?'Platzieren':'Verschieben'}</button>`).join('')}
      <button class="pill" id="rotateBtn">Drehen</button>
      <button class="pill" id="deleteBtn">Löschen</button>
      <button class="pill" id="floorBtn">Boden hell</button>
      <button class="pill" id="wallBtn">Wand hell</button>
    </div>
    <div class="row" style="margin-bottom:10px">${cats.map(c=>`<button class="pill ${state.buildCat===c?'active':''}" data-cat="${c}">${c}</button>`).join('')}</div>
    <div class="catalog">${list.map(def=>`
      <button class="item ${state.selectedCatalogId===def.id?'selected':''}" data-buy="${def.id}">
        <div class="emoji">${def.emoji}</div><b>${def.name}</b><small>§${moneyText(def.price)}</small>
      </button>`).join('')}</div>
    <div class="small" style="margin-top:10px">${selectedItem?`Ausgewählt: <b>${catalogById(selectedItem.id)?.name||''}</b> · Drehen/Löschen oder "Verschieben" wählen und auf Boden klicken.`:'Tipp: Objekt wählen und auf den Boden klicken. Im Live-Modus kannst du es benutzen.'}</div>
  `;
  panel.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{ state.buildTool=b.dataset.tool; renderBuildPanel(panel); if(state.buildTool==='place') updateGhost(); });
  panel.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{ state.buildCat=b.dataset.cat; renderBuildPanel(panel); });
  panel.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ state.selectedCatalogId=b.dataset.buy; state.buildTool='place'; updateGhost(); renderBuildPanel(panel); });
  panel.querySelector('#rotateBtn').onclick=()=>{ const it=state.home.items.find(i=>i.uid===state.selectedPlacedUid); if(!it){toast('Wähle zuerst ein platziertes Objekt.');return;} it.rot=(it.rot+1)%4; rebuildObjects(); };
  panel.querySelector('#deleteBtn').onclick=()=>{ const idx=state.home.items.findIndex(i=>i.uid===state.selectedPlacedUid); if(idx<0){toast('Wähle zuerst ein Objekt.');return;} const def=catalogById(state.home.items[idx].id); state.money += Math.floor((def?.price||0)*0.6); state.home.items.splice(idx,1); state.selectedPlacedUid=null; rebuildObjects(); renderHUD(); toast('Objekt verkauft.'); renderBuildPanel(panel); };
  panel.querySelector('#floorBtn').onclick=()=>{ const opts=['#d8c7a0','#bfae95','#c9ced3','#8f7660','#d7d2c8']; state.home.floorColor=opts[(opts.indexOf(state.home.floorColor)+1)%opts.length]; rebuildLot(); renderHUD(); };
  panel.querySelector('#wallBtn').onclick=()=>{ const opts=['#f3ead8','#e6edf2','#dce8d8','#efe2e6','#ece7dc']; state.home.wallColor=opts[(opts.indexOf(state.home.wallColor)+1)%opts.length]; rebuildLot(); renderHUD(); };
}

function renderCASPanel(panel=$('#bottomPanel')){
  const s = state.sim;
  const skinTones=['#f4d4b8','#efc39a','#dea97a','#c98a5c','#a86a45','#7f4f34'];
  const hairs=['#2f2a28','#6b4a34','#a06a43','#c89b63','#6d6f75','#d7c28a'];
  const outfits=['#59b6ea','#e07a8f','#7bcf86','#6f7fd8','#d2a15f','#6b6f78'];
  panel.innerHTML = `
    <div class="panel-title">Sim erstellen (CAS) <span>Aussehen, Körper, Stil — eigene Version</span></div>
    <div class="grid2">
      <div>
        <div class="field"><label>Vorname</label><input id="casName" type="text" value="${s.name}" maxlength="18"></div>
        <div class="field"><label>Nachname</label><input id="casSurname" type="text" value="${s.surname}" maxlength="18"></div>
        <div class="field"><label>Geschlecht/Präsentation</label>
          <div class="row">
            <button class="pill ${s.gender==='w'?'active':''}" data-g="w">Feminin</button>
            <button class="pill ${s.gender==='m'?'active':''}" data-g="m">Maskulin</button>
          </div>
        </div>
        <div class="field"><label>Hairstyle</label>
          <div class="row">
            ${['kurz','lang','lockig'].map(h=>`<button class="pill ${s.hairStyle===h?'active':''}" data-hair="${h}">${h[0].toUpperCase()+h.slice(1)}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label>Hautfarbe</label><div class="swatches">${skinTones.map(c=>`<button class="swatch ${s.skin===c?'selected':''}" data-skin="${c}" style="background:${c}"></button>`).join('')}</div></div>
        <div class="field"><label>Haarfarbe</label><div class="swatches">${hairs.map(c=>`<button class="swatch ${s.hair===c?'selected':''}" data-hairc="${c}" style="background:${c}"></button>`).join('')}</div></div>
        <div class="field"><label>Outfit-Farbe</label><div class="swatches">${outfits.map(c=>`<button class="swatch ${s.outfit===c?'selected':''}" data-outfit="${c}" style="background:${c}"></button>`).join('')}</div></div>
      </div>
      <div>
        <div class="field"><label><span>Körpergröße</span><span>${Math.round(s.height*100)}%</span></label><input id="casHeight" type="range" min="85" max="115" value="${Math.round(s.height*100)}"></div>
        <div class="field"><label><span>Körperbau</span><span>${Math.round(s.weight*100)}%</span></label><input id="casWeight" type="range" min="80" max="130" value="${Math.round(s.weight*100)}"></div>
        <div class="field"><label><span>Schulterbreite</span><span>${Math.round(s.shoulder*100)}%</span></label><input id="casShoulder" type="range" min="80" max="130" value="${Math.round(s.shoulder*100)}"></div>
        <div class="field"><label>Merkmal (Spielstil)</label>
          <select id="casTrait">
            ${['Kreativ','Romantisch','Genießer','Sportlich','Chaotisch'].map(t=>`<option ${s.trait===t?'selected':''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Aspiration</label>
          <select id="casAsp">
            ${['Freundschaft','Wissen','Beliebtheit','Kreativität','Wohlstand'].map(t=>`<option ${s.aspiration===t?'selected':''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="row" style="margin-top:8px">
          <button class="action-btn" id="casApply">Änderungen übernehmen</button>
          <button class="action-btn secondary" id="casRandom">Zufällig</button>
        </div>
        <p class="small" style="margin-top:10px">CAS-Stil: Du kannst Körper und Look direkt per Reglern und Presets anpassen. Änderungen werden sofort auf das 3D-Modell angewendet.</p>
      </div>
    </div>`;
  panel.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ s.gender=b.dataset.g; renderCASPanel(panel); rebuildSim(); });
  panel.querySelectorAll('[data-hair]').forEach(b=>b.onclick=()=>{ s.hairStyle=b.dataset.hair; renderCASPanel(panel); rebuildSim(); });
  panel.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{ s.skin=b.dataset.skin; renderCASPanel(panel); rebuildSim(); });
  panel.querySelectorAll('[data-hairc]').forEach(b=>b.onclick=()=>{ s.hair=b.dataset.hairc; renderCASPanel(panel); rebuildSim(); });
  panel.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{ s.outfit=b.dataset.outfit; renderCASPanel(panel); rebuildSim(); });
  panel.querySelector('#casHeight').oninput=e=>{ s.height=+e.target.value/100; rebuildSim(); };
  panel.querySelector('#casWeight').oninput=e=>{ s.weight=+e.target.value/100; rebuildSim(); };
  panel.querySelector('#casShoulder').oninput=e=>{ s.shoulder=+e.target.value/100; rebuildSim(); };
  panel.querySelector('#casTrait').onchange=e=>{ s.trait=e.target.value; };
  panel.querySelector('#casAsp').onchange=e=>{ s.aspiration=e.target.value; };
  panel.querySelector('#casApply').onclick=()=>{ s.name=$('#casName').value.trim()||s.name; s.surname=$('#casSurname').value.trim()||s.surname; renderHUD(); toast('Sim aktualisiert.'); };
  panel.querySelector('#casRandom').onclick=()=>{ s.skin=skinTones[Math.floor(Math.random()*skinTones.length)]; s.hair=hairs[Math.floor(Math.random()*hairs.length)]; s.outfit=outfits[Math.floor(Math.random()*outfits.length)]; s.hairStyle=['kurz','lang','lockig'][Math.floor(Math.random()*3)]; s.height=0.9+Math.random()*0.2; s.weight=0.85+Math.random()*0.35; s.shoulder=0.85+Math.random()*0.35; rebuildSim(); renderCASPanel(panel); };
}

function renderGalleryPanel(panel=$('#bottomPanel')){
  const samples = [
    {name:'Modernes Starterhaus', author:'Community', type:'Grundstück', emoji:'🏡', desc:'Kompakt, hell, ideal für den Einstieg.'},
    {name:'Familie Berg', author:'Community', type:'Haushalt', emoji:'👨‍👩‍👧', desc:'Drei Sims mit ausgeglichenen Bedürfnissen.'},
    {name:'Loft am Hafen', author:'Community', type:'Grundstück', emoji:'🌇', desc:'Offener Wohnbereich mit Küche und TV-Ecke.'},
  ];
  const mine = state.gallery;
  panel.innerHTML = `
    <div class="panel-title">Galerie <span>Teile und lade Haushalte/Grundstücke (lokal gespeichert)</span></div>
    <div class="row" style="margin-bottom:10px">
      <button class="action-btn" id="galSaveLot">Aktuelles Grundstück speichern</button>
      <button class="action-btn secondary" id="galSaveHousehold">Haushalt speichern</button>
      <button class="action-btn warn" id="galReset">Neues Spiel</button>
    </div>
    <div class="catalog">
      ${samples.map((g,i)=>`<div class="gallery-card"><div class="big">${g.emoji}</div><h4>${g.name}</h4><p>${g.type} · von ${g.author}<br>${g.desc}</p><button class="pill" data-sample="${i}">In Spiel laden</button></div>`).join('')}
      ${mine.map((g,i)=>`<div class="gallery-card"><div class="big">${g.type==='Haushalt'?'🧑':'🏠'}</div><h4>${g.name}</h4><p>${g.type} · von dir<br>${g.desc||''}</p><div class="row"><button class="pill" data-loadmine="${i}">Laden</button><button class="pill" data-delmine="${i}">Löschen</button></div></div>`).join('')}
    </div>`;
  panel.querySelector('#galSaveLot').onclick=()=>{
    state.gallery.unshift({type:'Grundstück', name:state.home.name, desc:`${state.home.items.length} Objekte · ${currentWorld().name}`, home:structuredClone(state.home)});
    saveState(false); renderGalleryPanel(panel); toast('Grundstück in Galerie gespeichert.');
  };
  panel.querySelector('#galSaveHousehold').onclick=()=>{
    state.gallery.unshift({type:'Haushalt', name:`${state.sim.name} ${state.sim.surname}`, desc:`${state.sim.trait||'Kreativ'} · ${state.sim.aspiration||'Freundschaft'}`, sim:structuredClone(state.sim)});
    saveState(false); renderGalleryPanel(panel); toast('Haushalt in Galerie gespeichert.');
  };
  panel.querySelector('#galReset').onclick=()=>{ if(confirm('Neues Spiel starten? Lokaler Spielstand wird zurückgesetzt.')){ localStorage.removeItem(STORAGE_KEY); state=structuredClone(DEFAULT_STATE); rebuildLot(); renderHUD(); setMode('live'); toast('Neues Spiel gestartet.'); } };
  panel.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.sample;
    if(i===0){ state.home=structuredClone(DEFAULT_HOME); state.home.name='Modernes Starterhaus'; rebuildLot(); }
    if(i===1){ state.sim={...structuredClone(DEFAULT_SIM), name:'Mara', surname:'Berg', hair:'#a06a43', outfit:'#e07a8f', hairStyle:'lang', trait:'Romantisch'}; rebuildSim(); }
    if(i===2){ state.home=structuredClone(DEFAULT_HOME); state.home.name='Loft am Hafen'; state.home.wallColor='#e6edf2'; state.home.floorColor='#c9ced3'; state.home.items.push({uid:uid(),id:'lamp',x:12,z:9,rot:0},{uid:uid(),id:'rug',x:9,z:9,rot:0}); rebuildLot(); state.world='hafen'; }
    renderHUD(); toast('Galerie-Inhalt geladen.');
  });
  panel.querySelectorAll('[data-loadmine]').forEach(b=>b.onclick=()=>{ const g=state.gallery[+b.dataset.loadmine]; if(g.home){ state.home=structuredClone(g.home); rebuildLot(); } if(g.sim){ state.sim=structuredClone(g.sim); rebuildSim(); } renderHUD(); toast('Gespeicherter Inhalt geladen.'); });
  panel.querySelectorAll('[data-delmine]').forEach(b=>b.onclick=()=>{ state.gallery.splice(+b.dataset.delmine,1); saveState(false); renderGalleryPanel(panel); });
}

function renderWorldsPanel(panel=$('#bottomPanel')){
  panel.innerHTML = `
    <div class="panel-title">Welten verwalten <span>Wähle eine Welt wie in einer Nachbarschaftsübersicht</span></div>
    <div class="catalog">
      ${WORLDS.map(w=>`
        <div class="world-card ${state.world===w.id?'selected':''}" data-world="${w.id}">
          <div class="world-art" style="background:linear-gradient(180deg,${w.sky},#eef8ff)">${w.art}</div>
          <div><h4>${w.name}</h4><p>${w.desc}</p><p style="margin-top:6px;color:#4f87b0">Grundstücke: 3 · Nachbarschaft aktiv</p></div>
        </div>`).join('')}
    </div>
    <p class="small" style="margin-top:10px">Weltenwechsel beeinflusst Stimmung, Licht und Umgebung. Dein Haushalt bleibt erhalten (eigene, vereinfachte Nachbarschafts-Simulation).</p>`;
  panel.querySelectorAll('[data-world]').forEach(el=>el.onclick=()=>{ state.world=el.dataset.world; rebuildLot(); renderHUD(); renderWorldsPanel(panel); toast(`Welt gewechselt: ${currentWorld().name}`); });
}

/* ---------- Game loop / boot ---------- */
let last = performance.now();
function tick(now){
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  resize();
  // time + needs
  if(state.mode==='live' && state.speed>0){
    const gameMinutes = dt * 1.8 * state.speed; // ~ fast mobile pace
    state.timeMin += gameMinutes;
    if(state.timeMin >= 24*60){ state.timeMin -= 24*60; state.day++; }
    const decay = dt * 0.22 * state.speed;
    state.needs.Hunger = clamp(state.needs.Hunger - decay*1.2, 0, 100);
    state.needs.Energie = clamp(state.needs.Energie - decay*0.9, 0, 100);
    state.needs.Spaß = clamp(state.needs.Spaß - decay*1.0, 0, 100);
    state.needs.Sozial = clamp(state.needs.Sozial - decay*0.7, 0, 100);
    state.needs.Hygiene = clamp(state.needs.Hygiene - decay*0.6, 0, 100);
    state.needs.Blase = clamp(state.needs.Blase - decay*0.8, 0, 100);
    // wish nudge
    if(Math.random() < dt*0.05) state.wish.progress = clamp(state.wish.progress - 1, 0, 100);
  }
  // sim movement
  if(simGroup && simTarget.active){
    const dx = simTarget.x - simGroup.position.x;
    const dz = simTarget.z - simGroup.position.z;
    const dist = Math.hypot(dx,dz);
    if(dist < 0.05){ simTarget.active=false; }
    else {
      const step = Math.min(dist, dt*2.2);
      simGroup.position.x += dx/dist*step;
      simGroup.position.z += dz/dist*step;
      simGroup.rotation.y = Math.atan2(dx, dz);
    }
  }
  // plumbob bob
  if(simGroup){ const p=simGroup.getObjectByName('plumbob'); if(p){ p.position.y = (1.0*state.sim.height + 0.75*state.sim.height + 0.28*state.sim.height*2 + 0.75) + Math.sin(now/250)*0.05; p.rotation.y += dt*1.5; } }

  renderHUD();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

function bindUI(){
  $$('.mode-btn').forEach(btn=>btn.onclick=()=>setMode(btn.dataset.mode));
  $('#saveBtn').onclick=()=>saveState(true);
  $('#speedBtn').onclick=()=>{ state.speed = state.speed===0?1:state.speed===1?3:0; renderHUD(); };
  // keyboard shortcuts
  window.addEventListener('keydown', (e)=>{
    if(e.key==='1') setMode('live');
    if(e.key==='2') setMode('build');
    if(e.key==='3') setMode('cas');
    if(e.key==='4') setMode('gallery');
    if(e.key==='5') setMode('worlds');
    if(e.key==='r' && state.mode==='build'){ const it=state.home.items.find(i=>i.uid===state.selectedPlacedUid); if(it){ it.rot=(it.rot+1)%4; rebuildObjects(); } }
    if((e.key==='Delete' || e.key==='Backspace') && state.mode==='build'){ const idx=state.home.items.findIndex(i=>i.uid===state.selectedPlacedUid); if(idx>=0){ const def=catalogById(state.home.items[idx].id); state.money+=Math.floor((def?.price||0)*0.6); state.home.items.splice(idx,1); state.selectedPlacedUid=null; rebuildObjects(); renderHUD(); renderBuildPanel(); } }
  });
}

function boot(){
  // ensure default traits
  state.sim.trait = state.sim.trait || 'Kreativ';
  state.sim.aspiration = state.sim.aspiration || 'Freundschaft';
  if(!state.gallery) state.gallery=[];
  bindUI();
  rebuildLot();
  renderHUD();
  setMode(state.mode || 'live');
  resize();
  // place sim at a sensible spot
  if(simGroup) simGroup.position.set(-2,0.2,2);
  requestAnimationFrame(tick);
  // autosave
  setInterval(()=>saveState(false), 15000);
}

boot();
