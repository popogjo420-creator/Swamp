// Folded leaves follow a sampled path from each crown to the ground or water.
// The effect uses an independent seed and never participates in collision.
window.SwampWeather=(()=>{
 const T=THREE,clock={value:0},realm={value:1};
 let forest=[],active=null,lastWorld=0,levelSeed=1;
 const paint=[[0xf8b02d,0xb9cb47,0x94cc44,0xffda65,0xd95722],[0xf76b1c,0xfdac37,0x4d2430],[0x80cdff,0xce97ff,0xffd473]];
 function clear(){
  if(!active)return;
  active.removeFromParent?active.removeFromParent():active.parent?.remove(active);
  active.geometry.dispose();active.material.dispose();active=null;
 }
 function trees(items,s){
  clear();levelSeed=s;forest=[];
  for(const [type,h] of [['oak',7],['maple',6.5],['wil',5.8],['cyp',6.8]]){
   for(const [x,y,z,,scale] of items[type])forest.push({x,y,z,h:scale*h,type});
  }
 }
 function build(scene,id){
  const light=typeof GFX==='function'&&GFX().q==='low';
  let v=(levelSeed^0x2f2be3)>>>0;
  const rand=()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296);
  const geo=new T.InstancedBufferGeometry(),verts=[],faces=[];
  for(let i=0;i<=8;i++){
   const u=i/8,w=Math.pow(Math.sin(u*Math.PI),.77)*(.88+.12*Math.cos(i*Math.PI));
   for(let side=-1;side<=1;side++)verts.push(side*w,side===0?.15:0,u);
   const n=i*3;
   if(i)for(let j=n;j<n+2;j++)faces.push(j-3,j,j+1,j-3,j+1,j-2);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(faces);
  const origins=[],targets=[],traits=[],colors=[];
  function add(x,y,z,h,kind){
   const ph=rand(),tint=paint[id-1],sz=rand(),dx=3+rand()*9,dz=dx*.45+rand()*4-2;
   const endX=x+dx,endZ=z+dz;
   if(id===1&&Math.hypot(endX,endZ)<14)return;
   const floor=id===3?0:heightAt(endX,endZ), wet=id===1&&floor<WL;
   const bottom=id===1?Math.max(WL,floor)+.115:floor+.26;
   if(!Number.isFinite(bottom)||y+h<bottom+1)return;
   origins.push(x,y+h,z,ph);
   targets.push(endX,bottom,endZ,wet?1:0);
   traits.push(1/(5.4+4*rand()),(.20+.24*sz)*(id===3?1.8:1),kind==='wil'?.15:.29,rand()*6.283);
   const c=new T.Color(kind==='maple'?(rand()>.45?0xf35b17:0xf39f25):tint[Math.floor(rand()*tint.length)]).convertSRGBToLinear();
   colors.push(c.r,c.g,c.b);
  }
  if(id===1){
   for(const p of forest)for(let j=0;j<(light?5:11);j++){
    const a=rand()*6.283,r=(.13+rand()*.29)*p.h;
    add(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r,p.h*(.68+rand()*.36),p.type);
   }
  }else{
   const count=id===2?720:380;
   for(let i=0;i<(light?count/2:count);i++){
    const a=rand()*6.283,r=id===2?Math.sqrt(rand())*228:65+rand()*124;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    add(x,id===2?heightAt(x,z):0,z,5+rand()*(id===3?36:15),'ash');
   }
  }
  for(const [name,values,size] of [['birth',origins,4],['landing',targets,4],['trait',traits,4],['pigment',colors,3]])
   geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),size));
  geo.instanceCount=origins.length/4;
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{seconds:clock,zone:realm},
   vertexShader:`attribute vec4 birth,landing,trait;attribute vec3 pigment;
   uniform float seconds,zone;varying vec3 dye;varying vec2 coords;
   mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   void main(){
    float u=fract(seconds*trait.x+birth.w),t=seconds;
    float fly=min(1.,u/.78),air=1.-smoothstep(.57,.79,u),ph=trait.w;
    float gust=.5+.5*sin(dot(birth.xz,vec2(.32,.145))-t*2.2);
    float arc=sin(fly*3.14159);
    vec3 center=mix(birth.xyz,landing.xyz,vec3(fly,pow(fly,1.12),fly));
    center.xz+=arc*(vec2(.91,.41)*(.78*gust+.64*sin(t*1.7+ph))+vec2(-.41,.91)*sin(ph+t*2.34)*1.3);
    center.y+=arc*(.48*cos(3.7*t+ph)+.77*gust);
    center.xz+=landing.w*(1.-air)*vec2(.91,.41)*(u-.78)*2.;
    float d=distance(center,cameraPosition),fade=smoothstep(.8,3.,d)*(1.-smoothstep(45.,zone==3.?155.:81.,d));
    float size=trait.y*fade*smoothstep(0.,.06,u)*(1.-smoothstep(.87,1.,u));
    if(size<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
    float a=ph+t*3.1,roll=sin(a)*1.18*air,tilt=air*(.36+sin(2.1*t+ph)*.76);
    vec3 q=vec3(position.x*trait.z,position.y*.42+.16*pow(position.z-.38,2.)+.067*position.x*sin(t*9.+ph)*air,position.z-.5);
    q.xy=spin(roll)*q.xy;q.yz=spin(tilt)*q.yz;q.xz=spin(ph+fly*6.28+sin(a)*air)*q.xz;
    vec3 p=center+q*size;
    coords=position.xz;dye=pigment*(.45+.52*abs(cos(tilt)*cos(roll))+.4*gust);
    dye*=zone==1.?1.:1.45;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec3 dye;varying vec2 coords;
   void main(){
    float vein=1.-smoothstep(.012,.045,abs(coords.x));
    float ribs=1.-smoothstep(.0,.06,abs(fract(coords.y*5.-abs(coords.x)*.65)-.5));
    vec3 c=mix(dye*.82,dye*1.2,coords.y)+vec3(.13,.095,.03)*(vein+.4*ribs);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
   }`});
  active=new T.Mesh(geo,mat);active.name='Wind • canopy drift';active.frustumCulled=false;active.layers.set(1);scene.add(active);
 }
 function draw(scene,camera,id,t){
  if(lastWorld!==id){clear();lastWorld=id}
  realm.value=id;clock.value=t;
  if(!active&&((id===1&&forest.length)||(id===2&&L2.lava?.parent)||id===3))build(scene,id);
  window.SwampGrass?.draw(scene,camera,id,t);
  window.SwampWater?.draw(scene,camera,id,t);
  window.RealmWind?.draw(scene,camera,id,t);
 }
 return {draw,trees};
})();
