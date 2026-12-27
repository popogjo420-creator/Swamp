// Combat rendering only. Never touches gameplay, the room protocol, or the game's RNG.
window.Astra=(()=>{
 const T=THREE, group=new T.Group(), clock=()=>performance.now()*.001;
 const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,clamp=x=>Math.max(0,Math.min(1,x));
 const V=T.Vector3, up=new V(0,1,0), east=new V(1,0,0), south=new V(0,0,1);
 const normal=new V(),ax=new V(),ay=new V(),end=new V(),temp=new V(),tint=new T.Color();
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const additive={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide};
 const time={value:0};
 group.name='Astra | combat & air';
 // Each dynamic attribute occupies a single vec4. Only the active prefix is uploaded.
 function batch(name,N,steps,names,vertex,fragment){
  const geo=new T.InstancedBufferGeometry(),pts=[],inds=[];
  for(let i=0;i<=steps;i++){
   pts.push(i/steps,-1,0,i/steps,1,0);
   const j=i*2;if(i<steps)inds.push(j,j+2,j+1,j+1,j+2,j+3);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(inds);
  const attributes=names.map(n=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);
   geo.setAttribute(n,a);return a;
  });
  const mat=new T.ShaderMaterial({...additive,uniforms:{uAstra:time},
   vertexShader:names.map(n=>'attribute vec4 '+n+';').join('')+vertex,fragmentShader:fragment});
  const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.layers.set(1);mesh.frustumCulled=false;
  mesh.renderOrder=6;mesh.visible=false;group.add(mesh);
  return {data:attributes.map(a=>a.array),capacity:N,n:0,
   flush(){const n=this.n;mesh.visible=n>0;geo.instanceCount=n;
    if(n)for(const a of attributes){a.updateRange.count=n*4;a.needsUpdate=true}
    this.n=0;
   }};
 }
 // Camera-facing, world-sized ribbons and flares share one draw. Soft edges add
 // a glow on hardware where post-processing is off. The core stays narrow.
 const ribbons=batch('Comets',1536,1,['aFrom','aTo','aTint'],`
 varying vec4 vColor;varying vec3 vUV;
 void main(){
  vec3 a=(modelViewMatrix*vec4(aFrom.xyz,1.)).xyz;
  vec3 b=(modelViewMatrix*vec4(aTo.xyz,1.)).xyz;
  float u=position.x;
  vec3 p=mix(a,b,u);
  if(aTint.w<0.){
   p.xy+=vec2(u*2.-1.,position.y)*aFrom.w;
  }else{
   vec2 d=b.xy-a.xy;
   vec2 side=vec2(-d.y,d.x)*inversesqrt(max(dot(d,d),.000001));
   float size=mix(aFrom.w,aTo.w,u);
   p.xy+=side*position.y*size;
  }
  vUV=vec3(2.*u-1.,position.y,aTint.w);
  vColor=vec4(aTint.rgb,smoothstep(.25,1.35,-p.z));
  gl_Position=projectionMatrix*vec4(p,1.);
 }`,`
 varying vec4 vColor;varying vec3 vUV;
 void main(){
  vec2 p=abs(vUV.xy);float d=p.y*p.y;
  float k;
  if(vUV.z<0.){
   float r2=dot(p,p);
   float halo=exp(-r2*5.5)*.30;
   float core=exp(-r2*43.)*.74;
   float star=exp(-min(p.x,p.y)*31.-max(p.x,p.y)*3.9);
   k=halo+core+max(0.,-vUV.z-1.)*star;
  }else{
   k=.28*exp(-4.6*d)+.86*exp(-52.*d);
   if(vUV.z>0.)k*=max(0.,1.-p.x*p.x);
  }
  gl_FragColor=vec4(vColor.rgb,k*vColor.a);
 }`);
 const [from,to,ink]=ribbons.data;
 function stroke(x,y,z,u,v,w,r0,r1,color,light,shape=0){
  if(light<.009||ribbons.n===ribbons.capacity||!Number.isFinite(x+y+z+u+v+w+r0+r1+light))return;
  const i=ribbons.n++*4;tint.setHex(color);
  from[i]=x;from[i+1]=y;from[i+2]=z;from[i+3]=r0;
  to[i]=u;to[i+1]=v;to[i+2]=w;to[i+3]=r1;
  ink[i]=tint.r*light;ink[i+1]=tint.g*light;ink[i+2]=tint.b*light;ink[i+3]=shape;
 }
 function flare(x,y,z,r,c,intensity,star=0){stroke(x,y,z,x,y,z,r,r,c,intensity,-1-star)}
 // Oriented arcs are true geometry, with independent radial profiles for
 // blades, shock fronts and segmented bands. All rings share one buffer.
 const arcs=batch('Resonance',96,80,['aCenter','aU','aV','aLight'],`
 varying vec3 vLight;varying vec4 vUV;
 void main(){
  float u=position.x;
  float a=aU.w+aV.w*u;
  vec3 d=cos(a)*aU.xyz+sin(a)*aV.xyz;
  float cut=aLight.w==1.?sin(u*3.14159265):1.;
  vec3 p=aCenter.xyz+d*(1.+aCenter.w*position.y*cut);
  vec4 view=modelViewMatrix*vec4(p,1.);
  vLight=aLight.xyz*smoothstep(.45,1.6,-view.z);
  vUV=vec4(u,position.y,a,aLight.w);gl_Position=projectionMatrix*view;
 }`,`
 uniform float uAstra;varying vec3 vLight;varying vec4 vUV;
 void main(){
  float v=vUV.y,u=vUV.x,a=vUV.z,t=uAstra;
  float e=exp(-6.*v*v),edge=exp(-95.*v*v);
  float k=.32*e+.72*edge;
  if(vUV.w==1.){
   float s=sin(3.14159265*u);
   k=(k+.23*exp(-55.*(v+.46)*(v+.46)))*s;
  }else if(vUV.w==2.){
   float facets=abs(fract(a*3.81971863-t*.71)-.5)*2.;
   float ticks=1.-smoothstep(.04,.27,abs(facets-abs(v)*1.5));
   k=(.38+.62*smoothstep(.2,.7,facets))*k+.48*e*ticks;
  }else if(vUV.w==3.){
   float filament=sin(22.*a+t*4.)*.25+sin(34.*a-t*5.)*.085;
   k=k*.66+.5*exp(-52.*(v-filament)*(v-filament));
  }
  gl_FragColor=vec4(vLight,k);
 }`);
 const [centers,us,vs,lights]=arcs.data;
 function arc(x,y,z,U,V,r,width,c,brightness,mode=0,start=0,len=TAU){
  if(arcs.n===arcs.capacity||brightness<.008||r<.01||!Number.isFinite(x+y+z+r+brightness+start))return;
  const i=arcs.n++*4;tint.setHex(c);
  centers[i]=x;centers[i+1]=y;centers[i+2]=z;centers[i+3]=width;
  us[i]=U.x*r;us[i+1]=U.y*r;us[i+2]=U.z*r;us[i+3]=start;
  vs[i]=V.x*r;vs[i+1]=V.y*r;vs[i+2]=V.z*r;vs[i+3]=len;
  lights[i]=tint.r*brightness;lights[i+1]=tint.g*brightness;lights[i+2]=tint.b*brightness;lights[i+3]=mode;
 }
 function basis(dx,dy,dz){
  normal.set(dx,dy,dz).normalize();
  ax.crossVectors(normal,Math.abs(normal.y)>.985?east:up).normalize();
  ay.crossVectors(ax,normal);
 }
 const small=()=>typeof SET!=='undefined'&&(SET.quality==='low'||(SET.quality==='auto'&&typeof autoLevel!=='undefined'&&autoLevel==='low'));
 let low=false,world=0;
 // Fixed-size histories bound the work even in a full room firing continuously.
 const pool=n=>Array.from({length:n},()=>({life:0}));
 const impacts=pool(52),cuts=pool(16),trails=pool(512);
 let nextImpact=0,nextCut=0,nextTrail=0;
 let previous=new WeakMap(),avatars=new WeakMap();
 const lightP={value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]};
 const lightC={value:[new V(),new V(),new V()]};
 const weights=[0,0,0];
 function bounce(x,y,z,r,c,power){
  let i=weights[0]<weights[1]?0:1;if(weights[2]<weights[i])i=2;
  if(power<=weights[i])return;
  weights[i]=power;lightP.value[i].set(x,y,z,1/(r*r));tint.setHex(c);
  lightC.value[i].set(tint.r,tint.g,tint.b).multiplyScalar(power);
 }
 function hit(x,y,z,color,r){
  if(!(r>0)||!Number.isFinite(x+y+z+r))return;
  const t=clock();
  // A rocket also emits six hitSpark events at its center. Keep just the largest.
  for(let i=0;i<8;i++){
   const q=impacts[(nextImpact+impacts.length-1-i)%impacts.length];
   if(!q.life||t-q.t>.028)continue;
   if(Math.abs(x-q.x)+Math.abs(y-q.y)+Math.abs(z-q.z)<.26){
    if(r>q.r){q.r=Math.min(62,r);q.c=color;q.life=r>4 ? .62:.34}
    return;
   }
  }
  const f=impacts[nextImpact++%impacts.length];
  f.x=x;f.y=y;f.z=z;f.t=t;f.life=r>4 ? .62:.34;f.c=color;f.r=Math.min(62,r);f.seed=nextImpact*2.39996;
 }
 function cut(p,yaw,w){
  if(!p||!Number.isFinite(p.x+p.y+p.z+yaw))return;
  const f=cuts[nextCut++%cuts.length];
  const s=typeof sizeMul==='function'?Math.min(2.4,sizeMul()):1;
  f.x=p.x;f.y=p.y+1.75*s;f.z=p.z;f.yaw=yaw;f.sound=w==='boombox';f.t=clock();f.life=f.sound ? .39:.245;f.s=s;
 }
 function slash(x,y,z,yaw,r,k,c,tilt){
  const angle=1.98*k-2.03;
  ax.set(sin(yaw),0,cos(yaw));ay.set(cos(yaw)*cos(tilt),sin(tilt),-sin(yaw)*cos(tilt));
  const strength=sin(PI*k)**.65;
  arc(x,y,z,ax,ay,r,.29,c,strength*1.42,1,angle,1.96);
  arc(x,y+.095*r,z,ax,ay,r*.80,.114,c,strength*.84,1,angle-.33,1.88);
  const a=angle+1.62;
  flare(x+(ax.x*cos(a)+ay.x*sin(a))*r,y+ay.y*sin(a)*r,z+(ax.z*cos(a)+ay.z*sin(a))*r,r*.32,c,strength*.86,1);
 }
 function bursts(t,cam){
  for(const f of cuts)if(f.life){
   const k=clamp((t-f.t)/f.life);if(k>=1){f.life=0;continue}
   const {x,y,z,yaw,s}=f;
   if(f.sound){
    ax.set(cos(yaw),0,-sin(yaw));
    arc(x+sin(yaw)*1.3,y,z+cos(yaw)*1.3,ax,up,(.4+1.6*k)*s,.28,0xff5ae3,1-k,2);
   }else slash(x,y,z,yaw,s*(1.85+.72*k),k,0x76fff0,.42);
  }
  for(const f of impacts)if(f.life){
   const k=clamp((t-f.t)/f.life);if(k>=1){f.life=0;continue}
   const {x,y,z,c,r}=f,h=1-k,big=r>4,q=1-h*h*h;
   const d=cam.position.distanceToSquared(temp.set(x,y,z));
   if(d>(120+18*r)**2)continue;
   const s=clamp(d/(r*r*.38+.01))*(reduced ? .54:1);
   const shine=s*h*h;
   flare(x,y,z,r*(.38+q*.37),c,shine*1.4,1.3);
   bounce(x,y,z,Math.max(4.5,r*1.35),c,shine*.75);
   if(big){
    // The burst plane faces the impact, away from the ground warnings.
    basis(x-cam.position.x,y-cam.position.y,z-cam.position.z);
    arc(x,y,z,ax,ay,r*(.11+.58*q),.13,c,shine*.83,3);
    if(!low)arc(x,y,z,ax,ay,r*(.1+.74*q),.075,c,shine*.64,2);
   }
   const n=low||reduced?7:big?24:13;
   for(let i=0;i<n;i++){
    const a=i*2.39996+f.seed,sy=sin(i*3.7+f.seed),fwd=r*(.71+.28*sin(i*8.35)),rad=fwd*(1-.43*sy*sy);
    const dx=cos(a)*rad,dz=sin(a)*rad,dy=fwd*(sy+.2);
    const m=1-h*h,tail=Math.max(0,m-.31*h),drop=r*.52*k*k;
    const w=r*(.024+.024*h);
    stroke(x+dx*tail,y+dy*tail-drop,z+dz*tail,x+dx*m,y+dy*m-drop,z+dz*m,w*.6,w,i%3?c:0xffe4a1,h*s,1);
    if(i%3===0&&!low)flare(x+dx*m,y+dy*m-drop,z+dz*m,w*1.8,c,h*s,1.3);
   }
  }
 }
 function segment(x,y,z,u,v,w,c,r,t,life){
  const f=trails[nextTrail++%trails.length];
  f.x=x;f.y=y;f.z=z;f.u=u;f.v=v;f.w=w;f.c=c;f.r=r;f.t=t;f.life=life;
 }
 function trace(o,p,t,c,r,kind=0){
  if(!p||!Number.isFinite(p.x+p.y+p.z))return;
  const {x,y,z}=p;let f=previous.get(o);
  if(!f){f={x,y,z,t,spin:0};previous.set(o,f)}
  const dx=x-f.x,dy=y-f.y,dz=z-f.z,d2=dx*dx+dy*dy+dz*dz;
  if(t-f.t<.32&&d2>.00001&&d2<3600){
   segment(f.x,f.y,f.z,x,y,z,c,r,t,kind===1 ? .21:kind===2 ? .18:.105);
   if(kind&&d2>.003){
    basis(dx,dy,dz);
    const theta=f.spin+Math.min(1.4,(t-f.t)*26);
    const w=r*1.55;
    if(!low)for(let i=-1;i<=1;i+=2){
     const a=cos(f.spin)*w*i,b=sin(f.spin)*w*i,j=cos(theta)*w*i,k=sin(theta)*w*i;
     segment(f.x+a*ax.x+b*ay.x,f.y+a*ax.y+b*ay.y,f.z+a*ax.z+b*ay.z,
      x+j*ax.x+k*ay.x,y+j*ax.y+k*ay.y,z+j*ax.z+k*ay.z,kind===1?0xffcd78:0xb4f6ff,r*.295,t,.134);
    }
    f.spin=theta;
    if(kind===2)arc(x,y,z,ax,ay,r*2.2,.26,c,.8,2);
   }
  }
  f.x=x;f.y=y;f.z=z;f.t=t;
  flare(x,y,z,r*3.6,c,.82,.6);if(kind)flare(x,y,z,r*1.1,0xfff4b6,.83);
 }
 function streaks(t){
  for(let i=0;i<trails.length;i++){
   const f=trails[(nextTrail+trails.length-1-i)%trails.length];
   if(!f.life||t-f.t>.24)break;
   const h=1-(t-f.t)/f.life;
   if(h>0)stroke(f.x,f.y,f.z,f.u,f.v,f.w,f.r*h*.94,f.r*h,f.c,h*.86);
  }
 }
 function projectileFX(t,shots,lava,peer,waves,cigs,duel){
  for(const o of shots||[])trace(o,o.m?.position,t,0x58ffc7,.24+.18*(o.c||0),2);
  for(const o of lava.bullets||[]){
   const c=o.fire?0x4dceff:o.p2?0xae81ff:o.spin==='bone'?0xecffa2:o.spin?0xffb734:0xffce72;
   trace(o,o.m?.position,t,c,o.fire ? .23:o.p2||o.spin ? .14:.078,o.fire?2:0);
  }
  for(const o of lava.rockets||[])trace(o,o.g?.position,t,0xff7131,.42,1);
  for(const o of lava.rocksG||[])trace(o,o.g?.position,t,0xff6d29,1.24,1);
  for(const o of peer.bolts||[])trace(o,o.g?.position,t,0xc08aff,.14,2);
  for(const o of cigs||[])trace(o,o.m?.position,t,0xff684a,.12);
  if(lava.pickFly)trace(lava.pickFly,lava.pickFly.g?.position,t,0x79ffe8,.225,2);
  if(typeof MPFX!=='undefined')for(const o of MPFX.picks||[])trace(o,o.g?.position,t,0x79ffe8,.225,2);
  for(const o of waves||[]){
   const p=o.g?.position;if(!p)continue;
   const k=clamp(o.d/14),r=1+k*2.2;
   ax.set(o.fz,0,-o.fx);
   arc(p.x,p.y,p.z,ax,up,r*2.51,.1,0x5bfafa,.75*(1-k),2,-.16,PI+.32);
   for(let i=-1;i<=1;i+=2){
    const x=p.x+ax.x*r*1.84,z=p.z+ax.z*r*1.84;
    stroke(x,p.y,z,x-o.fx*3,p.y+.32,z-o.fz*3,.28,.01,0xfa62ee,1-k,1);
   }
  }
  for(const o of duel?.proj||[])trace(o,o.m?.position,t,o.barrage?0xffcd43:o.big?0xff5a94:0x60ebff,o.big ? .73:.28,o.big||o.barrage?2:0);
 }
 function beam(g,len,r,c,t){
  if(!g?.visible||!g.parent||!(len>0))return;
  const {x,y,z}=g.position;normal.set(0,0,1).applyQuaternion(g.quaternion);
  end.copy(g.position).addScaledVector(normal,len);
  stroke(x,y,z,end.x,end.y,end.z,r*.35,r*.48,c,.77);
  ax.set(1,0,0).applyQuaternion(g.quaternion);ay.set(0,1,0).applyQuaternion(g.quaternion);
  flare(x,y,z,r*3,c,.87,1);
  for(let i=0;i<5;i++){
   const f=(i+t*3.5)%5*.2;
   temp.copy(g.position).addScaledVector(normal,len*f);
   arc(temp.x,temp.y,temp.z,ax,ay,r*(1+.36*f),.165,c,sin(f*PI)*.69,2);
  }
  flare(end.x,end.y,end.z,r*2,c,.65);
 }
 function titanFX(t,lava,realm){
  const g= lava.golem?.beam;if(g)beam(g.g,g.len,2.6,0xff6e2b,t);
  if(!realm)return;
  for(const m of realm.MX?.list||[]){
   if(m.beam)beam(m.beam,m.beam.scale.z,m.ball?9:3,m.ball?0x4898ff:0xb47bff,t);
   for(const r of m.rocks||[])if(r?.rock?.visible&&!r.hit)trace(r,r.rock.position,t,0xff883b,2.1,1);
   if(m.coin?.visible&&!m.top){
    const {x,y,z}=m.coin.position;
    ax.set(0,0,1).applyQuaternion(m.coin.quaternion);
    arc(x,y,z,ax,up,17.1,.065,0xffc257,.86,2);
   }
  }
  for(const o of realm.B?.waves||[]){
   if(!o.m?.visible)continue;
   const p=o.m.position,r=o.m.scale.x;
   arc(p.x,p.y,p.z,east,south,r,Math.min(.24,1.65/r),o.m.material.color.getHex(),o.m.material.opacity*.86,3);
  }
 }
 function dodge(owner,p,age,t,perfect){
  if(age<0||age>.38||!p)return;
  let f=avatars.get(owner);
  if(!f){f={x:p.x,y:p.y,z:p.z,t};avatars.set(owner,f)}
  const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),c=perfect?0xffda75:0x67f3ff;
  if(t-f.t<.22&&d>.015&&d<12){
   for(let i=-1;i<=1;i+=2){
    const x=dz/d*.52*i,z=-dx/d*.52*i,h=1.1+.3*i;
    segment(f.x+x,f.y+h,f.z+z,p.x+x,p.y+h,p.z+z,c,.24,t,.18);
   }
   if(!low){
    ax.set(dz/d,0,-dx/d);
    arc(p.x,p.y+1,p.z,ax,up,1.14,.11,c,.39,2);
   }
  }
  f.x=p.x;f.y=p.y;f.z=p.z;f.t=t;
 }
 // Read animation timestamps only. A network snapshot and a local attack produce
 // the same effect, without broadcasting particles or changing ability cooldowns.
 // Accent geometry follows equipped weapon transforms, including a friend's
 // loadout. Hidden character variants never leave floating glints behind.
 const dressed=new WeakSet(),tip=new V(),base=new V();
 function dress(g){
  if(dressed.has(g))return;
  dressed.add(g);
  g.traverse(o=>{
   const m=o.material;
   if(!m||m.transparent||m.side===T.BackSide||!m.color)return;
   switch(m.color.getHex()){
    case 0xd9a425:
     if(m.isMeshPhongMaterial){m.shininess=78;m.specular.setHex(0xffedb2);m.emissive.setHex(0x200e02)}
     break;
    case 0x2b2b30:
     if(m.isMeshStandardMaterial){m.color.setHex(0x29384a);m.roughness=.31;m.metalness=.79}
     break;
    case 0x8a4f24:
     if(m.isMeshStandardMaterial){m.color.setHex(0xab582a);m.roughness=.43}
     break;
    case 0x3aa346:
     if(m.isMeshPhongMaterial){m.color.setHex(0x29ad6e);m.shininess=72;m.specular.setHex(0xa0ffdf)}
     break;
    case 0xf0506e:
     if(m.isMeshPhongMaterial){m.shininess=85;m.emissive.setHex(0x390512)}
     break;
   }
  });
 }
 function gear(api,now,charge,shotAge){
  if(!api)return;
  const g=api.BB?.visible?api.BB:api.LN?.visible?api.LN:api.AK?.visible?api.AK:null;
  if(!g)return;
  for(let n=g;n;n=n.parent)if(!n.visible)return;
  dress(g);
  const rifle=g===api.AK;
  if(rifle&&!(shotAge>=0&&shotAge<.082))return;
  g.updateWorldMatrix(true,false);
  const M=g.matrixWorld,s=tip.setFromMatrixColumn(M,0).length();
  if(s<.01)return;
  ax.setFromMatrixColumn(M,0).normalize();ay.setFromMatrixColumn(M,1).normalize();
  if(g===api.BB){
   const beat=Math.max(0,sin(now*8.4))**6;
   for(let i=-1;i<=1;i+=2){
    tip.set(.72*i,-.05,.395).applyMatrix4(M);
    arc(tip.x,tip.y,tip.z,ax,ay,s*(.27+beat*.058),.14,i<0?0xff748b:0x5affed,.48+beat*.63,2);
    flare(tip.x,tip.y,tip.z,s*.25,0xffc75a,.35+.6*beat);
   }
   if(!low)for(let i=-3;i<=3;i++){
    base.set(i*.063,.115,.349).applyMatrix4(M);
    tip.set(i*.063,.157+.134*Math.abs(sin(now*8.4+i*1.41)),.349).applyMatrix4(M);
    stroke(base.x,base.y,base.z,tip.x,tip.y,tip.z,.032*s,.032*s,i%2?0xffb634:0x7affdc,.88);
   }
  }else if(rifle){
   if(!g.userData.muzzle)return;
   base.copy(g.userData.muzzle).applyMatrix4(M);
   const k=1-shotAge/.082;
   flare(base.x,base.y,base.z,.69*s,0xffcb71,k*.91,1.2);
   for(let i=0;i<4;i++){
    const a=i*PI*.5+now*3;
    tip.copy(g.userData.muzzle);tip.z+=.21+.68*k;
    tip.x+=.18*cos(a);tip.y+=.18*sin(a);tip.applyMatrix4(M);
    stroke(base.x,base.y,base.z,tip.x,tip.y,tip.z,.15*s,.008*s,0xff9a38,k);
   }
  }else{
   tip.set(0,.5,.57).applyMatrix4(M);
   flare(tip.x,tip.y,tip.z,s*.18,0x60ebff,.56,.7);
   tip.set(0,0,2.024).applyMatrix4(M);
   arc(tip.x,tip.y,tip.z,ax,ay,.461*s,.092,0x64ffd5,.39+charge*.86,2);
   if(charge>.03){
    flare(tip.x,tip.y,tip.z,s*.92,0xff477c,charge,.44);
    arc(tip.x,tip.y,tip.z,ax,ay,s*(.7-.33*charge),.102,0xffdf86,charge,3);
   }
  }
 }
 function characters(t,cam,duel){
  if(typeof clk==='undefined')return;
  const now=clk.elapsedTime;
  if(typeof hero!=='undefined'&&hero?.visible){
   const h=hero.position;
   const keys=duel?.on?duel:typeof KBM!=='undefined'?KBM:null;
   if(keys){
    if(!duel?.on&&typeof charApi!=="undefined")gear(charApi,now,keys.chargeOn?clamp(keys.charge||0):0,typeof L2!=="undefined"?now-L2.lastShot:Infinity);
    dodge(hero,h,now-keys.dodgeT,t,now-keys.perfectT<.4);
    if(keys.chargeOn&&keys.charge>.05){
     const c=clamp(keys.charge);
     arc(h.x,h.y+.22,h.z,east,south,1.22-.44*c,.14,duel?.on?0xff6ba1:0x64ffb7,c*.71,2);
    }
   }
  }
  if(typeof MP!=='undefined'&&MP.on)for(const k in MP.players){
   const p=MP.players[k];if(!low&&!duel?.on&&p?.g?.visible&&p.g.position.distanceToSquared(cam.position)<1600)gear(p.api,now,0,Infinity);
   if(p?.g?.visible&&p.rollT!=null)dodge(p,p.g.position,now-p.rollT,t,false);
  }
  if(typeof enemies!=='undefined')for(const e of enemies){
   if(!e||!e.g||!e.g.visible||e.hp<=0||e.kind==='toast')continue;
   const age=now-e.swing;
   if(!(age>.19&&age<.68)||e.g.position.distanceToSquared(cam.position)>6400)continue;
   const delay=e.kind==='zombie' ? .34:e.kind ? .21:.27,k=(age-delay)/.34;
   if(k>0&&k<1)slash(e.x,e.g.position.y+1.78*(e.sz||1),e.z,e.a,Math.min(4,e.reach||3)*.85,k,0xff6c41,-.37);
  }
 }
 // Camera-relative pollen, cinders and crystalline dust, wrapped at the edge of the field.
 const geo=new T.BufferGeometry(),points=new Float32Array(900*3);
 for(let i=0;i<points.length;i++)points[i]=((i*137.03651+Math.sin(i*17)*81)%100+100)%100;
 geo.setAttribute('position',new T.BufferAttribute(points,3));
 const dust=new T.Points(geo,new T.ShaderMaterial({...additive,uniforms:{time:{value:0},realm:{value:1}},
 vertexShader:`uniform float time,realm;varying float lum;
 void main(){
 float seed=position.x;float speed=realm==2.?2.5:.38;
 vec3 p=mod(position+vec3(sin(time*.6+seed)*1.7,time*speed,cos(seed+time*.4))-cameraPosition+50.,100.)-50.;
 float dist=length(p);lum=(1.-smoothstep(24.,49.,dist))*smoothstep(2.,8.,dist)*(.65+.35*sin(time*2.+seed));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);gl_PointSize=clamp(110./max(dist,1.),2.,11.);
 }`,
 fragmentShader:`uniform float realm;varying float lum;void main(){
 vec2 q=abs(gl_PointCoord-.5);float r=length(q);
 vec3 col=realm==1.?vec3(1.,.92,.32):realm==2.?vec3(1.,.26,.04):vec3(.29,.82,1.);
 float k=exp(-22.*r*r)+.4*exp(-60.*min(q.x,q.y)-6.*r);
 gl_FragColor=vec4(col,lum*k);}`}));
 dust.frustumCulled=false;group.add(dust);
 function draw(scene,cam,id,shots,lava,peer,waves,cigs){
  if(group.parent!==scene)scene.add(group);
  if(world!==id){
   if(world){
    for(const pool of [impacts,cuts,trails])for(const q of pool)q.life=0;
    previous=new WeakMap();avatars=new WeakMap();
   }
   world=id;
  }
  const t=clock();time.value=t;low=small();
  dust.material.uniforms.time.value=t;dust.material.uniforms.realm.value=id;
  geo.setDrawRange(0,reduced?150:low?360:900);
  const realm=id===3?window.W3?._dbg:null;
  weights.fill(0);for(const c of lightC.value)c.setScalar(0);
  characters(t,cam,realm?.DUEL);
  titanFX(t,lava,realm);
  projectileFX(t,shots,lava,peer,waves,cigs,realm?.DUEL);
  bursts(t,cam);streaks(t);
  arcs.flush();ribbons.flush();
 }
 return {draw,hit,cut,time,lightP,lightC}
})();
// Surface detail in world coordinates stays aligned as the camera turns.
Astra.surface=function(m,id){
 const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-astra-'+id;
 m.onBeforeCompile=(sh,r)=>{
  previous.call(m,sh,r);
  sh.uniforms.astraTime=Astra.time;
  sh.uniforms.astraP=Astra.lightP;sh.uniforms.astraC=Astra.lightC;
  sh.vertexShader='varying vec3 aSurface;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naSurface=(modelMatrix*vec4(position,1.)).xyz;');
  const pattern=[
   '',
   `float nearBank=exp(-abs(aSurface.y+1.)*1.7);
    float flicker=sin(q.x*2.5+sin(q.y*2.+t)+t)+sin(q.y*3.2+sin(q.x*1.9-t));
    outgoingLight*=vec3(.82,1.02,.96)*(.96+.16*fold);
    outgoingLight+=vec3(.04,.68,.56)*nearBank*(.14+.64*pow(max(0.,flicker*.5),6.));`,
   `float seam=abs(sin(q.x*.76+sin(q.y*.58)+fold*3.)+cos(q.y*.54+fold*4.));
    outgoingLight*=vec3(.88,.84,1.14);
    outgoingLight+=vec3(.85,.116,.03)*exp(-seam*38.)*smoothstep(.18,.86,fold)*(.68+.32*sin(t*1.3+q.x*.4));`,
   `float dist=length(q);float ang=atan(q.y,q.x);
    float wave=fract(dist/32.-t*.08);
    float ticks=pow(max(cos(ang*48.),0.),8.);
    float arc=exp(-abs(fract(dist/32.)-.5)*94.)*(.5+ticks);
    outgoingLight*=vec3(.78,.91,1.23);
    outgoingLight+=vec3(.085,.48,.72)*(arc*.48+exp(-wave*11.)*.13*(1.+fold));`
  ][id];
  sh.fragmentShader='varying vec3 aSurface;uniform float astraTime;uniform vec4 astraP[3];uniform vec3 astraC[3];\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
  {vec2 q=aSurface.xz;float t=astraTime;
   float fold=sin(q.x*.21+sin(q.y*.27))*cos(q.y*.185+sin(q.x*.14));
   ${pattern}
   for(int i=0;i<3;i++){
    vec3 delta=aSurface-astraP[i].xyz;
    float k=max(0.,1.-dot(delta,delta)*astraP[i].w);
    outgoingLight+=astraC[i]*k*k;
   }
  }
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
 };
};



