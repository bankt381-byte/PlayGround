import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const sceneCanvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas: sceneCanvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9b8490);
scene.fog = new THREE.Fog(0x9b8490, 105, 290);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 500);
const clock = new THREE.Clock();
const hemi = new THREE.HemisphereLight(0xffd5bd, 0x223342, 2.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd5ab, 3.2); sun.position.set(-65, 110, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-100; sun.shadow.camera.right=100; sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100; scene.add(sun);
const fill = new THREE.DirectionalLight(0x76aaff, 1.1); fill.position.set(80,40,-80); scene.add(fill);
const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = { asphalt:mat(0x343b45), sidewalk:mat(0x85817d), grass:mat(0x48554d), white:mat(0xe8e3d5), yellow:mat(0xf6c84d), glass:mat(0x7bb3b9,.32,.25), pink:mat(0xe65d81,.5,.15), blue:mat(0x476d91,.45,.2), black:mat(0x151b20), lime:mat(0xd8ff72,.45,.15), skin:mat(0xd4a37a), shirt:mat(0x55b89d), tire:mat(0x17191b), police:mat(0xdce7ed,.4,.15), red:mat(0xf45160,.35), cyan:mat(0x58ddff,.35,.15) };
const box = (w,h,d,material,x,y,z, parent=scene) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; };
const plane=(w,d,material,x,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,0,z);m.receiveShadow=true;scene.add(m);return m;};

// Neon Coast's compact, explorable waterfront grid.
plane(260,260,mats.grass,0,0);
const roadMat=mat(0x30363f), lineMat=mat(0xe7d793), curbMat=mat(0xc8c0b3);
for(let v=-108;v<=108;v+=36){
  plane(13,260,roadMat,v,0); plane(260,13,roadMat,0,v);
  plane(.18,260,lineMat,v-5.8,.0); plane(.18,260,lineMat,v+5.8,.0);
  plane(260,.18,lineMat,0,v-5.8); plane(260,.18,lineMat,0,v+5.8);
  plane(2,260,curbMat,v-7.6,0); plane(2,260,curbMat,v+7.6,0);
  plane(260,2,curbMat,0,v-7.6); plane(260,2,curbMat,0,v+7.6);
}
// Crosswalks, street lamps and palms.
for(let x=-72;x<=72;x+=36) for(let z=-72;z<=72;z+=36){
  for(let n=-4;n<=4;n++) if(Math.abs(n)!==0){ const stripe=box(1.05,.035,3.8,mats.white,x+n*1.25,.04,z-8.8); stripe.castShadow=false; }
  if(Math.abs(x)<60&&Math.abs(z)<60){
    const pole=box(.16,5.2,.16,mat(0x252b32),x-9,2.6,z-9); box(.9,.13,.22,mats.lime,x-9,5.05,z-9);
    const glow=new THREE.PointLight(0xffd67e,.7,12);glow.position.set(x-9,4.7,z-9);scene.add(glow);
  }
}
const buildingColors=[0x3c4656,0x596777,0xc17e6e,0x566b74,0x9b8973,0x626071,0x304752,0x88666f];
let seed=17;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){
  if(Math.abs(gx)<=1&&Math.abs(gz)<=1)continue;
  const cx=gx*36+(rand()-.5)*3,cz=gz*36+(rand()-.5)*3;
  const w=12+rand()*12,d=12+rand()*12,h=8+rand()*30;
  const bmat=mat(buildingColors[Math.floor(rand()*buildingColors.length)],.83);
  const building=box(w,h,d,bmat,cx,h/2+.1,cz);building.receiveShadow=true;
  box(w+.4,.45,d+.4,mat(0x272f39),cx,h+.12,cz);
  // lit window bands on front facade
  const winMat=[mat(0xffd99b,.35,.12),mat(0x7eb9c4,.35,.12),mat(0x313e50,.4)][Math.floor(rand()*3)];
  for(let yy=3;yy<h-1;yy+=3.3)for(let xx=-w/2+1.4;xx<w/2-1;xx+=2.6){
    const win=box(1.3,1.15,.08,winMat,cx+xx,yy,cz-d/2-.06); win.castShadow=false;
  }
  if(rand()>.52){const sign=box(Math.min(w-2,7),1.1,.25,rand()>.5?mats.pink:mats.cyan,cx,h*.58,cz-d/2-.22);}
  // planter, colored awning and palms add street scale
  if(rand()>.5){box(w*.7,.5,1.4,mat(0x343e43),cx,.3,cz-d/2-1);box(w*.68,.55,1.35,rand()>.5?mats.pink:mats.lime,cx,.8,cz-d/2-1);}
  const palmX=cx+(rand()-.5)*w*.8,palmZ=cz+(rand()-.5)*d*.8;
  box(.38,4,.38,mat(0x76513a),palmX,2,palmZ);
  for(let k=0;k<6;k++){const leaf=box(.28,.18,2.8,mat(0x316c55),palmX,4,palmZ);leaf.rotation.y=k*Math.PI/3;leaf.rotation.z=(k%2?-.38:.38);}
}
// A waterfront promenade with a calm teal bay and pier lights.
plane(260,28,mat(0x277985,.32,.2),0,-132);
for(let x=-110;x<120;x+=10){box(.22,1.6,.22,mat(0x26323a),x,.8,-116);box(.7,.12,.7,mat(0xffbd69,.3),x,1.65,-116);}
plane(44,13,mat(0x806c59),10,-105);

function makeCar(color=0x44b99b, police=false){
  const root=new THREE.Group();const bodyMat=mat(color,.42,.25);const body=box(2.15,.72,4.1,bodyMat,0,.75,0,root);body.castShadow=true;
  box(1.62,.75,1.95,mat(police?0xe5edf1:0x9bb7be,.28,.25),0,1.42,-.18,root);
  box(1.72,.1,1.8,mat(0x26343e,.3),0,1.77,-.18,root);
  for(const x of [-1.12,1.12])for(const z of [-1.3,1.3]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.24,12),mats.tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.43,z);wheel.castShadow=true;root.add(wheel);}
  for(const x of [-.72,.72]){box(.34,.18,.12,mat(0xffe6a1,.3),x,.76,-2.08,root);box(.34,.18,.12,mats.red,x,.76,2.08,root);}
  if(police){box(1.1,.12,.22,mats.black,0,1.9,-.15,root);box(.4,.25,.24,mats.cyan,-.27,2,-.15,root);box(.4,.25,.24,mats.red,.27,2,-.15,root);}
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(root);return root;
}
const player={x:0,z:9,yaw:0,walking:true,car:null,health:100};
const person=new THREE.Group();
const torso=box(.75,1.05,.42,mats.shirt,0,1.35,0,person);box(.48,.48,.48,mats.skin,0,2.12,-.02,person);
box(.22,.75,.24,mat(0x252b35),-.22,.48,0,person);box(.22,.75,.24,mat(0x252b35),.22,.48,0,person);
box(.2,.8,.24,mats.shirt,-.52,1.42,0,person);box(.2,.8,.24,mats.shirt,.52,1.42,0,person);
scene.add(person);
const carList=[];
const starter=makeCar(0x53c2a4);starter.position.set(0,0,5);carList.push({mesh:starter,owned:true,driven:false});
for(const spec of [[0xeda45c,9,-4],[0x8c87bd,-9,-18],[0xc55668,45,5],[0x58a5c4,-48,13],[0xdac969,32,43],[0x566a7e,-38,-40]]){const c=makeCar(spec[0]);c.position.set(spec[1],0,spec[2]);carList.push({mesh:c,owned:false,driven:false});}
const garagePos=new THREE.Vector3(18,0,4);const garage=box(8,.12,6,mat(0x253d40),garagePos.x,.1,garagePos.z);box(5,2.8,.25,mats.lime,garagePos.x,1.5,garagePos.z-3.1);box(3.8,.22,.35,mat(0x152125),garagePos.x,3.05,garagePos.z-3.1);
const shopPos=new THREE.Vector3(-18,0,4);const shop=box(7,.1,6,mat(0x503745),shopPos.x,.1,shopPos.z);box(4.5,2,.25,mats.pink,shopPos.x,1.1,shopPos.z-3.1);box(3.8,.65,.3,mat(0x1b202c),shopPos.x,2.5,shopPos.z-3.1);
const pickupMesh=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),mats.lime);pickupMesh.position.set(18,1.4,0);pickupMesh.visible=false;scene.add(pickupMesh);
const dropMesh=new THREE.Mesh(new THREE.TorusGeometry(2.4,.15,8,32),mats.pink);dropMesh.rotation.x=Math.PI/2;dropMesh.visible=false;scene.add(dropMesh);

const saved=JSON.parse(localStorage.getItem('neon-coast-save')||'{}');
const state={cash:saved.cash??1250,rep:saved.rep??12,heat:0,mission:false,missionStep:0,missionTime:0,ownedCars:saved.ownedCars||['starter'],weapons:saved.weapons||['Sidearm'],weapon:saved.weapon||'Sidearm',shotAt:0,lastCrime:0,escape:0,shop:null};
const weapons={Sidearm:{price:0,rate:420,color:0xd8ff72,range:32,damage:1},'Pulse SMG':{price:900,rate:130,color:0x58ddff,range:42,damage:1},'Arc Blaster':{price:1600,rate:680,color:0xff7ac8,range:55,damage:2}};
const carsForSale=[{id:'comet',name:'Comet GT',price:2200,color:0xeda45c,desc:'Quick off the line. A sharp city coupe.'},{id:'lowtide',name:'Low Tide',price:3400,color:0x8c87bd,desc:'Smooth cruiser with a little more grip.'},{id:'nightshift',name:'Nightshift',price:4800,color:0x58a5c4,desc:'A tuned street machine built for escapes.'}];
for(const [index,car] of carsForSale.entries())if(state.ownedCars.includes(car.id)){const mesh=makeCar(car.color);mesh.position.set(garagePos.x+(index-1)*4,0,garagePos.z+8);carList.push({mesh,owned:true,driven:false,id:car.id});}
let keys={},mouseDown=false,playerYaw=0,camYaw=0,camZoom=1,fireCooldown=0,missionTarget=new THREE.Vector3(),deliveryTarget=new THREE.Vector3(),currentPrompt='',nearestCar=null;
const cops=[],bolts=[],particles=[];
const persist=()=>localStorage.setItem('neon-coast-save',JSON.stringify({cash:state.cash,rep:state.rep,ownedCars:state.ownedCars,weapons:state.weapons,weapon:state.weapon}));
const money=n=>Math.max(0,Math.floor(n)).toLocaleString('en-US');
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2100);}
function setCash(n){state.cash=Math.max(0,Math.floor(n));$('cash').textContent=money(state.cash);persist();}
function setRep(n){state.rep=Math.max(0,Math.floor(n));$('rep').textContent=state.rep;$('repBar').style.width=Math.min(state.rep,100)+'%';persist();}
function setHeat(n){state.heat=Math.max(0,Math.min(5,n));$('stars').innerHTML=Array.from({length:5},(_,i)=>`<span class="${i<state.heat?'hot':''}">${i<state.heat?'★':'☆'}</span>`).join('');}
setCash(state.cash);setRep(state.rep);$('weaponName').textContent=state.weapon;
function makeCop(){const m=makeCar(0x26374a,true);const a=Math.random()*Math.PI*2;const dist=42+Math.random()*12;m.position.set(player.x+Math.sin(a)*dist,0,player.z+Math.cos(a)*dist);m.userData={stun:0};cops.push(m);return m;}
function markCrime(){const now=performance.now();if(now-state.lastCrime>1600){setHeat(Math.min(5,state.heat+1));state.lastCrime=now;state.escape=0;toast('REPORTED: POLICE DISPATCHED');}}
function fire(){const now=performance.now();const weapon=weapons[state.weapon]||weapons.Sidearm;if(now-fireCooldown<weapon.rate)return;fireCooldown=now;markCrime();
  const aimYaw=playerYaw+camYaw;const forward=new THREE.Vector3(-Math.sin(aimYaw),0,-Math.cos(aimYaw));const origin=new THREE.Vector3(player.x,player.car?1.15:1.55,player.z).addScaledVector(forward,1.3);
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:weapon.color}));mesh.position.copy(origin);scene.add(mesh);bolts.push({mesh,dir:forward,life:weapon.range*.035,color:weapon.color});
  const glow=new THREE.PointLight(weapon.color,1.2,4);glow.position.copy(origin);scene.add(glow);setTimeout(()=>scene.remove(glow),70);
}
function startMission(){if(state.mission){toast('YOU ALREADY HAVE AN ACTIVE CONTRACT');return;}state.mission=true;state.missionStep=0;state.missionTime=95;missionTarget.set(54,0,-52);deliveryTarget.set(-54,0,52);pickupMesh.position.set(missionTarget.x,1.4,missionTarget.z);pickupMesh.visible=true;dropMesh.position.set(deliveryTarget.x,.2,deliveryTarget.z);dropMesh.visible=true;$('missionBtn').textContent='ACTIVE';$('missionBtn').disabled=true;$('missionText').textContent='Collect the marked package, then make the drop.';$('missionProgress').style.display='block';$('objective').classList.add('visible');toast('CONTRACT ACCEPTED · PACKAGE MARKED');}
function finishMission(){state.mission=false;state.missionStep=0;pickupMesh.visible=false;dropMesh.visible=false;setCash(state.cash+450);setRep(state.rep+5);$('missionBtn').textContent='ACCEPT ↗';$('missionBtn').disabled=false;$('missionText').textContent='Pick up the package and deliver it before time runs out.';$('missionProgress').style.display='none';$('objective').classList.remove('visible');toast('DELIVERY COMPLETE · +$450 · +5 REP');}
function failMission(){state.mission=false;pickupMesh.visible=false;dropMesh.visible=false;$('missionBtn').textContent='ACCEPT ↗';$('missionBtn').disabled=false;$('missionText').textContent='Pick up the package and deliver it before time runs out.';$('missionProgress').style.display='none';$('objective').classList.remove('visible');toast('CONTRACT EXPIRED · TRY AGAIN');}
function openModal(html){$('modal').innerHTML=html;$('modalOverlay').classList.add('open');}
function closeModal(){$('modalOverlay').classList.remove('open');state.shop=null;}
$('modalOverlay').addEventListener('click',e=>{if(e.target===$('modalOverlay'))closeModal();});
function showShop(type){state.shop=type;const isGarage=type==='garage';let cards=isGarage?carsForSale.map(c=>{const owned=state.ownedCars.includes(c.id);return `<article class="shop-item"><div class="item-emoji">🚘</div><h3>${c.name}</h3><p>${c.desc}</p><button data-buy-car="${c.id}" ${owned?'disabled':''}>${owned?'OWNED':'BUY · $'+money(c.price)}</button></article>`;}).join(''):Object.entries(weapons).map(([name,w])=>{const owned=state.weapons.includes(name);return `<article class="shop-item"><div class="item-emoji">${name==='Sidearm'?'⌁':'ϟ'}</div><h3>${name}</h3><p>${name==='Sidearm'?'Reliable starter energy sidearm.':name==='Pulse SMG'?'Fast, compact pulse fire.':'Long-range charged arc shots.'}</p><button data-buy-weapon="${name}" ${owned?'disabled':''}>${owned?'OWNED':'BUY · $'+money(w.price)}</button></article>`;}).join('');
  openModal(`<button class="modal-close" data-close>×</button><div class="eyebrow"><span class="eyebrow-line"></span>${isGarage?'HARBOR MOTOR CLUB':'NIGHT MARKET'}</div><h2>${isGarage?'Find your next ride':'Gear up'} <em>for the coast.</em></h2><p>${isGarage?'Buy a car with earned city cash. You start with a dependable ride.':'Pick a non-lethal energy tool. Your starter sidearm is free.'}</p><div class="shop-grid">${cards}</div>`);
  $('modal').querySelector('[data-close]').onclick=closeModal;
  $('modal').querySelectorAll('[data-buy-car]').forEach(btn=>btn.onclick=()=>{const c=carsForSale.find(x=>x.id===btn.dataset.buyCar);if(!c||state.ownedCars.includes(c.id))return;if(state.cash<c.price){toast('NOT ENOUGH CASH');return;}setCash(state.cash-c.price);state.ownedCars.push(c.id);const mesh=makeCar(c.color);mesh.position.set(garagePos.x+Math.random()*4-2,0,garagePos.z+8);carList.push({mesh,owned:true,driven:false,id:c.id});persist();toast(`${c.name.toUpperCase()} PURCHASED`);showShop('garage');});
  $('modal').querySelectorAll('[data-buy-weapon]').forEach(btn=>btn.onclick=()=>{const name=btn.dataset.buyWeapon,w=weapons[name];if(!w||state.weapons.includes(name))return;if(state.cash<w.price){toast('NOT ENOUGH CASH');return;}setCash(state.cash-w.price);state.weapons.push(name);state.weapon=name;$('weaponName').textContent=name;persist();toast(`${name.toUpperCase()} UNLOCKED · PRESS 1–3`);showShop('weapons');});
}
$('missionBtn').onclick=startMission;
$('helpBtn').onclick=()=>{openModal(`<button class="modal-close" data-close>×</button><div class="eyebrow"><span class="eyebrow-line"></span> FIELD GUIDE</div><h2>Make your <em>own way.</em></h2><p>Explore the coast, run a delivery, build your garage, and lose the heat if the city reports your trouble.</p><div class="help-grid"><div><kbd>W A S D</kbd> Move / steer</div><div><kbd>E</kbd> Enter car / use shop</div><div><kbd>CLICK</kbd> Aim and fire</div><div><kbd>SPACE</kbd> Handbrake</div><div><kbd>1–3</kbd> Select owned gear</div><div><kbd>ESC</kbd> Close panels</div><div><kbd>MOUSE</kbd> Look around</div><div><kbd>B</kbd> Open night market</div></div><p>Tip: break line of sight and keep moving to cool down your wanted level. On touchscreens, use the on-screen controls.</p>`);$('modal').querySelector('[data-close]').onclick=closeModal;};
$('soundBtn').onclick=()=>toast('CITY AMBIENCE · SOUND NOT ENABLED IN THIS BUILD');
$('adminBtn').onclick=()=>openAdmin();$('closeAdmin').onclick=()=> $('adminPanel').classList.remove('open');
function openAdmin(){$('adminPanel').classList.add('open');}
$('grantCash').onclick=()=>{const amount=Math.max(1,Math.min(10000,Number($('adminCash').value)||0));setCash(state.cash+amount);toast(`CREATOR GRANT · +$${money(amount)}`);};
$('clearHeat').onclick=()=>{setHeat(0);state.escape=0;toast('WANTED LEVEL CLEARED');};
$('resetGame').onclick=()=>{localStorage.removeItem('neon-coast-save');location.reload();};

function interact(){
  if(state.car){state.car=null;player.walking=true;person.visible=true;toast('ON FOOT');return;}
  const pos=new THREE.Vector3(player.x,0,player.z);
  if(pos.distanceTo(garagePos)<9){showShop('garage');return;}
  if(pos.distanceTo(shopPos)<9){showShop('weapons');return;}
  let nearest=null,best=5.5;for(const c of carList){if(c.driven)continue;const d=pos.distanceTo(new THREE.Vector3(c.mesh.position.x,0,c.mesh.position.z));if(d<best){best=d;nearest=c;}}
  if(nearest){if(!nearest.owned)markCrime();nearest.driven=true;state.car=nearest;player.walking=false;person.visible=false;playerYaw=nearest.mesh.rotation.y;toast(nearest.owned?'VEHICLE ENTERED':'VEHICLE BORROWED · HEAT INCREASED');return;}
  toast('NOTHING TO USE NEARBY');
}
function onKey(e,down){const key=e.key.toLowerCase();keys[key]=down;
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
  if(!down||e.repeat)return;
  if(key==='e')interact();
  if(key==='b')showShop('weapons');
  if(key==='escape'){closeModal();$('adminPanel').classList.remove('open');}
  if(key==='1'||key==='2'||key==='3'){const owned=state.weapons;const idx=Number(key)-1;if(owned[idx]){state.weapon=owned[idx];$('weaponName').textContent=state.weapon;persist();toast(`${state.weapon.toUpperCase()} SELECTED`);}}
  if(key===' '&&state.car)state.car.mesh.userData.handbrake=0.25;
}
addEventListener('keydown',e=>onKey(e,true));addEventListener('keyup',e=>onKey(e,false));
sceneCanvas.addEventListener('pointerdown',e=>{if(e.button===0){mouseDown=true;fire();}});addEventListener('pointerup',()=>mouseDown=false);
sceneCanvas.addEventListener('pointermove',e=>{if(document.activeElement===sceneCanvas||mouseDown)camYaw-=e.movementX*.003;});
sceneCanvas.addEventListener('wheel',e=>{camZoom=THREE.MathUtils.clamp(camZoom+e.deltaY*.001,.75,1.6);},{passive:true});
for(const btn of document.querySelectorAll('[data-key]')){const k=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});for(const ev of ['pointerup','pointerleave','pointercancel'])btn.addEventListener(ev,()=>keys[k]=false);}
$('touchUse').addEventListener('pointerdown',e=>{e.preventDefault();interact();});$('touchFire').addEventListener('pointerdown',e=>{e.preventDefault();mouseDown=true;fire();});$('touchFire').addEventListener('pointerup',()=>mouseDown=false);
function updatePrompt(){
  const p=new THREE.Vector3(player.x,0,player.z);let text='';
  if(state.car)text='<kbd>E</kbd> EXIT VEHICLE';
  else if(p.distanceTo(garagePos)<9)text='<kbd>E</kbd> OPEN MOTOR CLUB';
  else if(p.distanceTo(shopPos)<9)text='<kbd>E</kbd> OPEN NIGHT MARKET';
  else {let d=5.5;for(const c of carList){if(c.driven)continue;const cd=p.distanceTo(new THREE.Vector3(c.mesh.position.x,0,c.mesh.position.z));if(cd<d){d=cd;text=`<kbd>E</kbd> ENTER ${c.owned?'YOUR CAR':'BORROW CAR'}`;}}}
  $('prompt').innerHTML=text;$('prompt').classList.toggle('show',!!text);
}
const mapCanvas=$('minimap'),mapCtx=mapCanvas.getContext('2d');
function drawMap(){const c=mapCtx,w=180;c.clearRect(0,0,w,w);c.fillStyle='#19282d';c.fillRect(0,0,w,w);c.save();c.translate(w/2,w/2);const scale=.48;c.scale(scale,scale);c.translate(-player.x,-player.z);
  c.fillStyle='#364149';for(let v=-108;v<=108;v+=36){c.fillRect(v-6.5,-130,13,260);c.fillRect(-130,v-6.5,260,13);}
  c.fillStyle='#63715e';for(let x=-90;x<=90;x+=36)for(let z=-90;z<=90;z+=36){if(Math.abs(x)<36&&Math.abs(z)<36)continue;c.fillRect(x-9,z-9,18,18);}
  if(state.mission){c.fillStyle='#d8ff72';const t=state.missionStep?deliveryTarget:missionTarget;c.beginPath();c.arc(t.x,t.z,2.4,0,Math.PI*2);c.fill();}
  for(const cop of cops){c.fillStyle='#ff6078';c.beginPath();c.arc(cop.position.x,cop.position.z,2,0,Math.PI*2);c.fill();}
  for(const item of carList){c.fillStyle=item.driven?'#d8ff72':'#a9b0b4';c.fillRect(item.mesh.position.x-1,item.mesh.position.z-1,2,2);}
  c.restore();c.beginPath();c.fillStyle='#f9f7e9';c.arc(90,90,4,0,Math.PI*2);c.fill();c.strokeStyle='#d8ff72';c.lineWidth=1.5;c.beginPath();c.moveTo(90,90);c.lineTo(90+Math.sin(playerYaw)*9,90-Math.cos(playerYaw)*9);c.stroke();
}
function updateObjective(){if(!state.mission)return;const target=state.missionStep?deliveryTarget:missionTarget;const d=Math.hypot(player.x-target.x,player.z-target.z);$('objective').querySelector('b').textContent=state.missionStep?'DELIVER THE PACKAGE':'PICK UP THE PACKAGE';$('objective').querySelector('small').textContent=state.missionStep?'Reach the pink drop zone':'Reach the marked package';$('objectiveDistance').textContent=Math.round(d)+' M';if(d<4){if(state.missionStep)finishMission();else{state.missionStep=1;pickupMesh.visible=false;toast('PACKAGE SECURED · DROP MARKED');}}}
function updatePolice(dt){
  if(state.heat>0){state.spawnTimer=(state.spawnTimer||0)-dt;if(cops.length<Math.min(state.heat,4)&&state.spawnTimer<=0){makeCop();state.spawnTimer=2.7;}}
  const target=new THREE.Vector3(player.x,0,player.z);let closest=999;
  for(const cop of [...cops]){
    const delta=target.clone().sub(cop.position);const distance=delta.length();closest=Math.min(closest,distance);
    if(cop.userData.stun>0){cop.userData.stun-=dt;continue;}
    if(state.heat>0&&distance>4){const desired=Math.atan2(-delta.x,-delta.z);let diff=((desired-cop.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;cop.rotation.y+=THREE.MathUtils.clamp(diff,-dt*1.35,dt*1.35);const speed=distance>10?8:4.5;cop.position.x+=-Math.sin(cop.rotation.y)*speed*dt;cop.position.z+=-Math.cos(cop.rotation.y)*speed*dt;}
    // Alternate the roof beacons for readable, lightweight police lights.
    const phase=Math.floor(performance.now()/180)%2;cop.children.forEach(o=>{if(o.position.y>1.9&&o.position.y<2.1&&o.position.x!==0)o.material.emissive.setHex(phase?(o.position.x<0?0x37b9ff:0x240000):(o.position.x>0?0xff293c:0x001d30));});
    if(distance<3.8&&performance.now()-(cop.userData.tagAt||0)>6500){cop.userData.tagAt=performance.now();setCash(state.cash-75);if(!state.car){player.x+=Math.sin(cop.rotation.y)*4;player.z+=Math.cos(cop.rotation.y)*4;}toast('POLICE STOP · $75 FINE');}
  }
  if(state.heat>0){if(closest>31){state.escape+=dt;if(state.escape>12){state.escape=0;setHeat(state.heat-1);toast(state.heat?'LOST THE COPS · HEAT REDUCED':'YOU LOST THE COPS · ALL CLEAR');}}else state.escape=0;}
  else if(cops.length){for(const c of cops)scene.remove(c);cops.length=0;}
}
function updateBolts(dt){
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.mesh.position.addScaledVector(b.dir,35*dt);b.life-=dt;let hit=false;
    for(const cop of cops){if(cop.position.distanceTo(b.mesh.position)<2.1){cop.userData.stun=2.2;hit=true;toast('PATROL VEHICLE DISABLED · HEAT UP');break;}}
    if(b.life<=0||hit){scene.remove(b.mesh);bolts.splice(i,1);}
  }
  if(mouseDown&&!state.car)fire();
}
function updatePlayer(dt){
  if(state.car){const car=state.car.mesh;const speed=car.userData.speed||0;const accel=(keys.w?21:0)-(keys.s?17:0);let nextSpeed=THREE.MathUtils.clamp(speed+accel*dt,-10,28);nextSpeed*=Math.pow(keys[' ']?.91:.985,dt*60);if(Math.abs(nextSpeed)<.15)nextSpeed=0;
    if(Math.abs(nextSpeed)>.4){const steer=(keys.a?1:0)-(keys.d?1:0);car.rotation.y+=steer*dt*(1.9+Math.abs(nextSpeed)*.055)*Math.sign(nextSpeed);}
    car.userData.speed=nextSpeed;car.position.x+=-Math.sin(car.rotation.y)*nextSpeed*dt;car.position.z+=-Math.cos(car.rotation.y)*nextSpeed*dt;
    car.position.x=THREE.MathUtils.clamp(car.position.x,-123,123);car.position.z=THREE.MathUtils.clamp(car.position.z,-123,123);
    player.x=car.position.x;player.z=car.position.z;playerYaw=car.rotation.y;$('speed').textContent=String(Math.round(Math.abs(nextSpeed)*5)).padStart(2,'0');$('gear').textContent=Math.abs(nextSpeed)>15?'3':Math.abs(nextSpeed)>7?'2':'1';
  }else{
    const turn=(keys.d?1:0)-(keys.a?1:0);playerYaw+=turn*dt*2.35;
    const speed=(keys.shift?8:5.2)*dt;const direction=(keys.w?1:0)-(keys.s?1:0);const side=(keys.d?1:0)-(keys.a?1:0);
    player.x+=(-Math.sin(playerYaw)*direction+Math.cos(playerYaw)*side*.55)*speed;player.z+=(-Math.cos(playerYaw)*direction-Math.sin(playerYaw)*side*.55)*speed;
    player.x=THREE.MathUtils.clamp(player.x,-123,123);player.z=THREE.MathUtils.clamp(player.z,-123,123);
    person.position.set(player.x,0,player.z);person.rotation.y=playerYaw;
  }
  $('speedometer').classList.toggle('active',!!state.car);$('weaponChip').style.opacity=state.car?'.45':'1';
  const target=new THREE.Vector3(player.x,0,player.z);const behind=new THREE.Vector3(-Math.sin(playerYaw+camYaw)*10*camZoom,6.6*camZoom,-Math.cos(playerYaw+camYaw)*10*camZoom);camera.position.lerp(target.clone().add(behind),1-Math.exp(-dt*5));camera.lookAt(player.x,1.1,player.z);
}

const isTouchLayout=()=>matchMedia('(pointer: coarse)').matches||innerWidth<=700;
$('mobileControls').classList.toggle('show',isTouchLayout());
addEventListener('resize',()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();$('mobileControls').classList.toggle('show',isTouchLayout());});
addEventListener('blur',()=>{keys={};mouseDown=false;});
addEventListener('pointerup',()=>{mouseDown=false;});
$('touchFire').addEventListener('pointercancel',()=>{mouseDown=false;});

let mapTimer=0,gameSeconds=0;
const gameStart=performance.now();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  gameSeconds+=dt;
  updatePlayer(dt);
  updatePolice(dt);
  updateBolts(dt);
  updatePrompt();
  if(state.mission){
    state.missionTime=Math.max(0,state.missionTime-dt);
    $('missionProgress').querySelector('span').style.width=`${state.missionTime/95*100}%`;
    if(state.missionTime===0)failMission();
    else updateObjective();
  }
  mapTimer-=dt;
  if(mapTimer<=0){drawMap();mapTimer=.16;}
  const cityMinutes=Math.floor((performance.now()-gameStart)/1000*0.18);
  const cityTime=19*60+42+cityMinutes;
  $('clock').textContent=`${String(Math.floor(cityTime/60)%24).padStart(2,'0')}:${String(cityTime%60).padStart(2,'0')}`;
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
setTimeout(()=>$('boot').classList.add('hide'),1200);
