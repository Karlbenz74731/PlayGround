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

function makeMat(color, opts={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.72, metalness:0.06, ...opts }); }
function box(w,h,d,color,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), makeMat(color)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m; }
function cyl(rt,rb,h,color,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16), makeMat(color)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m; }

function rebuildLot(){
  lotGroup.clear(); objectGroup.clear(); wallGroup = new THREE.Group(); lotGroup.add(objectGroup); lotGroup.add(wallGroup);
  const wld = currentWorld();
  scene.background = new THREE.Color(wld.sky);
  scene.fog = new THREE.Fog(wld.sky, 30, 80);
  const W=state.home.lotW, D=state.home.lotD;
  groundMesh = new THREE.Mesh(new THREE.BoxGeometry(W+6,1,D+6), makeMat(wld.color));
  groundMesh.position.y = -0.5; groundMesh.receiveShadow=true; lotGroup.add(groundMesh);
  floorMesh = new THREE.Mesh(new THREE.BoxGeometry(W,0.2,D), makeMat(new THREE.Color(state.home.floorColor)));
  floorMesh.position.y = 0.1; floorMesh.receiveShadow=true; lotGroup.add(floorMesh);
  gridHelper = new THREE.GridHelper(Math.max(W,D), Math.max(W,D), 0xffffff, 0xffffff);
  gridHelper.position.y = 0.22; gridHelper.material.transparent=true; gridHelper.material.opacity=0.25; lotGroup.add(gridHelper);
  // simple room walls (back + left)
  const wallMat = makeMat(new THREE.Color(state.home.wallColor));
  const back = new THREE.Mesh(new THREE.BoxGeometry(W,2.8,0.25), wallMat); back.position.set(0,1.5,-D/2+0.2); back.receiveShadow=true; lotGroup.add(back); wallGroup.add(back);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.25,2.8,D), wallMat); left.position.set(-W/2+0.2,1.5,0); left.receiveShadow=true; lotGroup.add(left); wallGroup.add(left);
  // a simple exterior prop
  const tree = new THREE.Group(); tree.add(cyl(0.25,0.35,1.8,0x8a5a3a,0,0.9,0)); const crown=new THREE.Mesh(new THREE.SphereGeometry(1.2,16,16), makeMat(0x4ea64f)); crown.position.y=2.2; crown.castShadow=true; tree.add(crown);
  tree.position.set(-W/2-1.8,0, -D/2+1.5); lotGroup.add(tree);
  const path = new THREE.Mesh(new THREE.BoxGeometry(2.2,0.05,6), makeMat(0xd8d0b8)); path.position.set(-2,0.23,D/2+2.2); path.receiveShadow=true; lotGroup.add(path);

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
    add(box(def.w,0.12,def.d,c,0,0.9,0));
    [[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]].forEach(([x,z])=>add(cyl(0.08,0.08,0.9,0xb68f60,x,0.45,z)));
  } else if(def.id==='shower'){
    add(box(def.w,0.15,def.d,0xcfd8df,0,0.08,0));
    add(box(0.1,def.h,0.1,0xc0cad2,-def.w/2+0.1,def.h/2,-def.d/2+0.1));
    add(box(def.w,def.h,0.06,0xd9f1ff,0,def.h/2,-def.d/2+0.05)).material.transparent=true;
    add(box(def.w,def.h,0.06,0xd9f1ff,0,def.h/2,-def.d/2+0.05)).material.opacity=0.35;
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
  // eyes
  [-0.08,0.08].forEach(x=>{ const eye=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,8), makeMat(0x3d3a3a)); eye.position.set(x, head.position.y+0.02, headR-0.03); simGroup.add(eye); });
  // smile
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06,0.012,8,16,Math.PI), makeMat(0x9a5a60)); smile.position.set(0, head.position.y-0.09, headR-0.02); smile.rotation.x=Math.PI; simGroup.add(smile);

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
