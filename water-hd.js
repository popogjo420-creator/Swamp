// Water detail for Three r128. Reuse the existing surface and reflection pass.
// Terrain rows run from -Z to +Z after the swamp's plane is rotated.
window.SwampWater=(()=>{
 const T=THREE, bound=new WeakSet();
 const uniforms={
  swClock:{value:0},swBed:{value:null},swScale:{value:new T.Vector2()},
  swSun:{value:new T.Vector3(.5,.35,.6).normalize()},
  swRipples:{value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))}
 };
 let oldBed=null,oldLevel;
 function bake(mesh,level){
  const g=mesh.geometry;if(oldBed===g&&oldLevel===level)return;
  const n=g.parameters.widthSegments+1,p=g.attributes.position;
  const bytes=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
   bytes[i*4]=Math.round(Math.min(255,Math.max(0,(level-p.getY(i)+1)*51)));
   bytes[i*4+3]=255;
  }
  const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  uniforms.swBed.value?.dispose();uniforms.swBed.value=tex;
  uniforms.swScale.value.set((n-1)/(n*g.parameters.width),level);
  oldBed=g;oldLevel=level;
 }
 const library=`
 varying vec3 swPoint;
 uniform float swClock;
 uniform vec2 swScale;
 uniform vec3 swSun;
 uniform sampler2D swBed;
 uniform vec4 swRipples[6];
 vec4 swMotion(vec2 p){
  vec2 wind=vec2(.91,.41),crosswind=vec2(-.41,.91);
  float s=dot(p,wind),a=dot(p,crosswind),t=swClock;
  float f=sin(s*1.74-1.52*t+.78*sin(a*1.95+t*.44));
  float g=sin(s*4.72+a*1.72-2.76*t+.57*sin(a*4.1-t*.73));
  float h=sin(s*7.2-a*3.54-3.75*t+.67*sin(s*2.8-t));
  vec2 slope=wind*(.074*f+.051*g+.032*h)+crosswind*(.036*g-.05*h);
  float wake=0.;
  for(int i=0;i<6;i++){
   vec4 ring=swRipples[i];
   if(ring.w<=0.)continue;
   vec2 q=p-ring.xy;
   float r=length(q),d=r-ring.z;
   float impulse=ring.w*max(0.,1.-abs(d+.18)*1.5);
   slope+=q*(impulse*.20*sin(d*14.)/max(.035,r));
   wake+=impulse*pow(max(0.,cos(d*14.)),3.);
  }
  return vec4(slope,wake,f+.55*g+.31*h);
 }
 vec3 swLight(vec3 light,vec4 ripple){
  vec3 viewDir=normalize(cameraPosition-swPoint);
  float dist=length(cameraPosition-swPoint);
  float detail=1.-smoothstep(28.,92.,dist);
  vec2 p=swPoint.xz;
  float depth=texture2D(swBed,p*swScale.x+.5).r*5.-1.;
  float shoal=1.-smoothstep(.03,1.7,depth);
  float edge=depth+.059*ripple.w;
  float foam=(1.-smoothstep(.015,.117,edge))*(.45+.25*ripple.w);
  float fringe=1.-smoothstep(.006,.038,abs(edge-.165));
  foam+=fringe*smoothstep(-.7,.9,ripple.w)*.26;
  vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
  float sun=max(0.,dot(normalize(viewDir+swSun),n));
  float glint=pow(sun,180.)*.24+pow(sun,680.)*1.65;
  float flecks=smoothstep(1.42,1.83,ripple.w)*(.24+.72*glint);
  vec3 shallow=vec3(.058,.46,.376),deep=vec3(.008,.115,.148);
  light=mix(light,mix(deep,shallow,shoal),(.23+.15*shoal)*smoothstep(.01,.44,viewDir.y));
  light+=vec3(.022,.093,.086)*max(0.,ripple.w)*.53*detail;
  light+=vec3(.77,1.,.91)*(foam*.83+ripple.z*.59)*detail;
  light+=vec3(1.,.87,.56)*(glint+flecks)*detail;
  return light;
 }`;
 function patch(m,reflection){
  if(bound.has(m))return;bound.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'|sw-water-1';
  m.onBeforeCompile=(sh,r)=>{
   old.call(m,sh,r);Object.assign(sh.uniforms,uniforms);
   const main=/void\s+main\s*\(\s*\)\s*\{/;
   sh.vertexShader='varying vec3 swPoint;\n'+sh.vertexShader.replace(main,'$&\nswPoint=(modelMatrix*vec4(position,1.)).xyz;');
   let src=library+'\n'+sh.fragmentShader.replace(main,'$&\nvec4 swFlow=swMotion(swPoint.xz);');
   if(reflection){
    src=src.replace(/vec3 surfaceNormal\s*=[^;]*;/,'$&\nsurfaceNormal=normalize(surfaceNormal+vec3(swFlow.x,0.,swFlow.y));');
   }else{
    src=src.replace('#include <normal_fragment_maps>','$&\nnormal=normalize(normal+mat3(viewMatrix)*vec3(swFlow.x,0.,swFlow.y));');
   }
   sh.fragmentShader=src.replace(/gl_FragColor\s*=\s*vec4\(\s*outgoingLight\s*,/,'outgoingLight=swLight(outgoingLight,swFlow);\n$&');
  };
  m.needsUpdate=true;
 }
 function draw(scene,cam,id,t){
  if(id!==1)return;
  const mesh=water||waterMesh;
  if(!mesh?.visible)return;
  if(!oldBed||oldBed!==world.children[bedIndex]?.geometry||oldLevel!==mesh.position.y){
   bedIndex=world.children.findIndex(o=>o.geometry?.parameters?.widthSegments===SEG&&o.geometry.parameters.width===SIZE);
   if(bedIndex<0)return;
   bake(world.children[bedIndex],mesh.position.y);
  }
  patch(mesh.material,!!mesh.isWater);
  uniforms.swClock.value=t;
  uniforms.swSun.value.copy(SUN_DIR);
  const rings=uniforms.swRipples.value;
  let count=0;
  for(let i=ripples.length-1;i>=0&&count<rings.length;i--){
   const q=ripples[i],p=q.position;
   if(Math.abs(p.y-mesh.position.y)>.19||q.userData.big||cam.position.distanceToSquared(p)>6400)continue;
   const radius=q.geometry.parameters?.radius;
   if(!radius)continue;
   rings[count++].set(p.x,p.z,radius*q.scale.x,Math.max(0,q.material.opacity));
  }
  while(count<rings.length)rings[count++].w=0;
 }
 let bedIndex=-1;
 return {draw};
})();

