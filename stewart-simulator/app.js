import * as T from './three.module.min.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),V=(...a)=>new T.Vector3(...a),Z=V(0,0,1),pi=Math.PI,rad=pi/180
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,3000)
camera.up.copy(Z)
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const compact=document.documentElement.classList.contains('compact')
let ratio=Math.min(devicePixelRatio,compact?1.35:1.75)
renderer.setPixelRatio(ratio)
const metal=(color,m=.4,r=.32)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r})
const silver=metal(0xc4cdd7),chrome=metal(0xe3e9f0,.83,.18),dark=metal(0x272e38),black=metal(0x10141b),orange=metal(0xff5c0b,.15),grey=metal(0x75808b)
const env=document.createElement('canvas');env.width=512;env.height=256
const ctx=env.getContext('2d')
for(let x=0;x<512;x++){let l=20+160*Math.pow(Math.cos(x*.034),8)+65*Math.pow(Math.sin(x*.02),2);ctx.fillStyle='rgb('+l+','+l+','+(l+10)+')';ctx.fillRect(x,0,1,256)}
const map=new T.CanvasTexture(env);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace;scene.environment=map
scene.add(new T.HemisphereLight(0xffffff,0x9ba6bb,1.45))
for(const [x,y,z,i] of [[300,-400,650,2.1],[-200,300,240,1.6]]){let light=new T.DirectionalLight(0xffffff,i);light.position.set(x,y,z);scene.add(light)}
function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
function cyl(p,m,r,h,z,x=0,y=0,n=28){let g=new T.CylinderGeometry(r,r,h,n);g.rotateX(pi/2);return mesh(p,g,m,x,y,z)}
function group(p){let g=new T.Group;p.add(g);return g}
const base=group(scene),top=group(scene)
import {solve,B,P} from './solver.js'
function plate(p,r,sign,anchors){
 const s=new T.Shape();s.absarc(0,0,r,0,2*pi,false)
 function hole(x,y,r){let path=new T.Path;path.absarc(x,y,r,0,pi*2,true);s.holes.push(path)}
 hole(0,sign>0?88:33)
 for(let i=0;i<24;i++){
 const a=i*pi/12,x=(r-12)*Math.cos(a),y=(r-12)*Math.sin(a)
 hole(x,y,4)
 if(i%2===0){cyl(p,dark,6,3,-sign*10,x,y);cyl(p,black,3,1,-sign*12,x,y,6)}
 }
 let g=new T.ExtrudeGeometry(s,{depth:18,bevelThickness:1,bevelSize:1,bevelSegments:2,curveSegments:12})
 mesh(p,g,silver,0,0,-9)
 for(let [x,y] of anchors){
 for(let [m,rr,z,h] of [[dark,24,13,7],[grey,20,20,8],[silver,15,48,48],[dark,17,71,9],[orange,17,77,4],[grey,14,84,10]]){
 cyl(p,m,rr,h,z*sign,x,y)}
 mesh(p,new T.SphereGeometry(15,24,16),chrome,x,y,sign*101.021)
 for(let t of [-1,1])mesh(p,new T.BoxGeometry(7,20,24),dark,x+t*15,y,94*sign)
 if(sign>0){cyl(p,black,24,18,-19,x,y);cyl(p,grey,24,4,-14,x,y)}
 }
}
plate(base,240,1,B);plate(top,153,-1,P)
const legs=B.map(b=>{
 let g=group(scene);g.position.set(...b)
 for(let [m,r,z,h] of [[chrome,10,25,28],[dark,18,45,22],[orange,19,58,6],[dark,18,146,170],[grey,19,229,10],[black,18,238,10],[orange,18,246,7],[grey,16,253,8],[black,12,259,5]])cyl(g,m,r,h,z)
 for(let i=0;i<6;i++)cyl(g,grey,1.2,157,146,18*Math.cos(i*pi/3),18*Math.sin(i*pi/3),8)
 const rod=cyl(g,chrome,9,1,0),nut=cyl(g,dark,13,16,0,0,0,6)
 return {g,rod,nut}
})
// Batch repeated hardware by material on each rigid body.
for(let body of [base,top,...legs.map(l=>l.g)]){
 const moving=legs.flatMap(l=>[l.rod,l.nut])
 for(let m of [silver,chrome,dark,black,orange,grey]){
 let parts=body.children.filter(o=>o.material===m&&!moving.includes(o));if(parts.length<2)continue
 let pos=[],norm=[]
 for(let o of parts){let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.translate(...o.position.toArray());for(let v of g.attributes.position.array)pos.push(v);for(let v of g.attributes.normal.array)norm.push(v);body.remove(o)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));mesh(body,g,m)
 }
}
let grid=new T.GridHelper(4000,80,0x8393a8,0x8393a8);grid.rotation.x=pi/2;grid.position.z=-29;grid.material.transparent=true;grid.material.opacity=.17;scene.add(grid)
let shadow=document.createElement('canvas');shadow.width=shadow.height=256;let sc=shadow.getContext('2d'),grad=sc.createRadialGradient(128,128,30,128,128,128);grad.addColorStop(0,'#0008');grad.addColorStop(.7,'#0009');grad.addColorStop(1,'#0000');sc.fillStyle=grad;sc.fillRect(0,0,256,256)
mesh(scene,new T.PlaneGeometry(680,680),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),0,0,-28)
const defaults=[0,0,0,0,0,0],ranges=[65,65,32,15,15,20],names=['Surge','Sway','Heave','Roll','Pitch','Yaw']
let pose=defaults.slice(),az=-1.28,el=.42,zoom=1,playing=false,start,elapsed=0,frame
const controls=$('#controls')
names.forEach((n,i)=>{
 if(i%3===0)controls.insertAdjacentHTML('beforeend',i?'<hr><small>Rotation</small>':'<small>Translation</small>')
 controls.insertAdjacentHTML('beforeend','<label><span><strong>'+ 'XYZ'[i%3]+'</strong>'+n+'</span><input aria-label="'+n+'" type=range min="-'+ranges[i]+'" max="'+ranges[i]+'" step=".1" value="0"><output></output></label>')
 $('#legs').insertAdjacentHTML('beforeend','<div><em>L'+(i+1)+'</em><span></span></div>')
})
const sliders=[...document.querySelectorAll('input')],out=document.querySelectorAll('output'),read=document.querySelectorAll('#legs span')
function render(){
 let w=canvas.clientWidth,h=canvas.clientHeight,s=Math.max(885,700*h/w)/zoom
 camera.top=s/2;camera.bottom=-s/2;camera.right=s*w/h/2;camera.left=-camera.right;camera.updateProjectionMatrix()
 camera.position.set(1400*Math.cos(el)*Math.cos(az),1400*Math.cos(el)*Math.sin(az),260+1400*Math.sin(el));camera.lookAt(0,0,260)
 renderer.render(scene,camera)
}
function update(){
 if(!compact)sliders.forEach((s,i)=>{
 let v=pose[i],p=50+50*v/ranges[i];s.value=v;s.style.setProperty('--a',Math.min(50,p)+'%');s.style.setProperty('--b',Math.max(50,p)+'%')
 out[i].textContent=Number(v.toFixed(1))+(i<3?' mm':'°')
 })
 const [x,y,z,a,b,c]=pose
 top.position.set(x,y,z+587.35);top.rotation.set(a*rad,b*rad,c*rad,'XYZ')
 let solution=solve([x,y,z+587.35,a,b,c])
 solution.forEach(({length,tip,exceeded},i)=>{
 const {g,rod,nut}=legs[i]
 g.quaternion.setFromUnitVectors(Z,V(...tip).sub(g.position).normalize())
 rod.scale.z=length-258;rod.position.z=(length+258)/2;nut.position.z=length-27
 if(compact)return
 read[i].textContent=length.toFixed(2);read[i].style.color=exceeded?'#c63e11':''
 })
 const warning=solution.some(l=>l.exceeded)
 if(warning!==lastWarning) $('.mono').innerHTML=warning?'<i>● LIMIT EXCEEDED</i>':'<span class=dot></span> LIVE MODEL'
 lastWarning=warning
 render()
}
let lastWarning=false
function mode(on){cancelAnimationFrame(frame);playing=on;$('#play').innerHTML=on?'Ⅱ &nbsp; Pause demo':'<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M6 4v16l13-8Z"/></svg>Play demo'}
let visible=true,previous=0,samples=0
function syncAnimation(){
 cancelAnimationFrame(frame)
 previous=0;samples=0
 if(playing&&visible&&!document.hidden){
  start=performance.now()-elapsed
  frame=requestAnimationFrame(animate)
 }
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncAnimation()}).observe(canvas)
document.addEventListener('visibilitychange',syncAnimation)
function animate(now){
 if(!playing||!visible||document.hidden)return
 if(!samples)previous=now
 if(++samples===31){
  if(now-previous>780&&ratio>1){
   ratio=Math.max(1,ratio-.25)
   renderer.setPixelRatio(ratio)
  }
  samples=0
 }
 elapsed=now-start;let t=elapsed/1000
 pose=[29*Math.sin(t),25*Math.cos(t),7*Math.sin(1.4*t),6*Math.sin(t),6*Math.cos(t),9*Math.sin(.7*t)].map(v=>v*Math.min(1,t))
 update();frame=requestAnimationFrame(animate)
}
mode(false)
$('#play').onclick=()=>{mode(!playing);syncAnimation()}
sliders.forEach((s,i)=>s.oninput=()=>{mode(false);elapsed=0;pose[i]=+s.value;update()})
$('#reset').onclick=()=>{mode(false);elapsed=0;pose=defaults.slice();update()}
$('#home').onclick=()=>{az=-1.28;el=.42;zoom=1;render()}
function scale(f){zoom=Math.max(.55,Math.min(2.5,zoom*f));render()}
$('#plus').onclick=()=>scale(1.15);$('#minus').onclick=()=>scale(1/1.15)
let last,orbitFrame
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;az-=(e.clientX-last[0])*.008;el=Math.min(1.54,Math.max(-1.45,el+(e.clientY-last[1])*.008));last=[e.clientX,e.clientY];if(!orbitFrame)orbitFrame=requestAnimationFrame(()=>{orbitFrame=0;render()})}
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);render()}).observe(canvas)
update()
