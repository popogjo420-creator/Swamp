// Animate the game's existing character portraits without extra 3D render passes.
(()=>{
 const $=id=>document.getElementById(id);
 function init(){
  const self=$('portrait'),peer=$('p2img');
  if(!self||!peer||self.closest('.msFace'))return;
  const style=document.createElement('style');
  style.textContent=`
  .msFace{position:relative;isolation:isolate;overflow:hidden;border-radius:15px;background:#0c192c;--rim:#ffcd62;box-shadow:0 0 0 2px #041121,0 4px 12px #020510a6}
  .pframe .msFace{width:100%;height:100%}
  #p2 .msFace{width:56px;height:56px;flex:none;--rim:#70f4da}
  .msFace::before,.msFace::after{content:"";pointer-events:none;position:absolute;inset:0;z-index:2;border-radius:inherit}
  .msFace::after{border:2px solid var(--rim);background:radial-gradient(ellipse at center,transparent 46%,#04112a66 110%);transition:border-color .25s}
  .msFace::before{background:linear-gradient(112deg,transparent 32%,#f5ffff06 43%,#fffce952 50%,transparent 57%);transform:translateX(-120%);animation:msSweep 7.4s ease-in-out infinite;z-index:3}
  #p2 .msFace::before{animation-delay:-3.2s}
  .msFace #portrait,#p2 .msFace #p2img{width:100%;height:100%;display:block;transform-origin:52% 70%;border:0;box-shadow:none;border-radius:0;animation:msBreathe 4.7s ease-in-out infinite}
  #p2 .msFace #p2img{animation-delay:-1.8s;animation-duration:5.4s}
  .msFace[data-mood=low]{--rim:#ff7d68}
  .msFace[data-mood=down]{--rim:#8b99b1;filter:grayscale(.76) brightness(.72)}
  .msFace[data-mood=low]::after{box-shadow:inset 0 0 12px #f4434388}
  .msFace[data-mood=down]::before{animation:none}
  .msFace[data-mood=down] #portrait,#p2 .msFace[data-mood=down] #p2img{animation-play-state:paused}
  #lv{z-index:3}
  #players .pl i.msMini,#mplist .ir .ic.msMini{display:grid;position:relative;place-items:center;flex:none;height:22px;width:22px;border-radius:50%;font:800 11px system-ui;color:#f8fffd;background:#162e43;box-shadow:0 0 0 1.5px var(--c,#7bffed);isolation:isolate}
  #players .pl:has(.msMini){padding:3px 9px 3px 5px;gap:8px}
  #mplist .ir .ic.msMini{width:38px;height:38px;font-size:17px}
  .msMini canvas,.msMini img{border-radius:50%;width:100%;height:100%;position:absolute;inset:0;object-fit:cover;animation:msNod 4.6s ease-in-out infinite;animation-delay:var(--lag)}
  .msMini::after{content:"";position:absolute;right:-1px;bottom:-1px;width:25%;aspect-ratio:1;border-radius:100%;background:#68ffbe;box-shadow:0 0 0 1.5px #0b1627}
  .msMini[data-mood=low]::after{background:#ff8056}
  .msMini[data-mood=down]::after{background:#94a4b0}
  .msMini[data-mood=down] img,.msMini[data-mood=down] canvas{filter:grayscale(1);animation:none}
  @keyframes msBreathe{0%,100%{transform:scale(1.06) translateY(1%)}45%{transform:scale(1.094) translateY(-1.2%) rotate(-1.4deg)}73%{transform:scale(1.075) rotate(.6deg)}}
  @keyframes msNod{0%,100%{transform:scale(.96)}50%{transform:scale(1) rotate(-3deg)}}
  @keyframes msSweep{0%,76%{transform:translateX(-110%)}95%,100%{transform:translateX(110%)}}
  @media(max-height:560px),(max-width:680px){#players .pl i.msMini{width:16px;height:16px}#p2 .msFace{width:42px;height:42px}}
  @media(prefers-reduced-motion:reduce){.msFace::before,.msFace #portrait,#p2 .msFace #p2img,.msMini img,.msMini canvas{animation:none!important}}
  `;
  document.head.append(style);
  function frame(el){
   const slot=document.createElement('div');slot.className='msFace';
   el.before(slot);slot.append(el);return slot;
  }
  const mine=frame(self),friend=frame(peer),motion=matchMedia('(prefers-reduced-motion:reduce)');
  function react(el,hp,max,lv,id){
   if(!Number.isFinite(hp)||!(max>0))return;
   const same=el._id===id;
   const loss=same&&hp<el._hp,up=same&&(lv>el._lv||(!el._hp&&hp>0));
   el._hp=hp;el._lv=lv;el._id=id;
   const mood=hp<=0?'down':hp/max<=.28?'low':'ok';
   if(el.dataset.mood!==mood)el.dataset.mood=mood;
   if((loss||up)&&!motion.matches&&el.animate){
    el._pulse?.cancel();
    el._pulse=el.animate(up?[{transform:'scale(1)'},{transform:'scale(1.09)',filter:'brightness(1.4)'},{transform:'scale(1)'}]:
     [{transform:'translateX(0)'},{transform:'translateX(-2px) rotate(-3deg)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:up?480:235,easing:'ease-out'});
   }
  }
  function roster(list,party){
   list.forEach((slot,i)=>{
    const p=party[i];if(!p)return;
    const src=p.portrait;
    const kind=i===0?'mine':src?.startsWith('data:image/')?src:'initial';
    if(slot._kind!==kind){
     slot._kind=kind;slot.classList.add('msMini');slot.setAttribute('aria-hidden','true');
     slot.style.setProperty('--lag',(-.83*i)+'s');
     slot.style.setProperty('--c',p.color||'#ffc953');
     slot.replaceChildren();
     if(kind==='mine'){
      const cv=document.createElement('canvas');cv.width=cv.height=80;slot.append(cv);
     }else if(kind==='initial')slot.textContent=Array.from(p.name||'?')[0].toUpperCase();
     else{const img=new Image();img.alt='';img.src=src;slot.append(img)}
    }
    if(!i)slot.firstChild.getContext('2d').drawImage(self,0,0,80,80);
    const s=p.st;if(s)react(slot,s.hp,s.hpm,s.lv,p.peer);
   });
  }
  function refresh(){
   if(document.hidden||typeof MP==='undefined'||typeof playerHP==='undefined'||typeof maxHP!=='function')return;
   const hp=playerHP,max=maxHP(),lv=level;
   react(mine,hp,max,lv,'me');
   if(!MP.on)return;
   const team=Object.values(MP.players),p=team.find(p=>p.st&&p.g);
   if(p)react(friend,p.st.hp,p.st.hpm,p.st.lv,p.peer);
   const party=[{peer:'me',st:{hp,hpm:max,lv}},...team];
   roster(document.querySelectorAll('#players .pl i'),party);
   if($('mpp')?.style.display==='flex')roster(document.querySelectorAll('#mplist .ir .ic'),party);
  }
  for(const id of ['players','mplist'])if($(id))new MutationObserver(refresh).observe($(id),{childList:true});
  setInterval(refresh,240);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
