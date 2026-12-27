// North-up, world-space chart. Terrain is cached once per generated world.
// Only live labels and markers need to be redrawn as a party explores.
window.SwampAtlas=(()=>{
 const map=document.getElementById('map'),g=map.getContext('2d');
 const base=document.createElement('canvas'),b=base.getContext('2d');
 const tau=2*Math.PI,tracks=new Map();
 let source=null,big=false,last=0,lastTrail=0;
 base.width=base.height=420;
 const css=document.createElement('style');
 css.textContent='#map{cursor:zoom-in;pointer-events:auto!important;touch-action:manipulation}#map.full-chart{width:min(78vh,92vw,650px)!important;height:min(78vh,92vw,650px)!important;left:50%!important;top:50%!important;right:auto!important;transform:translate(-50%,-50%)!important;cursor:zoom-out;z-index:42;box-shadow:0 0 0 100vmax #03132296,0 12px 70px #000a!important}';
 document.head.appendChild(css);
 function toggle(){
  big=!big;map.classList.toggle('full-chart',big);
  map.setAttribute('aria-expanded',String(big));
  map.title=big?'Close map (M)':'Enlarge map (M)';
  last=0;
 }
 map.title='Enlarge map (M)';map.tabIndex=0;map.setAttribute('role','button');
 map.setAttribute('aria-label','Live party map');map.setAttribute('aria-expanded','false');
 map.addEventListener('pointerdown',e=>e.stopPropagation());
 map.addEventListener('click',e=>{e.stopPropagation();toggle();map.blur()});
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)||!source)return;
  if((e.code==='KeyM' && !Object.values(BINDS).some(keys=>keys?.includes('k:m')))||
     (e.key==='Escape'&&big)||(e.key==='Enter'&&e.target===map)){
   if(!big&&(paused||uiBlock()||introOpen||window.W3?.cine))return;
   e.preventDefault();e.stopImmediatePropagation();toggle();
  }
 },true);
 function circle(ctx,x,y,r,fill,stroke,w=1){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
 }
 function rebuild(id){
  source=mapBase;tracks.clear();
  const land=id!==3&&world.children.find(o=>o.geometry?.parameters?.width===MAPSIZE&&o.geometry.attributes.color);
  const res=420;
  if(land){
   const geo=land.geometry,n=geo.parameters.widthSegments,arr=geo.attributes.position.array;
   const sample=(x,z)=>arr[(z*(n+1)+x)*3+1];
   const im=b.createImageData(res,res);
   for(let j=0;j<res;j++)for(let i=0;i<res;i++){
    const x=i*n/res,z=j*n/res,a=x|0,c=z|0,u=x-a,v=z-c;
    const y=sample(a,c),dx=sample(a+1,c)-y,dz=sample(a,c+1)-y;
    const h=y+dx*u+dz*v+(sample(a+1,c+1)-y-dx-dz)*u*v;
    const depth=WL-h, high=Math.max(0,Math.min(1,h/36));
    const slope=Math.max(-17,Math.min(25,(dx+dz)*8));
    const k=(j*res+i)*4,d=im.data;
    const line=Math.abs(h/6-Math.round(h/6))<.035&&h>6?11:0;
    const light=depth>0?Math.max(-23,19-16*depth):slope-line+high*68+Math.max(0,1.3+depth)*14;
    const color=id===1?(depth>0?[19,107,149]:[28,74,60]):(depth>0?[255,94,31]:[71,40,52]);
    d[k]=color[0]+light;d[k+1]=color[1]+light;d[k+2]=color[2]+light*.85;d[k+3]=255;
   }
   b.putImageData(im,0,0);
   if(id===1){b.save();b.scale(3,3);KEEP.mapDraw(b);b.restore()}
  }else{
   const tmp=document.createElement('canvas');tmp.width=tmp.height=140;tmp.getContext('2d').putImageData(source,0,0);
   b.drawImage(tmp,0,0,res,res);
  }
  b.strokeStyle='#cce1df20';b.lineWidth=1;
  for(let i=1;i<8;i++){const x=i*res/8;b.beginPath();b.moveTo(x,0);b.lineTo(x,res);b.moveTo(0,x);b.lineTo(res,x);b.stroke()}
  const shade=b.createRadialGradient(210,210,125,210,210,267);
  shade.addColorStop(0,'#020e1b00');shade.addColorStop(1,'#020e1ba6');b.fillStyle=shade;b.fillRect(0,0,res,res);
 }
 function draw(){
  const now=performance.now();
  if(!mapBase||!hero||now-last<32)return;
  last=now;
  const id=window.W3?.on?3:L2.on?2:1;
  if(mapBase!==source)rebuild(id);
  if(big&&(paused||uiBlock()||window.W3?.cine))toggle();
  const canvasSize=big?1080:336;
  if(map.width!==canvasSize)map.width=map.height=canvasSize;
  const size=big?490:140,scale=size/MAPSIZE,half=size/2;
  const at=v=>half+v*scale;
  g.save();g.scale(canvasSize/size,canvasSize/size);
  g.drawImage(base,0,0,size,size);
  g.lineJoin='round';g.lineCap='round';
  function icon(p,color,r){
   if(!Number.isFinite(p.x+p.z))return;
   const x=at(p.x),y=at(p.z);
   g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=color;g.strokeStyle='#131627';g.lineWidth=1;
   g.fillRect(-r,-r,2*r,2*r);g.strokeRect(-r,-r,2*r,2*r);g.restore();
  }
  if(id===1)for(const c of chests)if(!c.opened)icon(c,'#ffda65',big?4:2.25);
  if(id===2){
   for(const c of L2.jaws||[])if(!c.open)icon(c,'#ffda65',big?4:2.25);
   for(const p of L2.parts||[])if(!p.got){
    icon(p,'#74f3ff',big?6:3.6);circle(g,at(p.x),at(p.z),1.4,'#172644');
   }
  }
  if(boss&&boss.hp>0&&Number.isFinite(boss.x+boss.z)){
   icon(boss,'#ff5350',big?7:4);circle(g,at(boss.x),at(boss.z),2,'#fff4d5');
  }
  g.textAlign='center';g.textBaseline='middle';
  const drawTrail=now-lastTrail>160;
  if(drawTrail)lastTrail=now;
  const taken=[],positions=[{x:at(heroPos.x),y:at(heroPos.z)}];
  function marker(key,p,yaw,tint,label,me,face){
   if(!p||!Number.isFinite(p.x+p.z))return;
   const ax=at(p.x),ay=at(p.z),r=big?12:me?4.3:3.7;
   let x=ax,y=ay;
   if(!me){
    const gap=big?33:12;
    for(let i=0;i<24&&positions.some(q=>Math.hypot(x-q.x,y-q.y)<gap-1);i++){
     const a=i*2.4-.55,d=gap*(1+Math.floor(i/8));
     x=Math.max(r,Math.min(size-r,ax+Math.cos(a)*d));
     y=Math.max(r,Math.min(size-r,ay+Math.sin(a)*d));
    }
    positions.push({x,y});
    if(x!==ax||y!==ay){
     g.beginPath();g.moveTo(ax,ay);g.lineTo(x,y);g.strokeStyle=tint;g.lineWidth=1.5;g.stroke();
     circle(g,ax,ay,2,tint);
    }
   }
   let hist=tracks.get(key);if(!hist){hist=[];tracks.set(key,hist)}
   if(drawTrail){
    if(hist.length&&Math.hypot(hist[0].x-p.x,hist[0].z-p.z)>MAPSIZE*.1)hist.length=0;
    hist.unshift({x:p.x,z:p.z});if(hist.length>15)hist.pop();
   }
   for(let i=hist.length-1;i>=0;i--){
    g.globalAlpha=.62*(1-i/15);circle(g,at(hist[i].x),at(hist[i].z),r*.48,tint);
   }
   g.globalAlpha=1;
   g.save();g.translate(x,y);g.rotate(-(yaw||0));
   if(me){
    g.beginPath();g.moveTo(0,0);g.arc(0,0,r*5.5,1.04,2.1);g.closePath();g.fillStyle='#fffde044';g.fill();
   }
   const phase=(now%1750)/1750;g.globalAlpha=.74*(1-phase);
   circle(g,0,0,r*(1.5+phase*1.1),null,tint,1.25);g.globalAlpha=1;
   g.beginPath();g.moveTo(-r*.8,r*.62);g.lineTo(0,r*2.36);g.lineTo(r*.8,r*.62);g.closePath();
   g.fillStyle=tint;g.fill();g.strokeStyle='#071628';g.lineWidth=1;g.stroke();
   circle(g,0,0,r+1.45,'#071628');circle(g,0,0,r,tint,'#fff9dc',1);
   if(me)circle(g,0,0,r*.41,'#0a3844');
   g.restore();
   if(big){
    g.font='bold 13px Segoe UI, sans-serif';const w=g.measureText(label).width+12;
    const tx=Math.min(size-w/2-5,Math.max(w/2+5,x));
    let ty=y>size-65||!me&&y>38?y-31:y+31;
    for(let i=0;i<9&&taken.some(a=>Math.abs(a.y-ty)<20&&Math.abs(a.x-tx)<(w+a.w)/2);i++)ty+=y>half?-21:21;
    taken.push({x:tx,y:ty,w});g.fillStyle='#08182bee';g.fillRect(tx-w/2,ty-9,w,18);
    g.fillStyle=tint;g.fillText(label,tx,ty);
    if(face&&(face.naturalWidth||face.tagName==='CANVAS')){
     g.save();g.beginPath();g.arc(x,y,r-1.7,0,tau);g.clip();
     g.fillStyle='#071628';g.fillRect(x-r,y-r,2*r,2*r);
     g.drawImage(face,x-r,y-r,2*r,2*r);g.restore();
    }
   }
  }
  for(const key of tracks.keys())if(key!=='@'&&!MP.players[key])tracks.delete(key);
  for(const [key,peer] of Object.entries(MP.players)){
   if(!peer.st||peer.st.out)continue;
   const p=peer.cur||peer.st;
   marker(key,p,p.yaw,peer.color||'#ffb9fc',peer.name||'Ally',false,big&&Object.keys(MP.players).length===1&&document.getElementById('p2img'));
  }
  marker('@',heroPos,camYaw+Math.PI,'#5effed','YOU',true,big&&document.getElementById('portrait'));
  const cx=big?25:13,cy=cx;
  circle(g,cx,cy,big?14:8,'#04101de8','#efd19c99',.7);
  g.fillStyle='#fff3c6';g.font='bold '+(big?16:10)+'px Segoe UI';g.fillText('N',cx,cy);
  if(big){
   g.fillStyle='#071527ed';g.fillRect(0,size-31,size,31);g.font='bold 13px Segoe UI';
   g.fillStyle='#fff3d7';g.fillText(['','MISTY SWAMP','LAVA WORLD','THE ABYSS'][id],88,size-16);
   if(id!==3){g.fillStyle='#ffda65';g.fillText('◆ Chest',186,size-16)}
   if(id===2){g.fillStyle='#74f3ff';g.fillText('◆ Part',248,size-16)}
   if(id!==2||boss?.hp>0){g.fillStyle='#ff827b';g.fillText('◆ Boss',id===2?303:256,size-16)}
   g.fillStyle='#c6e3ec';g.fillText('M  /  Tap to close',409,size-16);
  }
  g.restore();
 }
 return {draw};
})();
