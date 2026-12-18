(() => {
 const album=document.querySelector('.lab-album');
 const frame=album.querySelector('.photo-window');
 const slides=[...frame.querySelectorAll('.photo-slide')];
 if (slides.length < 2) return;
 album.querySelector(".album-controls").hidden = false;
 const caption=album.querySelector('.album-caption');
 const toggle=album.querySelector('.play-toggle');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, playing=!motion.matches, timer, visible=true, hovering=false, gesture=null, lockClick=false;
 function schedule() {
   clearTimeout(timer);
   if(playing && visible && !document.hidden && !hovering && !gesture && !frame.contains(document.activeElement)){
     timer=setTimeout(()=>step(1), 5500);
   }
 }
 function setPlayback(on){
   playing=on;
   toggle.classList.toggle('paused',!playing);
   toggle.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');
   caption.setAttribute('aria-live',playing?'off':'polite');
   schedule();
 }
 function step(direction) {
   const last=slides[index];
   index=(index+direction+slides.length)%slides.length;
   const current=slides[index];
   slides.forEach(s=>s.getAnimations().forEach(a=>a.cancel()));
   last.setAttribute('aria-hidden','true');
   last.tabIndex=-1;
   current.setAttribute('aria-hidden','false');
   current.tabIndex=0;
   caption.textContent=current.dataset.caption;
   if(!motion.matches){
     const options={duration:720,easing:'cubic-bezier(.25,.8,.25,1)'};
     last.animate([{visibility:'visible',transform:'translateX(0)'},{visibility:'visible',transform:'translateX('+(-direction*100)+'%)'}],options);
     current.animate([{transform:'translateX('+(direction*100)+'%)'},{transform:'translateX(0)'}],options);
   }
   if(last===document.activeElement)current.focus({preventScroll:true});
   schedule();
 }
 toggle.onclick=()=>setPlayback(!playing);
 album.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
 album.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ e.preventDefault();step(e.key==='ArrowLeft'?-1:1); }
 });
 frame.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule()}});
 frame.addEventListener('pointerleave',()=>{hovering=false;schedule()});
 frame.addEventListener('focusin',schedule);
 frame.addEventListener('focusout',()=>queueMicrotask(schedule));
 frame.addEventListener('pointerdown',e=>{
   lockClick=false;
   if(!e.isPrimary || e.button!==0)return;
   gesture={x:e.clientX,y:e.clientY,id:e.pointerId};
   schedule();
 });
 window.addEventListener('pointerup',e=>{
   if(gesture?.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   gesture=null;
   if(Math.abs(dx)>38 && Math.abs(dx)>1.25*Math.abs(dy)){
     lockClick=true;
     step(dx<0?1:-1);
     setTimeout(()=>lockClick=false,400);
   } else schedule();
 });
 window.addEventListener('pointercancel',()=>{gesture=null;schedule()});
 frame.addEventListener('click',e=>{if(lockClick)e.preventDefault()});
 document.addEventListener('visibilitychange',schedule);
 motion.addEventListener('change',()=>setPlayback(!motion.matches));
 new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.3;schedule()},{threshold:[0,.3]}).observe(frame);
 setPlayback(playing);
})();
