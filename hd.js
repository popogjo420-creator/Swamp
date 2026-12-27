// Misty Swamp HD. One final pass after FXAA. Local contrast is bounded by
// neighboring colors so thin twigs and gold edges don't pick up white halos.
window.SwampHD=(()=>{
 const art=new Map();
 function textures(maps,quality){
  if(!['high','ultra'].includes(quality))return;
  for(const name of ['ground','groundN','rock','rockN','bark','barkN','plank','plankN','dirt']){
   const tex=maps[name];if(!tex||art.has(tex))continue;
   const img=new Image();art.set(tex,img);img.decoding='async';
   img.onload=()=>{tex.image=img;tex.needsUpdate=true};
   img.onerror=()=>{art.delete(tex);console.warn('Using procedural map',name)};
   img.src='hd/'+name+'.webp';
  }
 }
 const shader={
 uniforms:{tDiffuse:{value:null},pixel:{value:new THREE.Vector2()},sharp:{value:.27},chapter:{value:1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;
 uniform sampler2D tDiffuse;
 uniform vec2 pixel;
 uniform float sharp,chapter;
 void main(){
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec4 src=texture2D(tDiffuse,vUv);
  vec3 n=texture2D(tDiffuse,vUv+dy).rgb,s=texture2D(tDiffuse,vUv-dy).rgb;
  vec3 e=texture2D(tDiffuse,vUv+dx).rgb,w=texture2D(tDiffuse,vUv-dx).rgb;
  vec3 low=min(min(n,s),min(e,w)),high=max(max(n,s),max(e,w));
  vec3 delta=src.rgb-(n+s+e+w)*.25;
  vec3 c=clamp(src.rgb+delta*sharp,min(low,src.rgb)-.012,max(high,src.rgb)+.012);
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 shadows=chapter<1.5?vec3(-.021,.023,.035):chapter<2.5?vec3(.012,-.008,.034):vec3(.004,.008,.042);
  vec3 light=chapter>2.5?vec3(.012,.008,.0):vec3(.034,.01,-.022);
  c+=mix(shadows,light,smoothstep(.18,.75,l))*4.*l*(1.-l);
  c=mix(vec3(l),c,1.06);
  vec2 q=vUv-.5;c*=1.-.11*smoothstep(.16,.5,dot(q,q));
  gl_FragColor=vec4(c,src.a);
 }`};
 let grade=null;
 function finish(composer){
  grade=new THREE.ShaderPass(shader);
  grade.setSize=(w,h)=>grade.uniforms.pixel.value.set(1/w,1/h);
  composer.addPass(grade);
 }
 function release(composer){
  grade=null;if(!composer)return;
  for(const p of composer.passes){
   if(p.dispose)p.dispose();
   if(p.material)p.material.dispose();
  }
  composer.renderTarget1.dispose();composer.renderTarget2.dispose();
  composer.copyPass?.material?.dispose();
 }
 function frame(scene,camera,chapter,time,scale){
  if(grade){grade.uniforms.chapter.value=chapter;grade.uniforms.sharp.value=.32+.38*(1-scale)}
  if(window.LandscapeHD)LandscapeHD.draw(scene,camera,chapter,time);
 }
 return {textures,finish,release,frame}
})();
// Short-range depth shading for Ultra. Sample opposite directions together
// to suppress shading on flat slopes and reject jumps across silhouettes.
SwampHD.contacts=function(composer,renderer){
 if(!renderer.capabilities.isWebGL2)return;
 for(const rt of [composer.renderTarget1,composer.renderTarget2]){
  rt.depthBuffer=true;
  rt.depthTexture=new THREE.DepthTexture(rt.width,rt.height,THREE.UnsignedIntType);
 }
 const pass=new THREE.ShaderPass({
 uniforms:{tDiffuse:{value:null},zMap:{value:null},px:{value:new THREE.Vector2()},planes:{value:new THREE.Vector2()},focus:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse,zMap;uniform vec2 px,planes;uniform float focus;
 float z(vec2 p){float d=texture2D(zMap,p).r;return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));}
 float pairOcclusion(vec2 offset,float depth,float radius){
  vec2 delta=(depth-vec2(z(vUv+offset),z(vUv-offset)))/radius;
  vec2 w=1.-smoothstep(vec2(.48),vec2(1.25),abs(delta));
  vec2 slopes=clamp(delta,-.42,.42)*w;
  return max(0.,slopes.x+slopes.y-.045);
 }
 void main(){
  vec4 base=texture2D(tDiffuse,vUv);float depth=z(vUv);
  float radius=clamp(depth*.018,.11,1.6);
  vec2 r=px*clamp(focus*radius/depth,1.5,19.);
  float ao=pairOcclusion(vec2(r.x,0.),depth,radius)+pairOcclusion(vec2(0.,r.y),depth,radius)
   +pairOcclusion(r*.43,depth,radius*.54)+pairOcclusion(vec2(r.x,-r.y)*.43,depth,radius*.54);
  float amount=min(.30,ao*.24)*(1.-smoothstep(65.,165.,depth));
  gl_FragColor=vec4(base.rgb*(1.-amount*vec3(1.,.93,.79)),base.a);
 }`});
 const render=pass.render.bind(pass);
 pass.render=(r,out,src,dt,mask)=>{
  const c=composer.passes[0].camera;
  pass.uniforms.planes.value.set(c.near,c.far);
  pass.uniforms.focus.value=src.height*.5*c.projectionMatrix.elements[5];
  pass.uniforms.px.value.set(1/src.width,1/src.height);
  pass.uniforms.zMap.value=src.depthTexture;
  render(r,out,src,dt,mask);
 };
 composer.addPass(pass);
};

// Mipmapped microstructure in bind space, shared by the cast and cinematic doubles.
// The three channels hold woven thread, fine grain and a field of hair whorls.
SwampHD.surface=(()=>{
 let detail;
 function fibres(){
  const N=256,bytes=new Uint8Array(N*N*4);
  let seed=98;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const k=4*(i+N*j),x=i*Math.PI/4,y=j*Math.PI/4;
   const twist=Math.sin((x+y)*.5);
   bytes[k]=126+60*Math.cos(x+twist)+46*Math.cos(y-twist)+20*(rand()-.5);
   bytes[k+1]=rand()*255;
   const u=x*.5+Math.sin(y*.25),v=y*.5+Math.cos(x*.25);
   bytes[k+2]=123+68*Math.sin(3*(Math.cos(u)+Math.sin(v)))+47*Math.cos(u-v)+8*rand();
   bytes[k+3]=255;
  }
  const t=new THREE.DataTexture(bytes,N,N,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;
  t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
  t.needsUpdate=true;return t
 }
 return (m,type)=>{
  const uv=type==='cloth'||type==='fur';
  const weight={cloth:'.29,.12,.0',leather:'.08,.21,.12',skin:'.0,.09,.025',curl:'.0,.36,1.25',fur:'.0,.31,.19'}[type];
  m.customProgramCacheKey=()=>'cast2-'+type;
  m.onBeforeCompile=sh=>{
   detail=detail||fibres();sh.uniforms.castFibres={value:detail};
   const decl='varying vec2 castTile;\n';
   sh.vertexShader=decl+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncastTile='+(uv?'uv*5.0;':'vec2(position.x+.56*position.z,position.y-.43*position.z)*.68;'));
   sh.fragmentShader=decl+'uniform sampler2D castFibres;\n'+sh.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 thread=texture2D(castFibres,castTile).rgb-.5;
      float fibre=dot(thread,vec3(${weight}));
      diffuseColor.rgb*=1.+fibre;`)
    .replace('#include <tonemapping_fragment>',`
      float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      gl_FragColor.rgb+=vec3(.072,.101,.135)*edge*edge*edge*(.6+.4*normal.y)*(1.+fibre);
      #include <tonemapping_fragment>`);
  };
  return m;
 }
})();
