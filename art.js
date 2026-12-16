(()=>{const box=$('#orb'),btn=$('#pause')
if(!window.THREE)return
let renderer
try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false})}catch{return}
const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-3,3,3,-3,.1,30)
cam.position.z=10
const geometry=new THREE.TorusKnotGeometry(1.38,.49,480,72,2,3)
const material=new THREE.ShaderMaterial({vertexShader:`
varying vec3 N;varying vec3 P;
void main(){N=normalMatrix*normal;P=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(P,1.);}
`,fragmentShader:`
varying vec3 N;varying vec3 P;
float band(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
void main(){
vec3 n=normalize(N),r=reflect(vec3(0,0,-1),n);
float h=r.y+.22*r.x+.12*sin(5.*r.z+P.x)+.06*P.y;
float u=r.x-.3*r.z+.15*P.y;
vec3 c=vec3(.055,.058,.079)+vec3(.38,.39,.45)*pow(max(0.,h),2.);
c+=vec3(.87,.86,.92)*band(h,.28,.59,.07)*(.45+.55*abs(r.z));
c+=vec3(.72,.74,.8)*band(h,.78,.87,.018);
c+=vec3(.33,.35,.42)*band(h,-.68,-.26,.19);
c+=vec3(.95,.94,1.)*band(u,-.91,-.76,.055);
c+=vec3(.62,.67,.75)*band(h,-.22,-.18,.022);
c*=1.-.86*band(u,.28,.67,.14);
c+=vec3(.72,1.,.11)*(band(h,-.89,-.75,.045)+.72*band(u,.79,.84,.025));
c+=vec3(.47,.5,.56)*pow(1.-abs(n.z),2.);
c*=smoothstep(-2.2,1.1,P.z+10.)*.56+.44;
gl_FragColor=vec4(c,1.);
}`})
const mesh=new THREE.Mesh(geometry,material);scene.add(mesh)
function size(){let s=Math.min(1350,box.clientWidth*Math.min(devicePixelRatio,2));renderer.setSize(s,s,false)}
size()
let drag=null,stop=motion.matches,active=true,raf=0,last=0,t=0,cruise=1
const offset=new THREE.Quaternion(),delta=new THREE.Quaternion()
const axis=new THREE.Vector3(),velocity=new THREE.Vector2()
const target=new THREE.Vector2(),tilt=new THREE.Vector2()
function rotate(dx,dy){
 const length=Math.hypot(dx,dy)
 if(!length)return
 axis.set(dy/length,dx/length,0)
 offset.premultiply(delta.setFromAxisAngle(axis,length)).normalize()
}
function draw(){
 mesh.rotation.set(.56+.14*Math.sin(t),.25+.19*Math.sin(t*.8),-.57+t*.21)
 mesh.quaternion.premultiply(offset)
 renderer.render(scene,cam)
}
function loop(now){
 raf=0
 if(stop||!active||drag)return
 const dt=Math.max(0,Math.min(.08,(now-last)/1000))
 last=now
 // Integrate exponential drag exactly, independent of display refresh rate.
 const decay=Math.exp(-1.65*dt),distance=(1-decay)/1.65
 rotate(velocity.x*distance,velocity.y*distance)
 velocity.multiplyScalar(decay)
 const blend=1-Math.exp(-7*dt)
 const dx=(target.x-tilt.x)*blend,dy=(target.y-tilt.y)*blend
 rotate(dx,dy);tilt.x+=dx;tilt.y+=dy
 cruise+=(1-cruise)*(1-Math.exp(-2*dt))
 t+=dt*cruise
 draw();raf=requestAnimationFrame(loop)
}
function run(){
 if(!raf&&!stop&&active&&!drag){last=performance.now();raf=requestAnimationFrame(loop)}
}
function halt(){
 cancelAnimationFrame(raf);raf=0;velocity.set(0,0);cruise=0
}
draw();box.append(renderer.domElement);box.style.backgroundImage='none';btn.hidden=false
window.syncPause=()=>{btn.textContent=stop?'▶':'Ⅱ';btn.ariaLabel=stop?(en?'Play':'Запустить'):(en?'Pause':'Пауза')}
function pause(value){stop=value;halt();syncPause();run()}
syncPause();btn.onclick=()=>pause(!stop)
motion.addEventListener('change',()=>pause(motion.matches))
new IntersectionObserver(([e])=>{active=e.isIntersecting;if(!active)halt();else run()}).observe(box)
addEventListener('resize',()=>{size();draw()})
box.onpointerdown=e=>{
 if(drag||e.button!==0||!e.isPrimary)return
 halt();target.copy(tilt)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
 box.setPointerCapture(e.pointerId)
}
box.onpointermove=e=>{
 if(!drag){
  if(!stop&&e.pointerType==='mouse')target.set(.36*(e.offsetX/box.clientWidth-.5),.36*(e.offsetY/box.clientHeight-.5))
  return
 }
 if(e.pointerId!==drag.id)return
 const scale=Math.min(.012,5/box.clientWidth)
 const dx=(e.clientX-drag.x)*scale,dy=(e.clientY-drag.y)*scale
 const dt=Math.max(.004,(e.timeStamp-drag.time)/1000)
 const mix=1-Math.exp(-dt/.045)
 velocity.x+=(dx/dt-velocity.x)*mix
 velocity.y+=(dy/dt-velocity.y)*mix
 velocity.clampLength(0,8)
 drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp
 rotate(dx,dy);draw()
}
function release(e){
 if(!drag||e.pointerId!==drag.id)return
 const held=Math.max(0,e.timeStamp-drag.time-20)
 velocity.multiplyScalar(e.type==='pointerup'&&!stop?Math.exp(-held/45):0)
 drag=null;run()
}
box.onpointerup=box.onpointercancel=box.onlostpointercapture=release
box.onpointerleave=()=>{if(!drag)target.set(0,0)}
box.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault();velocity.set(0,0)
 rotate(e.key==='ArrowLeft'?-.16:e.key==='ArrowRight'?.16:0,e.key==='ArrowUp'?-.16:e.key==='ArrowDown'?.16:0)
 draw()
}
renderer.domElement.onwebglcontextlost=()=>{box.style.backgroundImage='';btn.hidden=true;renderer.domElement.hidden=true;stop=true}
run()})()
