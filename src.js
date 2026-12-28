import * as THREE from 'three';

const game=document.getElementById('game'), start=document.getElementById('start');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x75add0); scene.fog=new THREE.Fog(0x75add0,85,260);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffe7bd,0x3b5261,2)); const sun=new THREE.DirectionalLight(0xffdfaa,3); sun.position.set(-60,90,-30); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=sun.shadow.camera.bottom=-100; sun.shadow.camera.right=sun.shadow.camera.top=100; scene.add(sun);

const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.75});
const box=(x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
// island and roads
box(0,-.55,0,260,.8,260,mat(0x6aab78));
const roadMat=mat(0x30343a), lineMat=mat(0xf2e9bf);
for(let i=-100;i<=100;i+=20){box(i,0,-8,5,.12,220,roadMat);box(-8,0,i,220,.12,5,roadMat)}
for(let i=-105;i<=105;i+=12){box(i,.08,-8,.12,.03,3,lineMat);box(-8,.08,i,3,.03,.12,lineMat)}
// water / coast
box(145,-.35,0,70,1,330,mat(0x1d77a6));box(-145,-.35,0,70,1,330,mat(0x1d77a6));
// buildings
const colors=[0xf2a69a,0xf1cf79,0x86b9b8,0xc5a3c8,0xe9dfc5,0x83a5c8];
for(let gx=-110;gx<=110;gx+=20)for(let gz=-110;gz<=110;gz+=20){if(Math.abs(gx)<15||Math.abs(gz)<15||Math.abs(gx-80)<12||Math.abs(gz-80)<12)continue;let w=10+(Math.random()*5),d=10+(Math.random()*5),h=8+Math.random()*18;let b=box(gx+(Math.random()*3-1.5),h/2,gz+(Math.random()*3-1.5),w,h,d,mat(colors[(Math.random()*colors.length|0)]));if(h>15){box(gx,h+1,gz+(Math.random()*2),3,2,3,mat(0x51616d))} }
// palm trees
function palm(x,z){let tr=box(x,3,z,.7,6,.7,mat(0x806442));for(let i=0;i<7;i++){let leaf=new THREE.Mesh(new THREE.ConeGeometry(1.5,7,3),mat(0x3d8b4a));leaf.position.set(x+Math.cos(i)*3,6,z+Math.sin(i)*3);leaf.rotation.z=Math.PI/2;leaf.rotation.y=i;scene.add(leaf)}}
for(let i=0;i<18;i++){let z=-115+i*13;palm(112+(i%3)*3,z);palm(-112-(i%3)*3,z)}
// landmarks: marina and neon sign
box(82,.5,82,18,.8,18,mat(0xdad4c3));box(82,7,82,18,13,18,mat(0x5e7189));
const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;let ctx=signCanvas.getContext('2d');ctx.fillStyle='#181b36';ctx.fillRect(0,0,512,128);ctx.font='900 72px Arial';ctx.fillStyle='#ff7fba';ctx.fillText('NIGHT CLUB',20,88);let sig=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas)});let sp=new THREE.Mesh(new THREE.PlaneGeometry(18,4.5),sig);sp.position.set(82,10,72.5);scene.add(sp);

function makeCar(color,player=false){let g=new THREE.Group();let body=new THREE.Mesh(new THREE.BoxGeometry(4.2,1,8),mat(color));body.position.y=1.1;body.castShadow=true;g.add(body);let cabin=new THREE.Mesh(new THREE.BoxGeometry(3.5,.9,3.8),mat(0x7eb0bd));cabin.position.set(0,2, -.2);cabin.castShadow=true;g.add(cabin);for(let x of [-2.1,2.1])for(let z of [-2.5,2.5]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.55,16),mat(0x15191d));w.rotation.z=Math.PI/2;w.position.set(x,.75,z);g.add(w)}g.userData.speed=0;g.userData.angle=0;scene.add(g);return g}
const playerCar=makeCar(0xf4a2c3,true);playerCar.position.set(0,0,12);playerCar.rotation.y=Math.PI/2;
const traffic=[];for(let i=0;i<14;i++){let c=makeCar([0xeed26c,0x68a5a8,0xe9edf1,0xd65e78][i%4]);c.position.set((i%2? -28:28)+(i%3)*4,0,-100+i*15);c.userData.angle=i%2?Math.PI/2:-Math.PI/2;traffic.push(c)}

const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='m')mission.hidden=!mission.hidden});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('.touch button').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});b.addEventListener('pointerup',()=>keys[k]=false);b.addEventListener('pointercancel',()=>keys[k]=false)});
let active=false,money=250,missionDone=false,wanted=false;
const mission=document.querySelector('#mission');
document.getElementById('play').onclick=()=>{start.style.display='none';active=true};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

function animate(){requestAnimationFrame(animate);let dt=Math.min(.033,clock.getDelta());if(active){let speed=playerCar.userData.speed;let throttle=(keys.w||keys.arrowup)?1:0-(keys.s||keys.arrowdown||keys[' '])?1:0;throttle=(keys.w||keys.arrowup)?1:(keys.s||keys.arrowdown||keys[' '])?-1:0;if(throttle)speed+=throttle*18*dt;else speed*=Math.pow(.985,dt*60);speed=Math.max(-8,Math.min(30,speed));if(Math.abs(speed)>1){let turn=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);playerCar.userData.angle-=turn*1.7*dt*(speed/12)}playerCar.userData.speed=speed;let nx=playerCar.position.x+Math.sin(playerCar.userData.angle)*speed*dt,nz=playerCar.position.z+Math.cos(playerCar.userData.angle)*speed*dt;if(nx>-112&&nx<112&&nz>-112&&nz<112){playerCar.position.x=nx;playerCar.position.z=nz}else speed*=.2;playerCar.rotation.y=playerCar.userData.angle;
document.getElementById('speednum').textContent=Math.round(Math.abs(speed)*7);
let dist=Math.hypot(playerCar.position.x-82,playerCar.position.z-82);if(dist<14&&!missionDone){missionDone=true;money+=1250;document.getElementById('money').textContent='$'+money.toString().padStart(6,'0');document.querySelector('.mission-title').textContent='Job Complete';document.querySelector('.mission-desc').textContent='Delivery secured. +$1,250';document.querySelector('#objective').textContent='JOB COMPLETE';}
if(keys.e){wanted=!wanted;document.querySelector('.wanted').textContent=wanted?'★★★★★':'★☆☆☆☆';keys.e=false}
traffic.forEach((c,i)=>{c.position.z+=Math.sin(c.userData.angle)*2.8*dt;c.position.x+=Math.cos(c.userData.angle)*2.8*dt;if(c.position.z>112)c.position.z=-112;if(c.position.z<-112)c.position.z=112;if(Math.abs(c.position.x-playerCar.position.x)<4&&Math.abs(c.position.z-playerCar.position.z)<6){speed=-speed*.15;wanted=true}});
let camBehind=new THREE.Vector3(-Math.sin(playerCar.userData.angle)*18,9,-Math.cos(playerCar.userData.angle)*18).add(playerCar.position);camera.position.lerp(camBehind,1-Math.pow(.001,dt));let look=playerCar.position.clone().add(new THREE.Vector3(Math.sin(playerCar.userData.angle)*8,2,Math.cos(playerCar.userData.angle)*8));camera.lookAt(look);document.getElementById('playerdot').style.transform=`translate(${playerCar.position.x*.45}px,${playerCar.position.z*.45}px)`;}
renderer.render(scene,camera)}
const clock=new THREE.Clock();camera.position.set(0,12,26);camera.lookAt(playerCar.position);animate();
