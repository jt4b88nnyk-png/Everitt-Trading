// Rotating 3D pouch shared by the product pages. Labels are the pack artwork in /labels.
import * as THREE from 'three';
const BG={green:'#12382a',black:'#171514',pepper:'#1f2a31',arabica:'#dcc4a0',robusta:'#47150f',tea:'#14324b'};
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
async function face(key,side){
 const label=await load('labels/'+key+'-'+side+'.jpg');
 const W=1400,H=Math.round(W*1.7),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d');g.imageSmoothingQuality='high';
 g.fillStyle=BG[key];g.fillRect(0,0,W,H);g.drawImage(label,0,H-W*1.5-W*.02,W,W*1.5);
 // crimped top seal and zip
 const light=key==='arabica'?'rgba(90,60,30,.16)':'rgba(255,255,255,.07)';
 g.fillStyle=light;for(let x=0;x<W;x+=12)g.fillRect(x,0,4,W*.08);g.fillRect(0,W*.08,W,4);
 g.fillRect(W*.04,W*.145,W*.92,10);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(W*.04,W*.145+11,W*.92,5);
 return c;
}
export function pouchMesh(PW,PH,D){
 const NU=60,NV=90;
 const depth=v=>v>=.9?0:D*Math.pow(Math.cos(v/.9*Math.PI/2),.4),width=v=>PW*(1-.03*Math.sin(Math.PI*Math.min(v/.9,1)));
 const geo=(pos,uv,idx)=>{const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.setIndex(idx);o.computeVertexNormals();return o;};
 const panel=sign=>{const pos=[],uv=[],idx=[];
  for(let j=0;j<=NV;j++){const v=j/NV,w=width(v),d=depth(v);for(let i=0;i<=NU;i++){const u=i/NU,s=u*2-1,x=s*w/2;pos.push(sign*x,v*PH-PH/2,sign*(d/2)*Math.sqrt(Math.max(0,1-s*s)));uv.push(u,v);}}
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,c=a+NU+1;idx.push(a,a+1,c,a+1,c+1,c);}
  return geo(pos,uv,idx);};
 const pos=[0,-PH/2,0],idx=[],w=width(0);
 for(const q of[1,-1])for(let k=0;k<=NU;k++){const s=q*(k/NU*2-1);pos.push(s*w/2,-PH/2,q*(D/2)*Math.sqrt(Math.max(0,1-s*s)));}
 for(let k=1;k<pos.length/3-1;k++)idx.push(0,k+1,k);
 const mat=()=>new THREE.MeshStandardMaterial({roughness:.68,metalness:0});
 const f=mat(),b=mat(),m=mat(),g=new THREE.Group();
 g.add(new THREE.Mesh(panel(1),f),new THREE.Mesh(panel(-1),b),new THREE.Mesh(geo(pos,null,idx),m));
 const cache={};
 const dress=async(key,aniso)=>{
  const t=cache[key]=cache[key]||Promise.all(['front','back'].map(s=>face(key,s).then(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;return t;})));
  const [tf,tb]=await t;f.map=tf;b.map=tb;m.color.set(BG[key]).multiplyScalar(.85);[f,b,m].forEach(x=>x.needsUpdate=true);};
 return {group:g,dress};
}
export function stage(cv,aspect){
 const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.1,100);cam.position.set(0,1.3,13.6);cam.lookAt(0,.05,0);
 scene.add(new THREE.HemisphereLight(0xfffaf0,0xa48a66,1.15));
 const key=new THREE.DirectionalLight(0xffffff,1.7);key.position.set(4,5,7);scene.add(key);
 const rim=new THREE.DirectionalLight(0xfff2dc,.7);rim.position.set(-6,2,-4);scene.add(rim);
 return {renderer,scene,cam,aniso:renderer.capabilities.getMaxAnisotropy()};
}
export function shadow(PH){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,10,128,128,128);
 r.addColorStop(0,'rgba(40,26,18,.45)');r.addColorStop(1,'rgba(40,26,18,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(5.8,3.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
 s.rotation.x=-Math.PI/2;s.position.y=-PH/2-.01;return s;
}
export const SHAPE={coffee:[3.45,5.85,1.9],cardamom:[3.4,5.78,1.45]};
const wrap=document.getElementById('scene');
if(wrap){
 const cv=document.getElementById('pouch3d'),first=wrap.dataset.pack,dim=SHAPE[wrap.dataset.shape];
 let st;try{st=stage(cv);}catch(e){}
 if(!st){ // no 3D support: show the flat label
  const i=new Image();i.alt=cv.getAttribute('aria-label');i.style.cssText='height:100%;width:auto;margin:auto;border-radius:8px';cv.replaceWith(i);
  let k=first,s='front';const show=()=>{i.src='labels/'+k+'-'+s+'.jpg';};show();
  document.querySelectorAll('.colours button').forEach(b=>b.addEventListener('click',()=>{k=b.dataset.c;show();}));
  document.querySelectorAll('.turn button[data-y]').forEach(b=>b.addEventListener('click',()=>{s=+b.dataset.y>0?'back':'front';show();}));
 }else{
  const {renderer,scene,cam,aniso}=st,p=pouchMesh(...dim);p.group.visible=false;scene.add(p.group,shadow(dim[1]));
  p.dress(first,aniso).then(()=>{p.group.visible=true;});
  let want=first;
  document.querySelectorAll('.colours button').forEach(b=>b.addEventListener('click',()=>{want=b.dataset.c;p.dress(want,aniso);}));
  const resize=()=>{const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(wrap);resize();
  let ry=-.45,target=null,drag=false,lx=0,spinning=!matchMedia('(prefers-reduced-motion: reduce)').matches,idle=0;
  cv.addEventListener('pointerdown',e=>{drag=true;target=null;idle=0;lx=e.clientX;cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-lx)*.012;lx=e.clientX;});
  const up=()=>{drag=false;idle=0;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  document.querySelectorAll('.turn button[data-y]').forEach(b=>b.addEventListener('click',()=>{spinning=false;const t=parseFloat(b.dataset.y)*Math.PI/180;target=t+Math.round((ry-t)/(2*Math.PI))*2*Math.PI;}));
  document.getElementById('spin').addEventListener('click',()=>{spinning=true;idle=999;target=null;});
  (function loop(){
   if(!drag){if(target!==null){const d=target-ry;ry+=d*.1;if(Math.abs(d)<.002){ry=target;target=null;}}else if(spinning){idle++;if(idle>90)ry+=.005;}}
   p.group.rotation.y=ry;renderer.render(scene,cam);requestAnimationFrame(loop);})();
 }
}
