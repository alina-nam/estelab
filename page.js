const art=document.querySelector('.art'),model=document.querySelector('#face'),buttons=[...document.querySelectorAll('.modes button')],angleText=document.querySelector('output')
let yawHero=-24,tilt=-6,activeMode=0,startDrag=null,moved=false,reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
function setAngle(y,x){yawHero=Math.max(-32,Math.min(32,y));tilt=Math.max(-12,Math.min(12,x));moved=true}
model.onpointerdown=e=>{model.setPointerCapture(e.pointerId);startDrag=[e.clientX,e.clientY,yawHero,tilt];moved=true}
model.onpointermove=e=>{if(startDrag){let r=95/model.clientWidth;setAngle(startDrag[2]+(e.clientX-startDrag[0])*r,startDrag[3]-(e.clientY-startDrag[1])*r*.5)}}
model.onpointerup=model.onpointercancel=model.onlostpointercapture=()=>startDrag=null
model.onkeydown=e=>{if(e.key==='Home')setAngle(0,0);else if(e.key==='ArrowRight'||e.key==='ArrowLeft')setAngle(yawHero+(e.key==='ArrowRight'?4:-4),tilt);else return;e.preventDefault()}
buttons.forEach((b,k)=>b.onclick=()=>{activeMode=k;buttons.forEach((c,j)=>c.setAttribute('aria-pressed',j===k))})
let prevT=0,started,visible=true
new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(model)
function animate(t){
 requestAnimationFrame(animate)
 if(!visible||t-prevT<31)return;prevT=t;started??=t
 let sec=reduceMotion?0:(t-started)/1000
 if(!moved)yawHero=-24+6*Math.sin(sec*.53)
 let ang=Math.round(yawHero);model.setAttribute('aria-valuenow',ang);angleText.textContent=(ang>0?'+':'')+ang+'°'
 draw({yaw:yawHero,pitch:tilt,z:1.14,clay:activeMode===0?1:0,grid:[.83,1,0][activeMode],mode:activeMode===2?0:1,scan:.76*Math.sin(.82*sec-.13),x:yawHero*.0022})
}
function fallback(){model.hidden=true;document.querySelector('#fallback').hidden=false;document.querySelector('.modes').hidden=true;document.querySelector('.hint').innerHTML='<a href="talk.html#4">Посмотреть снимки в презентации</a>'}
try{if(renderer)ready.then(()=>requestAnimationFrame(animate)).catch(fallback);else fallback()}catch{fallback()}
