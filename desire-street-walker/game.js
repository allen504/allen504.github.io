import {createWalker} from './walker.js';
import * as T from './three.module.js';
import mapData from './map-data.js';

const $=s=>document.getElementById(s);
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('intro').classList.add('hidden');$('error').classList.remove('hidden');$('error').textContent='This game needs WebGL. Try opening it in a modern browser with hardware acceleration enabled.';throw e;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;$('world').append(renderer.domElement);
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xa9bbc1,0.0027);
const camera=new T.PerspectiveCamera(73,innerWidth/innerHeight,.08,680);camera.rotation.order='YXZ';
const sky=new T.Mesh(new T.SphereGeometry(500,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#81b4ce')},bottom:{value:new T.Color('#e9d6a8')},sun:{value:new T.Vector3(-.7,.34,-.45).normalize()}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;uniform vec3 top;uniform vec3 bottom;uniform vec3 sun;void main(){vec3 d=normalize(dir);float h=smoothstep(-.05,.8,d.y);vec3 c=mix(bottom,top,h);float s=pow(max(dot(d,sun),0.),24.);float a=pow(max(dot(d,sun),0.),900.);c+=vec3(.27,.18,.09)*s+vec3(1.,.75,.39)*a;gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
const hemi=new T.HemisphereLight(0xd9f1ff,0x878155,2.35);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe0ad,3.35);sun.position.set(-65,77,-48);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-70;sun.shadow.camera.near=.5;sun.shadow.camera.far=200;sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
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
function signpost(x,z,a,b){local(x,z);cyl(iron,0,1.6,0,.055,3.2);box(iron,0,.07,0,.25,.14,.25);mount(label(a,2.5,.43),0,2.95,0);mount(label(b,2.7,.43),0,3.43,0,Math.PI/2);clear();}

function tree(x,z,size=1){local(x,z);cyl(trunk,0,1.45*size,0,.25*size,2.9*size);const branches=5, ht=2.9*size;for(let i=0;i<branches;i++){let a=i*6.283/branches+between(-.4,.4),d=between(.7,1.9)*size,bx=Math.cos(a)*d,bz=Math.sin(a)*d,by=(between(3.5,4.7))*size;beam(trunk,[0,ht*.65,0],[bx,by,bz],.12*size);for(let j=0;j<3;j++){sph(pick(leaves),bx+between(-.8,.8)*size,by+between(-.25,.9)*size,bz+between(-.8,.8)*size,between(1.1,1.7)*size,between(.75,1.25)*size,between(1,1.7)*size,rand(),rand(),rand());}}sph(pick(leaves),0,5.2*size,0,1.65*size,1.05*size,1.6*size);clear();block(x,z,.55*size,.55*size);}

function shrub(x,z,size=1){local(x,z);for(let i=0;i<3;i++)sph(bush,between(-.35,.35)*size,.42*size,between(-.3,.3)*size,.52*size,.48*size,.48*size,0,rand());clear();}

function windowAt(x,y,z,wide=1.03,h=1.59,shutters=true){box(trim,x,y,z,wide+.16,h+.18,.1);box(glass,x,y,z+.058,wide,h,.04);box(glass2,x,y+h*.23,z+.086,wide*.87,h*.37,.01);box(trim,x,y,z+.112,.055,h,.035);box(trim,x,y+.035,z+.112,wide,.08,.04);box(trim,x,y-h/2-.055,z+.10,wide+.21,.10,.22);if(shutters){const m=pick(shutterM);for(const s of [-1,1]){box(m,x+s*(wide/2+.25),y,z+.018,.31,h+.01,.087);for(let j=0;j<6;j++)box(darkTrim,x+s*(wide/2+.25),y-h*.35+j*h/7,z+.064,.25,.025,.015);}}}

function car(x,z,angle=0){local(x,z,angle);const m=pick(carM);box(m,0,.58,0,1.76,.60,4.25);box(m,0,1.06,-.16,1.61,.55,2.38);box(glass,0,1.08,1.05,1.44,.49,.06,-.27);box(glass,0,1.08,-1.36,1.44,.49,.06,.27);for(const s of [-1,1]){box(glass,s*.82,1.11,-.2,.025,.34,2.02);box(m,s*.84,1.11,-.2,.05,.43,.085);for(const zz of [-1.38,1.38]){cyl(tire,s*.88,.32,zz,.34,.23,.34,0,0,Math.PI/2);cyl(iron,s*.999,.32,zz,.20,.025,.20,0,0,Math.PI/2);}}box(white,0,.36,2.15,1.69,.14,.12);box(white,0,.36,-2.15,1.69,.14,.12);for(const s of [-1,1]){box(trim,s*.59,.6,2.139,.39,.16,.047);box(doorM[1],s*.59,.6,-2.139,.39,.16,.047);}clear();block(x,z,Math.abs(Math.sin(angle))>.5?4.3:1.8,Math.abs(Math.sin(angle))>.5?1.8:4.3);}

function fence(x,z,length,rot=0){local(x,z,rot);for(let p=-length/2;p<=length/2;p+=.33)box(iron,p,.55,0,.035,1.09,.04);box(iron,0,.94,0,length,.038,.05);box(iron,0,.23,0,length,.038,.05);for(let p=-length/2;p<=length/2+.15;p+=length/4)box(iron,p,.59,0,.069,1.18,.069);clear();}

function utility(x,z){local(x,z);cyl(wood,0,4.8,0,.15,9.6);box(wood,0,8.83,0,2.5,.12,.15);for(const dx of [-.95,0,.95])cyl(glass2,dx,9.02,0,.09,.18);beam(iron,[0,7.6,0],[1.25,8.4,0],.037);box(iron,1.25,8.4,0,.55,.12,.28);clear();}

// Real orthophoto, road geometry and official City of New Orleans building footprints.
// Physical world units are meters in a local east/north projection.
const extent=mapData.extent,span=extent*2,roads=mapData.roads,buildings=mapData.buildings;
const aerial=new T.TextureLoader().load('./aerial.jpg');aerial.colorSpace=T.SRGBColorSpace;aerial.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const ground=new T.Mesh(new T.PlaneGeometry(span,span),new T.MeshStandardMaterial({map:aerial,color:0xd9d6be,roughness:.98}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const detailCanvas=document.createElement('canvas');detailCanvas.width=detailCanvas.height=128;
const detailCtx=detailCanvas.getContext('2d');const detailPixels=detailCtx.createImageData(128,128);
for(let i=0;i<detailPixels.data.length;i+=4){let v=Math.round(between(74,215));detailPixels.data[i]=detailPixels.data[i+1]=detailPixels.data[i+2]=v;detailPixels.data[i+3]=255;}detailCtx.putImageData(detailPixels,0,0);
const detailTex=new T.CanvasTexture(detailCanvas);detailTex.wrapS=detailTex.wrapT=T.RepeatWrapping;detailTex.anisotropy=4;
ground.material.onBeforeCompile=shader=>{shader.uniforms.groundDetail={value:detailTex};shader.fragmentShader='uniform sampler2D groundDetail;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb *= (0.78 + 0.44 * texture2D(groundDetail, vMapUv * 385.0).r);');};
const outer=new T.Mesh(new T.PlaneGeometry(1700,1700),grass);outer.rotation.x=-Math.PI/2;outer.position.y=-.085;outer.receiveShadow=true;scene.add(outer);
const roadSegs=[];
function distSeg(p,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));const q=[a[0]+dx*t,a[1]+dz*t];return [Math.hypot(p[0]-q[0],p[1]-q[1]),q];}
function nearestRoad(p){let best={d:1e9};for(const s of roadSegs){const [d,q]=distSeg(p,s.a,s.b);if(d<best.d)best={d,q,s};}return best;}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function onFootprint(x,z,margin=.1){return buildings.some(b=>Math.abs(x-b.c[0])<40&&Math.abs(z-b.c[1])<40&&(inside([x,z],b.p)||b.p.some((p,i)=>distSeg([x,z],p,b.p[(i+1)%b.p.length])[0]<margin)));}
for(const rr of roads)for(let i=1;i<rr.pts.length;i++){const a=rr.pts[i-1],b=rr.pts[i];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.25)continue;roadSegs.push({a,b,width:rr.width,name:rr.name});}
const asphaltTexture=texture('noise','#858783','#555',1);
const roadMaterial=mat('#b9b7ae',1,0,asphaltTexture);
const sidewalkTexture=texture('concrete','#b8b7a9','#888',1);
const sidewalkMat=mat('#ddd9ce',1,0,sidewalkTexture);
const roadGroup={p:[],uv:[]},sideGroup={p:[],uv:[]};
function strip(buf,a,b,width,offset,y){let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)return;let nx=-dz/l,nz=dx/l;let aa=[a[0]+nx*offset,a[1]+nz*offset],bb=[b[0]+nx*offset,b[1]+nz*offset];let p=[ [aa[0]-nx*width/2,y,aa[1]-nz*width/2],[bb[0]-nx*width/2,y,bb[1]-nz*width/2],[bb[0]+nx*width/2,y,bb[1]+nz*width/2],[aa[0]+nx*width/2,y,aa[1]+nz*width/2] ];let uv=[[0,0],[l/4,0],[l/4,width/4],[0,width/4]];for(let i of [0,2,1,0,3,2]){buf.p.push(...p[i]);buf.uv.push(...uv[i]);}}
function geomMesh(buf,m,cast=false){if(!buf.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(buf.uv,2));if(buf.c)g.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
function clipped(a,b,limit=382){let t0=0,t1=1;let dx=b[0]-a[0],dz=b[1]-a[1];for(let [p,q] of [[-dx,a[0]+limit],[dx,limit-a[0]],[-dz,a[1]+limit],[dz,limit-a[1]]]){if(!p){if(q<0)return null;}else{let r=q/p;if(p<0){if(r>t1)return null;t0=Math.max(t0,r);}else{if(r<t0)return null;t1=Math.min(t1,r);}}}return [[a[0]+dx*t0,a[1]+dz*t0],[a[0]+dx*t1,a[1]+dz*t1]];}
for(const sg of roadSegs){let c=clipped(sg.a,sg.b);if(!c)continue;let [a,b]=c;let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
if(l<.5)continue;strip(roadGroup,a,b,sg.width-.45,0,.014);
// Thin original-model road surfacing follows the mapped road centerline;
// the underlying aerial photograph retains verges, yards, parking and lots.
if(l>12){let aa=[a[0]+dx/l*4.8,a[1]+dz/l*4.8],bb=[b[0]-dx/l*4.8,b[1]-dz/l*4.8];for(let side of [-1,1])strip(sideGroup,aa,bb,1.35,side*(sg.width/2+1.65),.055);}
if(sg.width>10&&l>10){for(let k=6;k<l-5;k+=9){let t=k/l;local(a[0]+dx*t,a[1]+dz*t,Math.atan2(dx,dz));box(yellow,0,.031,0,.09,.015,3.2);clear();}}
if(l>22&& Math.hypot((a[0]+b[0])/2,(a[1]+b[1])/2)<175){let count=Math.floor(l/32);for(let j=0;j<count;j++){let u=(j+.5)/count;let x=a[0]+dx*u,z=a[1]+dz*u;let side=(j%2?1:-1);let cx=x+nx*side*(sg.width/2-1.1),cz=z+nz*side*(sg.width/2-1.1);if(rand()<.42&&!onFootprint(cx,cz,1))car(cx,cz,Math.atan2(dx,dz));if(rand()<.65&&!onFootprint(x+nx*(sg.width/2+2.7),z+nz*(sg.width/2+2.7),1))utility(x+nx*(sg.width/2+2.7),z+nz*(sg.width/2+2.7));}}
}
roadMaterial.side=T.DoubleSide;sidewalkMat.side=T.DoubleSide;geomMesh(roadGroup,roadMaterial);geomMesh(sideGroup,sidewalkMat);
const palette=['#d6d5c4','#b7c2ba','#d0bd9c','#c7b8aa','#cdd8c4','#d6c6a9','#adbec0','#c9a99a','#b2b7ac','#ddd1be'].map(s=>new T.Color(s));
const wallTex=texture('siding','#e5e3da','#777',1);
const wallMat=new T.MeshStandardMaterial({map:wallTex,vertexColors:true,roughness:.94,side:T.DoubleSide});
const roofPhotoMat=new T.MeshStandardMaterial({map:aerial,color:0xe8e6dd,roughness:.92,side:T.DoubleSide});
const chunks=new Map();
function chunkAt(x,z){let key=Math.floor(x/75)+','+Math.floor(z/75);if(!chunks.has(key))chunks.set(key,{wall:{p:[],uv:[],c:[]},roof:{p:[],uv:[]}});return chunks.get(key);}
function tri(buf,P,U,C){P.forEach((p,i)=>{buf.p.push(...p);buf.uv.push(...U[i]);if(C)buf.c.push(C.r,C.g,C.b);});}
function wt(buf,a,b,c,d,len,ht,col){const uv=[[0,0],[len*.32,0],[len*.32,ht*.40],[0,ht*.40]];for(let i of [[0,1,2],[0,2,3]]){const p=[a,b,c,d];tri(buf,i.map(k=>p[k]),i.map(k=>uv[k]),col);}}
function photoUV(p){return [(p[0]+extent)/span,(extent-p[1])/span];}
function clipHalf(p,lateral,side){let result=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],da=lateral(a)*side,db=lateral(b)*side;if(da>=-1e-6)result.push(a);if((da>1e-6&&db< -1e-6)||(da< -1e-6&&db>1e-6)){let t=da/(da-db);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return result;}
function buildReal(b){
 const poly=b.p;let c=b.c;const bu=chunkAt(c[0],c[1]);let dx=1,dz=0,longest=0;
 for(let i=0;i<poly.length;i++){let a=poly[i],q=poly[(i+1)%poly.length];let l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l>longest){longest=l;dx=(q[0]-a[0])/l;dz=(q[1]-a[1])/l;}}
 let nx=-dz,nz=dx,proj=p=>p[0]*nx+p[1]*nz;let vals=poly.map(proj),mn=Math.min(...vals),mx=Math.max(...vals),wide=mx-mn,mid=(mx+mn)/2;let lateral=p=>proj(p)-mid;
 let base=between(.27,.62);let height=b.area>600?between(4.7,6.7):b.area>300?between(3.8,5.5):between(3.2,4.25);let top=base+height;
 let rise=b.area>520?0.30:Math.min(2.65,wide*.22);let roofY=p=>top+rise*Math.max(0,1-Math.abs(lateral(p))/Math.max(.5,wide/2));
 let color=b.home?new T.Color('#c2cfbe'):pick(palette);let basecol=new T.Color('#9a9789');
 // Each wall is placed on its surveyed 2D footprint.
 for(let i=0;i<poly.length;i++){const a=poly[i],q=poly[(i+1)%poly.length];let len=Math.hypot(q[0]-a[0],q[1]-a[1]);if(len<.1)continue;wt(bu.wall,[a[0],.015,a[1]],[q[0],.015,q[1]],[q[0],base,q[1]],[a[0],base,a[1]],len,base,basecol);wt(bu.wall,[a[0],base,a[1]],[q[0],base,q[1]],[q[0],top,q[1]],[a[0],top,a[1]],len,height,color);
 // Gable closure, split the edge where it meets the ridge.
 let cut=[a,q],la=lateral(a),lb=lateral(q);if(la*lb<0){let t=la/(la-lb);cut=[a,[a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t],q];}
 for(let j=0;j<cut.length-1;j++){let x=cut[j],z=cut[j+1];if(roofY(x)-top>.01||roofY(z)-top>.01)wt(bu.wall,[x[0],top,x[1]],[z[0],top,z[1]],[z[0],roofY(z),z[1]],[x[0],roofY(x),x[1]],Math.hypot(x[0]-z[0],x[1]-z[1]),rise,color);}
 }
 // Project the real roof imagery to pitched roof surfaces.
 const faces=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p[0],p[1])),[]);
 for(const iii of faces){let a=iii.map(i=>poly[i]);for(let side of [-1,1]){const p=clipHalf(a,lateral,side);for(let j=1;j<p.length-1;j++){let t=[p[0],p[j],p[j+1]];tri(bu.roof,t.map(q=>[q[0],roofY(q)+.04,q[1]]),t.map(photoUV));}}}
 // Individual architectural details are plausible reconstructions, not surveyed façades.
 const detailRadius=175,dist=Math.hypot(...c);
 if(dist<detailRadius){
  let front=-1,frontD=1e6;
  let streetSegs=roadSegs.filter(s=>s.name===b.street);if(!streetSegs.length)streetSegs=roadSegs;
  for(let i=0;i<poly.length;i++){let a=poly[i],q=poly[(i+1)%poly.length],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<2.4)continue;let p=[(a[0]+q[0])/2,(a[1]+q[1])/2],v=Math.min(...streetSegs.map(s=>distSeg(p,s.a,s.b)[0]));if(v<frontD){frontD=v;front=i;}}
  for(let i=0;i<poly.length;i++){const a=poly[i],q=poly[(i+1)%poly.length],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<2.2)continue;let x=(a[0]+q[0])/2,z=(a[1]+q[1])/2,nx=(q[1]-a[1])/l,nz=-(q[0]-a[0])/l;if((x-c[0])*nx+(z-c[1])*nz<0){nx=-nx;nz=-nz;}let rot=Math.atan2(nx,nz);local(x,z,rot);box(trim,0,top-.08,0,l+.10,.16,.15);box(trim,0,base+.045,0,l,.11,.10);
  const isFront=i===front&&frontD<23;
  let n=Math.min(6,Math.max(1,Math.floor((l-1)/3)));let winH=1.42;
  for(let j=0;j<n;j++){let loc=(j-(n-1)/2)*l/n;if(isFront&&j===0){box(trim,loc,base+1.12,.08,1.18,2.25,.12);box(pick(doorM),loc,base+1.1,.16,.97,2.13,.08);box(glass2,loc,base+1.53,.205,.63,.62,.02);box(iron,loc+.34,base+1.02,.23,.065,.065,.065);}else windowAt(loc,base+1.75,.055,Math.min(.96,l/n*.53),winH,isFront);}
  if(isFront&&l>3.3&&b.area<360){
   const d=1.35;
   // Avoid projecting a porch into a road or a neighboring footprint.
   if(nearestRoad([x+nx*d,z+nz*d]).d>4.0&&!onFootprint(x+nx*d,z+nz*d,.2)){
    box(foundation,0,base/2,d/2,l+.02,base,d);box(wood,0,base+.035,d/2,l+.07,.08,d+.08);box(roofs[0],0,top-.30,d/2,l+.30,.16,d+.30,.13,0,0);box(trim,0,top-.41,d+.08,l+.30,.14,.12);
    for(let s of [-1,1])box(trim,s*(l/2-.15),(base+top-.45)/2,d-.13,.13,top-.45-base,.15);
    for(let j=0;j<3;j++){let h=base*(j+1)/3;box(foundation,-(n-1)*l/n/2,h/2,d+(3-j)*.20,1.25,h,.28);}
   }
  }
  clear();
  }
 }
}
for(const b of buildings)buildReal(b);
for(const ch of chunks.values()){geomMesh(ch.wall,wallMat,true);geomMesh(ch.roof,roofPhotoMat,true);}
// Canopy estimates are inferred from color patches in the aerial imagery.
for(const [x,z,r] of mapData.trees){if(onFootprint(x,z,1))continue;const size=Math.min(1.7,r*.38);if(Math.hypot(x,z)<220)tree(x,z,size);else{local(x,z);cyl(trunk,0,1.2*size,0,.23*size,2.4*size);sph(pick(leaves),0,3.8*size,0,1.85*size,1.8*size,1.85*size);clear();block(x,z,.55,.55);}}
const shortName=s=>s.replace('North ','N. ').replace('South ','S. ').replace(' Street',' St').replace(' Avenue',' Ave');
for(const n of mapData.intersections.filter(n=>Math.hypot(...n.p)<190)){let [x,z]=n.p;let candidates=[[x+5,z+5],[x-5,z-5],[x+5,z-5],[x-5,z+5]];let p=candidates.find(p=>nearestRoad(p).d>3.8&&!onFootprint(...p,.5));if(p)signpost(p[0],p[1],shortName(n.names[0]),shortName(n.names[1]));}
const primaryIntersections=mapData.intersections.filter(n=>n.names.includes('Desire Street')).sort((a,b)=>Math.hypot(...a.p)-Math.hypot(...b.p));
const landmarks=primaryIntersections.slice(0,3).map(n=>({x:n.p[0],z:n.p[1],name:'Desire & '+shortName(n.names.find(s=>s!=='Desire Street')||'Intersection'),done:false}));
for(const data of landmarks){const p=new T.Mesh(new T.CylinderGeometry(.85,.85,.035,32),new T.MeshBasicMaterial({color:0xf3c975,transparent:true,opacity:.34}));p.position.set(data.x,.16,data.z);scene.add(p);const ring=new T.Mesh(new T.TorusGeometry(.8,.06,8,28),new T.MeshBasicMaterial({color:0xffce83}));ring.rotation.x=-Math.PI/2;ring.position.copy(p.position);ring.position.y+=.025;scene.add(ring);data.ring=ring;const beacon=new T.Mesh(new T.OctahedronGeometry(.26),new T.MeshBasicMaterial({color:0xffd88c}));beacon.position.set(data.x,2.15,data.z);scene.add(beacon);data.beacon=beacon;}
const [sx,sz]=mapData.spawn;
local(sx-.9,sz-5.5);cyl(wood,0,.72,0,.045,1.44);mount(label('1932 DESIRE ST',1.75,.35,'#314f3e','#fff0c5'),0,1.47,0,.12);clear();
for(const {g,m,matrices} of batches.values()){const mesh=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((mm,i)=>mesh.setMatrixAt(i,mm));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=m!==road&&m!==grass&&m!==pavement;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);}
// First-person walk controller: mouse, keyboard, touch and drag-to-look fallback.
const pose=createWalker(scene);
const [streetX,streetZ]=nearestRoad(mapData.spawn).q;
const start=new T.Vector3(streetX,1.68,streetZ);
let follow=false;
let yaw=-.245,pitch=-.035,overhead=false,playing=false,walked=0,light=0,runTouch=false,stick={x:0,y:0};let player=start.clone();let last=performance.now(),noticeUntil=0,lookPointer=null,lookLast=null,lockEver=false,lockPending=false;
const pressed=new Set();
const isTouch=matchMedia('(pointer:coarse)').matches;
const map=$('map'),ctx=map.getContext('2d');
function notify(text){$('notification').textContent=text;$('notification').classList.add('show');noticeUntil=performance.now()+3400;}
function reset(){if(overhead)toggleAerial();player.copy(start);yaw=-.245;pitch=-.035;follow=false;notify('Back at 1932 Desire Street');}
function setPlaying(v,request=false){playing=v;document.body.classList.toggle('playing',v);$('intro').classList.add('hidden');$('pause').classList.toggle('hidden',v);if(!v){pressed.clear();stick.x=stick.y=0;runTouch=false;$('thumb').style.transform='';if(document.pointerLockElement)document.exitPointerLock();}else if(request&&!isTouch)lock();}
function lock(){if(lockPending||document.pointerLockElement===renderer.domElement)return;try{lockPending=true;const result=renderer.domElement.requestPointerLock?.();if(result?.catch)result.catch(()=>{lockPending=false;notify('Drag to look or use the arrow keys');});setTimeout(()=>lockPending=false,600);}catch(e){lockPending=false;notify('Drag to look or use the arrow keys');}}
$('play').onclick=()=>{setPlaying(true,true);notify(isTouch?'Slide joystick to walk · Drag to look':'WASD to walk · Mouse to look');};
$('resume').onclick=()=>setPlaying(true,true);$('restart').onclick=()=>{reset();setPlaying(true,true);};$('pauseButton').onclick=()=>setPlaying(false);$('homeButton').onclick=()=>reset();
document.addEventListener('pointerlockchange',()=>{lockPending=false;if(document.pointerLockElement===renderer.domElement){lockEver=true;}else if(lockEver&&playing){lockEver=false;setPlaying(false);}});
document.addEventListener('pointerlockerror',()=>{lockPending=false;if(playing)notify('Drag to look or use the arrow keys');});
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&playing&&!document.pointerLockElement){setPlaying(false);return;}if(playing&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'].includes(e.code)){e.preventDefault();pressed.add(e.code);}if(playing&&e.code==='KeyR')reset();if(playing&&e.code==='KeyL')changeLight();if(playing&&!e.repeat&&e.code==='KeyV')toggleAerial();if(playing&&!e.repeat&&e.code==='KeyC'){if(overhead)toggleAerial();pitch=-.035;follow=!follow;notify(follow?'Follow camera · C for first person':'First person · Look down to see your steps');}});
window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',()=>pressed.clear());
function look(dx,dy){yaw-=dx*.0027;pitch=Math.max(-1.54,Math.min(1.25,pitch-dy*.0027));}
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
function toggleAerial(){overhead=!overhead;document.body.classList.toggle('overhead',overhead);$('aerialButton').setAttribute('aria-pressed',String(overhead));$('aerialButton').querySelector('span').textContent=overhead?'Street':'Aerial';notify(overhead?'Aerial view · V to return to street level':'Street-level view');}
$('aerialButton').onclick=toggleAerial;
const mapImage=new Image();mapImage.src='./aerial.jpg';
function blocked(x,z){if(Math.abs(x)>375||Math.abs(z)>375)return true;const r=.27;return onFootprint(x,z,r)||blockers.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);}
function drawMap(){const w=map.width,h=map.height,scale=1.18,ox=w/2-player.x*scale,oz=h/2-player.z*scale;const px=x=>ox+x*scale,pz=z=>oz+z*scale;ctx.fillStyle='#34473c';ctx.fillRect(0,0,w,h);
if(mapImage.complete&&mapImage.naturalWidth)ctx.drawImage(mapImage,px(-extent),pz(-extent),span*scale,span*scale);
ctx.fillStyle='#13261e38';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#f7e9d87b';ctx.lineWidth=.7;for(const b of buildings){if(Math.abs(b.c[0]-player.x)>130||Math.abs(b.c[1]-player.z)>120)continue;ctx.beginPath();b.p.forEach((v,i)=>i?ctx.lineTo(px(v[0]),pz(v[1])):ctx.moveTo(px(v[0]),pz(v[1])));ctx.closePath();if(b.home){ctx.fillStyle='#f9c777c8';ctx.fill();}else ctx.stroke();}
for(const m of landmarks){ctx.fillStyle=m.done?'#a4d29c':'#f4c978';ctx.strokeStyle='#21342d';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(px(m.x),pz(m.z),4.6,0,Math.PI*2);ctx.fill();ctx.stroke();}
ctx.fillStyle='#fff8e5';ctx.strokeStyle='#1c3027';ctx.lineWidth=1.5;ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5.5,5.5);ctx.lineTo(0,3);ctx.lineTo(-5.5,5.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
const degrees=(((-yaw*180/Math.PI)%360)+360)%360;$('heading').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8];}
let nextMap=0,shadowX=Infinity,shadowZ=Infinity,frames=0,avgFrame=0;const spawnLabel='1932 Desire St · Starting point';
function hud(now){if(now<nextMap)return;nextMap=now+100;drawMap();$('distance').textContent=walked>=1000?(walked/1000).toFixed(2)+' km':Math.floor(walked)+' m';const road=nearestRoad([player.x,player.z]);$('street').textContent=road.s?.name||'New Orleans';$('address').textContent=player.distanceTo(start)<17?spawnLabel:'Ninth Ward · Real street layout';$('visitedCount').textContent=landmarks.filter(m=>m.done).length+'/'+landmarks.length;}
function frame(now){requestAnimationFrame(frame);const elapsed=(now-last)/1000;const dt=Math.min(.25,elapsed);last=now;avgFrame+=Math.min(1,elapsed);frames++;if(frames===18){if(avgFrame/18>.09&&renderer.getPixelRatio()>.8){renderer.setPixelRatio(.8);renderer.setSize(innerWidth,innerHeight);}avgFrame=0;frames=0;}
if(playing){let f=(pressed.has('KeyW')?1:0)-(pressed.has('KeyS')?1:0)-stick.y;let s=(pressed.has('KeyD')?1:0)-(pressed.has('KeyA')?1:0)+stick.x;if(pressed.has('ArrowUp'))pitch=Math.min(1.25,pitch+dt*1.1);if(pressed.has('ArrowDown'))pitch=Math.max(-1.54,pitch-dt*1.1);if(pressed.has('ArrowLeft'))yaw+=dt*1.8;if(pressed.has('ArrowRight'))yaw-=dt*1.8;
const l=Math.max(1,Math.hypot(f,s));f/=l;s/=l;const speed=(pressed.has('ShiftLeft')||pressed.has('ShiftRight')||runTouch)?4.5:1.6;const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed*dt;const oldX=player.x,oldZ=player.z;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22));for(let i=0;i<steps;i++){if(!blocked(player.x+dx/steps,player.z))player.x+=dx/steps;if(!blocked(player.x,player.z+dz/steps))player.z+=dz/steps;}
const d=Math.hypot(player.x-oldX,player.z-oldZ);walked+=d;const roadHere=nearestRoad([player.x,player.z]);
const edge=roadHere.d-roadHere.s.width/2;
const ground=edge<-.225?.014:Math.abs(edge-1.65)<.675?.055:0;
const {bob,sway}=pose(player,yaw,player.x-oldX,player.z-oldZ,dt,ground,overhead||follow);
const sn=Math.sin(yaw),cs=Math.cos(yaw);
camera.position.set(player.x-.16*sn+.017*sway*cs,ground+1.68+bob,player.z-.16*cs-.017*sway*sn);
if(follow&&!overhead){
  let radius=0;
  const angle=T.MathUtils.clamp(.27-pitch,.11,1.27);
  while(radius<3.4&&!blocked(player.x+sn*(radius+.1),player.z+cs*(radius+.1)))radius+=.1;
  if(radius>.55){
    camera.position.set(player.x+sn*radius*Math.cos(angle),1.02+radius*Math.sin(angle),player.z+cs*radius*Math.cos(angle));
    camera.lookAt(player.x,1.02,player.z);
  }else{follow=false;notify('Close quarters · First person');}
}
for(const m of landmarks){if(!m.done&&Math.hypot(player.x-m.x,player.z-m.z)<5){m.done=true;m.beacon.material.color.set('#a4d29c');m.ring.material.color.set('#a4d29c');notify('Discovered: '+m.name);if(landmarks.every(a=>a.done))notify('All three discoveries found! Keep exploring.');}}
if(now>noticeUntil)$('notification').classList.remove('show');hud(now);
}
if(playing){if(overhead){camera.position.set(player.x+Math.sin(yaw)*47,105,player.z+Math.cos(yaw)*47);camera.lookAt(player.x,0,player.z);}else if(!follow) camera.rotation.set(pitch,yaw,0,'YXZ');}sky.position.copy(camera.position);
const targetX=Math.round(player.x/16)*16,targetZ=Math.round(player.z/16)*16;if(targetX!==shadowX||targetZ!==shadowZ||renderer.shadowMap.needsUpdate){shadowX=targetX;shadowZ=targetZ;sun.target.position.set(targetX,0,targetZ);sun.position.copy(sun.target.position).add(lightingOffset);renderer.shadowMap.needsUpdate=true;}
for(const m of landmarks){m.beacon.rotation.y=now*.0016;m.beacon.position.y=2.05+Math.sin(now*.0028)*.17;}
renderer.render(scene,camera);}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
camera.position.copy(start);camera.rotation.set(pitch,yaw,0);pose(start,yaw,0,0,0,.014,false);hud(0);requestAnimationFrame(frame);
