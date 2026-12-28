import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();scene.background=new THREE.Color(0x89b9d1);scene.fog=new THREE.Fog(0x89b9d1,90,360);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,700);const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x3d4a36,2.1));const sun=new THREE.DirectionalLight(0xffefd2,3);sun.position.set(-80,120,60);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=sun.shadow.camera.bottom=-180;sun.shadow.camera.right=sun.shadow.camera.top=180;scene.add(sun);

const mat=(c,rough=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
const box=(w,h,d,m,x=0,y=h/2,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;scene.add(o);return o};
// Ocean and ground
box(900,.5,900,mat(0x51a65e),0,-.25,0);
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),new THREE.MeshStandardMaterial({color:0x2386a5,roughness:.25,metalness:.15}));ocean.rotation.x=-Math.PI/2;ocean.position.set(0,-.1,-430);scene.add(ocean);
const beach=box(900,.12,55,mat(0xe6cf8d),0,.02,-340);
// Roads in grid
const roadMat=mat(0x30343a), lineMat=mat(0xe9dfb5);const roads=[];
for(let i=-360;i<=360;i+=120){roads.push(box(720,.08,36,roadMat,i,.03,0));roads.push(box(36,.08,720,roadMat,0,.03,i));}
for(let i=-360;i<=360;i+=120){for(let j=-15;j<=15;j+=15){box(.35,.09,6,lineMat,i,.09,j);box(.35,.09,6,lineMat,j,.09,i)}}
// Blocks and skyline
const buildingColors=[0x5a7e91,0xd1b59a,0x8fa0a4,0xc5a36c,0x71838a];
for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){const cx=gx*120,cz=gz*120;if(Math.abs(cx)<80&&Math.abs(cz)<80)continue;
  if(Math.random()<.18){continue}
  for(let ix=-1;ix<=1;ix+=2)for(let iz=-1;iz<=1;iz+=2){const w=38+Math.random()*8,d=38+Math.random()*8,h=18+Math.random()*62;const b=box(w,h,d,mat(buildingColors[Math.floor(Math.random()*buildingColors.length)]),cx+ix*25,0,cz+iz*25);b.position.y=h/2;
    // windows
    const winMat=new THREE.MeshBasicMaterial({color:Math.random()<.5?0xffdf86:0x8fc5d8});for(let y=5;y<h-3;y+=7)for(let side=-1;side<=1;side+=2){box(.2,3,2,winMat,cx+ix*25+(side*(w/2+.02)),y,cz+iz*25);}
  }
}
// Palm trees
function palm(x,z){const trunk=box(1.4,12,1.4,mat(0x8a5d35),x,6,z);const crown=new THREE.Group();crown.position.set(x,13,z);scene.add(crown);for(let i=0;i<7;i++){const leaf=box(10,.25,2,mat(0x2d7b38),0,0,0);leaf.position.set(Math.cos(i/7*Math.PI*2)*5,0,Math.sin(i/7*Math.PI*2)*5);leaf.rotation.z=Math.cos(i/7*Math.PI*2)*-.9;leaf.rotation.x=Math.sin(i/7*Math.PI*2)*-.9;crown.add(leaf)}}
for(let i=-300;i<=300;i+=30)palm(i,-305+(Math.random()<.5?20:0));

// Vehicles
const cars=[];const player={object:null,speed:0,angle:0,inCar:false};
function makeCar(color,x,z,rot=0,ai=false){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(5,1.3,10),mat(color));body.position.y=1.2;body.castShadow=true;g.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(4.4,1.4,5),mat(0x1d2a32));cabin.position.set(0,2.3,-.5);cabin.castShadow=true;g.add(cabin);const wheelMat=mat(0x111111);for(const sx of [-2.35,2.35])for(const sz of [-3,3]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.55,12),wheelMat);w.rotation.z=Math.PI/2;w.position.set(sx,.8,sz);g.add(w)}g.position.set(x,.1,z);g.rotation.y=rot;scene.add(g);const c={object:g,ai,speed:ai?(5+Math.random()*7):0,angle:rot,axis:Math.random()<.5?'x':'z',dir:Math.random()<.5?-1:1};cars.push(c);return c}
for(let i=-300;i<=300;i+=60){makeCar([0xd84a55,0xf1c84b,0x3e73ad,0xeeeeec][Math.floor(Math.random()*4)],i,120+(Math.random()*20-10),0,true);makeCar([0xd84a55,0xf1c84b,0x3e73ad,0xeeeeec][Math.floor(Math.random()*4)],-120+(Math.random()*20-10),i,Math.PI/2,true)}
const hero=makeCar(0xf0c62f,18,18,0,false);player.object=hero.object;player.inCar=true;

// Pedestrians
const people=[];function person(){const g=new THREE.Group();const shirt=mat([0xe66d57,0x57a6d9,0xe9e3cf,0x58b889][Math.floor(Math.random()*4)]);box(1,2,1,shirt,0,0,0).removeFromParent();const body=new THREE.Mesh(new THREE.BoxGeometry(.9,1.8,1),shirt);body.position.y=2.8;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),mat(0xb97850));head.position.y=4.1;g.add(head);g.position.set((Math.random()-.5)*600,.1,(Math.random()-.5)*600);scene.add(g);people.push({object:g,angle:Math.random()*Math.PI*2,phase:Math.random()*10})}for(let i=0;i<28;i++)person();

// Mission marker
const marker=new THREE.Mesh(new THREE.RingGeometry(5,7,32),new THREE.MeshBasicMaterial({color:0xffcf38,side:THREE.DoubleSide,transparent:true,opacity:.9}));marker.rotation.x=-Math.PI/2;marker.position.set(240,.16,-120);scene.add(marker);const mission={stage:0,target:new THREE.Vector3(240,.16,-120),cash:0,wanted:0};

const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')toggleVehicle();if(e.code==='Escape'){} });addEventListener('keyup',e=>keys[e.code]=false);
function toggleVehicle(){if(player.inCar){player.inCar=false;player.object=null;const p=hero.object.position;personAt(p.x,p.z);mission.cash+=0}else{if(!player.inCar){for(const c of cars){if(c!==hero&&c.object.position.distanceTo(hero.object.position)<8){player.object=c.object;player.inCar=true;scene.remove(hero.object);hero.object=c.object;break}}}}
}
function personAt(x,z){if(!player.person){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(1,2,1),mat(0xe66d57));body.position.y=1.8;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),mat(0xc18461));head.position.y=3.4;g.add(head);g.position.set(x,.1,z-2);g.position.z=z-2;player.person=g;scene.add(g)}}

// Touch controls
const touch={left:false,right:false,up:false,down:false};for(const id of ['left','right','up','down','action']){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.prevent.preventDefault();if(id==='action')toggleVehicle();else touch[id]=true});el.addEventListener('pointerup',()=>{if(id!=='action')touch[id]=false});el.addEventListener('pointercancel',()=>{if(id!=='action')touch[id]=false})}

const toast=document.getElementById('toast');function notify(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
document.getElementById('play').onclick=()=>document.getElementById('start').classList.add('hide');

let camYaw=0,camPitch=.48,last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;
  // Camera orbit manual mouse
  if(player.inCar){const car=hero;if(!player.object)return;}
  // hero movement, since hero can be replaced by person? Keep car as main vehicle
  const vehicle=hero;
  if(player.inCar){let accel=(keys.KeyW||keys.ArrowUp||touch.up)?1:0;accel-=(keys.KeyS||keys.ArrowDown||touch.down)?1:0;if(accel){vehicle.speed+=accel*24*dt}else vehicle.speed*=Math.pow(.96,dt*60);if(keys.Space)vehicle.speed*=Math.pow(.88,dt*60);vehicle.speed=Math.max(-18,Math.min(34,vehicle.speed));const steer=(keys.KeyA||keys.ArrowLeft||touch.left?1:0)-(keys.KeyD||keys.ArrowRight||touch.right?1:0);if(Math.abs(vehicle.speed)>.4)vehicle.angle+=steer*vehicle.speed*.018*dt*5;vehicle.object.rotation.y=vehicle.angle;vehicle.object.position.x+=Math.sin(vehicle.angle)*vehicle.speed*dt;vehicle.object.position.z+=Math.cos(vehicle.angle)*vehicle.speed*dt;vehicle.object.position.x=Math.max(-420,Math.min(420,vehicle.object.position.x));vehicle.object.position.z=Math.max(-400,Math.min(360,vehicle.object.position.z));}
  // AI traffic
  for(const c of cars){if(c===hero)continue;c.object.position[c.axis]+=c.dir*c.speed*dt;if(c.object.position[c.axis]>390)c.object.position[c.axis]=-390;if(c.object.position[c.axis]<-390)c.object.position[c.axis]=390}
  // pedestrians wander
  for(const p of people){p.phase+=dt;p.object.position.x+=Math.sin(p.phase*.7+p.object.rotation.y)*dt*.8;p.object.position.z+=Math.cos(p.phase*.5+p.object.rotation.y)*dt*.8;if(Math.abs(p.object.position.x)>430||Math.abs(p.object.position.z)>430)p.object.rotation.y+=1.2}
  // player person movement
  if(!player.inCar&&player.person){let dx=(keys.KeyD||touch.right?1:0)-(keys.KeyA||touch.left?1:0),dz=(keys.KeyS||touch.down?1:0)-(keys.KeyW||touch.up?1:0);const len=Math.hypot(dx,dz)||1;player.person.position.x+=dx/len*(keys.ShiftLeft?9:5)*dt;player.person.position.z+=dz/len*(keys.ShiftLeft?9:5)*dt;}
  // Mission
  const pos=(player.inCar?vehicle.object.position:player.person?.position)||vehicle.object.position;if(pos.distanceTo(mission.target)<12&&mission.stage===0){mission.stage=1;mission.cash+=750;mission.target.set(-260,.16,240);marker.position.copy(mission.target);notify('DELIVERY STARTED');document.getElementById('missiontext').textContent='Take the package across town'}else if(pos.distanceTo(mission.target)<12&&mission.stage===1){mission.stage=2;mission.cash+=1250;marker.visible=false;notify('MISSION COMPLETE  +$2,000');document.getElementById('missiontext').textContent='Mission complete — explore the city'}document.getElementById('money').textContent='$'+(2500+mission.cash).toLocaleString();
  // wanted police proximity
  let wanted=0;for(const c of cars){if(c.ai&&c.object.position.distanceTo(pos)<18){} }mission.wanted=wanted;const stars=document.getElementById('stars').children;for(let i=0;i<5;i++)stars[i].classList.toggle('on',i<wanted);
  // camera
  const follow=(player.inCar?vehicle.object.position:(player.person?.position)||vehicle.object.position);const dist=player.inCar?23:13;const height=player.inCar?11:7;const behind=player.inCar?vehicle.angle:0;camera.position.lerp(new THREE.Vector3(follow.x-Math.sin(behind)*dist,follow.y+height,follow.z-Math.cos(behind)*dist),1-Math.pow(.001,dt));camera.lookAt(follow.x,follow.y+2,follow.z);
  // sunlight ocean shimmer
  ocean.rotation.z=now*.00001;marker.rotation.z=now*.002;
  document.getElementById('speednum').textContent=Math.round(Math.abs(vehicle.speed)*2.2);document.getElementById('enter').classList.toggle('show',player.inCar||false);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);

// Overview mouse camera touch feel
let drag=false,lastX=0;addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX});addEvent('pointermove');function addEvent(n){addEventListener(n,e=>{if(n==='pointermove'&&drag){camYaw+=(e.clientX-lastX)*.003;lastX=e.clientX}})}addEventListener('pointerup',()=>drag=false);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

// minimap
function drawMap(){const c=document.getElementById('mapcanvas'),ctx=c.getContext('2d');ctx.fillStyle='#26343d';ctx.fillRect(0,0,300,300);ctx.fillStyle='#4a5559';for(let i=0;i<300;i+=50){ctx.fillRect(i,0,7,300);ctx.fillRect(0,i,300,7)}const pos=(player.inCar?hero.object.position:(player.person?.position)||hero.object.position);ctx.strokeStyle='#ffcf38';ctx.lineWidth=5;ctx.beginPath();ctx.arc(150+(mission.target.x-pos.x)/4,150+(mission.target.z-pos.z)/4,12,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(150,150,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#4a71b8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(150,150);ctx.lineTo(150-Math.sin(hero.angle)*18,150-Math.cos(hero.angle)*18);ctx.stroke();requestAnimationFrame(drawMap)}drawMap();