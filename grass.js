// Seeded, tiled foliage for the swamp and the scorched river banks.
window.SwampGrass=(()=>{
 const T=THREE, tau=2*Math.PI;
 let ground,root,mat,base,realm;
 function clear(){
  if(!root)return;
  root.parent?.remove(root);
  for(const tile of root.children)tile.geometry.dispose();
  mat.dispose();root=null;ground=null;base=null;
 }
 function build(scene,id,land){
  ground=land;realm=id;
  const ash=id===2;
  let state=(typeof seed==='number'?seed:7)^0x5ade701;
  const rnd=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  root=new T.Group();root.name='Wind • riparian foliage';scene.add(root);
  const g=land.geometry,p=g.attributes.position,n=g.parameters.widthSegments,size=g.parameters.width,cell=size/n;
  const avoid=new Set(),key=(x,z)=>Math.round(x+512)*1024+Math.round(z+512);
  for(const o of land.parent.children){
   const path=o.geometry?.parameters?.path;
   if(!path||!path.getPoints||o.material?.map!==TEX.dirt)continue;
   for(const v of path.getPoints(180)){
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)avoid.add(key(v.x+a,v.z+b));
   }
  }
  // Actual tessellated ground, including the diagonal separating each triangle.
  function sample(x,z){
   const a=(x+size/2)/cell,b=(z+size/2)/cell,i=Math.floor(b)*(n+1)+Math.floor(a);
   const u=a%1,v=b%1,l=p.getY(i),r=p.getY(i+1),f=p.getY(i+n+1),h=p.getY(i+n+2);
   if(Math.max(l,r,f,h)-Math.min(l,r,f,h)>cell*.87)return -99;
   return u+v<=1?l+(r-l)*u+(f-l)*v:h+(f-h)*(1-u)+(r-h)*(1-v);
  }
  const pos=[],data=[],indices=[];
  // Narrow arcing blades and broad, folded lanceolate leaves share one tuft.
  for(let j=0;j<12;j++){
   const a=j*2.39996,c=Math.cos(a),s=Math.sin(a),wide=j>=9;
   const r=.06+rnd()*.42,H=(wide?.78:.47)+rnd()*.51,W=wide?.108:.035+rnd()*.033;
   const curl=(.16+rnd()*.32)*(wide?1.6:1),shade=.68+.32*rnd();
   const first=pos.length/3;
   for(let k=0;k<4;k++){
    const t=k/3,d=r+curl*t*t,h=H*t-.21*curl*t*t;
    const w=W*(wide?[.12,.79,1,0][k]:[1,.88,.56,0][k]);
    for(const side of [-1,1]){
     pos.push(c*d-s*w*side,h,s*d+c*w*side);
     data.push(t,shade*(side<0?.8:1),wide?1:0,side);
    }
    const q=first+k*2;
    if(k<3){indices.push(q,q+1,q+2);if(k<2)indices.push(q+1,q+3,q+2)}
   }
  }
  base=new T.BufferGeometry();
  base.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  base.setAttribute('leaf',new T.Float32BufferAttribute(data,4));base.setIndex(indices);
  mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{clock:{value:0},reach:{value:54},fogTint:{value:scene.fog.color},density:{value:.005}},
   defines:ash?{CINDER:1}:{},
   vertexShader:`
    attribute vec4 tuft;
    attribute vec4 leaf;
    varying vec4 vein;
    uniform float clock,reach,density;
    varying vec3 tone;
    varying float mist;
    void main(){
     float t=leaf.x;
     float a=tuft.w;
     float scale=.58+.63*fract(a*8.57);
     float d=distance(cameraPosition,tuft.xyz);
     vein=vec4(leaf.w,t,leaf.z,1.-smoothstep(4.,14.,d));
     scale*=1.-smoothstep(reach*.65,reach,d);
     float v=sin(a),u=cos(a);
     vec3 p=position*scale;
     p.xz=mat2(u,v,-v,u)*p.xz;
     float gust=sin(.32*tuft.x+.145*tuft.z-2.2*clock);
     float flutter=sin(a*5.+clock*4.8+position.x*7.);
     float bend=(.29+.245*gust+.052*flutter)*t*t*scale;
     p.xz+=vec2(.91,.41)*bend+vec2(-.41,.91)*flutter*t*t*.056*scale;
     p.y-=.41*bend*bend+.075;
     float patchwork=.5+.5*sin(.48*tuft.x+sin(tuft.z*.8)+tuft.z*.37);
     #ifdef CINDER
      tone=mix(vec3(.018,.007,.014),vec3(.15,.039,.018),t);
      tone+=vec3(1.18,.19,.022)*smoothstep(.66,1.,t)*(.59+.25*gust)*leaf.z;
     #else
      float wet=1.-smoothstep(-.4,4.5,tuft.y);
      vec3 tip=mix(vec3(.16,.46,.068),vec3(.63,.69,.18),patchwork);
      tip=mix(tip,vec3(.055,.41,.22),.6*wet);
      tip=mix(tip,vec3(.11,.52,.25),leaf.z*.7);
      // Occasional copper tips in the drier uplands.
      tip=mix(tip,vec3(.84,.36,.067),smoothstep(.83,.995,fract(a*3.1))*(1.-wet)*t);
      tone=mix(vec3(.012,.047,.023),tip,t*t*.68+t*.32);
      tone+=vec3(.085,.107,.036)*t*max(0.,gust);
     #endif
     tone*=leaf.y*(.82+.25*fract(a*3.1));
     mist=1.-exp(-density*density*d*d);
     gl_Position=projectionMatrix*viewMatrix*vec4(p+tuft.xyz,1.);
    }`,
   fragmentShader:`uniform vec3 fogTint;varying vec3 tone;varying float mist;varying vec4 vein;
    void main(){
     vec3 blade=tone;
     if(vein.w>.001){
      float x=abs(vein.x);
      float midrib=1.-smoothstep(.018,.15,x);
      float branch=abs(fract(vein.y*6.-x*.66)-.5);
      float ribs=(1.-smoothstep(.02,.14,branch))*vein.z*(1.-x);
      float rim=smoothstep(.76,.995,x);
      blade*=1.+vein.w*(.42*midrib+.23*ribs+.19*rim-.14*vein.x);
     }
     gl_FragColor=vec4(mix(blade,fogTint,mist),1.);
     #include <tonemapping_fragment>
     #include <encodings_fragment>
    }`
  });
  const tiles=new Map(),limit=ash?304:157,span=ash?40:20;
  // Independent blue-green pockets, leaving stretches of bare soil.
  for(let i=0;i<(ash?7800:12500);i++){
   const x=(rnd()-.5)*limit*2,z=(rnd()-.5)*limit*2;
   if(x*x+z*z>limit*limit)continue;
   const y=sample(x,z);
   if(y<-.72||y>(ash?3.4:15))continue;
   if(!ash&&Math.sin(.13*x)+Math.cos(.15*z)+Math.sin(.36*z+.17*x)<-.8&&y>2)continue;
   const group=ash?4:9;
   for(let k=0;k<group;k++){
    const X=x+(rnd()-.5)*5,Z=z+(rnd()-.5)*5;
    if(ash?X*X+Z*Z<320:KEEP.dist(X,Z)<2.4||avoid.has(key(X,Z)))continue;
    const Y=sample(X,Z);
    if(Y<-.86||Y>(ash?3.6:15))continue;
    const tx=Math.floor(X/span),tz=Math.floor(Z/span),idx=tx*100+tz;
    if(!tiles.has(idx))tiles.set(idx,{x:(tx+.5)*span,z:(tz+.5)*span,list:[]});
    tiles.get(idx).list.push(X,Y,Z,rnd()*tau);
   }
  }
  for(const tile of tiles.values()){
   const geo=new T.InstancedBufferGeometry();
   geo.setIndex(base.index);geo.setAttribute('position',base.attributes.position);geo.setAttribute('leaf',base.attributes.leaf);
   geo.setAttribute('tuft',new T.InstancedBufferAttribute(new Float32Array(tile.list),4));
   geo.boundingSphere=new T.Sphere(new T.Vector3(tile.x,6,tile.z),span*.84+3);
   geo.instanceCount=tile.list.length/4;
   const mesh=new T.Mesh(geo,mat);mesh.layers.set(1);root.add(mesh);
  }
 }
 function draw(scene,cam,id,t){
  if(root&&(realm!==id||!ground.parent))clear();
  if(id!==1&&id!==2)return;
  if(!root){
   const land=world.children.find(o=>o.geometry?.parameters?.width===(id===1?360:720)&&o.geometry.attributes.color);
   if(!land)return;build(scene,id,land);
  }
  const level=GFX().q,reach=level==='low'?28:level==='medium'?44:level==='ultra'?76:58;
  mat.uniforms.clock.value=t;mat.uniforms.reach.value=reach;
  mat.uniforms.density.value=scene.fog?.density||0;
  const low=level==='low';
  for(const tile of root.children){
   const geo=tile.geometry,s=geo.boundingSphere;
   tile.visible=s.center.distanceToSquared(cam.position)<(reach+s.radius)**2;
   if(tile.visible){
    // Keep the full tuft at the player's feet. Distant tiles retain only the
    // last few blades, including the three broad leaves that form the silhouette.
    const nearest=Math.max(0,s.center.distanceTo(cam.position)-s.radius);
    const blades=nearest>reach*.55?3:nearest>reach*.25?6:low?8:12;
    geo.setDrawRange((12-blades)*15,blades*15);
    geo.instanceCount=Math.ceil(geo.attributes.tuft.count*(low?.31:level==='medium'?.62:1));
   }
  }
 }
 return {draw};
})();
