(()=>{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)return
 canvas.id='flow'
 canvas.setAttribute('aria-hidden','true')
 document.body.prepend(canvas)
 const compact=matchMedia('(max-width: 800px)')
 const button=document.querySelector('#pause')
 let w,h,clock=0,frame=0,last=0,paused=motion.matches
 let px=0,py=0,x=0,y=0
 const {sin,cos}=Math
 // Each family has its own phase and curvature. Time is measured in seconds.
 function paint(){
  const mobile=compact.matches
  const t=clock*.14
  ctx.clearRect(0,0,w,h)
  const count=mobile?6:10
  for(let k=0;k<3;k++){
   const phase=t*(.72+k*.17)+k*2.35
   const gleam=.5+.36*sin(phase*.94)
   const light=ctx.createLinearGradient(0,0,w,0)
   light.addColorStop(0,'rgba(188,190,218,.049)')
   light.addColorStop(gleam*.88,'rgba(242,241,246,.087)')
   light.addColorStop(gleam,k===1?'rgba(196,255,56,.095)':'rgba(220,223,248,.098)')
   light.addColorStop(.14+gleam*.86,'rgba(172,177,200,.043)')
   light.addColorStop(1,'rgba(218,222,247,.074)')
   ctx.strokeStyle=light
   for(let j=0;j<count;j++){
    const u=j/(count-1)-.5
    const a=phase+u*.58
    const v=u+.04*sin(j*6.9+2*k)
    const ax=x*9*sin(k+1),ay=y*8*cos(k)
    const sweep=.076*sin(a)+v*.24, rise=.11*cos(a*.83)
    ctx.globalAlpha=.72+.23*cos(j*2.3+phase)
    ctx.lineWidth=mobile ? .82 : .94
    ctx.beginPath()
    if(k===0){
     ctx.moveTo(-.12*w,(.09+sweep)*h)
     ctx.bezierCurveTo(.29*w+ax,(.58+rise-v*.38)*h+ay,.37*w,(.04+sweep*.14)*h,.62*w,(.13+rise+v*.09)*h)
     ctx.bezierCurveTo(.87*w,(.22+rise*2+v*.18)*h,.95*w,(-.13+sweep)*h,1.14*w,(.2+sweep)*h)
    }else if(k===1){
     ctx.moveTo(-.18*w,(.96+sweep)*h)
     ctx.bezierCurveTo(.26*w,(.42+rise+v*.33)*h,.24*w,(1.08+rise-v*.15)*h,.54*w+ax,(.81+sweep*.31)*h+ay)
     ctx.bezierCurveTo(.84*w+ax,(.54+sweep*.77-rise)*h,.8*w,(.99+rise+v*.36)*h,1.13*w,(.52+sweep)*h)
    }else{
     ctx.moveTo((.17+sweep)*w,1.15*h)
     ctx.bezierCurveTo((.37+rise-v*.32)*w,.58*h,(.52+sweep)*w,.62*h+ay,(.71+rise*.42)*w,.41*h)
     ctx.bezierCurveTo((.9+rise*.84-sweep)*w,.20*h,(.79+v*.38)*w+ax,.42*h,1.13*w,(.08+sweep)*h)
    }
    ctx.stroke()
   }
  }
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const scale=Math.min(devicePixelRatio,compact.matches?1.6:1.5,Math.sqrt(2600000/(w*h)))
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0);paint()
 }
 function animate(now){
  const dt=(now-last)/1000
  if(dt>=(compact.matches ? .031 : .022)){
   const step=Math.min(.08,dt),ease=1-Math.exp(-step*2.4)
   clock+=step;last=now;x+=(px-x)*ease;y+=(py-y)*ease;paint()
  }
  frame=requestAnimationFrame(animate)
 }
 function update(){
  cancelAnimationFrame(frame)
  if(!paused&&!document.hidden){last=performance.now();frame=requestAnimationFrame(animate)}
 }
 addEventListener('pointermove',e=>{
  if(!compact.matches&&e.pointerType==='mouse'){px=2*e.clientX/w-1;py=2*e.clientY/h-1}
 },{passive:true})
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',update)
 motion.addEventListener('change',()=>{paused=motion.matches;update()})
 
 if(button.hidden){
  button.hidden=false
  window.syncPause=()=>{button.textContent=paused?'▶':'Ⅱ';button.ariaLabel=paused?(en?'Play':'Запустить'):(en?'Pause':'Пауза')}
  button.onclick=()=>{paused=!paused;syncPause();update()}
  syncPause()
 }else{
  button.addEventListener('click',()=>{paused=button.textContent==='▶';update()})
 }
 resize();update()
})()
