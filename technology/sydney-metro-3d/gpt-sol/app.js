import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { stations, stages } from './stations.js';
const $=id=>document.getElementById(id), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp;
const state={index:18,direction:1,count:21,stage:0,time:0,speed:1,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,view:'station',cutaway:false,night:false,onboard:36,boarded:0,alighted:0};
const container=$('canvas-container');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(error){$('loading').innerHTML='<strong>無法啟動 3D 場景</strong><span>請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。</span>';throw error;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;container.appendChild(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','可旋轉的 Sydney Metro 3D 模型');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe6edef);scene.fog=new THREE.Fog(0xe6edef,140,310);
const camera=new THREE.PerspectiveCamera(37,1,.1,600);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=9;controls.maxDistance=260;controls.maxPolarAngle=Math.PI/2-.03;controls.keyPanSpeed=8;controls.listenToKeyEvents(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xeaf5ff,0x667b72,2.6);scene.add(hemi);const sun=new THREE.DirectionalLight(0xfff5dc,3.2);sun.position.set(-35,70,-35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-85,right:85,top:65,bottom:-65,near:1,far:180});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun);
const matCache=new Map();function mat(color,extra={}){const key=color+JSON.stringify(extra);if(!matCache.has(key))matCache.set(key,new THREE.MeshStandardMaterial({color,roughness:.68,metalness:.08,...extra}));return matCache.get(key);}
const palette={teal:0x008b91,dark:0x163943,white:0xf4f5ed,concrete:0xc1ccca,steel:0x677f83,glass:0x183e49,yellow:0xedbd59,tree:0x719d88};
const boxes=new Map();function box(parent,x,y,z,w,h,d,color,extra={}){const key=[w,h,d].join();if(!boxes.has(key))boxes.set(key,new THREE.BoxGeometry(w,h,d));const o=new THREE.Mesh(boxes.get(key),mat(color,extra));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
const sphereGeo=new Map();
const cylinderGeo=new Map();function cylinder(parent,x,y,z,r,h,color,r2=r,segments=12){const key=[r,r2,h,segments].join();if(!cylinderGeo.has(key))cylinderGeo.set(key,new THREE.CylinderGeometry(r2,r,h,segments));const o=new THREE.Mesh(cylinderGeo.get(key),mat(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sphere(parent,x,y,z,r,color,sx=1,sy=1,sz=1){if(!sphereGeo.has(r))sphereGeo.set(r,new THREE.SphereGeometry(r,10,8));const o=new THREE.Mesh(sphereGeo.get(r),mat(color));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o;}
function line(parent,points,color=palette.steel){const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Line(geo,new THREE.LineBasicMaterial({color}));parent.add(mesh);return mesh;}
function beam(parent,a,b,r,color){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const o=cylinder(parent,...a,r,v.length(),color);o.position.copy(new THREE.Vector3(...a).addScaledVector(v,.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
function textTexture(text,bg='#173a43',fg='#ffffff',width=768,height=128){const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);ctx.fillStyle=fg;const size=Math.min(height*.56,width/(text.length*.56+2));ctx.font=`600 ${size}px -apple-system, Arial, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,width/2,height/2,width-30);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function sign(parent,text,x,y,z,w=6,h=.8){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:textTexture(text),side:THREE.DoubleSide}));o.position.set(x,y,z);o.rotation.y=Math.PI;parent.add(o);return o;}
function sprite(parent,text,x,y,z,w=8,h=1.5,bg='#ffffff',fg='#244c50'){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:textTexture(text,bg,fg),depthTest:false}));o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o;}
const detail=new THREE.Group(),network=new THREE.Group();scene.add(detail,network);network.visible=false;
const ground=box(detail,0,-.95,0,124,1.5,80,0xcbd9d5);ground.receiveShadow=true;box(detail,0,-1.78,0,126,.3,82,0xb7c8c2);box(detail,0,-2.05,0,129,.22,85,0xadc0b9);
// Roads and architectural city blocks frame the open railway section.
box(detail,0,-.17,16,118,.05,7,0xa5b5b7);box(detail,-43,-.17,-4,7,.05,67,0xa5b5b7);box(detail,44,-.17,4,6,.05,65,0xa5b5b7);
for(let x=-55;x<58;x+=5)box(detail,x,-.135,16,.9,.025,.12,0xe8eeeb);
let seed=18;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
const city=new THREE.Group();detail.add(city);
function building(x,z,w,d,h,i){const c=[0xb8c8ce,0xe6e8e4,0xa9bdc2,0xc8d6d3,0x99b4b9][i%5];box(city,x,h/2-.18,z,w,h,d,c);box(city,x,h+.1,z,w+.25,.38,d+.25,0xdce5e3);for(let y=1;y<h-.5;y+=1.4){box(city,x,y,z-d/2-.035,w*.86,.56,.035,0x7e9fa9);box(city,x-w/2-.035,y,z,.035,.56,d*.82,0x7e9fa9);}if(h>11)box(city,x+.8,h+.7,z+.5,w*.25,1,d*.25,0xa7b7ba);}
for(let i=0;i<24;i++){const x=-35+(i%8)*10,z=i<8?25:(i<16?38:46),h=4+rand()*18;building(x+rand()*2,z,4+rand()*3,4+rand()*3,h,i);}
function tree(parent,x,z,s=1,y=0){cylinder(parent,x,y+1.3*s,z,.14*s,2.6*s,0x8b8771);sphere(parent,x,y+3*s,z,1.2*s,palette.tree,.9,1.2,1);sphere(parent,x+.65*s,y+2.8*s,z+.3*s,.8*s,0x8bab92);}
for(let i=0;i<42;i++){const x=-54+rand()*108,z=(i%2?-13:20)+rand()*3;tree(detail,x,z,.6+rand()*.4,-.2);}
// Small cars on the perimeter road.
for(let i=0;i<8;i++){const x=-49+i*13,z=15+(i%2)*2;const g=new THREE.Group();detail.add(g);g.position.set(x,0,z);box(g,0,.5,0,2,.65,1,[0xf0eee5,0x598f99,0xc38b68][i%3]);box(g,-.15,.93,0,1.1,.36,.87,0x3f6876);for(const a of[-.6,.65])for(const b of[-.52,.52]){const wh=cylinder(g,a,.27,b,.22,.12,0x344449);wh.rotation.x=Math.PI/2;}}
// Rail bed, twin steel rails, sleepers and an idle opposite track.
for(const z of[0,5]){box(detail,0,-.02,z,120,.28,3.3,0x899d9c);for(let x=-59;x<60;x+=1.2)box(detail,x,.16,z,.24,.17,2.8,0x546c70);for(const dz of[-.73,.73])box(detail,0,.32,z+dz,120,.14,.12,0x9eafb0,{metalness:.75,roughness:.3});}
// Main platform, yellow tactile strip, seating, lighting and open canopy.
const platform=new THREE.Group();detail.add(platform);box(platform,0,.45,-4.6,60,1.05,5.65,0xc4d0cc);box(platform,0,1,-4.6,60,.12,5.65,0xe0e4dc);box(platform,0,1.075,-1.95,60,.03,.35,palette.yellow);box(platform,0,1.06,-7.15,60,.08,.15,0x8fa5a0);
for(let x=-29;x<=29;x+=1.5)box(platform,x,1.079,-4.6,.018,.008,5.2,0xc3cfc9);
const canopy=new THREE.Group();platform.add(canopy);
for(let x=-27;x<=27;x+=9){cylinder(platform,x,2.8,-6.35,.12,3.5,0x476d71);beam(platform,[x,4.55,-6.35],[x,4.95,-2.6],.07,0x708d91);box(canopy,x,4.93,-4.5,8.8,.16,4.2,0xd9e4df,{transparent:true,opacity:.38,depthWrite:false});box(platform,x,4.65,-5.2,5,.08,.15,0xf5f0db,{emissive:0xf4e5be,emissiveIntensity:.25});}
for(let x=-24;x<=24;x+=12){box(platform,x,1.65,-5.8,3,.18,.6,0x7c9998);box(platform,x,2,-6.05,3,.58,.13,0x6d8b8d);for(const dx of[-1,1])box(platform,x+dx,1.35,-5.8,.12,.55,.5,0x415f63);cylinder(platform,x+4,1.55,-6,.32,.9,0x769293);}
// Accessible staircase and entrance structures.
for(let i=0;i<8;i++)box(platform,22+i*.35,.12+i*.13,-10,5,.26+i*.26,.38,0xd2dbd6);
box(platform,24,1.8,-9,5,.14,4,0xc6d2cc);for(const x of[21.4,26.6]){beam(platform,[x,1.7,-11],[x,2.1,-7.8],.045,0x637f84);cylinder(platform,x,2,-11,.04,1,0x637f84);}
const stationSigns=[];for(const x of[-21,0,21])stationSigns.push(sign(platform,'Central',x,3.65,-6.18,7.1,1));
const display=sign(platform,'M1   Sydenham   •   2 min',-10,3.5,-6.1,7,.68);
for(const x of[-25,25]){box(platform,x,2.55,-6.1,.65,1.5,.3,palette.teal);sign(platform,'M',x,2.55,-6.3,.45,.6);}
// Train: six articulated carriages, lateral doors, seats, bogies and lights.
const train=new THREE.Group();detail.add(train);const doorLeaves=[],roofs=[],doorCenters=[];const carLength=8.8,carPitch=9.2;
for(let c=0;c<6;c++){
 const g=new THREE.Group();train.add(g);g.position.x=(c-2.5)*carPitch;
 box(g,0,.83,0,8.65,.42,2.65,0x3d535a);box(g,0,1.12,0,8.8,.18,2.75,0xd5deda,{metalness:.4});box(g,0,1.43,0,8.8,.45,2.7,palette.white,{metalness:.35});
 const roof=new THREE.Group();g.add(roof);roofs.push(roof);box(roof,0,3.3,0,8.8,.35,2.74,palette.white,{metalness:.3});box(roof,0,3.54,0,5.7,.18,1.6,0xd0dad7);box(roof,0,3.69,0,3.1,.18,.9,0xb5c8c7);
 for(const z of[-1.36,1.36]){
  box(g,0,3.03,z,8.8,.3,.12,palette.white);box(g,0,1.59,z,8.8,.12,.11,palette.teal);
  const segments=[[-3.95,.9],[-.01,3.4],[3.95,.9]];
  for(const[x,w]of segments){box(g,x,2.3,z,w,1.17,.095,palette.white);box(g,x,2.4,z+(z<0?-.055:.055),w*.86,.74,.025,palette.glass,{transparent:true,opacity:.64,metalness:.28,roughness:.19});}
  for(const dx of[-2.35,2.35]){for(const side of[-1,1]){const d=new THREE.Group();d.position.set(dx+side*.32,2.25,z+(z<0?-.02:.02));g.add(d);box(d,0,0,0,.62,1.48,.08,0xcbd7d3,{metalness:.42});box(d,0,.17,z<0?-.055:.055,.43,.8,.018,palette.glass,{metalness:.4,roughness:.2});box(d,side*.23,-.19,z<0?-.067:.067,.035,.26,.03,0x58757a);doorLeaves.push({obj:d,base:d.position.x,side,platform:z<0});}if(z<0)doorCenters.push(g.position.x+dx);}
 }
 // Visible interior blue bench seats and metal handrails.
 for(const z of[-.92,.92])for(const x of[-.85,.85]){box(g,x,1.49,z,1.35,.18,.55,0x428896);box(g,x,1.83,z+(z<0?-.2:.2),1.35,.57,.12,0x428896);}
 for(const x of[-2.35,2.35])cylinder(g,x,2.25,0,.035,2.05,0xb8cecd,undefined,8);
 for(const x of[-2.9,2.9]){box(g,x,.58,0,1.6,.26,1.6,0x2c4148);for(const z of[-1.07,1.07])for(const dx of[-.5,.5]){const wheel=cylinder(g,x+dx,.53,z,.36,.22,0x35454a,undefined,16);wheel.rotation.x=Math.PI/2;}}
 if(c<5)box(g,4.61,2.02,0,.42,1.8,1.9,0x516167);
 if(c===0||c===5){const side=c===0?-1:1;box(g,side*4.4,2.04,0,.13,2.02,2.6,palette.teal,{metalness:.25});box(g,side*4.48,2.48,0,.03,.98,2.2,palette.glass,{metalness:.4,roughness:.2});for(const z of[-.87,.87])box(g,side*4.49,1.51,z,.04,.13,.38,0xfff4ca,{emissive:0xffedc2,emissiveIntensity:1.5});}
 sign(g,'SYDNEY METRO',0,1.4,-1.425,2.1,.18);
}
// Platform screen doors align with every train doorway.
const screenLeaves=[];
for(let i=0;i<doorCenters.length;i++){
 const x=doorCenters[i];for(const side of[-1,1]){const d=new THREE.Group();platform.add(d);d.position.set(x+side*.34,2.13,-1.65);box(d,0,0,0,.64,2.07,.04,0x8fb5b7,{transparent:true,opacity:.25,depthWrite:false});box(d,side*.3,0,0,.035,2.1,.055,0x779897);box(d,0,-.36,-.02,.63,.055,.045,0x668b8b);screenLeaves.push({obj:d,base:d.position.x,side});}
 const gap= i%2===0?3.2:3.2; // Fixed glass barrier between paired doors.
 if(i<doorCenters.length-1){const nx=doorCenters[i+1],w=nx-x-1.4;box(platform,(x+nx)/2,2.13,-1.65,w,2.1,.045,0x91b4b5,{transparent:true,opacity:.19,depthWrite:false});box(platform,(x+nx)/2,3.2,-1.65,w,.065,.08,0x88a6a4);}
 cylinder(platform,x-.76,2.13,-1.65,.045,2.1,0x668783,undefined,8);
}
// Stylized passengers are articulated, with bags and walking legs.
let personId=0;const people=[],interiorPeople=[];
const sphereGeometry=new THREE.SphereGeometry(.13,10,8);
function person(color,index){const g=new THREE.Group();const body=box(g,0,.55,0,.28,.43,.2,color);cylinder(g,0,.72,0,.095,.12,color);const head=new THREE.Mesh(sphereGeometry,mat([0xd8ad83,0x9b7358,0xe2c6a5,0xbe9273][index%4]));head.position.y=.88;head.castShadow=true;g.add(head);sphere(g,0,.94,.015,.13,0x353d3f,1,.56,1);
 const legs=[];for(const s of[-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.08,.35,0);g.add(pivot);box(pivot,0,-.14,0,.095,.3,.1,0x33464c);box(pivot,0,-.31,-.025,.11,.07,.17,0x273a40);legs.push(pivot);const arm=new THREE.Group();arm.position.set(s*.2,.7,0);g.add(arm);box(arm,0,-.17,0,.075,.32,.085,color);}
 if(index%3===0)box(g,.2,.42,.02,.15,.22,.12,0x756b59);if(index%4===0)box(g,0,.55,.15,.22,.3,.1,0x4b7079);g.scale.setScalar(1.16);g.userData={legs,id:personId++};return g;}
const coats=[0xcb825f,0x427d91,0x486a63,0xd7bb7d,0x818ba0,0x5a616a,0xa86970];
for(let i=0;i<16;i++){const g=person(coats[i%coats.length],i);train.add(g);g.position.set((i%6-2.5)*carPitch+(i<8?-.9:.9),1.22,(i%2?.55:-.55));g.rotation.y=i%2?0:Math.PI;interiorPeople.push(g);}
const peopleGroup=new THREE.Group();platform.add(peopleGroup);
function resetPassengers(){for(let i=0;i<22;i++){let p=people[i];if(!p){const g=person(coats[(i+state.index)%coats.length],i+state.index);peopleGroup.add(g);p={g};people.push(p);}const door=doorCenters[i%12],queue=i<10,alight=i>=14;const x=queue?door+(i%2?.5:-.5):(-25+(i-10)*4.1),z=queue?-3.5-(i%3)*.4:-5;Object.assign(p,{door,x,z,queue,alight,offset:(i%4)*.24,counted:false});p.g.visible=!alight;p.g.position.set(x,1.09,z);p.g.rotation.y=Math.PI;p.g.userData.legs.forEach(l=>l.rotation.x=0);if(alight)p.g.position.set(door+(i%2?.28:-.28),1.22,-.4);}state.alighted=0;state.boarded=0;$('alighted').textContent='0';$('boarded').textContent='0';$('onboard').textContent=state.onboard;$('phase-progress').style.width='0%';for(const g of interiorPeople)g.visible=true;peopleGroup.visible=true;}

function doors(open){for(const d of doorLeaves)d.obj.position.x=d.base+(d.platform?d.side*.64*open:0);for(const d of screenLeaves)d.obj.position.x=d.base+d.side*.7*open;}
function walk(p,t,from,to){p.g.visible=true;p.g.position.set(lerp(from[0],to[0],t),lerp(from[1],to[1],t),lerp(from[2],to[2],t));p.g.rotation.y=Math.atan2(to[0]-from[0],to[2]-from[2]);const step=Math.sin(t*26+p.offset)*.5;p.g.userData.legs[0].rotation.x=step;p.g.userData.legs[1].rotation.x=-step;}
// Schematic geography uses the official station order, with approximate coordinates.
const netMarkers=[],netLabels=[],netTracks=[];const mapPos=s=>new THREE.Vector3((s.lon-151.04)*340,1.6,(s.lat+33.805)*-340);
box(network,0,-1,0,115,1.5,115,0xd0dfd9);box(network,0,-1.95,0,118,.4,118,0xb8cec5);
const mapGround=new THREE.GridHelper(112,28,0xbdcfc8,0xc7d7d0);mapGround.position.y=-.19;network.add(mapGround);
const harbourCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-48,-.07,16),new THREE.Vector3(-20,-.07,14),new THREE.Vector3(3,-.07,11),new THREE.Vector3(35,-.07,16),new THREE.Vector3(52,-.07,10)]);const water=new THREE.Mesh(new THREE.TubeGeometry(harbourCurve,70,3.5,8,false),mat(0x8dbec4,{roughness:.3}));water.scale.y=.035;network.add(water);
for(let i=0;i<stations.length;i++){
 const p=mapPos(stations[i]);const g=new THREE.Group();g.position.copy(p);network.add(g);cylinder(g,0,-.2,0,.84,.42,stations[i].extension?0x91a7a1:palette.teal,undefined,18);cylinder(g,0,-.02,0,.46,.18,0xf4f5ed,undefined,18);cylinder(g,0,-.85,0,.23,1.2,0x9aafab);g.userData.station=i;netMarkers.push(g);
 const label=sprite(network,stations[i].name,p.x+(i%2?5:-5),3.5,p.z,Math.max(6,stations[i].name.length*.51),1.4);netLabels.push(label);
 if(i>0){const prev=mapPos(stations[i-1]);const direction=p.clone().sub(prev).normalize();const normal=new THREE.Vector3(-direction.z,0,direction.x).multiplyScalar(.2);const seg=new THREE.Group();network.add(seg);for(const offset of[-1,1])beam(seg,prev.clone().addScaledVector(normal,offset).toArray(),p.clone().addScaledVector(normal,offset).toArray(),.12,stations[i].extension?0x849a93:palette.teal);const len=p.distanceTo(prev);for(let t=.15;t<1;t+=.17){const mid=prev.clone().lerp(p,t);cylinder(seg,mid.x,.35,mid.z,.09,2,0xa5bbb1,undefined,6);}netTracks.push(seg);}
}
const netTrain=new THREE.Group();network.add(netTrain);for(let i=0;i<6;i++){box(netTrain,0,0,(i-2.5)*.85,.54,.42,.78,i===0||i===5?palette.teal:0xeef4f0);box(netTrain,0,.17,(i-2.5)*.85,.5,.05,.64,0x95b7b7);}netTrain.position.copy(mapPos(stations[state.index]));netTrain.position.y=2.02;
sprite(network,'SYDNEY HARBOUR',30,.8,16,10,1.2,'#8dbec4','#355e65');
// Harbour landmark models provide a Sydney signature in the platform backdrop.
const landmark=new THREE.Group();detail.add(landmark);landmark.position.set(-48,-.18,30);box(landmark,0,.12,0,13,.4,9,0x99c5cb);box(landmark,0,.4,0,9,.3,5,0xd6ded6);
for(let i=0;i<5;i++){const shell=new THREE.Mesh(new THREE.SphereGeometry(2.2,16,12,0,Math.PI,0,Math.PI/2),mat(0xf4eee0));shell.scale.set(.48,1.25,1);shell.position.set(-3+i*1.3,.55,(i%2)*1.4-1);shell.rotation.z=-.2;landmark.add(shell);}
const bridge=new THREE.Group();detail.add(bridge);bridge.position.set(36,0,30);box(bridge,0,4,0,18,.25,2,0x68898d); // material assigned below
bridge.children[0].material=mat(0x68898d);for(const x of[-8,8])box(bridge,x,3.5,0,1.6,7,2.5,0xc2cdca);for(const z of[-.85,.85]){let prev=[-8,4,z];for(let i=1;i<=24;i++){const x=-8+i*16/24,y=4+Math.sin(i/24*Math.PI)*5;beam(bridge,prev,[x,y,z],.11,0x637f85);beam(bridge,[x,4,z],[x,y,z],.035,0x637f85);prev=[x,y,z];}}
// UI and simulation lifecycle.
let cameraGoal=null,cameraTarget=null,toastTimer;const targetVec=new THREE.Vector3();
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600);}
function nextIndex(){return clamp(state.index+state.direction,0,state.count-1);}
function updateHeader(){const s=stations[state.index],n=stations[nextIndex()];$('station-title').textContent=state.view==='network'?'M1 · 全線總覽':s.name;$('current-stop').textContent=s.name;$('next-stop').textContent=n.name;$('destination').textContent=`往 ${stations[state.direction>0?state.count-1:0].name} 方向${s.extension?' · 延伸線展示':''}`;$('station-kind').textContent=state.view==='network'?`${state.count} STATIONS · 路線立體示意`:(s.kind==='underground'?'CITY / NORTHWEST · 地下車站剖面':s.kind==='elevated'?'NORTHWEST · 高架車站示意':'M1 · 地面車站示意');$('previous').disabled=state.index===0;$('next').disabled=state.index===state.count-1;document.querySelectorAll('.station-button').forEach((b,i)=>{b.classList.toggle('active',i===state.index);b.classList.toggle('passed',state.direction>0?i<state.index:i>state.index);if(i===state.index)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});}
function makeList(){const fragment=document.createDocumentFragment();stations.slice(0,state.count).forEach((s,i)=>{const b=document.createElement('button');b.className='station-button'+(s.extension?' extension':'');b.innerHTML=`<span class="station-node"></span><span>${s.name}</span>${s.interchange?`<span class="interchange" title="轉乘站">${i===22?'L':'T'}</span>`:''}`;b.addEventListener('click',()=>selectStation(i));fragment.appendChild(b);});$('station-list').replaceChildren(fragment);$('station-count').textContent=`${state.count} 個車站${state.count===31?' · 含延伸段':''}`;updateHeader();}
function updateSigns(){const name=stations[state.index].name;for(const s of stationSigns){s.material.map.dispose();s.material.map=textTexture(name);}display.material.map.dispose();display.material.map=textTexture(`M1   ${stations[state.direction>0?state.count-1:0].name}   •   2 min`);}
function selectStation(i,options={}){if(!options.auto)state.onboard=36;state.index=clamp(i,0,state.count-1);if(state.index===state.count-1)state.direction=-1;else if(state.index===0)state.direction=1;state.stage=0;state.time=0;train.position.x=0;resetPassengers();updateSigns();updateHeader();doors(0);setPhaseUI();if(!options.auto){$('sidebar').classList.remove('open');$('mobile-route').setAttribute('aria-expanded','false');syncDrawer();if(state.view!=='network')setView('station');}for(let j=0;j<netMarkers.length;j++)netMarkers[j].scale.setScalar(j===state.index?1.38:1);const selected=$('station-list').children[state.index];if(selected){const list=$('station-list'),top=selected.offsetTop,bottom=top+selected.offsetHeight;if(top<list.scrollTop)list.scrollTop=top;else if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight;}}
function setView(view,instant=false){state.view=view;detail.visible=view!=='network';network.visible=view==='network';document.querySelectorAll('[data-view]').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});controls.maxDistance=view==='network'?260:150;const mobile=container.clientWidth<600;cameraGoal=new THREE.Vector3(...(view==='network'?[80,140,110]:view==='train'?[train.position.x+17,9,-19]:mobile?[48,35,-55]:[42,29,-44]));cameraTarget=new THREE.Vector3(view==='train'?train.position.x:0,view==='network'?0:1.5,view==='network'?0:-1.2);if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){camera.position.copy(cameraGoal);controls.target.copy(cameraTarget);cameraGoal=null;}updateHeader();}
controls.addEventListener('start',()=>{cameraGoal=null;});
function setPhaseUI(){const phase=stages[state.stage];$('phase').textContent=phase.label;$('phase-note').textContent=phase.note;$('trip-label').textContent=phase.id==='travel'?'正在離開':'現在停靠';}
function setPaused(value){state.paused=value;$('play-label').textContent=value?'播放':'暫停';$('play-icon').textContent=value?'▶':'Ⅱ';$('play').setAttribute('aria-label',value?'播放模擬':'暫停模擬');}
function toggleNight(){state.night=!state.night;$('night').setAttribute('aria-pressed',String(state.night));document.querySelector('.viewport').classList.toggle('night-mode',state.night);scene.background.set(state.night?0x203845:0xe6edef);scene.fog.color.copy(scene.background);hemi.intensity=state.night?.75:2.6;sun.intensity=state.night?.65:3.2;renderer.toneMappingExposure=state.night?1.3:1.25;for(const m of matCache.values())if(m.emissive.getHex()===0xf4e5be)m.emissiveIntensity=state.night?3:.25;toast(state.night?'夜間燈光已開啟':'已切換日間場景');}
function updateNetwork(){netMarkers.forEach((o,i)=>o.visible=i<state.count);netLabels.forEach((o,i)=>o.visible=i<state.count);netTracks.forEach((o,i)=>o.visible=i<state.count-1);}
function updatePassengers(){const stage=stages[state.stage].id;for(const p of people){if(p.alight&&stage==='alighting'){const t=clamp((state.time-p.offset)/2.4,0,1);if(t>0)walk(p,t,[p.door,1.22,-.4],[p.door+(p.g.userData.id%2?1.2:-1.2),1.09,-5.3]);if(t>=1&&!p.counted){p.counted=true;state.alighted++;state.onboard--;}}else if(p.queue&&stage==='boarding'){const t=clamp((state.time-p.offset-.5)/3.1,0,1);walk(p,t,[p.x,1.09,p.z],[p.door,1.22,-.45]);if(t>=1){p.g.visible=false;if(!p.counted){p.counted=true;state.boarded++;state.onboard++;}}}else if(p.queue&&stage==='closing')p.g.visible=false;}
 $('onboard').textContent=state.onboard;$('alighted').textContent=state.alighted;$('boarded').textContent=state.boarded;
}
function advancePhase(){if(state.stage<4){state.stage++;state.time=0;setPhaseUI();if(state.stage===1){for(let i=0;i<8;i++)interiorPeople[i].visible=false;}if(state.stage===3){for(const g of interiorPeople)g.visible=true;}}else{const ni=nextIndex();selectStation(ni,{auto:true});} }
function simulate(dt){if(state.paused)return;state.time+=dt*state.speed;while(state.time>=stages[state.stage].duration){const remainder=state.time-stages[state.stage].duration;advancePhase();state.time=remainder;}const phase=stages[state.stage],t=clamp(state.time/phase.duration,0,1);if(phase.id==='opening')doors(t*t*(3-2*t));else if(phase.id==='closing')doors(1-t*t*(3-2*t));else doors(phase.id==='travel'?0:1);
 if(phase.id==='travel'){// Depart, pass through the schematic distance, then approach the next platform.
 const split=.55;if(t<split)train.position.x=state.direction*85*(t/split)**2;else train.position.x=-state.direction*85*(1-(t-split)/(1-split))**2;
 if(t>=split){peopleGroup.visible=false;canopy.visible=!state.cutaway;}else peopleGroup.visible=true;
 }else{train.position.x=0;peopleGroup.visible=true;}
 updatePassengers();$('phase-progress').style.width=`${t*100}%`;
}
function updateNetTrain(){const a=mapPos(stations[state.index]),b=mapPos(stations[nextIndex()]);const t=state.stage===4?state.time/stages[4].duration:0;netTrain.position.copy(a.clone().lerp(b,t));netTrain.position.y=2.03;const d=b.clone().sub(a);if(d.lengthSq()>0)netTrain.rotation.y=Math.atan2(d.x,d.z);}
function animate(){requestAnimationFrame(animate);const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;simulate(dt);updateNetTrain();if(cameraGoal){camera.position.lerp(cameraGoal,.07);controls.target.lerp(cameraTarget,.07);if(camera.position.distanceTo(cameraGoal)<.04)cameraGoal=null;}else if(state.view==='train'&&!state.paused){const dx=(train.position.x-controls.target.x)*.05;camera.position.x+=dx;controls.target.x+=dx;}targetVec.x=train.position.x;controls.update();renderer.render(scene,camera);}
let last=performance.now();const resize=new ResizeObserver(()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();});resize.observe(container);
$('play').onclick=()=>setPaused(!state.paused);$('previous').onclick=()=>selectStation(state.index-1);$('next').onclick=()=>selectStation(state.index+1);$('speed').onchange=e=>{state.speed=Number(e.target.value);};$('direction').onclick=()=>{state.direction*=-1;if(state.index===0)state.direction=1;if(state.index===state.count-1)state.direction=-1;updateHeader();updateSigns();toast(`行車方向：${stations[state.direction>0?state.count-1:0].name}`);};$('route').onchange=e=>{state.count=Number(e.target.value);makeList();updateNetwork();selectStation(Math.min(state.index,state.count-1));if(state.count===31)toast('已開啟 Bankstown 延伸線展示 · 非即時營運資料');};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));$('reset-camera').onclick=()=>setView(state.view);function zoom(factor){cameraGoal=null;camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);}$('zoom-in').onclick=()=>zoom(.82);$('zoom-out').onclick=()=>zoom(1.2);$('night').onclick=toggleNight;
$('cutaway').onclick=()=>{state.cutaway=!state.cutaway;roofs.forEach(r=>r.visible=!state.cutaway);canopy.visible=!state.cutaway;$('cutaway').setAttribute('aria-pressed',String(state.cutaway));if(state.cutaway&&state.view!=='network'){cameraGoal=new THREE.Vector3(20,28,-25);cameraTarget=new THREE.Vector3(0,1.8,0);}toast(state.cutaway?'車頂已移開，可以查看車內乘客與座椅':'車頂已還原');};
const dialog=$('help-dialog');$('help-button').onclick=()=>dialog.showModal();$('about-button').onclick=()=>dialog.showModal();dialog.querySelector('.dialog-close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
const mobileQuery=matchMedia('(max-width: 780px)');function syncDrawer(){$('sidebar').inert=mobileQuery.matches&&!$('sidebar').classList.contains('open');}mobileQuery.addEventListener('change',syncDrawer);syncDrawer();$('mobile-route').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('mobile-route').setAttribute('aria-expanded',String(open));syncDrawer();};
document.addEventListener('keydown',e=>{if(dialog.open||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;const k=e.key.toLowerCase();if(k===' '){if(e.target.tagName==='BUTTON')return;e.preventDefault();setPaused(!state.paused);}else if(k==='r')setView(state.view);else if(k==='v')setView(['station','train','network'][(['station','train','network'].indexOf(state.view)+1)%3]);else if(e.target!==renderer.domElement&&k==='arrowright'){e.preventDefault();selectStation(state.index+1);}else if(e.target!==renderer.domElement&&k==='arrowleft'){e.preventDefault();selectStation(state.index-1);}});
// Raycasting in the overview lets visitors select a station directly on the map.
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(state.view!=='network'||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(netMarkers.filter(x=>x.visible),true);if(hits.length){let o=hits[0].object;while(o.parent&&o.userData.station===undefined)o=o.parent;if(o.userData.station!==undefined){selectStation(o.userData.station);setView('station');}}});
makeList();updateNetwork();selectStation(18,{auto:true});setPaused(state.paused);setView('station',true);$('loading').remove();animate();
// Read-only debug snapshot for functional QA and future model extensions.
window.metroModel={getState:()=>({...state,station:stations[state.index].name,next:stations[nextIndex()].name,phase:stages[state.stage].id,passengerModels:people.length+interiorPeople.length}),stations:stations.map(s=>s.name),renderer};
