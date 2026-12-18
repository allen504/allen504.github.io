import * as T from './three.module.js';

const $=s=>document.getElementById(s);
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('intro').classList.add('hidden');$('error').classList.remove('hidden');$('error').textContent='This game needs WebGL. Try opening it in a modern browser with hardware acceleration enabled.';throw e;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;$('world').append(renderer.domElement);
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xa9bbc1,0.0027);
const camera=new T.PerspectiveCamera(73,innerWidth/innerHeight,.08,660);camera.rotation.order='YXZ';
const sky=new T.Mesh(new T.SphereGeometry(500,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#81b4ce')},bottom:{value:new T.Color('#e9d6a8')},sun:{value:new T.Vector3(-.7,.34,-.45).normalize()}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;uniform vec3 top;uniform vec3 bottom;uniform vec3 sun;void main(){vec3 d=normalize(dir);float h=smoothstep(-.05,.8,d.y);vec3 c=mix(bottom,top,h);float s=pow(max(dot(d,sun),0.),24.);float a=pow(max(dot(d,sun),0.),900.);c+=vec3(.27,.18,.09)*s+vec3(1.,.75,.39)*a;gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
const hemi=new T.HemisphereLight(0xd9f1ff,0x878155,2.35);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe0ad,3.35);sun.position.set(-65,77,-48);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-70;sun.shadow.camera.near=.5;sun.shadow.camera.far=200;sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
let seed=1932;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296, between=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)];
const utils={};const mat=(color,roughness=1,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
function texture(type,base,detail,repeat=1){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
for(let i=0;i<11500;i++){x.fillStyle='rgba(0,0,0,'+between(.012,.12)+')';const v=rand()*2+.4;x.fillRect(rand()*256,rand()*256,v,v);}
if(type==='siding'){for(let y=0;y<256;y+=24){x.fillStyle='rgba(255,255,255,.27)';x.fillRect(0,y,256,1.5);x.fillStyle='rgba(35,29,22,.28)';x.fillRect(0,y+21,256,2);}}
if(type==='roof'){for(let y=0;y<256;y+=22){x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke();for(let p=-20+(y%44===0?0:16);p<256;p+=32){x.beginPath();x.moveTo(p,y);x.lineTo(p,y+22);x.stroke();}}}
if(type==='concrete'){x.strokeStyle='rgba(40,40,35,.13)';x.lineWidth=1.5;x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.moveTo(0,128);x.lineTo(256,128);x.stroke();}
if(type==='grass'){for(let i=0;i<1800;i++){x.fillStyle=pick(['#72845255','#344c2b60','#b6bd6866']);x.fillRect(rand()*256,rand()*256,between(1,4),between(1,5));}}
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;return t;}
const grass=mat('#ffffff',1,0,texture('grass','#718b52','#455a34',35));
const road=mat('#ffffff',1,0,texture('noise','#66686a','#333',20));const pavement=mat('#ffffff',1,0,texture('concrete','#b8b5a7','#777',4));
const soil=mat('#89955b'),trim=mat('#f4eee0'),darkTrim=mat('#433f32'),foundation=mat('#928a78'),glass=mat('#273c41',.22,.08),glass2=mat('#5a7776',.3,.1),railing=mat('#eee2cd'),iron=mat('#34413a',.7,.2),wood=mat('#82705a'),tire=mat('#252a2a'),black=mat('#202521'),asphalt=mat('#55585b'),white=mat('#dedccd'),yellow=mat('#e8c77c'),brick=mat('#9e6550');
const siding=texture('siding','#e9e4d7','#999',4),roofTex=texture('roof','#aaa6a1','#999',4);
const paints=['#c9e0db','#e4c796','#9eb0bd','#d2ddd1','#f2e4d0','#d0a79d','#e7d6a8','#91b6aa','#c4b6cd','#b9bdac'].map(c=>mat(c,1,0,siding));
const roofs=['#666d67','#565b61','#785b4b','#555451','#7f867d'].map(c=>mat(c,1,0,roofTex));
const shutterM=['#526e59','#315965','#b9a078','#5f5244','#7c4340'].map(c=>mat(c));
const doorM=['#254a49','#6d483c','#435e70','#9d7860','#776238'].map(c=>mat(c));
const leaves=['#466f42','#547d44','#69884c','#3c6038','#78935a'].map(c=>mat(c));
const trunk=mat('#766550'),bush=mat('#436b45'),flowerM=['#efc2b8','#f1d395','#c4868f'].map(c=>mat(c));
const carM=['#8ca4b5','#cc664c','#e9e5d6','#647473','#3f616f','#b0a079'].map(c=>mat(c,.43,.18));
const unitBox=new T.BoxGeometry(1,1,1);const unitSphere=new T.IcosahedronGeometry(1,1);const unitCy=new T.CylinderGeometry(1,1,1,9);const unitCone=new T.CylinderGeometry(.6,1,1,9);
let root=new T.Matrix4();const position=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3(),euler=new T.Euler(),matrix=new T.Matrix4();
const batches=new Map(), blockers=[],mapBuildings=[],markers=[];
function batch(g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){position.set(x,y,z);euler.set(rx,ry,rz);quaternion.setFromEuler(euler);scale.set(sx,sy,sz);matrix.compose(position,quaternion,scale);matrix.premultiply(root);let k=g.uuid+m.uuid;if(!batches.has(k))batches.set(k,{g,m,matrices:[]});batches.get(k).matrices.push(matrix.clone());}
const box=(m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>batch(unitBox,m,x,y,z,sx,sy,sz,rx,ry,rz);
const sph=(m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>batch(unitSphere,m,x,y,z,sx,sy,sz,rx,ry,rz);
const cyl=(m,x,y,z,r,h,r2=r,rx=0,ry=0,rz=0)=>batch(unitCy,m,x,y,z,r,h,r2,rx,ry,rz);
function local(x,z,rot=0){root.makeRotationY(rot);root.setPosition(x,0,z);}
function clear(){root.identity();}
function block(x,z,w,d){blockers.push({x,z,w,d});}
function label(text,w=2.6,h=.48,bg='#2c5542',fg='#fff9df',border=true){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);if(border){g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(5,5,502,118);}g.font='bold '+(text.length>15?41:58)+'px Arial';g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,67,480);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));}
function mount(mesh,x,y,z,rot=0){mesh.position.set(x,y,z);mesh.rotation.y=rot;mesh.updateMatrix();mesh.applyMatrix4(root);scene.add(mesh);return mesh;}
function beam(m,a,b,r){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(v,.5);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());const e=new T.Euler().setFromQuaternion(q);cyl(m,p.x,p.y,p.z,r,v.length(),r,e.x,e.y,e.z);}
clear();box(grass,0,-.13,0,450,.2,520);
const xs=[-104,0,104], zs=[-180,-60,60,180], namesX=['Gallier St','Desire St','Bartholomew St'], namesZ=['N. Galvez St','N. Johnson St','N. Prieur St','N. Roman St'];
// Grid with raised concrete sidewalks, grassy verges, intermittent asphalt patchwork.
for(const x of xs){box(road,x,-.016,0,9.2,.05,410);for(const s of [-1,1]){box(pavement,x+s*6.1,.05,0,2.2,.15,410);box(foundation,x+s*4.67,.045,0,.18,.16,410);}
for(let z=-199;z<200;z+=17){if(zs.every(r=>Math.abs(z-r)>7)){box(asphalt,x+between(-3.4,3.4),.014,z,between(.9,3.2),.012,between(1.1,4.2));}}}
for(const z of zs){box(road,0,.012,z,330,.05,9.25);for(const s of [-1,1])for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];box(pavement,(a+b)/2,.06,z+s*6.1,b-a-14.3,.16,2.2);box(foundation,(a+b)/2,.06,z+s*4.7,b-a-10,.14,.18);}
for(let x=-155;x<155;x+=9.5){if(xs.every(r=>Math.abs(x-r)>9))box(yellow,x,.043,z,.9,.009,.10);}}
function signpost(x,z,a,b){local(x,z);cyl(iron,0,1.6,0,.055,3.2);box(iron,0,.07,0,.25,.14,.25);mount(label(a,2.5,.43),0,2.95,0);mount(label(b,2.7,.43),0,3.43,0,Math.PI/2);clear();}
function tree(x,z,size=1){local(x,z);cyl(trunk,0,1.45*size,0,.25*size,2.9*size);const branches=5, ht=2.9*size;for(let i=0;i<branches;i++){let a=i*6.283/branches+between(-.4,.4),d=between(.7,1.9)*size,bx=Math.cos(a)*d,bz=Math.sin(a)*d,by=(between(3.5,4.7))*size;beam(trunk,[0,ht*.65,0],[bx,by,bz],.12*size);for(let j=0;j<3;j++){sph(pick(leaves),bx+between(-.8,.8)*size,by+between(-.25,.9)*size,bz+between(-.8,.8)*size,between(1.1,1.7)*size,between(.75,1.25)*size,between(1,1.7)*size,rand(),rand(),rand());}}sph(pick(leaves),0,5.2*size,0,1.65*size,1.05*size,1.6*size);clear();block(x,z,.55*size,.55*size);}
function shrub(x,z,size=1){local(x,z);for(let i=0;i<3;i++)sph(bush,between(-.35,.35)*size,.42*size,between(-.3,.3)*size,.52*size,.48*size,.48*size,0,rand());clear();}
function windowAt(x,y,z,wide=1.03,h=1.59,shutters=true){box(trim,x,y,z,wide+.16,h+.18,.1);box(glass,x,y,z+.058,wide,h,.04);box(glass2,x,y+h*.23,z+.086,wide*.87,h*.37,.01);box(trim,x,y,z+.112,.055,h,.035);box(trim,x,y+.035,z+.112,wide,.08,.04);box(trim,x,y-h/2-.055,z+.10,wide+.21,.10,.22);if(shutters){const m=pick(shutterM);for(const s of [-1,1]){box(m,x+s*(wide/2+.25),y,z+.018,.31,h+.01,.087);for(let j=0;j<6;j++)box(darkTrim,x+s*(wide/2+.25),y-h*.35+j*h/7,z+.064,.25,.025,.015);}}}
const gableGeo=new T.BufferGeometry();gableGeo.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,0,1,0]),3));gableGeo.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,.5,1]),2));gableGeo.computeVertexNormals();
const gableMats=new Map();
function gable(w,depth,wallTop,rise,m){if(!gableMats.has(m)){const n=m.clone();n.side=T.DoubleSide;gableMats.set(m,n);}const mm=gableMats.get(m);batch(gableGeo,mm,0,wallTop,depth/2,w,rise,1);batch(gableGeo,mm,0,wallTop,-depth/2,w,rise,1);}
const spawnHouse={x:17.0,z:2,rot:-Math.PI/2};
function house(x,z,rot,highlight=false){local(x,z,rot);const w=highlight?6.8:between(5.4,7.8),d=between(12,15),raise=between(.47,.76),h=between(3.15,3.8),top=raise+h,front=d/2,porch=between(1.7,2.2),rise=between(1.25,1.85);
const paint=highlight?paints[0]:pick(paints),roof=highlight?roofs[1]:pick(roofs);box(foundation,0,raise/2,0,w-.12,raise,d-.2);box(paint,0,raise+h/2,0,w,h,d);box(trim,0,raise+.12,0,w+.06,.17,d+.07);box(trim,0,top-.10,0,w+.10,.14,d+.12);
for(const s of [-1,1]){box(trim,s*(w/2-.04),raise+h/2,front+.035,.15,h,.13);box(trim,s*(w/2-.04),raise+h/2,-front-.035,.15,h,.13);}
const run=w/2+.4,ang=Math.atan2(rise,run),length=Math.sqrt(run*run+rise*rise);for(const s of [-1,1]) box(roof,s*run/2,top+rise/2+.04,0,length,.16,d+.72,0,0,-s*ang);gable(w,d,top,rise,paint);
box(roof,0,top+rise+.05,0,.17,.13,d+.85);box(trim,0,top+.01,front+.13,w+.20,.16,.15);
box(foundation,0,raise/2,front+porch/2,w+.05,raise,porch);box(wood,0,raise+.045,front+porch/2,w+.15,.10,porch+.1);
const ph=top-.42;box(roof,0,ph,front+porch/2,w+.55,.14,porch+.6,.145);box(trim,0,ph-.20,front+porch+.22,w+.54,.19,.17);
const dx=-w*.22,dy=raise+1.12;box(trim,dx,dy,front+.065,1.19,2.27,.14);box(pick(doorM),dx,dy,front+.145,1.0,2.13,.073);box(glass2,dx,dy+.44,front+.186,.68,.69,.013);box(trim,dx,dy+.44,front+.201,.043,.68,.02);box(iron,dx+.34,dy-.1,front+.213,.077,.077,.077);
windowAt(w*.24,raise+1.65,front+.04,1.03,1.62,true);
if(w>7)windowAt(.05,raise+1.65,front+.04,.75,1.44,false);
for(const s of [-1,1]){const px=s*(w/2-.16);box(trim,px,(raise+ph)/2,front+porch-.1,.15,ph-raise,.17);box(trim,px,raise+.17,front+porch-.1,.26,.30,.26);box(trim,px,ph-.24,front+porch-.1,.28,.2,.25);}
const railStart=dx+.92;const railEnd=w/2-.22;for(let p=railStart;p<railEnd;p+=.27)box(railing,p,raise+.44,front+porch-.08,.047,.68,.06);box(railing,(railStart+railEnd)/2,raise+.82,front+porch-.08,railEnd-railStart,.10,.10);
for(let p=-w/2+.15;p<dx-.9;p+=.27)box(railing,p,raise+.44,front+porch-.08,.047,.68,.06);if(dx-.9>-w/2+.15)box(railing,(-w/2+.15+dx-.9)/2,raise+.82,front+porch-.08,dx-.9+w/2-.15,.10,.1);
for(let i=0;i<3;i++){const hh=raise*(i+1)/3;box(foundation,dx,hh/2,front+porch+(3-i)*.22,1.48,hh,.30);}
for(const s of [-1,1])for(const zz of [-d*.3,d*.18]){box(trim,s*(w/2+.03),raise+1.7,zz,.13,1.4,.92);box(glass,s*(w/2+.109),raise+1.7,zz,.035,1.22,.74);box(trim,s*(w/2+.13),raise+1.7,zz,.05,.055,.74);}
box(pavement,dx,.065,front+porch+1.53,1.18,.13,2.0);
for(let i=0;i<2;i++){const lx=w*.35+i*.43;box(brick,lx,raise+.23,front+porch-.45,.28,.38,.28);sph(bush,lx,raise+.54,front+porch-.45,.27,.27,.27);sph(pick(flowerM),lx,raise+.79,front+porch-.45,.11,.10,.11);}
if(highlight){mount(label('1932',.73,.35,'#2b4640','#fff1d5'),dx+.86,raise+2.12,front+.112);mount(label('1932 DESIRE ST',2.35,.45,'#344d3e','#f8e2a7'),0,1.13,front+porch+1.08,Math.PI/5);box(wood,0,.53,front+porch+1.11,.07,1.06,.07);}
const horizontal=Math.abs(Math.sin(rot))>.5;mapBuildings.push({x,z,w:horizontal?d:w,d:horizontal?w:d,highlight});block(x,z,horizontal?d+porch:w+.4,horizontal?w+.4:d+porch);clear();}
function car(x,z,angle=0){local(x,z,angle);const m=pick(carM);box(m,0,.58,0,1.76,.60,4.25);box(m,0,1.06,-.16,1.61,.55,2.38);box(glass,0,1.08,1.05,1.44,.49,.06,-.27);box(glass,0,1.08,-1.36,1.44,.49,.06,.27);for(const s of [-1,1]){box(glass,s*.82,1.11,-.2,.025,.34,2.02);box(m,s*.84,1.11,-.2,.05,.43,.085);for(const zz of [-1.38,1.38]){cyl(tire,s*.88,.32,zz,.34,.23,.34,0,0,Math.PI/2);cyl(iron,s*.999,.32,zz,.20,.025,.20,0,0,Math.PI/2);}}box(white,0,.36,2.15,1.69,.14,.12);box(white,0,.36,-2.15,1.69,.14,.12);for(const s of [-1,1]){box(trim,s*.59,.6,2.139,.39,.16,.047);box(doorM[1],s*.59,.6,-2.139,.39,.16,.047);}clear();block(x,z,Math.abs(Math.sin(angle))>.5?4.3:1.8,Math.abs(Math.sin(angle))>.5?1.8:4.3);}
function fence(x,z,length,rot=0){local(x,z,rot);for(let p=-length/2;p<=length/2;p+=.33)box(iron,p,.55,0,.035,1.09,.04);box(iron,0,.94,0,length,.038,.05);box(iron,0,.23,0,length,.038,.05);for(let p=-length/2;p<=length/2+.15;p+=length/4)box(iron,p,.59,0,.069,1.18,.069);clear();}
function utility(x,z){local(x,z);cyl(wood,0,4.8,0,.15,9.6);box(wood,0,8.83,0,2.5,.12,.15);for(const dx of [-.95,0,.95])cyl(glass2,dx,9.02,0,.09,.18);beam(iron,[0,7.6,0],[1.25,8.4,0],.037);box(iron,1.25,8.4,0,.55,.12,.28);clear();}
function utilityLine(x){for(let z=-205;z<=205;z+=41)utility(x,z);clear();for(let z=-205;z<205;z+=41)for(const dx of [-.95,0,.95]){const points=[];for(let j=0;j<=12;j++){let f=j/12;points.push(new T.Vector3(x+dx,9.1-1.1*Math.sin(f*Math.PI),z+41*f));}const geo=new T.BufferGeometry().setFromPoints(points);scene.add(new T.Line(geo,new T.LineBasicMaterial({color:0x514d44})));}}
function market(x,z,rot){local(x,z,rot);box(brick,0,2.1,0,12,4.2,11);box(trim,0,4.15,0,12.4,.42,11.4);box(roofM,0,4.38,0,12.5,.18,11.5);box(glass,0,1.61,5.53,10.2,2.75,.18);
for(const xx of [-4.85,-2.5,0,2.5,4.85])box(trim,xx,1.55,5.66,.12,2.85,.13);box(trim,0,1.75,5.67,10,.12,.12);box(roofM,0,3.1,6.35,12.1,.12,1.75,.18);for(let i=0;i<12;i++)box(i%2?trim:doorM[1],-5.5+i,2.95,7.13,1,.34,.10);mount(label('DESIRE CORNER MARKET',8.4,1.0,'#e8d5a1','#374d3f'),0,3.77,5.6);clear();mapBuildings.push({x,z,w:11,d:12});block(x,z,12,12);}
const roofM=roofs[0];
const landmarks=[{x:8.7,z:-48,name:'Desire Corner Market',desc:'A neighborhood corner store',done:false},{x:-15,z:84,name:'Live Oak Park',desc:'A shady place to take a break',done:false},{x:94,z:-43,name:'Neighborhood Mural',desc:'A colorful tribute to New Orleans',done:false}];
function park(){local(-20,84);box(soil,0,.01,0,24,.05,30);box(pavement,0,.06,0,2,.13,28);for(let i=0;i<3;i++){const x=-5+i*6;box(wood,x,.52,-2,3,.12,.58);box(wood,x,.9,-2.30,3,.50,.10);for(const s of [-1,1])box(iron,x+s*1.1,.25,-2,.11,.5,.45);}mount(label('LIVE OAK PARK',3.1,.55),4,1.7,-10);box(wood,4,.75,-10,.1,1.5,.1);clear();for(let i=0;i<7;i++)tree(-20+between(-10,10),84+between(-12,12),between(.9,1.22));}
function mural(x,z){local(x,z,Math.PI/2);box(brick,0,2.6,0,12,5.2,8);box(trim,0,5.2,0,12.3,.28,8.3);const c=document.createElement('canvas');c.width=960;c.height=425;const a=c.getContext('2d');a.fillStyle='#233e43';a.fillRect(0,0,960,425);const colors=['#a6b478','#f4c56f','#bb786f','#7ba9a0','#c5a0b6'];for(let i=0;i<12;i++){a.fillStyle=colors[i%5];a.globalAlpha=.85;a.beginPath();a.arc(60+83*i,215+60*Math.sin(i*1.3),86,0,Math.PI*2);a.fill();}a.globalAlpha=1;a.fillStyle='#f7e8b7';a.font='bold 79px Georgia';a.textAlign='center';a.fillText('NEW ORLEANS',480,230);a.font='bold 37px Arial';a.fillText('LET THE GOOD TIMES ROLL',480,298);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;mount(new T.Mesh(new T.PlaneGeometry(11,4.25),new T.MeshBasicMaterial({map:t})),0,2.65,4.06);clear();mapBuildings.push({x,z,w:8,d:12});block(x,z,8,12);}
for(let ix=0;ix<xs.length;ix++){const x=xs[ix];for(const zz of zs)signpost(x+6.8,zz+6.8,namesX[ix],namesZ[zs.indexOf(zz)]);for(let j=0;j<zs.length-1;j++){const zmin=zs[j],zmax=zs[j+1];for(const side of [-1,1]){for(let z=zmin+14;z<zmax-12;z+=10){const hx=x+side*17;
if(x===0&&side===1&&Math.abs(z-2)<9)continue;
if(x===0&&side===1&&Math.abs(z+43)<12)continue;
if(x===0&&side===-1&&Math.abs(z-84)<20)continue;
if(x===104&&side===-1&&Math.abs(z+43)<13)continue;
house(hx,z,side===1?-Math.PI/2:Math.PI/2);
if(rand()<.48)tree(x+side*8.3,z+between(-3,3),between(.57,.90));
if(rand()<.40)shrub(x+side*8.9,z+between(-2,2),between(.6,1.0));
if(rand()<.18)car(x+side*3.32,z+between(-1,1),Math.PI*(rand()>.5?1:0));
if(rand()<.14)fence(x+side*8.1,z,7,Math.PI/2);
}}}utilityLine(x+7.45);}
house(spawnHouse.x,spawnHouse.z,spawnHouse.rot,true);market(16,-43,-Math.PI/2);park();mural(86,-43);
for(const z of zs)for(let i=0;i<xs.length-1;i++){const from=xs[i]+33,to=xs[i+1]-28;for(let x=from;x<to;x+=12)for(const side of [-1,1]){house(x,z+side*17,side===1?Math.PI:0);if(rand()<.45)tree(x+2,z+side*8.8,between(.64,.95));if(rand()<.17)car(x,z+side*3.3,Math.PI/2);}}
for(const x of [-132,-65,65,132])for(let j=0;j<5;j++)tree(x+between(-5,5),-170+j*85+between(-7,7),between(.7,1.1));
// Fill distant blocks with tree silhouettes and varied rooflines beyond the walkable road grid.
for(let i=0;i<48;i++){const side=i%2===0?1:-1;const x=side*between(165,208),z=between(-240,240);tree(x,z,between(.9,1.6));}
for(const data of landmarks){const p=new T.Mesh(new T.CylinderGeometry(.85,.85,.035,32),new T.MeshBasicMaterial({color:0xf3c975,transparent:true,opacity:.34}));p.position.set(data.x,.16,data.z);scene.add(p);const ring=new T.Mesh(new T.TorusGeometry(.8,.06,8,28),new T.MeshBasicMaterial({color:0xffce83}));ring.rotation.x=-Math.PI/2;ring.position.copy(p.position);ring.position.y+=.025;scene.add(ring);data.ring=ring;const beacon=new T.Mesh(new T.OctahedronGeometry(.28),new T.MeshBasicMaterial({color:0xffd88c}));beacon.position.set(data.x,2.15,data.z);scene.add(beacon);data.beacon=beacon;}
clear();
for(const {g,m,matrices} of batches.values()){const mesh=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((mm,i)=>mesh.setMatrixAt(i,mm));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=m!==road&&m!==grass&&m!==pavement;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);}
// First-person walk controller: mouse, keyboard, touch and drag-to-look fallback.
const start=new T.Vector3(6.0,1.68,9.8);let yaw=-.25,pitch=-.035,playing=false,walked=0,walkCycle=0,light=0,runTouch=false,stick={x:0,y:0};let player=start.clone();let last=performance.now(),noticeUntil=0,lookPointer=null,lookLast=null,lockEver=false,lockPending=false;
const pressed=new Set();
const isTouch=matchMedia('(pointer:coarse)').matches;
const map=$('map'),ctx=map.getContext('2d');
function notify(text){$('notification').textContent=text;$('notification').classList.add('show');noticeUntil=performance.now()+3400;}
function reset(){player.copy(start);yaw=-.25;pitch=-.035;walkCycle=0;notify('Back at 1932 Desire Street');}
function setPlaying(v,request=false){playing=v;document.body.classList.toggle('playing',v);$('intro').classList.add('hidden');$('pause').classList.toggle('hidden',v);if(!v){pressed.clear();stick.x=stick.y=0;runTouch=false;$('thumb').style.transform='';if(document.pointerLockElement)document.exitPointerLock();}else if(request&&!isTouch)lock();}
function lock(){if(lockPending||document.pointerLockElement===renderer.domElement)return;try{lockPending=true;const result=renderer.domElement.requestPointerLock?.();if(result?.catch)result.catch(()=>{lockPending=false;notify('Drag to look or use the arrow keys');});setTimeout(()=>lockPending=false,600);}catch(e){lockPending=false;notify('Drag to look or use the arrow keys');}}
$('play').onclick=()=>{setPlaying(true,true);notify(isTouch?'Slide joystick to walk · Drag to look':'WASD to walk · Mouse to look');};
$('resume').onclick=()=>setPlaying(true,true);$('restart').onclick=()=>{reset();setPlaying(true,true);};$('pauseButton').onclick=()=>setPlaying(false);$('homeButton').onclick=()=>reset();
document.addEventListener('pointerlockchange',()=>{lockPending=false;if(document.pointerLockElement===renderer.domElement){lockEver=true;}else if(lockEver&&playing){lockEver=false;setPlaying(false);}});
document.addEventListener('pointerlockerror',()=>{lockPending=false;if(playing)notify('Drag to look or use the arrow keys');});
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&playing&&!document.pointerLockElement){setPlaying(false);return;}if(playing&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'].includes(e.code)){e.preventDefault();pressed.add(e.code);}if(playing&&e.code==='KeyR')reset();if(playing&&e.code==='KeyL')changeLight();});
window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',()=>pressed.clear());
function look(dx,dy){yaw-=dx*.0027;pitch=Math.max(-1.25,Math.min(1.25,pitch-dy*.0027));}
document.addEventListener('mousemove',e=>{if(playing&&document.pointerLockElement===renderer.domElement)look(e.movementX,e.movementY);});
renderer.domElement.addEventListener('pointerdown',e=>{if(!playing)return;if(!isTouch&&e.button===0&&!document.pointerLockElement){lock();}lookPointer=e.pointerId;lookLast={x:e.clientX,y:e.clientY};try{renderer.domElement.setPointerCapture(e.pointerId);}catch{}});
renderer.domElement.addEventListener('pointermove',e=>{if(playing&&e.pointerId===lookPointer&&!document.pointerLockElement&&lookLast){look(e.clientX-lookLast.x,e.clientY-lookLast.y);lookLast={x:e.clientX,y:e.clientY};}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(ev,e=>{if(e.pointerId===lookPointer){lookPointer=null;lookLast=null;}});
const joystick=$('joystick');let joyId=null;
function joy(e){const r=joystick.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/42,y=(e.clientY-r.top-r.height/2)/42,d=Math.max(1,Math.hypot(x,y));stick.x=x/d;stick.y=y/d;$('thumb').style.transform='translate('+stick.x*40+'px,'+stick.y*40+'px)';}
joystick.addEventListener('pointerdown',e=>{joyId=e.pointerId;joystick.setPointerCapture(e.pointerId);joy(e);});joystick.addEventListener('pointermove',e=>{if(joyId===e.pointerId)joy(e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(ev,e=>{if(joyId===e.pointerId){joyId=null;stick.x=stick.y=0;$('thumb').style.transform='';}});
$('touchRun').addEventListener('pointerdown',e=>{runTouch=true;$('touchRun').setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('touchRun').addEventListener(ev,()=>runTouch=false);
function changeLight(){light=(light+1)%3;const modes=[{name:'Golden hour',sky:'#81b4ce',horizon:'#e9d6a8',sun:'#ffe0ad',hemi:'#d9f1ff',intensity:3.35,ambient:2.35,fog:'#a9bbc1',position:[-65,77,-48]},{name:'Midday',sky:'#71b9e3',horizon:'#ecf2e6',sun:'#fff5de',hemi:'#e8f5ff',intensity:3.8,ambient:2.65,fog:'#b5d3db',position:[-25,105,28]},{name:'Blue hour',sky:'#273d68',horizon:'#ca9c91',sun:'#dfad95',hemi:'#91b7e5',intensity:1.23,ambient:1.25,fog:'#788ba5',position:[-75,25,-85]}];const m=modes[light];sun.color.set(m.sun);sun.intensity=m.intensity;hemi.color.set(m.hemi);hemi.intensity=m.ambient;lightingOffset.set(...m.position);renderer.shadowMap.needsUpdate=true;scene.fog.color.set(m.fog);sky.material.uniforms.top.value.set(m.sky);sky.material.uniforms.bottom.value.set(m.horizon);sky.material.uniforms.sun.value.copy(lightingOffset).normalize();$('timeLabel').textContent=m.name;notify(m.name);}
const lightingOffset=new T.Vector3(-65,77,-48);$('dayButton').onclick=changeLight;
function blocked(x,z){if(x<-151||x>151||z<-204||z>204)return true;const r=.28;return blockers.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);}
function drawMap(){const w=map.width,h=map.height;const scale=1.13,ox=w/2-player.x*scale,oz=h/2-player.z*scale;let px=x=>ox+x*scale,pz=z=>oz+z*scale;ctx.fillStyle='#34473c';ctx.fillRect(0,0,w,h);
ctx.fillStyle='#46584b';for(let x=-156;x<156;x+=9){for(let z=-210;z<210;z+=9){let a=px(x),b=pz(z);if(a>-2&&a<w+2&&b>-2&&b<h+2){ctx.fillRect(a,b,1,1);}}}
ctx.fillStyle='#8b8d7f';for(const x of xs){ctx.fillRect(px(x)-5.3*scale,pz(-210),10.6*scale,420*scale);}for(const z of zs){ctx.fillRect(px(-160),pz(z)-5.3*scale,320*scale,10.6*scale);}
ctx.fillStyle='#627963';for(const b of mapBuildings){ctx.fillStyle=b.highlight?'#f5e0b1':'#728472';ctx.fillRect(px(b.x-b.w/2),pz(b.z-b.d/2),b.w*scale,b.d*scale);}
ctx.font='9px Arial';ctx.fillStyle='#dedecd';ctx.textAlign='center';for(let i=0;i<xs.length;i++){ctx.save();ctx.translate(px(xs[i])+1,Math.max(9,Math.min(h-9,pz(player.z-40))));ctx.rotate(-Math.PI/2);ctx.fillText(namesX[i],0,-8);ctx.restore();}for(let i=0;i<zs.length;i++)ctx.fillText(namesZ[i],Math.max(34,Math.min(w-34,px(player.x-43))),pz(zs[i])-8);
for(const m of landmarks){ctx.fillStyle=m.done?'#9fbf8d':'#f4c978';ctx.strokeStyle='#21342d';ctx.beginPath();ctx.arc(px(m.x),pz(m.z),4.6,0,Math.PI*2);ctx.fill();ctx.stroke();}
ctx.fillStyle='#fff8e5';ctx.strokeStyle='#1c3027';ctx.lineWidth=1.5;ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5.5,5.5);ctx.lineTo(0,3);ctx.lineTo(-5.5,5.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
const degrees=(((-yaw*180/Math.PI)%360)+360)%360;$('heading').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8];
}
let nextMap=0,shadowX=Infinity,shadowZ=Infinity,frames=0,avgFrame=0;const spawnLabel='1932 Desire St · Starting point';
function hud(now){if(now<nextMap)return;nextMap=now+100;drawMap();$('distance').textContent=walked>=1000?(walked/1000).toFixed(2)+' km':Math.floor(walked)+' m';let nearX=xs.reduce((a,b)=>Math.abs(b-player.x)<Math.abs(a-player.x)?b:a),nearZ=zs.reduce((a,b)=>Math.abs(b-player.z)<Math.abs(a-player.z)?b:a);let useX=Math.abs(player.x-nearX)<Math.abs(player.z-nearZ);$('street').textContent=useX?namesX[xs.indexOf(nearX)].replace(' St',' Street'):namesZ[zs.indexOf(nearZ)].replace(' St',' Street');$('address').textContent=player.distanceTo(start)<16?spawnLabel:'Ninth Ward · Free exploration';$('visitedCount').textContent=landmarks.filter(m=>m.done).length+'/3';}
function frame(now){requestAnimationFrame(frame);const elapsed=(now-last)/1000;const dt=Math.min(.25,elapsed);last=now;avgFrame+=Math.min(1,elapsed);frames++;if(frames===18){if(avgFrame/18>.09&&renderer.getPixelRatio()>.8){renderer.setPixelRatio(.8);renderer.setSize(innerWidth,innerHeight);}avgFrame=0;frames=0;}
if(playing){let f=(pressed.has('KeyW')?1:0)-(pressed.has('KeyS')?1:0)-stick.y;let s=(pressed.has('KeyD')?1:0)-(pressed.has('KeyA')?1:0)+stick.x;if(pressed.has('ArrowUp'))pitch=Math.min(1.25,pitch+dt*1.1);if(pressed.has('ArrowDown'))pitch=Math.max(-1.25,pitch-dt*1.1);if(pressed.has('ArrowLeft'))yaw+=dt*1.8;if(pressed.has('ArrowRight'))yaw-=dt*1.8;
const l=Math.max(1,Math.hypot(f,s));f/=l;s/=l;const speed=(pressed.has('ShiftLeft')||pressed.has('ShiftRight')||runTouch)?5.75:2.5;const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed*dt;const oldX=player.x,oldZ=player.z;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22));for(let i=0;i<steps;i++){if(!blocked(player.x+dx/steps,player.z))player.x+=dx/steps;if(!blocked(player.x,player.z+dz/steps))player.z+=dz/steps;}
const d=Math.hypot(player.x-oldX,player.z-oldZ);walked+=d;walkCycle+=d*3.0;camera.position.set(player.x,1.68+(d>0?Math.sin(walkCycle)*.035:0),player.z);
for(const m of landmarks){if(!m.done&&Math.hypot(player.x-m.x,player.z-m.z)<5){m.done=true;m.beacon.material.color.set('#a4d29c');m.ring.material.color.set('#a4d29c');notify('Discovered: '+m.name);if(landmarks.every(a=>a.done))notify('All three discoveries found! Keep exploring.');}}
if(now>noticeUntil)$('notification').classList.remove('show');hud(now);
}else{camera.position.copy(player);}
camera.rotation.set(pitch,yaw,0,'YXZ');sky.position.copy(camera.position);
const targetX=Math.round(player.x/6)*6,targetZ=Math.round(player.z/6)*6;if(targetX!==shadowX||targetZ!==shadowZ||renderer.shadowMap.needsUpdate){shadowX=targetX;shadowZ=targetZ;sun.target.position.set(targetX,0,targetZ);sun.position.copy(sun.target.position).add(lightingOffset);renderer.shadowMap.needsUpdate=true;}
for(const m of landmarks){m.beacon.rotation.y=now*.0016;m.beacon.position.y=2.05+Math.sin(now*.0028)*.17;}
renderer.render(scene,camera);}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
camera.position.copy(start);hud(0);requestAnimationFrame(frame);
