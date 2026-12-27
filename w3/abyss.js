/* ====================== WORLD 3: THE ABYSSAL REALM ======================
   Loaded by index.html from w3/abyss.js. The Abyssal Tyrant model ships next to it as eight text chunks (w3/ty0.js … ty7.js),
   the untouched GLB split up so each file fits GitHub, Cloudflare and Claude's file limits; it is put back together in memory.
   The rest of the game talks to this file only through window.W3 (see the hooks list at the bottom). */
(function(){'use strict';
if(window.W3)return;
const W3=window.W3={on:false,ph:'',cine:false,ready:false,loadP:0,err:null,seq:0};
const V3=THREE.Vector3;
const clampN=(v,a,b)=>v<a?a:v>b?b:v,lerpN=(a,b,k)=>a+(b-a)*k,sstep=(a,b,x)=>{const t=clampN((x-a)/(b-a),0,1);return t*t*(3-2*t)},rand=(a,b)=>a+Math.random()*(b-a),angN=a=>Math.atan2(Math.sin(a),Math.cos(a));
const now=()=>clk.getElapsedTime();
const $=id=>document.getElementById(id);
const W3BASE=(()=>{const s=[...document.scripts].map(x=>x.src||'').find(x=>/w3\/abyss\.js/.test(x));return s?s.replace(/abyss\.js.*$/,''):((window.MS_ASSET_BASE||'')+'w3/')})();
const EXBASE=(()=>{const s=[...document.scripts].map(x=>x.src||'').find(x=>/examples\/js\//.test(x));return s?s.replace(/examples\/js\/.*$/,''):'https://cdn.jsdelivr.net/npm/three@0.128.0/'})();

// ---------------------------------------------------------------- overlays (letterbox, fades, title card, subtitles)
(function(){const st=document.createElement('style');st.textContent=`
#w3bars{position:fixed;inset:0;pointer-events:none;z-index:70}
#w3bars:before,#w3bars:after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .8s ease}
#w3bars:before{top:0}#w3bars:after{bottom:0}
#w3bars.on:before,#w3bars.on:after{height:11vh}
#w3fade{position:fixed;inset:0;z-index:71;pointer-events:none;opacity:0;background:#fff}
#w3title{position:fixed;left:16px;right:16px;top:36%;z-index:72;text-align:center;pointer-events:none;opacity:0;transition:opacity 1.4s ease}
#w3title .t1{font-family:Bangers,Impact,'Arial Black',sans-serif;font-size:clamp(36px,8.5vw,104px);letter-spacing:.08em;color:#ffe2c6;text-shadow:0 0 16px #ff5a1a,0 0 44px #9a2aff,0 5px 0 #000}
#w3title .t2{margin-top:12px;font:700 clamp(13px,2.3vw,22px)/1.3 system-ui,sans-serif;letter-spacing:.32em;color:#e0c8ff;text-shadow:0 0 10px #6a1aff,0 2px 0 #000}
#w3sub{position:fixed;left:16px;right:16px;bottom:14vh;z-index:72;text-align:center;pointer-events:none;opacity:0;transition:opacity .35s;font-family:Bangers,Impact,'Arial Black',sans-serif;font-size:clamp(24px,4.6vw,46px);letter-spacing:.04em;color:#fff;text-shadow:0 0 10px #000,0 3px 0 #000}
#w3sub small{display:block;font:700 13px system-ui,sans-serif;letter-spacing:.2em;color:#ffcf8a;text-shadow:0 2px 0 #000;margin-bottom:4px}
#w3load{position:fixed;left:16px;right:16px;bottom:24vh;z-index:72;text-align:center;pointer-events:none;color:#e0c8ff;font:700 13px system-ui,sans-serif;letter-spacing:.25em;text-shadow:0 0 6px #000;opacity:0;transition:opacity .4s}
#endp.w3drop{animation:w3drop 1.05s cubic-bezier(.55,0,.9,.45) forwards;pointer-events:none}
@keyframes w3drop{0%{transform:translateY(0) rotate(0)}14%{transform:translateY(-18px) rotate(-1.5deg)}100%{transform:translateY(125vh) rotate(10deg)}}
body.w3cine>*:not(#c):not([id^="w3"]),body.w3cine>*:not(#c):not([id^="w3"]) *{visibility:hidden!important}
#w3warn{position:fixed;inset:0;z-index:69;pointer-events:none;box-shadow:inset 0 0 0 0 rgba(255,40,20,0);transition:box-shadow .25s}
`;document.head.appendChild(st);
 const add=(id,html)=>{const d=document.createElement('div');d.id=id;if(html)d.innerHTML=html;document.body.appendChild(d);return d};
 add('w3bars');add('w3fade');add('w3title','<div class="t1">THE ABYSSAL REALM</div><div class="t2">REALITY HAS BEEN TORN APART.</div>');add('w3sub');add('w3load');add('w3warn')})();
function fade(to,sec,col){const f=$('w3fade');if(col)f.style.background=col;f.style.transition='opacity '+(sec||.6)+'s ease';f.style.opacity=to}
function bars(on){$('w3bars').classList.toggle('on',!!on)}
function cineUI(on){document.body.classList.toggle('w3cine',!!on);bars(on)}
function sub(text,who){const e=$('w3sub');if(!text){e.style.opacity=0;return}e.innerHTML=(who?'<small>'+who+'</small>':'')+text;e.style.opacity=1}

// ---------------------------------------------------------------- the Abyssal Tyrant: eight chunks -> one GLB -> a rigged, textured boss
const TYM={bytes:84550452,n:8,ch:11534336};
let tyLoad=null;const TY={};W3.TY=TY;
function scriptLoad(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('could not load '+src));document.head.appendChild(s)})}
// each chunk is looked for in the w3 folder, then loose beside index.html (either upload works); a page that may not fetch loads the same file as a script
async function chunkText(i){const urls=[W3BASE+'ty'+i+'.js',(window.MS_ASSET_BASE||'')+'ty'+i+'.js'];let err=null;
 for(const url of urls){
  try{const r=await fetch(url);if(!r.ok)throw new Error('http '+r.status);const t=await r.text();const a=t.indexOf('"'),b=t.lastIndexOf('"');if(a<0||b<=a)throw new Error('bad chunk '+i);return t.slice(a+1,b)}
  catch(e){err=err||e;try{await scriptLoad(url);const T=self.TYC&&self.TYC[i];if(T){self.TYC[i]=null;return T}}catch(e2){}}}
 throw err||new Error('World 3 file '+i+' could not load')}
function b64into(str,out,off){return new Promise(res=>{let i=0;const N=str.length,STEP=1200000;   // a slice per frame, so decoding never stalls the game
 (function step(){const end=Math.min(N,i+STEP);const bin=atob(str.slice(i,end));for(let k=0,L=bin.length;k<L;k++)out[off+k]=bin.charCodeAt(k);off+=bin.length;i=end;if(i<N)setTimeout(step,0);else res()})()})}
// a phone (or any device short of memory): the boss's 4096 maps are drawn at 2048 so World 3 fits in its memory (an iPhone's web view crashed
// and reloaded the page at the realm's door); computers keep every map at full size. window.MS_LITE (true/false) overrides the guess.
function tyLite(){try{if(window.MS_LITE!==undefined)return !!window.MS_LITE;const u=navigator.userAgent||'';return /iPhone|iPad|iPod|Android|Mobile|Silk/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)||(navigator.deviceMemory>0&&navigator.deviceMemory<4)}catch(e){return false}}
W3.lite=tyLite;const TY_LITE_PX=2048;
async function decodeImage(bytes,mime){const im=await decodeImage0(bytes,mime);if(!tyLite())return im;const w=im.width,h=im.height,s=TY_LITE_PX/Math.max(w,h);if(!(s<1))return im;
 const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);try{if(im.close)im.close()}catch(e){}return c}
async function decodeImage0(bytes,mime){const blob=new Blob([bytes],{type:mime});
 try{return await createImageBitmap(blob,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){}
 try{return await createImageBitmap(blob)}catch(e){}
 return await new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=rej;im.src=u})}
function detach(attr){if(!attr)return;if(attr.isInterleavedBufferAttribute){attr.data.array=attr.data.array.slice()}else attr.array=attr.array.slice()}
// stage one (from the moment the Lava Lord rises): download the eight chunks and decode them into one buffer, a slice per frame
let tyBytes=null;
W3.fetchChunks=function(){if(tyBytes)return tyBytes;tyBytes=(async()=>{const out=new Uint8Array(TYM.bytes);let got=0;
 for(let i=0;i<TYM.n;i+=2)await Promise.all([i,i+1].filter(k=>k<TYM.n).map(async k=>{const s=await chunkText(k);await b64into(s,out,k*TYM.ch);got++;W3.loadP=got/TYM.n*.8}));return out})();
 tyBytes.catch(()=>{tyBytes=null});return tyBytes};
// stage two (once World 2 is over, so the heavy parse never lands in a fight): build the model
W3.preload=function(){if(tyLoad)return tyLoad;tyLoad=(async()=>{
 const glp=THREE.GLTFLoader?Promise.resolve():scriptLoad(EXBASE+'examples/js/loaders/GLTFLoader.js');
 const out=await W3.fetchChunks();
 await glp;
 const dv=new DataView(out.buffer);if(dv.getUint32(0,true)!==0x46546C67)throw new Error('the Tyrant files are damaged');
 const jl=dv.getUint32(12,true);const J=JSON.parse(new TextDecoder().decode(out.subarray(20,20+jl)));const binOff=20+jl+8,bin=out.subarray(binOff,binOff+dv.getUint32(20+jl,true));
 // textures: decoded from the GLB's own bytes (no blob URLs, no extra requests), full 4096 resolution
 const imgs=[];for(const im of J.images){const bv=J.bufferViews[im.bufferView],o=bv.byteOffset||0;imgs.push(await decodeImage(bin.subarray(o,o+bv.byteLength),im.mimeType));W3.loadP=.8+.12*imgs.length/J.images.length}
 const texSrc=J.textures.map(t=>t.source);
 const refs=J.materials.map(m=>{const r={name:m.name},p=m.pbrMetallicRoughness||{};if(p.baseColorTexture){r.map=p.baseColorTexture.index;delete p.baseColorTexture}if(p.metallicRoughnessTexture){r.mr=p.metallicRoughnessTexture.index;delete p.metallicRoughnessTexture}
  if(m.normalTexture){r.normal=m.normalTexture.index;r.nuv=m.normalTexture.texCoord||0;delete m.normalTexture}if(m.emissiveTexture){r.emissive=m.emissiveTexture.index;delete m.emissiveTexture}if(m.occlusionTexture)delete m.occlusionTexture;return r});
 delete J.textures;delete J.images;delete J.samplers;
 const js=new TextEncoder().encode(JSON.stringify(J));if(js.length>jl)throw new Error('json grew');out.set(js,20);out.fill(0x20,20+js.length,20+jl);   // same length: the binary chunk stays where it is
 const gltf=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(out.buffer,'',res,rej));
 const aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
 const tex=(i,srgb)=>{const t=new THREE.Texture(imgs[texSrc[i]]);t.flipY=false;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;t.needsUpdate=true;return t};
 const texCache={};const T=(i,s)=>texCache[i+'|'+s]||(texCache[i+'|'+s]=tex(i,s));
 gltf.scene.traverse(o=>{if(!o.isMesh)return;detach(o.geometry.attributes.position);for(const k in o.geometry.attributes)detach(o.geometry.attributes[k]);if(o.geometry.index)o.geometry.index.array=o.geometry.index.array.slice();
  // the converted file keeps every mesh's real texture coordinates in its SECOND set (the first is all zeros): use them, or the 4096 maps collapse to one texel
  {const G=o.geometry,A=G.attributes.uv,A2=G.attributes.uv2;if(A2){let zero=true;if(A){const st=Math.max(1,A.count>>9);for(let i=0;i<A.count;i+=st){if(A.getX(i)!==0||A.getY(i)!==0){zero=false;break}}}if(zero)G.setAttribute('uv',A2)}}
  const r=refs.find(q=>q.name===o.material.name);if(!r)return;const m=o.material;
  if(r.map!==undefined){m.map=T(r.map,true);m.color.setRGB(1,1,1)}
  if(r.emissive!==undefined){m.emissiveMap=T(r.emissive,true);m.emissive.setRGB(1,1,1)}
  if(r.normal!==undefined){m.normalMap=T(r.normal,false);if(r.nuv===1)uv2Normal(m)}
  if(r.mr!==undefined){const t=T(r.mr,false);m.roughnessMap=t;m.metalnessMap=t}
  m.needsUpdate=true});
 gltf.animations.forEach(c=>c.tracks.forEach(t=>{t.times=t.times.slice();t.values=t.values.slice()}));
 setupTyrant(gltf);W3.loadP=1;W3.ready=true;tyBytes=null;return TY})();   // (the 85 MB download is no longer needed once he is built: let it go)
 tyLoad.catch(e=>{W3.err=e;tyLoad=null;console.error('World 3: the Abyssal Tyrant could not load',e)});return tyLoad};
// the fortress's normal map uses its second UV set: three.js r128 only reads the first, so the shader is pointed at uv2
function uv2Normal(m){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>\nattribute vec2 uv2;\nvarying vec2 vUvN;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUvN=uv2;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <uv_pars_fragment>','#include <uv_pars_fragment>\nvarying vec2 vUvN;').replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace(/vUv\b/g,'vUvN')).replace('#include <normalmap_pars_fragment>',THREE.ShaderChunk.normalmap_pars_fragment.replace(/vUv\b/g,'vUvN'))};
 m.customProgramCacheKey=()=>'w3uv2normal'}

TY.SC=44;   // about ten of you, standing
TY.NK=3.2;TY.RIM=.55;   // how deep the relief from his colour map goes; how hot the rim of his silhouette burns
// a relief (normal) map worked out on the graphics card from a colour map's own shading, at the colour map's full size
function normalFromColor(src,k){const im=src.image,w=im.width,h=im.height;
 const rt=new THREE.WebGLRenderTarget(w,h,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false,stencilBuffer:false});rt.texture.anisotropy=src.anisotropy;
 const mat=new THREE.ShaderMaterial({uniforms:{t:{value:src},px:{value:new THREE.Vector2(1.5/w,1.5/h)},k:{value:k}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D t;uniform vec2 px;uniform float k;varying vec2 vUv;float L(vec2 o){return dot(texture2D(t,vUv+o*px).rgb,vec3(.299,.587,.114));}\n'+
  'void main(){float a=L(vec2(-1.,1.)),b=L(vec2(0.,1.)),c=L(vec2(1.,1.)),d=L(vec2(-1.,0.)),e=L(vec2(1.,0.)),f=L(vec2(-1.,-1.)),g=L(vec2(0.,-1.)),i=L(vec2(1.,-1.));\n'+
  'vec2 G=vec2((c+2.*e+i)-(a+2.*d+f),(a+2.*b+c)-(f+2.*g+i))*k;G=G/(1.+length(G)*.6);gl_FragColor=vec4(normalize(vec3(-G,1.))*.5+.5,1.);}'});
 const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;sc.add(q);
 const prev=R.getRenderTarget();R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(prev);mat.dispose();q.geometry.dispose();return rt.texture}
// a burning rim round a silhouette: brightest where the surface turns away from you, so he reads against any sky
function rimGlow(m,col,pw,str){const u={value:new THREE.Color(col).multiplyScalar(str)};m.userData.rim=u;const prev=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.uRim=u;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uRim;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);totalEmissiveRadiance+=uRim*pow(fr,'+pw.toFixed(2)+');}')};
 const key=(m.customProgramCacheKey?m.customProgramCacheKey():'')+'|rim'+pw;m.customProgramCacheKey=()=>key;m.needsUpdate=true}
// make every triangle wind the way its vertex normals point (the purchased fortress winds about a tenth of its triangles backwards; with a
// two-sided material three.js flips those faces' normals, which drew dark bands across the towers and floors)
function fixWinding(geo){const P=geo.attributes.position,N=geo.attributes.normal,I=geo.index;if(!P||!N||!I)return 0;const idx=I.array;let flipped=0;
 let ax,ay,az,bx,by,bz,cx,cy,cz;for(let i=0;i<idx.length;i+=3){const i0=idx[i],i1=idx[i+1],i2=idx[i+2];ax=P.getX(i0);ay=P.getY(i0);az=P.getZ(i0);bx=P.getX(i1)-ax;by=P.getY(i1)-ay;bz=P.getZ(i1)-az;cx=P.getX(i2)-ax;cy=P.getY(i2)-ay;cz=P.getZ(i2)-az;
  const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx,vx=N.getX(i0)+N.getX(i1)+N.getX(i2),vy=N.getY(i0)+N.getY(i1)+N.getY(i2),vz=N.getZ(i0)+N.getZ(i1)+N.getZ(i2);
  if(nx*vx+ny*vy+nz*vz<0){idx[i+1]=i2;idx[i+2]=i1;flipped++}}
 if(flipped)I.needsUpdate=true;return flipped}
function setupTyrant(gltf){const root=gltf.scene;root.updateMatrixWorld(true);
 // the diorama base (a fortress on a crag) becomes the far-off fortress; the creature and his weapon become the boss
 const base=root.getObjectByName('Object_4');
 if(base){const m=base.matrixWorld.clone();base.parent.remove(base);base.matrix.copy(m);base.matrix.decompose(base.position,base.quaternion,base.scale);
  base.material.metalness=base.material.metalnessMap?.6:.06;base.material.roughness=base.material.roughnessMap?1:.86;base.material.side=THREE.DoubleSide;base.castShadow=false;base.receiveShadow=true;const f=new THREE.Group();f.add(base);TY.fort=f}
 const meshes=[];root.traverse(o=>{if(o.isMesh){meshes.push(o);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.layers.set(1)}});TY.meshes=meshes;
 const done=new Set();meshes.forEach(o=>{const m=o.material;if(o.isSkinnedMesh){if(done.has(m))return;done.add(m);
   // his hide: the 4096 colour map is the only map the model has, so its own shading becomes surface relief (wrinkles, scales, plates catch the light)
   m.metalness=.5;m.roughness=.45;m.envMapIntensity=1.2;m.color.setRGB(.95,.92,.95);m.emissive=new THREE.Color(0x060101);
   if(m.map&&!m.normalMap){try{m.normalMap=normalFromColor(m.map,TY.NK);m.normalScale.set(.6,.6)}catch(e){console.warn('World 3: relief map',e)}}
   rimGlow(m,0xff5a1e,3.2,TY.RIM);TY.bodyM=m}
  else{m.emissiveIntensity=2.4;m.metalness=.35;m.roughness=.5;TY.weapon=o;if(m.map&&!m.normalMap){try{m.normalMap=normalFromColor(m.map,TY.NK*.8);m.normalScale.set(1,1)}catch(e){}}rimGlow(m,0xff6a2a,3.4,TY.RIM*.6)}});   // the weapon's veins glow
 const inner=new THREE.Group();inner.add(root);inner.rotation.y=-Math.PI/2;root.position.set(-.236,-.19,0);   // he faces +X in the file; the game faces +Z
 const outer=new THREE.Group();outer.add(inner);outer.scale.setScalar(TY.SC);outer.traverse(o=>o.layers.set(1));
 Object.assign(TY,{root,inner,g:outer});
 const find=n=>{let r=null;root.traverse(o=>{if(!r&&o.name.replace(/_\d+$/,'')===n)r=o});return r};
 TY.hips=find('mixamorigHips');TY.head=find('mixamorigHead');TY.hand=find('mixamorigRightHand');TY.footL=find('mixamorigLeftFoot');TY.footR=find('mixamorigRightFoot');TY.chest=find('mixamorigSpine2');
 const clips={};gltf.animations.forEach(c=>clips[c.name]=c);TY.clips=clips;
 const hn=TY.hips.name;
 // the leap carries him forward in the file: take that travel out of the hips and move the whole boss instead (no sliding, he lands where he hits)
 const stripMove=c=>{const tr=c&&c.tracks.find(t=>t.name===hn+'.position');if(!tr)return null;const v=tr.values,n=tr.times.length,x0=v[0],z0=v[2],dx=new Float32Array(n),dz=new Float32Array(n);for(let i=0;i<n;i++){dx[i]=v[i*3]-x0;dz[i]=v[i*3+2]-z0;v[i*3]=x0;v[i*3+2]=z0}return {T:tr.times,dx,dz}};
 TY.rm={Attack_5:stripMove(clips.Attack_5)};
 // the turns rotate his hips a quarter turn: take that yaw out of the hips and turn the whole boss by the same curve, so he pivots on his feet
 const stripYaw=c=>{const tr=c&&c.tracks.find(t=>t.name===hn+'.quaternion');if(!tr)return null;const v=tr.values,n=tr.times.length,q=new THREE.Quaternion(),f=new V3(),ry=new THREE.Quaternion(),Y=new V3(0,1,0),d=new Float32Array(n);let h0=0,prev=0,acc=0;
  for(let i=0;i<n;i++){q.fromArray(v,i*4);f.set(0,0,1).applyQuaternion(q);const h=Math.atan2(f.x,f.z);if(i===0){h0=h;prev=h}acc+=angN(h-prev);prev=h;d[i]=acc;ry.setFromAxisAngle(Y,-acc);q.premultiply(ry);q.toArray(v,i*4)}return {T:tr.times,d}};
 TY.yaw={Turn_left:stripYaw(clips.Turn_left),Turn_right:stripYaw(clips.Turn_right)};
 const mixer=new THREE.AnimationMixer(root);const acts={};for(const k in clips){const a=mixer.clipAction(clips[k]);if(!/Idle|Walk|Static/.test(k)){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}acts[k]=a}
 Object.assign(TY,{mixer,acts,cur:null,curName:'',curT0:0,ts:1});
 tyPlay('Idle_1',0);mixer.update(0)}
function curveAt(C,arr,t){const T=C.T,n=T.length;if(t<=T[0])return arr[0];if(t>=T[n-1])return arr[n-1];let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m]<=t)lo=m;else hi=m}const k=(t-T[lo])/(T[hi]-T[lo]);return arr[lo]+(arr[hi]-arr[lo])*k}
function tyPlay(name,fade=.28,ts=1,from=0){const a=TY.acts[name];if(!a)return;const cur=TY.cur;if(cur===a&&a.isRunning()&&!from){if(Math.abs(TY.ts-ts)>.001){a.setEffectiveTimeScale(ts);TY.ts=ts}return}a.reset();a.setEffectiveTimeScale(ts);a.setEffectiveWeight(1);a.time=from;a.play();
 if(cur&&cur!==a&&fade>0)cur.crossFadeTo(a,fade,false);else if(cur&&cur!==a)cur.stop();TY.cur=a;TY.curName=name;TY.ts=ts;TY.curT0=now()-from/ts;TY.rmPrev=0;TY.yawPrev=0}
function tyClipT(){return TY.cur?TY.cur.time:0}

// ---------------------------------------------------------------- THE REALM: a floating arena over an abyss, under an eclipse
const AB={R:170,built:false,ticks:[],lights:[],seed:1};
function srnd(){AB.seed=(AB.seed*16807)%2147483647;return AB.seed/2147483647}
const sr=(a,b)=>a+srnd()*(b-a);
function cvTex(w,h,draw,rep,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
function noiseImg(g,w,h,base,amp,sc){const id=g.createImageData(w,h),d=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=(Math.sin(x*sc*1.7+Math.sin(y*sc*.9)*2)+Math.sin(y*sc*1.3+Math.sin(x*sc*.7)*2.3))*.25+.5;const r=srnd();const k=(y*w+x)*4,v=amp*(n*.6+r*.4);d[k]=base[0]+v*base[3];d[k+1]=base[1]+v*.7*base[3];d[k+2]=base[2]+v*1.1*base[3];d[k+3]=255}g.putImageData(id,0,0)}
let ABT=null;
function abyssTextures(){if(ABT)return ABT;AB.seed=4242;
 // obsidian flagstones at 1024: worn faces, bevelled edges, dark grout, chips and scratches (the relief map is worked out from this)
 const slab=cvTex(1024,1024,(g,w,h)=>{noiseImg(g,w,h,[40,33,50,1],30,.025);const N=8,s=w/N;
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const ox=(j%2)*s*.5;const x=i*s+ox,y=j*s;const v=50+srnd()*30;g.fillStyle=`rgba(${v+2},${v-6},${v+14},.85)`;g.fillRect(x+6,y+6,s-12,s-12);
    const gr=g.createLinearGradient(x,y,x+s,y+s);gr.addColorStop(0,'rgba(255,235,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=gr;g.fillRect(x+6,y+6,s-12,s-12);
    g.strokeStyle='rgba(120,96,156,.5)';g.lineWidth=4;g.strokeRect(x+6,y+6,s-12,s-12);g.strokeStyle='rgba(4,2,6,.95)';g.lineWidth=7;g.strokeRect(x+1,y+1,s-2,s-2);
    for(let q=0;q<3;q++){g.strokeStyle=`rgba(0,0,0,${.3+srnd()*.35})`;g.lineWidth=1+srnd()*1.5;g.beginPath();let cx=x+10+srnd()*(s-20),cy=y+10+srnd()*(s-20);g.moveTo(cx,cy);for(let z=0;z<4;z++){cx+=(srnd()-.5)*34;cy+=(srnd()-.5)*34;g.lineTo(cx,cy)}g.stroke()}}
   for(let k=0;k<420;k++){g.fillStyle=`rgba(170,140,210,${srnd()*.16})`;g.fillRect(srnd()*w,srnd()*h,2+srnd()*4,2+srnd()*4)}},7);
 const rock=cvTex(256,256,(g,w,h)=>{noiseImg(g,w,h,[22,16,18,1],40,.09);for(let k=0;k<60;k++){g.strokeStyle=`rgba(0,0,0,${.2+srnd()*.3})`;g.lineWidth=1+srnd()*2;g.beginPath();let x=srnd()*w,y=srnd()*h;g.moveTo(x,y);for(let q=0;q<4;q++){x+=(srnd()-.5)*40;y+=srnd()*30;g.lineTo(x,y)}g.stroke()}},3);
 // the realm's rock: the same cracked volcanic stone, lit for the open arena (the cave keeps the dark one above)
 const rockL=cvTex(512,512,(g,w,h)=>{noiseImg(g,w,h,[80,66,72,1],56,.045);for(let k=0;k<160;k++){g.strokeStyle=`rgba(10,4,8,${.25+srnd()*.35})`;g.lineWidth=1.5+srnd()*3;g.beginPath();let x=srnd()*w,y=srnd()*h;g.moveTo(x,y);for(let q=0;q<5;q++){x+=(srnd()-.5)*70;y+=srnd()*55;g.lineTo(x,y)}g.stroke()}
   for(let k=0;k<500;k++){g.fillStyle=`rgba(${150+srnd()*60},${120+srnd()*50},${130+srnd()*60},${srnd()*.18})`;g.fillRect(srnd()*w,srnd()*h,2+srnd()*5,2+srnd()*5)}},3);
 // the glow layer over the arena: rune rings, a central sigil, and molten cracks running out to the edge
 const glow=cvTex(1024,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const C=w/2,Rr=w/2;g.translate(C,C);
   const ring=(r,col,lw,blur)=>{g.save();g.shadowColor=col;g.shadowBlur=blur;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(0,0,r*Rr,0,Math.PI*2);g.stroke();g.restore()};
   const runes=(r,n,col,sz)=>{g.save();g.shadowColor=col;g.shadowBlur=10;g.strokeStyle=col;g.lineWidth=4;for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2);g.translate(0,-r*Rr);g.beginPath();const k=(i*7)%5;
     if(k===0){g.moveTo(-sz,sz);g.lineTo(0,-sz);g.lineTo(sz,sz);g.moveTo(-sz*.5,0);g.lineTo(sz*.5,0)}else if(k===1){g.moveTo(0,-sz);g.lineTo(0,sz);g.moveTo(-sz,-sz*.3);g.lineTo(sz,sz*.3)}else if(k===2){g.arc(0,0,sz*.7,0,Math.PI*1.5)}else if(k===3){g.moveTo(-sz,-sz);g.lineTo(sz,sz);g.moveTo(sz,-sz);g.lineTo(-sz,sz);g.moveTo(0,-sz);g.lineTo(0,sz)}else{g.moveTo(-sz,sz);g.lineTo(-sz,-sz);g.lineTo(sz,-sz*.2);g.lineTo(-sz*.2,sz*.3)}
     g.stroke();g.restore()}g.restore()};
   // molten cracks
   g.save();g.lineCap='round';for(let k=0;k<26;k++){let a=srnd()*Math.PI*2,r=.08+srnd()*.25;let x=Math.cos(a)*r*Rr,y=Math.sin(a)*r*Rr;g.beginPath();g.moveTo(x,y);const L=6+srnd()*10;
     for(let q=0;q<L;q++){a+=(srnd()-.5)*.6;const st=(14+srnd()*30);x+=Math.cos(a)*st;y+=Math.sin(a)*st;g.lineTo(x,y);if(Math.hypot(x,y)>Rr*.97)break}
     g.shadowColor='#ff5a10';g.shadowBlur=16;g.strokeStyle='#ff6a1a';g.lineWidth=3.5+srnd()*4;g.stroke();g.shadowBlur=0;g.strokeStyle='#ffd27a';g.lineWidth=1.5;g.stroke()}g.restore();
   ring(.2,'#a24aff',6,18);ring(.235,'#7a2aff',3,10);runes(.2175,24,'#c890ff',12);
   ring(.5,'#8a3aff',5,16);runes(.53,40,'#b070ff',13);ring(.56,'#6a2ae0',2.6,8);
   ring(.86,'#9a40ff',6,20);runes(.9,64,'#c890ff',13);ring(.94,'#6a1ae0',3.2,10);
   // the sigil he lands on
   g.save();g.shadowColor='#ff7a2a';g.shadowBlur=20;g.strokeStyle='#ff8a3a';g.lineWidth=6;g.beginPath();for(let i=0;i<=7;i++){const a=i*Math.PI*2*3/7-Math.PI/2;const x=Math.cos(a)*.17*Rr,y=Math.sin(a)*.17*Rr;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore();
   ring(.06,'#ffb060',7,22)},null);
 glow.wrapS=glow.wrapT=THREE.ClampToEdgeWrapping;
 return ABT={slab,rock,rockL,glow}}
function rockMaterial(col){const T=abyssTextures();return new THREE.MeshStandardMaterial({color:col||0xb8aab0,map:T.rockL,roughness:.92,metalness:.04,flatShading:true})}
function jagLathe(pts,seg,jit,seed){AB.seed=seed||7;const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);const P=g.attributes.position;const m=new Map();
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const k=Math.round(x*10)+','+Math.round(y*10)+','+Math.round(z*10);let o=m.get(k);if(!o){const r=Math.hypot(x,z);o=r<.01?[1,0]:[1+(srnd()-.5)*jit,(srnd()-.5)*jit*6];m.set(k,o)}P.setXYZ(i,x*o[0],y+o[1],z*o[0])}
 g.computeVertexNormals();return g}
// ---- the sky: storm clouds, an eclipsed sun with a burning corona, lightning flashes
function abyssSky(){const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{uT:{value:0},uFlash:{value:0},uDark:{value:0},uRage:{value:0},uWin:{value:0},uGold:{value:0},uEcl:{value:new V3(-.12,.30,-.95).normalize()}},
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w;}',
 // One sky for both encounters, including the glow released on victory.
 fragmentShader:`
 uniform float uT,uFlash,uDark,uRage,uWin,uGold;
 uniform vec3 uEcl;
 varying vec3 vW;
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
 float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
 vec3 stars(vec3 d,float sc,float th,float sz,float sd){
    vec3 p=d*sc+sd,i=floor(p),f=fract(p)-.5;
    float r=h3(i);if(r<th)return vec3(0.);
    vec3 o=vec3(h3(i+3.1),h3(i+7.7),h3(i+1.3))-.5;
    float dd=length(f-o*.6);
    float b=pow((r-th)/(1.-th),2.2);
    float tw=.8+.2*sin(uT*(1.3+r*3.)+r*40.);
    return mix(vec3(1.,.82,.66),vec3(.67,.8,1.),h3(i+5.5))*(1.-smoothstep(sz*.15,sz,dd))*b*tw;
 }
 void main(){
    vec3 d=normalize(vW-cameraPosition);
    float n=fbm(d*2.1+vec3(0.,uT*.0015,0.));
    float n2=fbm(d*5.2+vec3(4.,1.,7.));
    float lane=fbm(d*3.3+vec3(9.,2.,5.));
    float e=dot(d,uEcl);
    float axis=dot(d,normalize(vec3(.25,1.,.15)))*2.6;
    float band=exp(-axis*axis);
    float az=atan(d.z,d.x);
    vec3 low=mix(vec3(.016,.02,.09),vec3(.09,.026,.075),uGold);
    vec3 high=mix(vec3(.29,.07,.52),vec3(.68,.18,.043),uGold);
    vec3 neb=mix(low,high,smoothstep(.46,.86,n))*smoothstep(.34,.84,n)*(.45+.8*band);
    neb+=mix(vec3(.05,.29,.57),vec3(.64,.33,.16),uGold)*smoothstep(.58,.94,n2)*.55*(.4+band);
    neb*=1.-smoothstep(.42,.74,lane)*.82;
    float ridge=.26+.09*sin(az*3.+uT*.12)+.055*sin(az*8.-uT*.18)+.14*(n-.5);
    float dy=d.y-ridge;
    float veil=exp(-abs(dy)*mix(28.,6.,step(0.,dy)))*smoothstep(.02,.2,d.y);
    float strand=.47+.22*sin(76.*az+dy*3.+uT)+.22*sin(143.*az-uT*1.35+lane*21.);
    float variation=.5+.5*sin(az*5.+uT*.23+dy*5.);
    vec3 silk=mix(vec3(.028,.47,.57),vec3(.46,.075,.85),variation);
    silk=mix(silk,mix(vec3(1.,.32,.045),vec3(1.,.72,.19),variation),uGold);
    vec3 c=vec3(.004,.003,.012)+neb+mix(silk,vec3(1.,.6,.25),uWin)*veil*strand*(.26+n2);
    c+=stars(d,260.,.80,.30,0.)*1.6+stars(d,120.,.93,.22,11.)*3.4+stars(d,48.,.985,.34,23.)*1.8*(.6+band);
    // A crescent with a thin, tilted dust ring lies behind the eastern islands.
    vec3 satellite=normalize(vec3(.82,.35,.49));
    float front=dot(d,satellite);
    if(front>.89){
      vec3 east=normalize(cross(satellite,vec3(0.,1.,0.)));
      vec2 uv=vec2(dot(d,east),dot(d,cross(east,satellite)));
      uv=mat2(.932,.362,-.362,.932)*uv;
      float r=length(uv);
      float z=sqrt(max(.0,.021025-r*r));
      float lit=max(0.,dot(vec3(uv,z)/.145,normalize(vec3(.92,.32,-.33))));
      float belt=n2*.58+.24+.12*sin(uv.y*130.+n*13.)+.06*sin(uv.y*470.+n*26.);
      vec3 tint=mix(vec3(.18,.53,1.),vec3(1.,.65,.24),uGold);
      vec3 planet=low*.32+tint*(belt*lit+.37*exp(-abs(.144-r)*480.));
      c=mix(c,planet,1.-smoothstep(.143,.146,r));
      c+=tint*.07*exp(-abs(.145-r)*88.);
      float ring=length(uv*vec2(1.,4.4));
      float dust=smoothstep(.17,.205,ring)*(1.-smoothstep(.24,.32,ring));
      dust*=1.-.88*smoothstep(.001,.004,.007-abs(ring-.253));
      c+=tint*dust*(.19+.086*sin(ring*335.)+.044*sin(ring*886.))*(uv.y<0.?1.:smoothstep(.144,.147,r));
    }
    c+=mix(vec3(.058,.033,.087),vec3(.18,.065,.032),uGold)*exp(-abs(d.y-.025)*9.)*(.3+n);
    c+=vec3(1.,.66,.38)*exp((e-1.)*3.5)*.05*(.65+.45*n);
    if(e>.91){
      float an=acos(clamp(e,-1.,1.));
      float disc=1.-smoothstep(.052,.0545,an);
      float o=max(an-.053,0.);
      float ra=atan(dot(d,normalize(cross(uEcl,vec3(0.,1.,0.)))),d.y-uEcl.y*e);
      float rays=.55+.45*n3(vec3(ra*7.,uT*.08,1.))*n3(vec3(ra*19.,2.,uT*.05));
      float orbit=abs(an-.124-.009*sin(ra*6.+uT*.32)*(1.-uGold));
      float jewels=pow(max(0.,cos(ra*24.-uT*.5)),18.);
      c+=vec3(.98,.54,.14)*(exp(-orbit*480.)*(.18+1.5*jewels)+.36*exp(-abs(an-.15)*650.)*step(.35,fract(ra*11.45916)));
      c+=mix(vec3(.12,.46,.95),vec3(1.,.43,.035),uGold)*exp(-abs(an-.18)*80.)*rays;
      float cor=exp(-o*160.)*3.2+exp(-o*34.)*.6*rays+exp(-o*9.)*.12*rays;
      c+=mix(vec3(1.,.70,.40),vec3(1.,.2,.05),uRage)*cor*(1.-disc)*(1.+uRage*.5);
      float coin=exp(-abs(an-.046)*490.)+.63*exp(-abs(an-.035)*330.)*step(.05,cos(ra*36.-uT*.57));
      coin+=smoothstep(.035,.045,an)*.1+.05*(1.+sin(ra*2.+uT*.33));
      c=mix(c,vec3(.96,.55,.08)*coin*uGold,disc*(1.-uWin));
      c+=vec3(1.,.86,.62)*disc*uWin*2.2;
    }
    c+=vec3(.62,.52,.95)*uFlash*(.12+n*.45);
    c*=1.-.6*uDark;
    c=mix(c,c*vec3(1.55,.48,.34)+vec3(.035,0.,0.),uRage*.72);
    c=mix(c,c*1.5+vec3(.07,.055,.04),uWin*.6);
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
 }`});
 const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat);m.scale.setScalar(2000);m.frustumCulled=false;m.renderOrder=-1;return m}
// One set of values drives the atmosphere, material highlights, and floor contact.
// The camera can approach either boss from all sides. Keep the heraldry behind the
// silhouette, in world space, so weapons, cover and other players can occlude it.
const regalia={
 time:{value:0},gold:{value:0},rage:{value:0},glory:{value:0},charge:{value:0},
 footL:{value:new THREE.Vector4()},footR:{value:new THREE.Vector4()},
 centre:new V3(),direction:new V3(),p:new V3()
};
function heraldry(parent){
 const material=new THREE.ShaderMaterial({
  transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,
  uniforms:{uTime:regalia.time,uGold:regalia.gold,uRage:regalia.rage,uCharge:regalia.charge,uAlpha:{value:0}},
  vertexShader:`varying vec2 glyph;
   void main(){glyph=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 glyph;
   uniform float uTime,uGold,uRage,uCharge,uAlpha;
   float arc(float r,float radius,float size){return 1.-smoothstep(size,size+.006,abs(r-radius));}
   void main(){
     float r=length(glyph);
     float a=atan(glyph.y,glyph.x);
     float t=uTime*.08;
     float spin=a+t;
     float tick=abs(fract((a-t)*15.278875)-.5);
     float tooth=1.-smoothstep(.055,.155,tick);
     float boundary=arc(r,.705,.0035);
     float inscription=arc(r,.749,.008)*tooth;
     float halo=exp(-abs(r-.69)*17.)*.22+exp(-abs(r-.61)*7.)*.06;
     float interrupted=smoothstep(-.32,-.26,cos(spin*6.));
     float ring=arc(r,.61,.003)*interrupted;
     float ray=pow(max(0.,cos(12.*spin)),22.);
     float blade=abs(fract(spin*1.9098593)-.5);
     float diamond=abs(r-.748)*8.+blade*8.;
     float gem=1.-smoothstep(.22,.32,diamond);
     float diamondEdge=1.-smoothstep(.035,.115,abs(diamond-.7));
     float rays=ray*exp(-abs(r-.75)*8.)*(1.-smoothstep(.82,.96,r));
     float f=halo+.62*boundary+inscription*.66+.39*ring+.83*diamondEdge+2.*gem+.69*rays;
     vec3 shade=mix(vec3(.12,.69,1.),vec3(1.,.09,.04),uRage);
     shade=mix(shade,vec3(1.,.46,.055),uGold);
     vec3 edge=mix(vec3(.44,.94,1.),vec3(1.,.92,.51),uGold);
     vec3 col=mix(shade,edge,clamp(gem+ray*.53+boundary*.17,0.,1.));
     col*=f*(.87+.13*cos(6.*a+uTime))*(1.+uCharge*.75);
     gl_FragColor=vec4(col,uAlpha*smoothstep(.39,.53,r)*(1.-smoothstep(.91,.99,r)));
   }`
 });
 const mesh=new THREE.Mesh(new THREE.RingGeometry(.38,1,112),material);
 mesh.name='Abyss • boss sigil';mesh.visible=false;mesh.layers.set(1);
 parent.add(mesh);AB.sigil=mesh;
}
function stoneLight(mat,ground){
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+(ground?'|step':'|haze');
 mat.onBeforeCompile=(sh,renderer)=>{
   previous.call(mat,sh,renderer);
   Object.assign(sh.uniforms,{arGold:regalia.gold,arWin:regalia.glory,arLeft:regalia.footL,arRight:regalia.footR});
   const output='gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
   const groundSource=`
      vec2 lp=vCP.xz-arLeft.xz, rp=vCP.xz-arRight.xz;
      float contact=max(arLeft.w*exp(-dot(lp,lp)*arLeft.y),arRight.w*exp(-dot(rp,rp)*arRight.y));
      outgoingLight*=1.-contact*.79;
      outgoingLight*=mix(vec3(.77,.79,.84),vec3(1.,.87,.71),arGold);
      outgoingLight+=mix(vec3(.055,.19,.31),vec3(.49,.14,.025),arGold)*cyF.g*(.6+arWin*.4);
   `;
   const wallSource=`
      float distanceFog=smoothstep(95.,720.,length(vRP-cameraPosition));
      float fresnel=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      vec3 haze=mix(vec3(.064,.108,.244),vec3(.31,.112,.067),arGold);
      float valley=1.-smoothstep(-20.,120.,vRP.y);
      float spark=1.-smoothstep(.03,.15,rkCav);
      outgoingLight*=mix(vec3(.39,.5,.74),vec3(.64,.45,.45),arGold);
      outgoingLight+=haze*(fresnel*fresnel*.22+valley*.08+spark*.15+arWin*.06);
      outgoingLight=mix(outgoingLight,haze*(.31+.19*valley),distanceFog*.48);
   `;
   sh.fragmentShader='uniform float arGold,arWin;uniform vec4 arLeft,arRight;\n'+sh.fragmentShader.replace(output,'{'+(ground?groundSource:wallSource)+'}\n'+output);
 };
}
function regaliaTick(t,dt){
 const st=regalia,giant=DG.on,win=AB.sky.material.uniforms.uWin.value;
 st.time.value=t;
 st.gold.value+=((giant?1:0)-st.gold.value)*Math.min(1,dt*4);
 st.rage.value=AB.sky.material.uniforms.uRage.value;
 st.glory.value=win;
 AB.sky.material.uniforms.uGold.value=st.gold.value;
 const gold=st.gold.value;
 const heat=st.rage.value;
 const attack=B.st==='trans'||B.st==='attack'||(MX.list.length&&B.st!=='dead');
 st.charge.value+=((attack?1:0)-st.charge.value)*Math.min(1,dt*6);
 if(AB.rim){
   AB.rim.color.setRGB(.27+.73*gold+.22*heat,.77-.22*gold-.24*heat,1.-.81*gold-.32*heat);
   AB.rim.intensity=1.52+.23*st.charge.value;
 }
 hemi.color.setRGB(.39+.35*gold,.49+.06*gold,.84-.43*gold);
 hemi.groundColor.setRGB(.1+.12*gold,.044+.03*gold,.19-.14*gold);
 if(AB.fill)AB.fill.color.setRGB(.69+.31*gold,.79,.98-.47*gold);
 const mesh=AB.sigil;
 const alive=B.ty&&B.g&&B.g.visible&&B.g.parent;
 const alpha=!alive?0:B.st==='dead'?1.-sstep(0,1.6,t-B.dead):1;
 const size=giant?DG.H/44:1;
 function foot(bone,target){
   if(!bone||alpha<=0){target.value.w=0;return}
   bone.getWorldPosition(st.p);
   const radius=(giant?6.4:4.6)*size;
   target.value.set(st.p.x,1/(radius*radius),st.p.z,alpha*(1.-sstep(radius*.46,radius*1.8,st.p.y)));
 }
 foot(giant?DG.bones.Foot_L:TY.footL,st.footL);
 foot(giant?DG.bones.Foot_R:TY.footR,st.footR);
 const anchor=giant?DG.bones.AfroBase:TY.chest;
 mesh.visible=!!(anchor&&alpha>0);
 if(!mesh.visible)return;
 anchor.getWorldPosition(st.centre);
 if(!giant)st.centre.y+=2.4;
 const axis=st.direction.subVectors(cam.position,st.centre);
 const distance=axis.length()/size;
 axis.normalize();
 mesh.position.copy(st.centre).addScaledVector(axis,-size*(giant?14:11));
 mesh.quaternion.copy(cam.quaternion);
 mesh.scale.setScalar(size*(giant?29:21)*(1.+.1*st.charge.value));
 const fade=sstep(16,38,distance)*(1.-sstep(220,370,distance));
 mesh.material.uniforms.uAlpha.value=alpha*fade*(giant?.72:.59)*(B.st==='break'?.4:1.);
}
// ---- glowing tears in the sky and along the islands
function riftMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{uT:{value:0},uSeed:{value:Math.random()*10}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;uniform float uSeed;varying vec2 vUv;float h(float x){return fract(sin(x*91.7+uSeed)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}\nvoid main(){float y=vUv.y;float cx=.5+(n1(y*7.+uSeed)-.5)*.34+(n1(y*23.+uSeed*2.)-.5)*.1;float w=(.012+.05*sin(y*3.14159))*(.8+.4*n1(y*13.+uT*1.7));float d=abs(vUv.x-cx);\nfloat core=1.-smoothstep(w*.25,w,d);float glow=exp(-d/(w*3.5+.002))*.8;float a=(core+glow)*smoothstep(0.,.12,y)*(1.-smoothstep(.88,1.,y));vec3 c=mix(vec3(.13,.72,1.),vec3(1.,.85,1.),core);gl_FragColor=vec4(c*a*(1.3+.3*sin(uT*3.+y*20.)),a);}'})}
// ---- the molten falls pouring off the islands into the abyss
function fallMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{uT:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\nvoid main(){vec2 p=vec2(vUv.x*6.,vUv.y*14.+uT*2.2);float s=n(p)*.6+n(p*2.3)*.4;float edge=smoothstep(0.,.25,vUv.x)*(1.-smoothstep(.75,1.,vUv.x));float a=edge*smoothstep(0.,.5,vUv.y)*(.55+.45*s);vec3 c=mix(vec3(1.,.3,.04),vec3(1.,.8,.4),s*s);gl_FragColor=vec4(c*a*1.4,a);}'})}
function barrierMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{uT:{value:0},uNear:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;uniform float uNear;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\nvoid main(){float s=n(vec2(vUv.x*120.,vUv.y*6.-uT*.8))*.6+n(vec2(vUv.x*300.,vUv.y*14.-uT*1.6))*.4;float a=(1.-vUv.y)*(1.-vUv.y)*(.12+.5*uNear)*(.4+.8*s)+(1.-smoothstep(0.,.04,vUv.y))*.5;gl_FragColor=vec4(vec3(.55,.2,1.)*a,a);}'})}
function boneMaterial(){return new THREE.MeshStandardMaterial({color:0xcfc2a2,roughness:.7,metalness:0,flatShading:true})}
function chainLinks(paths){const geo=new THREE.TorusGeometry(1.7,.5,6,10);const mat=new THREE.MeshStandardMaterial({color:0x5a5260,metalness:.8,roughness:.4});
 const pts=[];paths.forEach(P=>{const N=Math.max(2,Math.floor(P.len/2.7));for(let i=0;i<N;i++){const t=i/(N-1);const p=P.at(t),p2=P.at(Math.min(1,t+1/N));pts.push([p,p2,i])}});
 const im=new THREE.InstancedMesh(geo,mat,pts.length);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),S1=new V3(1,1,1),dir=new V3(),Z=new V3(0,0,1),X=new V3(1,0,0);
 pts.forEach(([p,p2,i],k)=>{dir.copy(p2).sub(p);if(dir.lengthSq()<1e-6)dir.set(0,-1,0);dir.normalize();Q.setFromUnitVectors(X,dir);Q2.setFromAxisAngle(X,(i%2)*Math.PI/2);Q.multiply(Q2);M.compose(p,Q,S1);im.setMatrixAt(k,M)});
 im.castShadow=true;im.receiveShadow=false;im.layers.set(1);return im}
function catenary(a,b,sag){const len=a.distanceTo(b)*1.08;return {len,at:t=>new V3().lerpVectors(a,b,t).add(new V3(0,-Math.sin(t*Math.PI)*sag,0))}}
function dangling(a,dirXZ,reach,drop){const b=new V3(a.x+dirXZ.x*reach,a.y-drop,a.z+dirXZ.z*reach);const len=reach+drop;return {len,at:t=>{const p=new V3().lerpVectors(a,b,t);p.y=a.y-drop*Math.pow(t,1.6)-Math.sin(t*Math.PI)*reach*.15;return p}}}
// ---- props
function addM(par,geo,mat,x,y,z,ry,rx,rz,sx,sy,sz){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);if(sx)m.scale.set(sx,sy||sx,sz||sx);m.castShadow=true;m.receiveShadow=true;par.add(m);return m}
function tower(par,x,y,z,h,r,mats){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);const broken=srnd()<.6;const H=broken?h*sr(.55,.85):h;
 addM(g,new THREE.CylinderGeometry(r*.92,r*1.12,H,10),mats.stone,0,H/2,0);
 if(!broken){addM(g,new THREE.CylinderGeometry(r*1.15,r*1.15,2.2,10),mats.stone,0,H+1.1,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;addM(g,new THREE.BoxGeometry(r*.5,2.6,r*.4),mats.stone,Math.cos(a)*r*1.05,H+3.3,Math.sin(a)*r*1.05,-a)}addM(g,new THREE.ConeGeometry(r*1.2,h*.45,10),mats.roof,0,H+3+h*.22,0)}
 else{for(let i=0;i<5;i++){const a=srnd()*Math.PI*2;addM(g,new THREE.BoxGeometry(r*.6,sr(2,7),r*.5),mats.stone,Math.cos(a)*r*.8,H+sr(0,2),Math.sin(a)*r*.8,a,sr(-.4,.4),sr(-.4,.4))}}
 for(let i=0;i<4;i++){const a=srnd()*Math.PI*2,yy=sr(.25,.85)*H;addM(g,new THREE.BoxGeometry(.9,2.4,.4),mats.glowO,Math.cos(a)*r*1.02,yy,Math.sin(a)*r*1.02,-a+Math.PI/2)}
 return g}
function statue(par,x,y,z,s,ry,mats){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);par.add(g);const M=mats.statue;
 addM(g,new THREE.BoxGeometry(9,3,9),mats.stone,0,1.5,0);addM(g,new THREE.CylinderGeometry(2.3,2.9,7,10),M,0,7,0,0,-.15);   // kneeling body
 addM(g,new THREE.BoxGeometry(5.6,1.6,3.6),M,0,10.2,0);addM(g,new THREE.SphereGeometry(1.5,12,10),M,0,12.3,.3);   // shoulders, head
 addM(g,new THREE.ConeGeometry(.45,2.6,8),M,-1.2,13.6,.2,0,0,.5);addM(g,new THREE.ConeGeometry(.45,2.6,8),M,1.2,13.6,.2,0,0,-.5);   // horns
 addM(g,new THREE.CylinderGeometry(.7,.6,5,8),M,-2.6,8.2,1.4,0,-.9,.25);addM(g,new THREE.CylinderGeometry(.7,.6,5,8),M,2.6,8.2,1.4,0,-.9,-.25);   // arms reaching to the sword
 addM(g,new THREE.BoxGeometry(1,16,.35),M,0,7.6,4.2,0,.08);addM(g,new THREE.BoxGeometry(4.2,.7,.7),M,0,12.4,3.8);   // great sword planted in front
 addM(g,new THREE.SphereGeometry(.42,8,6),mats.glowV,-.55,12.5,1.62);addM(g,new THREE.SphereGeometry(.42,8,6),mats.glowV,.55,12.5,1.62);   // eyes still burning
 return g}
function skeleton(par,x,y,z,s,ry,mats){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);par.add(g);const B=mats.bone;
 for(let i=0;i<14;i++){const t=i/13;addM(g,new THREE.CylinderGeometry(.55,.55,1.6,7),B,0,1+Math.sin(t*3)*.6,-t*22,0,Math.PI/2)}
 for(let i=0;i<8;i++){const zz=-3-i*1.9,r=4.6-i*.25;[-1,1].forEach(sd=>{const rib=addM(g,new THREE.TorusGeometry(r,.32,5,12,Math.PI*.62),B,0,1.3,zz,0,0,0);rib.rotation.set(0,sd>0?0:Math.PI,Math.PI/2+.2*sd)})}
 const sk=addM(g,new THREE.SphereGeometry(3.4,12,10),B,0,3,4.5,0,0,0,1,.85,1.25);addM(g,new THREE.BoxGeometry(4,1.4,3.2),B,0,1.1,7.4);
 addM(g,new THREE.SphereGeometry(.9,8,6),mats.dark,-1.2,3.6,7.6);addM(g,new THREE.SphereGeometry(.9,8,6),mats.dark,1.2,3.6,7.6);
 addM(g,new THREE.ConeGeometry(.7,5,8),B,-2.8,5.6,4.2,0,0,.7);addM(g,new THREE.ConeGeometry(.7,5,8),B,2.8,5.6,4.2,0,0,-.7);
 for(let i=0;i<2;i++)addM(g,new THREE.CylinderGeometry(.6,.4,11,7),B,(i?-1:1)*7,1,-6,0,0,(i?1:-1)*1.2);   // an arm bone flung out
 return g}
function obelisk(par,x,y,z,h,mats){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=srnd()*3;par.add(g);addM(g,new THREE.BoxGeometry(3.2,h,3.2),mats.obs,0,h/2,0);addM(g,new THREE.ConeGeometry(2.3,4,4),mats.obs,0,h+2,0,Math.PI/4);
 for(let i=0;i<5;i++)addM(g,new THREE.BoxGeometry(3.3,.35,3.3),mats.glowV,0,h*(.2+i*.15),0);return g}
function moltenRiver(par,pts,w,y){const shape=[];const geo=new THREE.BufferGeometry();const P=[],I=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;const nx=-dz/L,nz=dx/L;const ww=w*(.7+.3*Math.sin(i*1.3));P.push(pts[i][0]+nx*ww,y,pts[i][1]+nz*ww,pts[i][0]-nx*ww,y,pts[i][1]-nz*ww);if(i){const k=i*2;I.push(k-2,k-1,k,k-1,k+1,k)}}
 geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const m=new THREE.Mesh(geo,AB.lavaM);m.layers.set(1);par.add(m);return m}
function moltenFall(par,x,y,z,w,h,face){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,1),AB.fallM);m.position.set(x,y-h/2,z);m.rotation.y=face;m.layers.set(1);par.add(m);return m}
function island(par,x,y,z,r,depth,seed,deco){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);
 const prof=[[0.01,1.4],[r*.6,1.5],[r*.95,.9],[r,-1.5],[r*.92,-depth*.12],[r*.75,-depth*.3],[r*.5,-depth*.55],[r*.24,-depth*.82],[0.01,-depth]];
 const body=new THREE.Mesh(jagLathe(prof,22,.18,seed),AB.rockM);body.castShadow=false;body.receiveShadow=true;g.add(body);
 AB.seed=seed*13+5;if(deco)deco(g,r);return g}
function abyssMats(){const T=abyssTextures();return {
 stone:new THREE.MeshStandardMaterial({color:0xd6cad8,map:T.rockL,roughness:.88,flatShading:true}),roof:new THREE.MeshStandardMaterial({color:0x6a2a34,roughness:.7,metalness:.2,flatShading:true}),
 statue:new THREE.MeshStandardMaterial({color:0xe2d8e6,map:T.rockL,roughness:.8,metalness:.05,flatShading:true}),bone:boneMaterial(),dark:new THREE.MeshBasicMaterial({color:0x050206}),
 obs:new THREE.MeshStandardMaterial({color:0x2c2636,roughness:.2,metalness:.3,envMapIntensity:2.2,flatShading:true}),
 glowV:new THREE.MeshBasicMaterial({color:0xa050ff,toneMapped:false}),glowO:new THREE.MeshBasicMaterial({color:0xff7a2a,toneMapped:false})}}
// ---- the courtyard's paving where you fight: worn plates of blood-dark stone, cracks, grit and pebbles, rust-red seams (tiles seamlessly; a height map gives its relief)
function courtyardTex(){if(AB.cyT)return AB.cyT;AB.seed=8181;const N=1024,G=7,cells=[];
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const h=srnd();cells.push({x:(i+.15+srnd()*.7)/G,y:(j+.15+srnd()*.7)/G,c:h<.45?[54,27,21]:h<.8?[66,33,25]:[58,44,39],v:.78+srnd()*.4,seam:srnd()<.35})}
 // tileable value noise
 const P=64,lat=new Float32Array(P*P);for(let i=0;i<P*P;i++)lat[i]=srnd();const vn=(x,y,f)=>{x*=f;y*=f;const p=P%f===0?f:f;const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const g=(a,b)=>lat[(((b%f)+f)%f)*P+(((a%f)+f)%f)];return g(xi,yi)*(1-u)*(1-v)+g(xi+1,yi)*u*(1-v)+g(xi,yi+1)*(1-u)*v+g(xi+1,yi+1)*u*v};
 const fbm=(x,y)=>vn(x,y,4)*.5+vn(x,y,8)*.25+vn(x,y,16)*.15+vn(x,y,32)*.1;
 const col=new Uint8ClampedArray(N*N*4),hgt=new Uint8ClampedArray(N*N*4);
 for(let py=0;py<N;py++)for(let px=0;px<N;px++){const x=px/N,y=py/N;const wx=x+(vn(x,y,8)-.5)*.07+(vn(x,y,16)-.5)*.02,wy=y+(vn(x+.37,y+.11,8)-.5)*.07+(vn(x+.5,y+.2,16)-.5)*.02;
  let d1=9,d2=9,c1=null;const ci=Math.floor(wx*G),cj=Math.floor(wy*G);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=ci+di,jj=cj+dj,C=cells[((jj%G+G)%G)*G+((ii%G+G)%G)];const cx=C.x+Math.floor(ii/G),cy=C.y+Math.floor(jj/G);const d=Math.hypot(wx-cx,wy-cy);if(d<d1){d2=d1;d1=d;c1=C}else if(d<d2)d2=d}
  const edge=(d2-d1)*G,n=fbm(x,y),grit=vn(x,y,64)*.6+vn(x,y,128)*.4;const crack=1-Math.min(1,Math.max(0,(edge-.04)/.09));const rim=Math.max(0,1-Math.abs(edge-.16)/.07)*.25;
  const st=vn(x+.21,y+.63,4)*.6+vn(x,y,8)*.4;let k=c1.v*(.66+.6*n)*(.8+.4*grit)+rim;k*=1-crack*.82;k*=1-Math.max(0,st-.58)*1.1;let r=c1.c[0]*k,g=c1.c[1]*k,b=c1.c[2]*k;if(st>.62){r+=(st-.62)*60;g*=.9}
  if(c1.seam&&crack>.3){const s=(crack-.3)/.7;r+=s*70*(.6+.4*n);g+=s*8;b+=s*2}
  const o=(py*N+px)*4;col[o]=r;col[o+1]=g;col[o+2]=b;col[o+3]=255;const hv=Math.max(0,Math.min(255,(1-crack)*170+n*60+grit*25));hgt[o]=hgt[o+1]=hgt[o+2]=hv;hgt[o+3]=255}
 // pebbles and grit scattered over the plates
 const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.putImageData(new ImageData(col,N,N),0,0);
 const hv=document.createElement('canvas');hv.width=hv.height=N;const gh=hv.getContext('2d');gh.putImageData(new ImageData(hgt,N,N),0,0);
 for(let i=0;i<900;i++){const x=srnd()*N,y=srnd()*N,r=.8+srnd()*3.2,a=srnd()*3,l=srnd();for(const [ox,oy] of [[0,0],[N,0],[-N,0],[0,N],[0,-N]]){g.fillStyle=l<.5?'rgba(20,10,8,.55)':'rgba(150,110,96,.45)';g.beginPath();g.ellipse(x+ox,y+oy,r,r*.7,a,0,6.283);g.fill();gh.fillStyle='rgba(255,255,255,.6)';gh.beginPath();gh.ellipse(x+ox,y+oy,r,r*.7,a,0,6.283);gh.fill()}}
 const T=new THREE.CanvasTexture(cv);T.encoding=THREE.sRGBEncoding;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.anisotropy=8;
 const H=new THREE.CanvasTexture(hv);H.wrapS=H.wrapT=THREE.RepeatWrapping;
 // an irregular edge: opaque inside, broken away toward the rim so the fortress's own ground shows through
 const ac=document.createElement('canvas');ac.width=ac.height=512;const ga=ac.getContext('2d');const id=ga.createImageData(512,512),dd=id.data;
 for(let py=0;py<512;py++)for(let px=0;px<512;px++){const dx=px/256-1,dy=py/256-1,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);const nn=vn((a/6.283+1)*1,r*.5,16)*.6+vn((a/6.283+1),r,32)*.4;const v=(r<.86+nn*.1)?255:0;const o=(py*512+px)*4;dd[o]=dd[o+1]=dd[o+2]=v;dd[o+3]=255}
 ga.putImageData(id,0,0);const A=new THREE.CanvasTexture(ac);
 AB.cyT={map:T,height:H,alpha:A};return AB.cyT}
// ---- the realm: the Tyrant's own fortress (the artist's diorama, raised to titan scale) floating in deep space; you fight in its courtyard
// Model units are the diorama's own (the Tyrant is about 1 tall in them). The courtyard point FORT.X0 becomes the arena's centre.
const FORT={S:64,X0:-.3,R1:AB.R+2,R2:AB.R+48,done:false};
// the courtyard's height along its length (model units, sampled from the diorama from straight above): it climbs gently toward the gate
const FORT_H=[[3.5,.10],[2,.15],[0,.21],[-1,.24],[-2,.32],[-2.5,.40],[-3,.51],[-3.5,.55],[-4,.89]];
function fortH(x){const T=FORT_H;if(x>=T[0][0])return T[0][1];for(let i=1;i<T.length;i++){if(x>=T[i][0]){const a=T[i-1],b=T[i],k=(x-b[0])/(a[0]-b[0]);return b[1]+(a[1]-b[1])*k}}return T[T.length-1][1]}
FORT.Y0=fortH(FORT.X0);
// the two great braziers inside the arena and the four beyond it (model x, model z, radius, top of the bowl in model units)
const FORT_BRAZ=[[-.03,2.38,.58,1.0],[-.07,-2.31,.58,1.0],[-1.02,3.40,.3,.95],[-1.02,-3.47,.3,.95],[-4.07,1.57,.5,1.35],[-4.03,-1.53,.5,1.35]];
const fortToGame=(x,y,z)=>new V3(-z*FORT.S,(y-FORT.Y0)*FORT.S,(x-FORT.X0)*FORT.S);
// warp the diorama so its courtyard is perfectly level inside the arena (the slope is taken out, small bumps pressed flat; the braziers and walls keep their shape)
function fortFlatten(base){if(FORT.done)return;FORT.done=true;const G=base.geometry,P=G.attributes.position,N=G.attributes.normal,M=new THREE.Matrix4().compose(base.position,base.quaternion,base.scale),Mi=M.clone().invert();
 const v=new V3(),up=new V3(0,1,0).applyQuaternion(base.quaternion.clone().invert()).normalize();let flat=0,moved=0;
 const braz=FORT_BRAZ.slice(0,2).map(b=>[b[0],b[1],b[2]*1.12]);
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);const gx=-v.z*FORT.S,gz=(v.x-FORT.X0)*FORT.S,r=Math.hypot(gx,gz);if(r>FORT.R2)continue;
  const w=1-sstep(FORT.R1,FORT.R2,r),d=(fortH(v.x)-FORT.Y0)*w;v.y-=d;if(Math.abs(d)>1e-5)moved++;
  if(r<FORT.R1-4&&Math.abs(v.y-FORT.Y0)*FORT.S<2.6&&!braz.some(b=>Math.hypot(v.x-b[0],v.z-b[1])<b[2])){v.y=FORT.Y0-.02/FORT.S;if(N)N.setXYZ(i,up.x,up.y,up.z);flat++}
  v.applyMatrix4(Mi);P.setXYZ(i,v.x,v.y,v.z)}
 P.needsUpdate=true;if(N)N.needsUpdate=true;G.computeBoundingSphere();G.computeBoundingBox();return {flat,moved}}
// a fine tiling grain added to a material up close (the 4096 maps are stretched over a titan-sized fortress): breaks up the blur under your feet
function detailTex(){if(AB.detT)return AB.detT;AB.seed=515;const t=cvTex(512,512,(g,w,h)=>{noiseImg(g,w,h,[128,128,128],60,3);const id=g.getImageData(0,0,w,h),d=id.data;
  for(let k=0;k<140;k++){let x=srnd()*w,y=srnd()*h,a=srnd()*6.28;g.strokeStyle='rgba(30,30,30,'+(.2+srnd()*.35)+')';g.lineWidth=.6+srnd()*1.6;g.beginPath();g.moveTo(x,y);for(let s=0;s<6;s++){a+=(srnd()-.5)*1.2;x+=Math.cos(a)*(6+srnd()*12);y+=Math.sin(a)*(6+srnd()*12);g.lineTo(x,y)}g.stroke()}},1,false);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;AB.detT=t;return t}
function addDetail(m,scale,amt){const det=detailTex();m.userData.det={value:det};const prev=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.tDet=m.userData.det;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tDet;varying vec3 vWP;').replace('#include <map_fragment>','#include <map_fragment>\n{float dd=clamp(1.-length(vWP-cameraPosition)/260.,0.,1.);float dt=texture2D(tDet,vWP.xz/'+scale.toFixed(2)+').r*.6+texture2D(tDet,vWP.xz/'+(scale*.31).toFixed(2)+').r*.4;diffuseColor.rgb*=mix(1.,.55+dt*.9,'+amt.toFixed(2)+'*dd);}')};
 const key=(m.customProgramCacheKey?m.customProgramCacheKey():'')+'|det'+scale;m.customProgramCacheKey=()=>key;m.needsUpdate=true}
// ---- ROCK SKIN: close-up stone detail for the fortress, the island and every rock of the realm. The purchased diorama is a small model blown up
// to arena size, so its own texture smears; this lays real stone over it in world space (tri-planar, no stretching on walls): pitted, cracked,
// ridged rock in three sizes (great slabs far away, chisel-sized grain up close), with its own surface relief and soot in the cracks.
function rockTex(){if(AB.rockT)return AB.rockT;const N=1024;let sd=4242;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const P=128,lat=new Float32Array(P*P);for(let i=0;i<P*P;i++)lat[i]=rr();
 const vn=(x,y,f)=>{x*=f;y*=f;const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=((xi%f)+f)%f,b=((yi%f)+f)%f,a1=(a+1)%f,b1=(b+1)%f;return lat[b*P+a]*(1-u)*(1-v)+lat[b*P+a1]*u*(1-v)+lat[b1*P+a]*(1-u)*v+lat[b1*P+a1]*u*v};
 const G=11,cells=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++)cells.push([(i+.1+rr()*.8)/G,(j+.1+rr()*.8)/G]);
 const H=new Float32Array(N*N),A=new Float32Array(N*N);
 for(let py=0;py<N;py++)for(let px=0;px<N;px++){const x=px/N,y=py/N;
  const f=vn(x,y,4)*.42+vn(x,y,8)*.24+vn(x,y,16)*.14+vn(x,y,32)*.09+vn(x,y,64)*.06+vn(x,y,128)*.05;
  const rg=(1-Math.abs(vn(x,y,8)*2-1))*.55+(1-Math.abs(vn(x+.3,y+.7,16)*2-1))*.45;
  const wx=x+(vn(x,y,16)-.5)*.03,wy=y+(vn(x+.5,y+.2,16)-.5)*.03;let d1=9,d2=9;const ci=Math.floor(wx*G),cj=Math.floor(wy*G);
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=ci+di,jj=cj+dj,C=cells[((jj%G+G)%G)*G+((ii%G+G)%G)];const cx=C[0]+Math.floor(ii/G),cy=C[1]+Math.floor(jj/G),d=Math.hypot(wx-cx,wy-cy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
  // only some of the cell edges are real cracks (gated by noise along them), of varying width; pits are rare
  const cw=.03+.05*vn(x+.13,y+.71,16),crack=Math.max(0,1-((d2-d1)*G)/cw)*Math.min(1,Math.max(0,(vn(x+.4,y+.9,8)-.42)*4)),pit=Math.max(0,vn(x,y,96)-.8)*2.4;
  const h=f*.62+rg*.3-crack*.42-pit*.25;H[py*N+px]=h;A[py*N+px]=.5+(f-.5)*.55+(rg-.5)*.18-crack*.22-pit*.12+(vn(x,y,256)-.5)*.08}
 let mn=9,mx=-9;for(let i=0;i<N*N;i++){mn=Math.min(mn,H[i]);mx=Math.max(mx,H[i])}const sp=1/(mx-mn);
 const da=new Uint8Array(N*N*4),dn=new Uint8Array(N*N*4),K=5.5;
 for(let py=0;py<N;py++)for(let px=0;px<N;px++){const i=py*N+px,o=i*4,h=(H[i]-mn)*sp;
  const hx=(H[py*N+((px+1)%N)]-H[py*N+((px+N-1)%N)])*sp,hy=(H[((py+1)%N)*N+px]-H[((py+N-1)%N)*N+px])*sp;let nx=-hx*K,ny=-hy*K,nz=1;const l=Math.hypot(nx,ny,nz);
  dn[o]=(nx/l*.5+.5)*255;dn[o+1]=(ny/l*.5+.5)*255;dn[o+2]=(nz/l*.5+.5)*255;dn[o+3]=255;
  const a=Math.max(0,Math.min(1,A[i]));da[o]=da[o+1]=da[o+2]=a*255;da[o+3]=h*255}
 const mk=d=>{const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
 AB.rockT={a:mk(da),n:mk(dn)};return AB.rockT}
// lay the rock skin on a material (o: s0 giant / s1 / s2 grain sizes in world units, amt colour, nrm relief, cav soot in the cracks, fade grain
// distance; mapBias/mapK soften the model's colour map; grade {mean,k,lb,red,tint,blood} re-colours it as stone; nBias/nClean soften the model's
// normal map and fade its broken texels; ground {y0,y1,s1,s2,k,tint} for its floors; soot {y0,y1,k} blackens the heights; rough {base,cav,det,k};
// lava {s,k} burning veins)
function rockSkin(m,o){o=Object.assign({s0:70,s1:11,s2:2.6,amt:.85,nrm:.9,cav:.55,fade:150,mapBias:0,mapK:0,nBias:0},o||{});const T=rockTex();m.userData.rock=o;
 AB.rockTime=AB.rockTime||{value:0};const U={tRA:{value:T.a},tRN:{value:T.n},uRT:AB.rockTime};const prev=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRP;varying vec3 vRN;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 rkp=vec4(transformed,1.0);vec3 rkn=objectNormal;\n#ifdef USE_INSTANCING\nrkp=instanceMatrix*rkp;rkn=mat3(instanceMatrix)*rkn;\n#endif\nvRP=(modelMatrix*rkp).xyz;vRN=normalize(mat3(modelMatrix)*rkn);}');   // (instanced rocks: their own place in the world)
  const F=v=>(+v).toFixed(3);let fs=sh.fragmentShader;
  // the model's own colour map is a mosaic of tiny patches (an AI-baked atlas): blown up to titan size it reads as noise, so most of it is taken
  // from a softer mip level (its broad colours stay: blood, soot, the paving disc) and the sharp detail comes from the stone below instead
  // (the includes are only expanded after this hook, so the colour-map stage is written out here in full when it needs changing)
  let mf='#include <map_fragment>';if(o.mapK>0||o.grade)mf=THREE.ShaderChunk.map_fragment;
  if(o.mapK>0)mf=mf.replace('vec4 texelColor = texture2D( map, vUv );','vec4 texelColor = mix( texture2D( map, vUv ), texture2D( map, vUv, '+F(o.mapBias)+' ), '+F(o.mapK)+' );');
  if(o.grade){const g=o.grade;mf=mf.replace('diffuseColor *= texelColor;','{vec3 tc=texelColor.rgb;'+(g.lb?'vec3 tl=mapTexelToLinear(texture2D(map,vUv,'+F(g.lb)+')).rgb;':'vec3 tl=tc;')+
   'float L=dot(tl,vec3(.299,.587,.114)),Ln=clamp(L/'+F(g.mean)+',0.,2.2);float red=clamp((tc.r-max(tc.g,tc.b))/max(dot(tc,vec3(.299,.587,.114)),.004)*1.2-.35,0.,1.)*smoothstep(.02,.06,dot(tc,vec3(.299,.587,.114)));\n'+
   ' vec3 st=vec3('+g.tint.map(F).join(',')+')*mix(1.,Ln,'+F(g.k)+');st=mix(st,vec3('+g.blood.map(F).join(',')+')*mix(1.,Ln,.5),red*'+F(g.red)+');diffuseColor.rgb*=st;}')}
  if(mf.indexOf('texture2D( map')>=0&&o.mapK>0&&mf.indexOf(', '+F(o.mapBias)+' )')<0)console.warn('rockSkin: map bias not applied');
  if(o.grade&&o.grade.vc){const g=o.grade;fs=fs.replace('#include <color_fragment>','#include <color_fragment>\n#ifdef USE_COLOR\n{vec3 tc=vColor;float L=dot(tc,vec3(.299,.587,.114)),Ln=clamp(L/'+F(g.mean)+',0.,2.2);float red=clamp((tc.r-max(tc.g,tc.b))/max(L,.004)*1.2-.35,0.,1.)*smoothstep(.02,.06,L);\n'+
   ' vec3 st=vec3('+g.tint.map(F).join(',')+')*mix(1.,Ln,'+F(g.k)+');st=mix(st,vec3('+g.blood.map(F).join(',')+')*mix(1.,Ln,.5),red*'+F(g.red)+');diffuseColor.rgb=diffuse*st;}\n#endif')}
  // the model's normal map (written out here unless an earlier hook already did): softened, and its broken texels (pointing into the rock,
  // or averaging to nothing in the distance, which turned the fortress into black-and-white blotches) fade to flat
  if(fs.indexOf('#include <normal_fragment_maps>')>=0)fs=fs.replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps);
  fs=fs.replace(/vec3 mapN = texture2D\( normalMap, (vUvN|vUv) \)\.xyz \* 2\.0 - 1\.0;/,(mm,uv)=>'vec3 mapN = texture2D( normalMap, '+uv+(o.nBias?', '+F(o.nBias):'')+' ).xyz * 2.0 - 1.0;'+
   (o.nClean?'{float nl=length(mapN);vec3 nn=mapN/max(nl,1e-4);float nv=smoothstep('+F(o.nClean[0])+','+F(o.nClean[1])+',nn.z)*smoothstep('+F(o.nClean[2])+','+F(o.nClean[3])+',nl);mapN=mix(vec3(0.,0.,1.),nn,nv);}':''));
  if(o.ground)fs=fs.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(1.-rkG*.8);');
  fs=fs.replace('void main() {','void main() {\nfloat rkDet=1.,rkCav=1.;\n'+(o.ground?'float rkG=smoothstep(.5,.82,normalize(vRN).y)*(1.-smoothstep('+F(o.ground.y0)+','+F(o.ground.y1)+',vRP.y));':'float rkG=0.;'));
  fs=fs.replace('#include <common>','#include <common>\nuniform sampler2D tRA;uniform sampler2D tRN;uniform float uRT;varying vec3 vRP;varying vec3 vRN;\nvec3 rkW(vec3 n){vec3 w=pow(abs(n),vec3(4.0));return w/(w.x+w.y+w.z);}\nvec4 rkA(float s,vec3 w){return texture2D(tRA,vRP.zy/s)*w.x+texture2D(tRA,vRP.xz/s)*w.y+texture2D(tRA,vRP.xy/s)*w.z;}\nvec3 rkN(float s,vec3 w,vec3 n){vec3 tx=texture2D(tRN,vRP.zy/s).xyz*2.-1.,ty=texture2D(tRN,vRP.xz/s).xyz*2.-1.,tz=texture2D(tRN,vRP.xy/s).xyz*2.-1.;\n tx=vec3(tx.xy+n.zy,abs(tx.z)*n.x);ty=vec3(ty.xy+n.xz,abs(ty.z)*n.y);tz=vec3(tz.xy+n.xy,abs(tz.z)*n.z);return normalize(tx.zyx*w.x+ty.xzy*w.y+tz.xyz*w.z);}')
   .replace('#include <map_fragment>',mf+(o.ground?'\n{vec4 g1=texture2D(tRA,vRP.xz/'+F(o.ground.s1)+'),g2=texture2D(tRA,vRP.xz/'+F(o.ground.s2)+'+.31);vec3 gc=vec3('+o.ground.tint.map(F).join(',')+')*(g1.r*1.3+.35)*(g2.r*.9+.55);diffuseColor.rgb=mix(diffuseColor.rgb,gc,rkG*'+F(o.ground.k)+');}':'')+
    '\n{vec3 rn=normalize(vRN),rw=rkW(rn);float rdist=length(vRP-cameraPosition),rfa=clamp(1.-rdist/'+F(o.fade)+',0.,1.);\n vec4 a0=rkA('+F(o.s0)+',rw),a1=rkA('+F(o.s1)+',rw),a2=rkA('+F(o.s2)+',rw);\n float det=a0.r*.8+.6;det*=mix(1.,a1.r*1.25+.38,.9);det*=mix(1.,a2.r*1.1+.45,rfa*.85);\n float cav=mix(1.,smoothstep(.0,.5,a1.a)*.7+.3,'+F(o.cav)+');cav*=mix(1.,smoothstep(.0,.45,a2.a)*.55+.45,rfa*'+F(o.cav)+');rkDet=det;rkCav=cav;\n'+
    (o.soot?' diffuseColor.rgb*=mix(1.,'+F(o.soot.k)+',smoothstep('+F(o.soot.y0)+','+F(o.soot.y1)+',vRP.y)*(.6+.4*a0.r));\n':'')+
    ' diffuseColor.rgb*=mix(vec3(1.),vec3(det*cav)*vec3(1.03,1.,.96),'+F(o.amt)+');}');
  if(o.rough)fs=fs.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.,'+F(o.rough.base)+'+'+F(o.rough.cav)+'*(1.-rkCav)-'+F(o.rough.det)+'*(rkDet-1.),'+F(o.rough.k)+'),.3,1.);');
  // the rock's own relief in world space (after the model's map, whether or not an earlier hook wrote that stage out)
  fs=fs.replace('#include <emissivemap_fragment>','{vec3 rn=normalize(vRN),rw=rkW(rn);float rdist=length(vRP-cameraPosition),rfa=clamp(1.-rdist/'+F(o.fade)+',0.,1.);\n vec3 wn=rkN('+F(o.s1)+',rw,rn);vec3 wn2=rkN('+F(o.s2)+',rw,rn);wn=normalize(mix(wn,normalize(wn+wn2-rn),rfa));\n'+
   (o.n0?' {vec3 w0=rkN('+F(o.s0)+',rw,rn);wn=normalize(wn+(w0-rn)*'+F(o.n0)+');}\n':'')+
   ' vec3 vg=normalize((viewMatrix*vec4(rn,0.)).xyz),vw=normalize((viewMatrix*vec4(wn,0.)).xyz);normal=normalize(normal+(vw-vg)*'+F(o.nrm)+');}\n#include <emissivemap_fragment>');
  // two sizes of burning vein: fine ones up close, great ones that still read from across the void
  if(o.lava)fs=fs.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 rn=normalize(vRN),rw=rkW(rn);vec4 l1=rkA('+F(o.lava.s)+',rw),l2=rkA('+F(o.lava.s*3.7)+',rw);float c1=1.-smoothstep(.02,.15,l1.a),c2=1.-smoothstep(.02,.13,l2.a);\n float g1=smoothstep(.42,.68,rkA('+F(o.lava.s*4.3)+',rw).r),g2=smoothstep(.4,.62,rkA('+F(o.lava.s*11.)+',rw).r);float pulse=.72+.28*sin(uRT*1.1+vRP.y*.021+vRP.x*.013);\n totalEmissiveRadiance+=vec3(1.,.3,.06)*max(c1*g1,c2*g2*1.35)*pulse*'+F(o.lava.k)+'*(1.-clamp(rn.y,0.,1.)*.6);}');
  sh.fragmentShader=fs};
 const key=(m.customProgramCacheKey?m.customProgramCacheKey():'')+'|rock2|'+JSON.stringify(o);m.customProgramCacheKey=()=>key;m.needsUpdate=true}
// a living flame: a camera-facing sheet with a shader. Warped noise rises through a flame envelope that is wide at the bowl and licks up into
// tongues; its temperature sets the colour (deep red at the ragged edges, orange, yellow, a white-hot heart low in the fire); every sheet has
// its own seed, so the layers of a brazier never move together
function flameMat(seed){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uS:{value:seed||0},uI:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;uniform float uS;uniform float uI;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
 'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/.97;}\n'+
 'void main(){vec2 p=vUv;float t=uT*1.15+uS*7.3;vec2 q=vec2(p.x*2.4+uS,p.y*1.7-t*1.7);float w=fbm(q+vec2(fbm(q*1.6+vec2(uS,t*.55))*1.3-.65,0.));\n'+
 ' float x=(p.x-.5)*2.,lick=(w-.5)*.6*p.y;float width=.8*(1.-p.y*.8)+.06;float shape=1.-smoothstep(width*.45,width,abs(x+lick));\n'+
 ' float f=shape*smoothstep(0.,.1,p.y)*clamp((1.-p.y)*1.5+(w-.5)*1.25-p.y*.25,0.,1.);f=clamp(f*1.7-(1.-w)*.6*p.y,0.,1.);\n'+
 ' float tp=f*(1.18-p.y*.75);vec3 c=mix(vec3(.5,.04,0.),vec3(1.,.33,.04),smoothstep(.08,.42,tp));c=mix(c,vec3(1.,.66,.2),smoothstep(.45,.8,tp));c=mix(c,vec3(1.,.93,.75),smoothstep(.86,1.12,tp));\n'+
 ' float tongue=.42+.58*smoothstep(.23,.76,w+.2*sin(11.*x+3.*p.y+w*6.));float a=f*uI*tongue;gl_FragColor=vec4(c*a*.71,a*.71);}'})}
// a soft curl of smoke for the top of a fire (canvas, made once)
function smokeTex(){if(AB.smokeT)return AB.smokeT;const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=31;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<34;i++){const x=N/2+(rr()-.5)*N*.42,y=N/2+(rr()-.5)*N*.42,r=N*(.12+rr()*.2);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
 const T=new THREE.CanvasTexture(c);AB.smokeT=T;return T}
// The purchased fortress's maps are a triangle-soup atlas (7450 islands, most a single triangle, ~15 texels each): blown up to arena size
// every triangle edge is a seam, and any blur (mip levels, distance) bleeds the patches into each other. On the towers and floors, whose
// triangles run in rows, that drew the horizontal stripes. So the atlas is read ONCE, at each triangle's centre, into vertex colours
// (smooth across the mesh, no seams, no mips), and the maps themselves are dropped: the stone's own detail comes from the rock skin.
function fortBakeColor(base){const G=base.geometry,U=G.attributes.uv,I=G.index,P=G.attributes.position,m=base.material,img=m.map&&m.map.image;if(!U||!I||!img||G.attributes.color)return 0;
 const N=2048,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.drawImage(img,0,0,N,N);const D=g.getImageData(0,0,N,N).data;
 const col=new Float32Array(P.count*3),cnt=new Float32Array(P.count),idx=I.array,lin=v=>Math.pow(v/255,2.2);let sum=0;
 for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],d=idx[t+2];const u=(U.getX(a)+U.getX(b)+U.getX(d))/3,v=(U.getY(a)+U.getY(b)+U.getY(d))/3;
  const px=Math.min(N-1,Math.max(0,Math.round(u*N))),py=Math.min(N-1,Math.max(0,Math.round(v*N))),o=(py*N+px)*4,r=lin(D[o]),gg=lin(D[o+1]),bb=lin(D[o+2]);sum+=r*.299+gg*.587+bb*.114;
  for(const i of [a,b,d]){col[i*3]+=r;col[i*3+1]+=gg;col[i*3+2]+=bb;cnt[i]++}}
 for(let i=0;i<P.count;i++){const k=cnt[i]||1;col[i*3]/=k;col[i*3+1]/=k;col[i*3+2]/=k}
 G.setAttribute('color',new THREE.BufferAttribute(col,3));AB.fortMean=sum/(idx.length/3);return idx.length/3}
// ---- his fortress: the courtyard is the arena; the gate and its spires tower behind him (attached as soon as the model has loaded)
function abyssAttachFort(){if(AB.fort||!TY.fort||!AB.G)return;const G=AB.G;
 if(TY.fort){const f=TY.fort,base=f.children[0];try{AB.flatInfo=fortFlatten(base)}catch(e){console.warn('World 3: courtyard',e)}
  f.scale.setScalar(FORT.S);f.rotation.set(0,-Math.PI/2,0);f.position.set(0,-FORT.Y0*FORT.S,-FORT.X0*FORT.S);
  const fm=base.material;fm.metalness=.02;fm.roughness=.92;fm.envMapIntensity=.42;fm.color.setRGB(1,1,1);
  let baked=0;try{baked=fortBakeColor(base)}catch(e){console.warn('World 3: fortress colour bake',e)}
  if(baked){const drop=[fm.map,fm.normalMap,fm.roughnessMap,fm.metalnessMap];fm.map=null;fm.normalMap=null;fm.roughnessMap=null;fm.metalnessMap=null;
   drop.forEach(t=>{if(!t)return;try{if(t.image&&t.image.close)t.image.close()}catch(e){}try{t.dispose()}catch(e){}});   // its three 4096 maps are never drawn now: free them (about 150 MB)
  fm.vertexColors=true;fm.onBeforeCompile=null;delete fm.customProgramCacheKey;fm.needsUpdate=true}else if(fm.normalMap)fm.normalScale.set(.34,.34);
  // (nClean: the file's normal map has broken texels, ~10% point into the rock; they made the black-and-white blotches all over the fortress)
  if(!fm.userData.rock)rockSkin(fm,baked?{s0:300,s1:52,s2:10,amt:.8,nrm:.9,n0:.35,cav:.38,fade:320,
   grade:{vc:1,mean:Math.max(.01,AB.fortMean||.05),k:.3,red:.5,tint:[.06,.036,.03],blood:[.16,.02,.012]},ground:{y0:12,y1:70,s1:9,s2:2.2,k:.88,tint:[.05,.037,.032]},rough:{base:.8,cav:.3,det:.3,k:1},soot:{y0:80,y1:400,k:.6}}:{s0:300,s1:52,s2:10,amt:.8,nrm:.75,cav:.38,fade:320,mapBias:1.6,mapK:.5,nBias:1.0,nClean:[.25,.6,.4,.75],
   grade:{mean:.05,k:.25,lb:4,red:.5,tint:[.06,.036,.03],blood:[.16,.02,.012]},ground:{y0:12,y1:70,s1:9,s2:2.2,k:.88,tint:[.05,.037,.032]},rough:{base:.8,cav:.3,det:.3,k:1},soot:{y0:80,y1:400,k:.6}});
  if(!fm.userData.abyssHaze){stoneLight(fm,false);fm.userData.abyssHaze=true}
  f.traverse(o=>{o.layers.set(1);if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false}});G.add(f);AB.fort=f;AB.fortM=fm;
  // the same rock, far out in the void: other crags of his realm drifting among the stars
  AB.farF=[];[[-1250,-240,-1050,.9,46],[1450,140,-620,2.4,58],[760,520,-1700,4.0,34],[-1900,320,600,5.6,40]].forEach(([x,y,z,ry,sc])=>{const g=new THREE.Group();const m=new THREE.Mesh(base.geometry,fm);m.position.copy(base.position);m.quaternion.copy(base.quaternion);m.scale.copy(base.scale);m.layers.set(1);m.frustumCulled=false;g.add(m);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(sc);G.add(g);AB.farF.push({g,y0:y,ph:ry})})}
 abyssStatues(G);try{abyssCrag(TY.fort,TY.fort.children[0])}catch(e){console.warn('World 3: the crag under the island',e)}try{updateHUD()}catch(e){}}
function buildAbyss(){
 // World 2 goes away; you, your pets, your mech and your powers stay
 if(typeof worldClear==='function')worldClear();else while(world.children.length)world.remove(world.children[0]);   // World 2 is let go of (finalpatch20)
 enemies=[];bombs=[];projectiles=[];floaters=[];boss=null;
 Object.assign(L2,{minis:[],chickens:[],bullets:[],jaws:[],parts:[],rockets:[],spawnPts:[],endPortal:null,portal:null,golem:null,golemPre:null,portalPre:null,miniPre:null,hordeN:0,volc:[],glowL:null,ash:null,embers:null});
 if(L2.dome&&L2.dome.parent)L2.dome.parent.remove(L2.dome);
 if(hero)world.add(hero);if(typeof dogG!=='undefined'&&dogG)world.add(dogG);if(typeof breadG!=='undefined'&&breadG)world.add(breadG);
 heightAt=()=>0;PLAYR=AB.R-30;MAPSIZE=440;cam.far=7000;cam.updateProjectionMatrix();   // the fortress and the far islands of rock are far away
 const T=abyssTextures(),M=abyssMats();AB.rockM=rockMaterial(0x8a6a62);AB.lavaM=lavaShaderMat();AB.fallM=fallMat();AB.mats=M;AB.falls=[];AB.rifts=[];AB.fires=[];AB.lights=[];AB.pillars=[];AB.braz=[];
 const G=new THREE.Group();G.name='abyss';world.add(G);AB.G=G;const AR=AB.R;
 heraldry(G);
 // ---- light: a warm key from behind you (it throws his shadow), the galaxy's heart rims him from behind the fortress, a soft fill from the camera
 SUN_DIR.set(.34,.62,.71).normalize();sun.color.setHex(0xffe0c8);sun.intensity=2.25;hemi.color.setHex(0x879df9);hemi.groundColor.setHex(0x311540);hemi.intensity=.42;
 L2.fogK=.00055;L2.expK=1.0;if(S.fog){S.fog.color.setHex(0x0f0b26);S.fog.density=L2.fogK*((typeof SET!=='undefined'&&SET.fogD)||1)}R.toneMappingExposure=((typeof SET!=='undefined'&&SET.exposure)||1)*L2.expK;
 AB.sky=abyssSky();S.add(AB.sky);if(typeof sky!=='undefined'&&sky)sky.visible=false;if(typeof water!=='undefined'&&water)water.visible=false;if(typeof waterMesh!=='undefined'&&waterMesh)waterMesh.visible=false;
 try{if(pmrem){const sc=new THREE.Scene();sc.add(AB.sky.clone());if(envRT)envRT.dispose();envRT=pmrem.fromScene(sc);S.environment=envRT.texture}}catch(e){}
 {const L=new THREE.DirectionalLight(0x76eeff,2.2);L.position.copy(AB.sky.material.uniforms.uEcl.value).multiplyScalar(500);G.add(L);G.add(L.target);AB.rim=L}
 {const F=new THREE.DirectionalLight(0xd8d8ff,.38);G.add(F);G.add(F.target);AB.fill=F}
 AB.fort=null;abyssAttachFort();
 // ---- the paving of the courtyard where you fight (baked flagstones with real depth: c3_terrain.js; the old canvas paving stays as the fallback)
 {let gm=null;try{gm=courtyardMat(AR)}catch(e){console.warn('World 3: courtyard stone',e);gm=null}
  if(!gm){const C=courtyardTex();gm=new THREE.MeshStandardMaterial({map:C.map,roughness:.9,metalness:.03,envMapIntensity:.3,color:0x806058});C.map.repeat.set(AR*2.5/40,AR*2.5/40);
   try{gm.normalMap=normalFromColor(C.height,2.4);gm.normalScale.set(1,1)}catch(e){}
   const RR=(AR*1.25).toFixed(1);gm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position.xy;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLP;float eh(float x){return fract(sin(x*127.1)*43758.5453);}float en(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(eh(i),eh(i+1.),f);}').replace('void main() {','void main() {\n{float a=atan(vLP.y,vLP.x)*9.549;float rr=length(vLP)/'+RR+';float nn=en(a)*.55+en(a*2.7+13.)*.3+en(a*7.3+5.)*.15;if(rr>.80+nn*.13)discard;}')};
   gm.customProgramCacheKey=()=>'w3ground'}
  Astra.surface(gm,3);const gd=new THREE.Mesh(new THREE.CircleGeometry(AR*1.25,160),gm);gd.rotation.x=-Math.PI/2;gd.position.y=.05;gd.receiveShadow=true;gd.layers.set(1);G.add(gd);AB.ground=gd}
 // ---- the Tyrant's rune circle burned into the courtyard (it heats from orange to blood red with the phases) and the wall of force at its edge
 AB.glowM=new THREE.MeshBasicMaterial({map:T.glow,color:0xff7a3a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});const gl=new THREE.Mesh(new THREE.CircleGeometry(AR*.996,128),AB.glowM);gl.rotation.x=-Math.PI/2;gl.position.y=.12;gl.layers.set(1);G.add(gl);
 AB.barM=barrierMat();const bar=new THREE.Mesh(new THREE.CylinderGeometry(AR-1.5,AR-1.5,34,128,1,true),AB.barM);bar.position.y=17;bar.layers.set(1);G.add(bar);
 // ---- the braziers: real fire in their bowls (the two in the arena are solid: you cannot walk through them, and they stop his beam)
 FORT_BRAZ.forEach((b,i)=>{const p=fortToGame(b[0],b[3],b[1]),r=b[2]*FORT.S;const fl=new THREE.Group();fl.position.set(p.x,p.y,p.z);G.add(fl);const big=i<2,sz=big?1:.75;
  // a full fire across the bowl: a tall heart of flame, tongues around it (front and back layers), a halo of light
  const nF=big?10:7,bw=r*.62;for(let k=0;k<nF;k++){const c=k===0,hh=(c?84:38+((k*37)%29))*sz,ww=(c?52:24+((k*13)%15))*sz;const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,hh),flameMat(i*3.1+k*1.7));m.geometry.translate(0,hh*.5-4*sz,0);
   if(!c){const a=(k-1)/(nF-1)*Math.PI*2;m.position.set(Math.cos(a)*bw*.55,0,Math.sin(a)*bw*.3+(k%2?-3:3))}m.layers.set(1);m.renderOrder=2;fl.add(m)}
  {const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:0xff7a2a,transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));h.scale.set(170*sz,150*sz,1);h.position.y=26*sz;h.layers.set(1);fl.add(h);fl.userData.halo=h}
  fl.userData.bw=bw;fl.userData.sz=sz;
  {const sm=[];for(let k=0;k<7;k++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex(),color:0x1a1210,transparent:true,opacity:0,depthWrite:false}));sp.layers.set(1);sp.renderOrder=1;G.add(sp);sm.push({sp,t:k/7,ph:Math.random()*6.28})}fl.userData.smoke=sm;fl.userData.top=p.y+70*sz}
  AB.fires.push(fl);const L=new THREE.PointLight(0xff8a3a,big?3.2:2.2,big?260:180,1.5);L.position.set(p.x,p.y+22,p.z);G.add(L);AB.lights.push(L);
  if(i<2)AB.braz.push({x:p.x,z:p.z,r:r*.86,top:p.y,fl,L})});
 AB.fEmb=instancedParticles(new THREE.OctahedronGeometry(.32,0),new THREE.MeshBasicMaterial({color:0xffa04a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),260);G.add(AB.fEmb);AB.fEmbS=[];for(let i=0;i<260;i++)AB.fEmbS.push({f:i%AB.fires.length,t:Math.random(),v:.25+Math.random()*.5,ox:0,oz:0,sw:Math.random()*6});
 // ---- deep red rifts torn in the sky
 for(let i=0;i<3;i++){const a=-Math.PI/2+sr(-1.1,1.1)+(i-1)*.6,d=1500,el=sr(.2,.5);const m=new THREE.Mesh(new THREE.PlaneGeometry(sr(70,120),sr(380,620)),riftMat());m.position.set(Math.cos(a)*d,d*Math.sin(el)+80,Math.sin(a)*d);m.lookAt(0,m.position.y*.6,0);m.rotation.z+=sr(-.6,.6);m.layers.set(1);G.add(m);AB.rifts.push(m)}
 // ---- embers rising off the courtyard, dust motes in the starlight, rocks drifting round the fortress
 AB.emb=instancedParticles(new THREE.OctahedronGeometry(.16,0),new THREE.MeshBasicMaterial({color:0xff8a3a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),180);G.add(AB.emb);AB.embS=[];for(let i=0;i<180;i++)AB.embS.push({t:Math.random(),x:0,z:0,v:.4+Math.random()*.8,ok:false});
 {const n=900,pos=new Float32Array(n*3),col=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=120+Math.random()*700,y=-160+Math.random()*420;pos[i*3]=Math.cos(a)*r;pos[i*3+1]=y;pos[i*3+2]=Math.sin(a)*r;const v=Math.random()<.4;col[i*3]=v?.85:1;col[i*3+1]=v?.55:.62;col[i*3+2]=v?.55:.32}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));const pm=new THREE.Points(g,new THREE.PointsMaterial({size:1.5,vertexColors:true,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pm.layers.set(1);G.add(pm);AB.motes=pm}
 {const n=90;let rg=null,dm=AB.rockM;try{rg=new THREE.SphereGeometry(1,28,18);const P=rg.attributes.position,v=new V3(),c=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const k=.62+.62*NZ3.fbm(v.x*1.6+3,v.y*1.6+5,v.z*1.6+7,4)+.12*NZ3.rdg(v.x*3,v.y*3,v.z*3,2);v.multiplyScalar(k);P.setXYZ(i,v.x,v.y,v.z);const b=.5+.5*Math.sin(v.y*5+v.x*2);c[i*3]=.05+.04*b;c[i*3+1]=.035+.02*b;c[i*3+2]=.03+.015*b}
   rg.setAttribute('color',new THREE.BufferAttribute(c,3));rg.computeVertexNormals();dm=cragMat()}catch(e){rg=null}   // drifting boulders of the same stone as the island
  if(!rg){rg=new THREE.IcosahedronGeometry(1,1);const P=rg.attributes.position,v=new V3(),seen=new Map();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const key=v.x.toFixed(3)+','+v.y.toFixed(3)+','+v.z.toFixed(3);let s=seen.get(key);if(s===undefined){s=.72+Math.random()*.5;seen.set(key,s)}v.multiplyScalar(s);P.setXYZ(i,v.x,v.y,v.z)}rg.computeVertexNormals();dm=AB.rockM}const im=new THREE.InstancedMesh(rg,dm,n);im.castShadow=false;im.layers.set(1);AB.deb=[];for(let i=0;i<n;i++)AB.deb.push({r:AR+150+Math.random()*420,a:Math.random()*6.28,y:-120+Math.random()*240,s:2+Math.random()*12,w:(Math.random()<.5?-1:1)*(.006+Math.random()*.016),sp:Math.random()*6});G.add(im);AB.debM=im}
 AB.bolts=[];AB.boltT=4;AB.boomT=5;AB.booms=[];AB.flash=0;fxInit(G);trailInit(G);
 // ---- minimap: the courtyard, the braziers, the rune rings
 try{const c=document.createElement('canvas');c.width=c.height=140;const g=c.getContext('2d');g.fillStyle='#0a0506';g.fillRect(0,0,140,140);const sc=140/MAPSIZE,cx=70;
  g.fillStyle='#2a1612';g.beginPath();g.arc(cx,cx,AR*1.25*sc,0,6.28);g.fill();g.fillStyle='#3a201a';g.beginPath();g.arc(cx,cx,AR*sc,0,6.28);g.fill();
  [.2,.5,.86].forEach(k=>{g.strokeStyle='#c8501e';g.lineWidth=1;g.beginPath();g.arc(cx,cx,AR*k*sc,0,6.28);g.stroke()});g.strokeStyle='#ff6a1a';g.beginPath();g.arc(cx,cx,AR*sc,0,6.28);g.stroke();
  AB.braz.forEach(b=>{g.fillStyle='#ff8a3a';g.beginPath();g.arc(cx+b.x*sc,cx+b.z*sc,Math.max(3,b.r*sc),0,6.28);g.fill()});g.fillStyle='#5a2a1a';g.fillRect(cx-60*sc*3,cx-AR*sc*1.35,120*sc*3,10);mapBase=g.getImageData(0,0,140,140)}catch(e){}
 AB.built=true}
// ---- the realm moving: storm, lightning, rifts, embers, debris, distant explosions
function boltLine(a,b){const pts=[a.clone()];const seg=14;for(let i=1;i<seg;i++){const p=new V3().lerpVectors(a,b,i/seg);p.x+=(Math.random()-.5)*22;p.z+=(Math.random()-.5)*22;p.y+=(Math.random()-.5)*8;pts.push(p)}pts.push(b.clone());
 const g=new THREE.BufferGeometry().setFromPoints(pts);const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xe8d8ff,transparent:true,blending:THREE.AdditiveBlending,toneMapped:false}));l.layers.set(1);return l}
function abyssSfx(kind,vol,delay,len0){try{const ac=audioCtx();if(!ac)return;const t0=ac.currentTime+(delay||0),V=vol||.5,out=ac.destination;
 // every sound of the realm is made here: thunder, impacts, his roar and grunts, the swing of his blade, falling rock, splitting floor, the drone of gravity, the shimmer of rifts
 const src=(len,fn)=>{const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.985+w*.06;d[i]=fn(i/d.length,l,w)}const s=ac.createBufferSource();s.buffer=b;s.start(t0);s.stop(t0+len+.05);return s};
 const osc=(type,f0,f1,len,fn)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t0+len);if(fn)fn(o);o.start(t0);o.stop(t0+len+.05);return o};
 const chain=(node,ft,f0,f1,len,g0,g1,q)=>{const f=ac.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(f0,t0);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t0+len);if(q)f.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(g0,t0+Math.min(.04,len*.2));g.gain.linearRampToValueAtTime(g1||0,t0+len);node.connect(f);f.connect(g);g.connect(out);return g};
 const dist=(node,k)=>{const ws=ac.createWaveShaper(),c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*k)}ws.curve=c;node.connect(ws);return ws};
 if(kind==='thunder'||kind==='boom'){const len=kind==='thunder'?2.6:1.4;const s=src(len,(k,l)=>l*Math.pow(1-k,kind==='thunder'?1.6:2.4)*(kind==='thunder'?(1+Math.sin(k*len*ac.sampleRate/900)*.4):1));chain(s,'lowpass',kind==='thunder'?420:260,kind==='thunder'?420:260,len,V*3,0)}
 else if(kind==='whoosh'){const len=.55;const s=src(len,(k,l,w)=>w*Math.pow(Math.sin(k*Math.PI),1.5));chain(s,'bandpass',260,2200,len,V*1.6,0,1.1)}
 else if(kind==='roar'||kind==='grunt'){const g=kind==='grunt',len=g?.42:1.5;const o=osc('sawtooth',g?82:56,g?44:38,len,o=>{if(!g)o.frequency.linearRampToValueAtTime(74,t0+.3);const lfo=ac.createOscillator();lfo.frequency.value=g?31:21;const lg=ac.createGain();lg.gain.value=g?5:9;lfo.connect(lg);lg.connect(o.frequency);lfo.start(t0);lfo.stop(t0+len)});
  chain(dist(o,g?3:4.5),'lowpass',g?700:980,g?240:300,len,V*(g?1.1:1.5),0);const s=src(len,(k,l)=>l*Math.pow(Math.sin(k*Math.PI),g?1.2:.7));chain(s,'bandpass',g?240:170,g?140:110,len,V*(g?1.6:2.4),0,.8)}
 else if(kind==='whistle'){const len=1.25;const o=osc('sine',1900,380,len);chain(o,'lowpass',3200,900,len,V*.55,V*.15);const s=src(len,(k,l,w)=>w*(.25+.75*k));chain(s,'bandpass',1500,500,len,V*.7,0,2.2)}
 else if(kind==='crackle'){const len=1.1;const s=src(len,(k,l,w)=>(Math.random()<.035+.09*(1-k)?w:w*.08)*(1-k*.6));chain(s,'highpass',900,1800,len,V*1.5,0);const s2=src(len,(k,l)=>l*(1-k));chain(s2,'lowpass',200,120,len,V*1.4,0)}
 else if(kind==='drone'){const len=4.6;[38,38.7,76].forEach((f,i)=>{const o=osc('sine',f,f*.92,len);chain(o,'lowpass',200,160,len,V*(i<2?.9:.35),0)});const s=src(len,(k,l)=>l*Math.sin(k*Math.PI));chain(s,'lowpass',90,70,len,V*1.2,0)}
 else if(kind==='shimmer'){const len=1.7;[660,990,1320,1980].forEach((f,i)=>{const o=osc('sine',f*.96,f*1.02,len,o=>{const lfo=ac.createOscillator();lfo.frequency.value=4.5+i;const lg=ac.createGain();lg.gain.value=f*.012;lfo.connect(lg);lg.connect(o.frequency);lfo.start(t0);lfo.stop(t0+len)});chain(o,'highpass',500,500,len,V*.1,0)});const s=src(len,(k,l,w)=>w*Math.sin(k*Math.PI));chain(s,'bandpass',2400,4200,len,V*.5,0,1.5)}
 else if(kind==='charge'){const len=Math.max(.6,len0||2.4),v=V;const s=src(len,(k,l,w)=>w*(.2+.8*k));chain(s,'lowpass',180,5200,len,v*.9,v*.9);const o=osc('sawtooth',70,620,len);chain(dist(o,2.5),'lowpass',300,2400,len,v*.35,v*.35)}
 else if(kind==='step'){const len=.3;const s=src(len,(k,l)=>l*Math.pow(1-k,3));chain(s,'lowpass',150,90,len,V*2.6,0)}
 }catch(e){}}
function abyssTick(t,dt){if(!AB.built)return;
 regaliaTick(t,dt);
 AB.sky.material.uniforms.uT.value=t;AB.lavaM.uniforms.uT.value=t;if(AB.rockTime)AB.rockTime.value=t;AB.fallM.uniforms.uT.value=t;AB.rifts.forEach(m=>m.material.uniforms.uT.value=t);AB.barM.uniforms.uT.value=t;
 const er=Math.hypot(heroPos.x,heroPos.z);AB.barM.uniforms.uNear.value=sstep(AB.R-45,AB.R-12,er);
 if(AB.fill){const fd=AB._fd||(AB._fd=new V3());cam.getWorldDirection(fd);AB.fill.position.copy(cam.position).addScaledVector(fd,-40);AB.fill.position.y+=30;AB.fill.target.position.copy(cam.position).addScaledVector(fd,80);AB.fill.target.updateMatrixWorld()}
 {const tk=AB.teleT&&t-AB.teleT<.25?1:0;AB.runeDim=(AB.runeDim||0)+(tk-(AB.runeDim||0))*Math.min(1,dt*6);AB.glowM.opacity=(.62+.18*Math.sin(t*1.3))*(1-.65*AB.runeDim)}AB.fires.forEach((f,i)=>{const fk=f.userData.flare?Math.max(0,1-(t-f.userData.flare)/1.2):0;f.lookAt(cam.position.x,f.position.y,cam.position.z);
  if(f.userData.smoke){const sz=f.userData.sz;f.userData.smoke.forEach(q=>{q.t+=dt*.11;if(q.t>1)q.t-=1;const k=q.t,y=f.userData.top-30*sz+k*190*sz;q.sp.position.set(f.position.x+Math.sin(t*.4+q.ph)*10*k*sz+k*k*40*sz,y,f.position.z+Math.cos(t*.33+q.ph)*10*k*sz+k*k*18*sz);const sc=(30+k*110)*sz;q.sp.scale.set(sc,sc,1);q.sp.material.opacity=Math.sin(k*Math.PI)*.42;q.sp.material.rotation=q.ph+t*.05})}f.children.forEach((c,k)=>{if(c.isSprite){c.material.opacity=(.36+.08*Math.sin(t*9+i)+.05*Math.sin(t*23+i*2))*(1+fk*.8);return}c.material.uniforms.uT.value=t;c.material.uniforms.uI.value=1+fk*1.2;const s=1+fk*.9;c.scale.set(s,s*(1+fk*.5),s)})});
 if(AB.fEmb){const im=AB.fEmb;AB.fEmbS.forEach((e,j)=>{const f=AB.fires[e.f];if(!f){im.userData.put(j,0,-99,0,0,0);return}e.t+=dt*e.v*(f.userData.flare&&t-f.userData.flare<1.2?2.2:1);if(e.t>1){e.t=0;const a=Math.random()*6.28,rr=Math.random()*f.userData.bw*.7;e.ox=Math.cos(a)*rr;e.oz=Math.sin(a)*rr;e.v=.25+Math.random()*.5}
   const sz=f.userData.sz,y=f.position.y+e.t*120*sz,dr=e.t*e.t*18*sz;im.userData.put(j,f.position.x+e.ox+Math.sin(t*1.3+e.sw)*dr,y,f.position.z+e.oz+Math.cos(t*1.1+e.sw)*dr,(1.4-e.t)*1.2*sz,1-e.t)});im.userData.flush()}
 AB.lights.forEach((L,i)=>{const f=AB.fires[i],fk=f&&f.userData.flare?Math.max(0,1-(t-f.userData.flare)/1.2):0;L.intensity=(i<2?3.2:2.2)*(1+Math.sin(t*17+i)*.1+Math.sin(t*5.3+i*2)*.08+fk*1.4)});
 if(AB.farF)AB.farF.forEach(F=>{F.g.position.y=F.y0+Math.sin(t*.05+F.ph)*30;F.g.rotation.y=F.ph+t*.004});
 // embers off the cracks around you
 const im=AB.emb;AB.embS.forEach((e,i)=>{e.t+=dt*e.v*.45;if(e.t>1||!e.ok){e.t=0;const a=Math.random()*6.28,r=4+Math.random()*60;e.x=heroPos.x+Math.cos(a)*r;e.z=heroPos.z+Math.sin(a)*r;e.ok=Math.hypot(e.x,e.z)<AB.R-2}
  if(e.ok)im.userData.put(i,e.x+Math.sin(e.t*8+i)*.6,.3+e.t*16,e.z+Math.cos(e.t*7+i)*.6,.7+Math.sin(e.t*Math.PI)*.9,1-e.t);else im.userData.put(i,0,-99,0,0,0)});im.userData.flush();
 // debris circling
 const M4=AB._m||(AB._m=new THREE.Matrix4()),Q=AB._q||(AB._q=new THREE.Quaternion()),E=AB._e||(AB._e=new THREE.Euler()),P=AB._p||(AB._p=new V3()),SC=AB._s||(AB._s=new V3());
 AB.deb.forEach((d,i)=>{d.a+=d.w*dt*(AB.debK||1);E.set(t*.1+d.sp,t*.13+d.sp*2,0);Q.setFromEuler(E);P.set(Math.cos(d.a)*d.r,d.y+Math.sin(t*.3+d.sp)*4,Math.sin(d.a)*d.r);SC.setScalar(d.s);M4.compose(P,Q,SC);AB.debM.setMatrixAt(i,M4)});AB.debM.instanceMatrix.needsUpdate=true;
 AB.motes.rotation.y=t*.004;try{cragFallTick(t,dt)}catch(e){if(!AB._cfErr){AB._cfErr=1;console.warn('crag fall',e)}}
 // lightning: a bolt from the storm to an island or across the sky, the clouds light up, thunder follows
 AB.boltT-=dt;if(AB.boltT<=0){AB.boltT=2+Math.random()*5;const a=Math.random()*Math.PI*2,d=250+Math.random()*450;const top=new V3(Math.cos(a)*d,380+Math.random()*120,Math.sin(a)*d),bot=new V3(Math.cos(a)*d*.9+(Math.random()-.5)*60,-30+Math.random()*90,Math.sin(a)*d*.9+(Math.random()-.5)*60);
  const l=boltLine(top,bot);G3().add(l);AB.bolts.push({l,t});AB.flash=1;abyssSfx('thunder',.35+Math.random()*.25,d/340)}
 AB.bolts=AB.bolts.filter(b=>{const k=t-b.t;b.l.material.opacity=Math.max(0,1-k/.25)*(Math.random()<.7?1:.3);if(k>.3){b.l.parent&&b.l.parent.remove(b.l);b.l.geometry.dispose();return false}return true});
 AB.flash=Math.max(0,AB.flash-dt*4.5);AB.sky.material.uniforms.uFlash.value=AB.flash;hemi.intensity=.9+AB.flash*.9;
 // distant explosions on the islands
 AB.boomT-=dt;if(AB.boomT<=0){AB.boomT=4+Math.random()*6;const a=Math.random()*Math.PI*2,d=300+Math.random()*300;const p=new V3(Math.cos(a)*d,-20+Math.random()*120,Math.sin(a)*d);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:Math.random()<.5?0xff8a3a:0xb070ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.position.copy(p);sp.layers.set(1);G3().add(sp);AB.booms.push({sp,t});abyssSfx('boom',.25,d/340)}
 AB.booms=AB.booms.filter(b=>{const k=t-b.t;const s=20+k*140;b.sp.scale.set(s,s,1);b.sp.material.opacity=Math.max(0,1-k/1.1);if(k>1.1){b.sp.parent&&b.sp.parent.remove(b.sp);b.sp.material.dispose();return false}return true})}
function G3(){return AB.G||world}

// ---------------------------------------------------------------- THE REALM, DRESSED: colossal statues, broken ramparts, the ruined bridge, rubble at the rim
// Everything here stands outside the ring you can walk in (the camera can never end up inside it), and is merged or instanced to stay cheap.
const PZ={pd:null};
// a cylinder from point a to point b (for posing limbs, horns, posts)
function limb(par,a,b,r0,r1,mat,seg){const d=new V3().subVectors(b,a),L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,L,seg||8),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());m.castShadow=false;m.receiveShadow=true;par.add(m);return m}
// a colossal armoured guardian resting both hands on a greatsword planted in front of him
function colossus(par,x,y,z,s,ry,M,eyeM,v){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);par.add(g);const S=M.statue,D=M.stone,C=M.cape;
 const P=(x,y,z)=>new V3(x,y,z);
 addM(g,new THREE.CylinderGeometry(6.4,7.4,3.2,8),D,0,-1.6,0);addM(g,new THREE.CylinderGeometry(5.6,6.2,1,8),D,0,.5,0);
 addM(g,new THREE.TorusGeometry(6,.16,4,32),eyeM,0,-.4,0,0,Math.PI/2);   // a burning rune band round the plinth
 // legs, greaves, feet
 limb(g,P(-1.25,1.4,0),P(-1.2,7.6,0),1.25,.95,S);limb(g,P(1.25,1.4,0),P(1.2,7.6,0),1.25,.95,S);
 addM(g,new THREE.BoxGeometry(1.6,1.1,2.4),S,-1.25,1.55,.35);addM(g,new THREE.BoxGeometry(1.6,1.1,2.4),S,1.25,1.55,.35);
 addM(g,new THREE.BoxGeometry(1.2,1.6,.5),S,-1.25,5,1);addM(g,new THREE.BoxGeometry(1.2,1.6,.5),S,1.25,5,1);   // knee guards
 addM(g,new THREE.CylinderGeometry(1.8,3.0,3.6,8),S,0,8.6,0);   // the armoured skirt
 addM(g,new THREE.BoxGeometry(4.4,4.4,2.6),S,0,12.1,0);   // chest
 addM(g,new THREE.SphereGeometry(1.9,10,8),S,0,12.6,.8,0,0,0,1.08,.95,.62);   // breastplate
 addM(g,new THREE.BoxGeometry(3.4,.5,2.8),S,0,10.2,.05);   // belt
 addM(g,new THREE.SphereGeometry(1.5,10,8),S,-2.75,13.9,0,0,0,0,1,.78,1);addM(g,new THREE.SphereGeometry(1.5,10,8),S,2.75,13.9,0,0,0,0,1,.78,1);   // pauldrons
 // arms: shoulder -> elbow -> hands on the pommel
 limb(g,P(-2.8,13.4,.1),P(-2.5,11.0,1.5),.78,.66,S);limb(g,P(2.8,13.4,.1),P(2.5,11.0,1.5),.78,.66,S);
 limb(g,P(-2.5,11.0,1.5),P(-.62,12.3,3.25),.66,.56,S);limb(g,P(2.5,11.0,1.5),P(.62,12.3,3.25),.66,.56,S);
 addM(g,new THREE.BoxGeometry(.85,1,1),S,-.55,12.35,3.35);addM(g,new THREE.BoxGeometry(.85,1,1),S,.55,12.35,3.35);
 // head: helm, face plate, burning eye slits, swept horns (one broken on some of them)
 addM(g,new THREE.SphereGeometry(1.32,12,10),S,0,15.5,.15);addM(g,new THREE.BoxGeometry(1.7,1.5,.6),S,0,15.2,1.1);addM(g,new THREE.ConeGeometry(.5,1.4,6),S,0,16.9,.1);
 addM(g,new THREE.BoxGeometry(.5,.14,.12),eyeM,-.42,15.55,1.42);addM(g,new THREE.BoxGeometry(.5,.14,.12),eyeM,.42,15.55,1.42);
 [-1,1].forEach(sd=>{if(v===2&&sd>0){limb(g,P(1.1,16,0),P(2.0,17.0,-.3),.42,.26,S);return}limb(g,P(1.1*sd,16,0),P(2.4*sd,17.5,-.4),.42,.3,S);limb(g,P(2.4*sd,17.5,-.4),P(2.9*sd,19.6,-1.3),.3,.05,S)});
 // the greatsword, point down into the plinth (snapped on some)
 const bl=v===1?7.5:13;addM(g,new THREE.BoxGeometry(1.25,bl,.36),S,0,11.2-bl/2-.1,3.35);
 if(v===1)addM(g,new THREE.BoxGeometry(1.2,4.4,.36),S,1.6,.9,4.6,.4,0,1.35);   // the broken-off piece lying on the plinth
 addM(g,new THREE.BoxGeometry(5.2,.7,.8),S,0,11.25,3.35);addM(g,new THREE.CylinderGeometry(.3,.3,2.1,8),S,0,12.4,3.35);addM(g,new THREE.SphereGeometry(.55,10,8),S,0,13.6,3.35);
 addM(g,new THREE.BoxGeometry(.24,bl*.7,.1),eyeM,0,11.2-bl*.4,3.56);   // the fuller glows
 // the cape hanging down his back
 const cp=new THREE.Mesh(new THREE.CylinderGeometry(3.0,4.6,12.4,14,1,true,Math.PI-1.15,2.3),C);cp.position.set(0,7.8,-.35);g.add(cp);
 // cracks of light across him
 addM(g,new THREE.BoxGeometry(.12,2.6,.1),eyeM,-1.2,12.2,1.33,0,0,.4);addM(g,new THREE.BoxGeometry(.1,1.8,.1),eyeM,1.5,8.6,1.6,0,0,-.3);
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.layers.set(1)}});try{mergeStaticG(g)}catch(e){}g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.layers.set(1)}});return g}
// a stretch of broken fortress wall with crenellations and a gap blown through it
function rampart(par,x,y,z,len,h,ry,M){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;par.add(g);const D=M.stone;const gapA=sr(.3,.6),gapW=sr(.12,.22);
 const n=Math.round(len/4);for(let i=0;i<n;i++){const f=i/n;if(f>gapA&&f<gapA+gapW)continue;const hh=h*(f>gapA-.12&&f<gapA+gapW+.12?sr(.45,.8):sr(.92,1.05));
  addM(g,new THREE.BoxGeometry(4.1,hh,3.6),D,-len/2+i*4+2,hh/2,0,0,0,sr(-.02,.02));if(hh>h*.9&&i%2===0)addM(g,new THREE.BoxGeometry(2.2,2.4,3.8),D,-len/2+i*4+2,hh+1.2,0)}
 for(let i=0;i<7;i++){addM(g,new THREE.DodecahedronGeometry(sr(1,2.4),0),D,-len/2+len*(gapA+gapW/2)+sr(-5,5),sr(.4,1.2),sr(-4,4),sr(0,3),sr(0,3))}   // rubble in the breach
 for(let i=0;i<3;i++){addM(g,new THREE.BoxGeometry(.9,2.4,.4),M.glowO,-len/2+sr(2,len-2),sr(3,h-3),1.85)}   // embers glowing in the arrow slits
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.layers.set(1)}});try{mergeStaticG(g)}catch(e){}g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.layers.set(1)}});return g}
// the ruined bridge the Tyrant once crossed: from the arena's rim toward his fortress, broken in two places
function ruinBridge(par,M){const AR=AB.R;const dx=-110,dz=-520+AR;const a=Math.atan2(dx,dz);const g=new THREE.Group();g.position.set(Math.sin(a)*(AR+3),-1.4,Math.cos(a)*(AR+3));g.rotation.y=a;par.add(g);const D=M.stone;
 const SEG=9,L=17,W=15;const posts=[];
 for(let i=0;i<SEG;i++){const z0=i*L+L/2;if(i===4||i===6)continue;const drop=i===5?{y:-7,rx:.22,rz:-.08}:i===7?{y:-16,rx:-.3,rz:.12}:i===8?{y:-30,rx:.5,rz:-.2}:{y:0,rx:0,rz:0};
  const s=new THREE.Group();s.position.set(0,drop.y,z0);s.rotation.set(drop.rx,0,drop.rz);g.add(s);
  addM(s,new THREE.BoxGeometry(W,2.2,L-.6),D,0,0,0);addM(s,new THREE.BoxGeometry(W*.9,.3,L-1),M.obs,0,1.2,0);   // deck and a dark worn path
  [-1,1].forEach(sd=>{addM(s,new THREE.BoxGeometry(1.4,1.4,L-.6),D,sd*(W/2-.5),1.8,0);for(let k=0;k<3;k++)posts.push([s,sd*(W/2-.5),3.6,-L/2+3+k*(L-6)/2])});
  if(i%2===0&&drop.y===0){addM(g,new THREE.BoxGeometry(W*.7,90,6),D,0,-46,z0+L/2-3);addM(g,new THREE.BoxGeometry(W*.9,3,8),D,0,-2.6,z0+L/2-3)}}   // piers down into the abyss
 const pg=new THREE.CylinderGeometry(.45,.6,3.2,6);posts.forEach(([s,x,y,z])=>{const m=new THREE.Mesh(pg,D);m.position.set(x,y,z);m.castShadow=false;s.add(m)});
 // a lantern post with a cold flame at the near end
 [-1,1].forEach(sd=>{addM(g,new THREE.CylinderGeometry(.6,.8,9,6),D,sd*(W/2-.5),5.5,2);addM(g,new THREE.SphereGeometry(.9,10,8),M.glowV,sd*(W/2-.5),10.6,2)});
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.layers.set(1)}});g.children.forEach(c=>{if(c.isGroup)try{mergeStaticG(c)}catch(e){}});try{mergeStaticG(g)}catch(e){}g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.layers.set(1)}});AB.bridge=g;return g}
function abyssPolish(G){const M=AB.mats,AR=AB.R;AB.seed=4242;
 M.cape=new THREE.MeshStandardMaterial({color:0x6a5a70,map:abyssTextures().rockL,roughness:.92,flatShading:true,side:THREE.DoubleSide});
 // the colossi's eyes and runes burn with the arena's runes (violet -> orange -> red, then out when he falls)
 AB.eyeM=new THREE.MeshBasicMaterial({color:0xb060ff,toneMapped:false});
 // four colossal guardians on rock pillars rising out of the abyss, on the diagonals, all facing the arena
 AB.colossi=[];[[.785,0],[2.356,1],[3.927,2],[5.498,0]].forEach(([a,v],i)=>{const d=AR+88,x=Math.cos(a)*d,z=Math.sin(a)*d;const I=island(G,x,-9,z,48,230,880+i,null);
  const c=colossus(I,0,1.4,0,6.2,Math.atan2(-x,-z)-0,M,AB.eyeM,v);AB.colossi.push(c)});
 // broken ramparts on floating crags between them
 [[.2,AR+118,-6,34],[1.55,AR+104,8,30],[3.1,AR+126,-14,40],[4.75,AR+110,4,32]].forEach(([a,d,y,len],i)=>{const x=Math.cos(a)*d,z=Math.sin(a)*d;const I=island(G,x,y,z,len*.75,len*1.8,920+i,(g,rr)=>{rampart(g,0,1.4,0,len,sr(13,18),Math.atan2(-x,-z)+Math.PI/2,M);tower(g,len*.45,1.4,sr(-4,4),sr(26,38),sr(4,5.5),M)})});
 // the ruined bridge toward his fortress
 ruinBridge(G,M);
 // rubble along the rim, outside the barrier (one instanced mesh)
 {const n=110;const im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),AB.rockM,n);im.castShadow=false;im.receiveShadow=true;im.layers.set(1);const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),S=new V3();
  for(let i=0;i<n;i++){const a=srnd()*6.283,r=AR+sr(1,11);E.set(srnd()*3,srnd()*3,srnd()*3);Q.setFromEuler(E);const s=sr(.8,3.2);P.set(Math.cos(a)*r,s*.3-.4,Math.sin(a)*r);S.set(s,s*sr(.5,.9),s);M4.compose(P,Q,S);im.setMatrixAt(i,M4)}G.add(im);AB.rubble=im}
 PZ.pd={fx:[],hits:{}}}
// ---- the arena answers his blows: pillars near an impact shudder and shed stone, the statues' eyes flare
W3.pillarHit=function(x,z,r,pow){const t=now();(AB.pillars||[]).forEach(p=>{if(p.down)return;const d=Math.hypot(p.x-x,p.z-z);if(d>r)return;const a=pow*(1-d/r);if(!p.shk||a>p.shk.a*(1-(t-p.shk.t0)/.7)){p.shk={t0:t,a};p.rx0=p.rx0===undefined?p.g.rotation.x:p.rx0;p.rz0=p.rz0===undefined?p.g.rotation.z:p.rz0}
  if(a>.35&&PZ.pd){const n=Math.min(4,1+Math.round(a*3));for(let i=0;i<n;i++){const o=new THREE.Mesh(DEB.geo||(debris({fx:[],hits:{}},0,0,0,0),DEB.geo),DEB.mat);o.scale.setScalar(.5+Math.random()*1.1);o.position.set(p.x+(Math.random()-.5)*4,(p.h||30)*(.7+Math.random()*.3),p.z+(Math.random()-.5)*4);o.layers.set(1);world.add(o);
    (PZ.pd.deb=PZ.pd.deb||[]).push({o,vx:(Math.random()-.5)*6,vz:(Math.random()-.5)*6,vy:Math.random()*4,r:Math.random()*4,t0:t})}FXK.dust(p.x,(p.h||30)*.8,p.z,3,6)}});
 (AB.braz||[]).forEach(b=>{const d=Math.hypot(b.x-x,b.z-z);if(d<r+b.r)b.fl.userData.flare=t});AB.eyePulse=t};
function pillarsTick(t,dt){if(PZ.pd)debrisTick(PZ.pd,dt);(AB.pillars||[]).forEach(p=>{if(!p.shk||p.fall)return;const k=(t-p.shk.t0)/.7;if(k>=1){p.g.rotation.x=p.rx0;p.g.rotation.z=p.rz0;p.shk=null;return}const a=p.shk.a*(1-k)*.035;p.g.rotation.x=p.rx0+Math.sin(t*47)*a;p.g.rotation.z=p.rz0+Math.cos(t*41)*a});
 // the colossi's eyes follow the runes; they flare on big blows and go dark when he falls
 if(AB.eyeM&&AB.glowM){const c=AB.eyeM.color;c.copy(AB.glowM.color);const k=AB.eyePulse?Math.max(0,1-(t-AB.eyePulse)/.8):0;if(k>0)c.multiplyScalar(1+k*1.4);if(ENV.deathT>=0)c.multiplyScalar(Math.max(.05,1-(t-ENV.deathT-3.6)/3))}
 // nobody walks through a standing pillar
 // nor through a brazier; and he walks round them too
 if(W3.on&&!W3.cine)(AB.braz||[]).forEach(b=>{let dx=heroPos.x-b.x,dz=heroPos.z-b.z,d=Math.hypot(dx,dz),rr=b.r+1.6;if(d<rr&&d>.01){heroPos.x=b.x+dx/d*rr;heroPos.z=b.z+dz/d*rr}
  if(B.ty&&B.st!=='dead'){dx=B.px-b.x;dz=B.pz-b.z;d=Math.hypot(dx,dz);rr=b.r+9;if(d<rr&&d>.01&&B.y>-5){B.px=b.x+dx/d*rr;B.pz=b.z+dz/d*rr}}
  enemies.forEach(e=>{if(e.hp<=0)return;const ex=e.x-b.x,ez=e.z-b.z,ed=Math.hypot(ex,ez),er=b.r+1.2;if(ed<er&&ed>.01){e.x=b.x+ex/ed*er;e.z=b.z+ez/ed*er}})});
 if(W3.on&&!W3.cine)(AB.pillars||[]).forEach(p=>{if(p.down)return;const dx=heroPos.x-p.x,dz=heroPos.z-p.z,d=Math.hypot(dx,dz),rr=p.r+1.4;if(d<rr&&d>.01){heroPos.x=p.x+dx/d*rr;heroPos.z=p.z+dz/d*rr}})}
// big impacts kick the field of view out a touch (it eases back); the controls never change
W3.fovKick=0;W3.kick=function(v){W3.fovKick=Math.max(W3.fovKick,v)};
// ---------------------------------------------------------------- COLOSSAL STATUES: the Tyrant himself, carved in stone, kneeling on crags either side of his fortress
// His own sculpt is posed (on one knee, from his Hurt_3 animation), baked into a still mesh, simplified for distance and given a stone skin.
function tyBake(clip,time){const CL=TY.clips[clip];if(!CL)return null;const mx=TY.mixer;mx.stopAllAction();const a=mx.clipAction(CL);a.reset().play();a.time=time;mx.update(0);
 const g=TY.g,ps=g.position.clone(),qs=g.quaternion.clone(),ss=g.scale.clone();g.position.set(0,0,0);g.quaternion.identity();g.scale.setScalar(1);g.updateMatrixWorld(true);
 const P=[],U=[],I=[];let base=0;const v=new V3();
 TY.meshes.forEach(m=>{const G=m.geometry,pos=G.attributes.position,uv=G.attributes.uv,n=pos.count;
  if(m.isSkinnedMesh){m.skeleton.update();for(let i=0;i<n;i++){m.boneTransform(i,v);v.applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);U.push(uv?uv.getX(i):0,uv?uv.getY(i):0)}}
  else{for(let i=0;i<n;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);U.push(uv?uv.getX(i):0,uv?uv.getY(i):0)}}
  const ix=G.index;if(ix){for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+base)}else{for(let i=0;i<n;i++)I.push(i+base)}base+=n});
 a.stop();g.position.copy(ps);g.quaternion.copy(qs);g.scale.copy(ss);g.updateMatrixWorld(true);return {P,U,I}}
// fewer triangles for a far-off statue: vertices that fall in the same small cell become one
function decimate(D,cell){const map=new Map(),rem=new Int32Array(D.P.length/3),P=[],U=[],C=[];
 for(let i=0;i<rem.length;i++){const x=D.P[i*3],y=D.P[i*3+1],z=D.P[i*3+2],k=Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);let j=map.get(k);
  if(j===undefined){j=C.length;map.set(k,j);C.push(0);P.push(0,0,0);U.push(D.U[i*2],D.U[i*2+1])}rem[i]=j;C[j]++;P[j*3]+=x;P[j*3+1]+=y;P[j*3+2]+=z}
 for(let j=0;j<C.length;j++){P[j*3]/=C[j];P[j*3+1]/=C[j];P[j*3+2]/=C[j]}
 const I=[];for(let t=0;t<D.I.length;t+=3){const a=rem[D.I[t]],b=rem[D.I[t+1]],c=rem[D.I[t+2]];if(a!==b&&b!==c&&a!==c)I.push(a,b,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g}
function stoneMat(){const m=new THREE.MeshStandardMaterial({color:0xa49488,map:TY.bodyM?TY.bodyM.map:null,roughness:.92,metalness:0,envMapIntensity:.45,normalMap:TY.bodyM?TY.bodyM.normalMap:null});m.normalScale.set(1.1,1.1);
 m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(1.05,.98,.92),.82);}')};m.customProgramCacheKey=()=>'w3stone';return m}
function abyssStatues(G){try{if(!TY.statueGeo){const D=tyBake('Hurt_3',1.25);if(!D)return;TY.statueGeo=decimate(D,.0065)}
  const geo=TY.statueGeo,mat=AB.stoneM||(AB.stoneM=stoneMat());AB.statues=[];
  [[-1,-372,-34,-238],[1,372,-34,-238]].forEach(([sd,x,y,z],i)=>{const I=island(G,x,y,z,74,260,960+i,null);const st=new THREE.Mesh(geo,mat);st.scale.set(sd*TY.SC*2.5,TY.SC*2.5,TY.SC*2.5);st.position.set(0,1.4,0);
   st.rotation.y=Math.atan2(-x,-z);st.castShadow=false;st.receiveShadow=false;st.frustumCulled=true;I.add(st);I.traverse(o=>o.layers.set(1));AB.statues.push(st)})}catch(e){console.warn('World 3: statues',e)}}
// ---------------------------------------------------------------- SOUND OF THE REALM: a low drone of the void, fire crackling in the braziers, and hooks for recorded sounds
// The game ships no recordings for World 3, so these are synthesised. Recorded files dropped into w3/audio/ (see W3SND) are used instead when present.
const W3SND={files:{},buf:{},tried:false};
function sndLoad(){if(W3SND.tried)return;W3SND.tried=true;const ac=audioCtx();if(!ac)return;const base=(typeof W3BASE==='string'?W3BASE:'w3/')+'audio/';
 Object.keys(W3SND.files).forEach(k=>{fetch(base+W3SND.files[k]).then(r=>r.ok?r.arrayBuffer():null).then(b=>b?ac.decodeAudioData(b):null).then(d=>{if(d)W3SND.buf[k]=d}).catch(()=>{})})}
function sndPlay(k,vol){const b=W3SND.buf[k],ac=audioCtx();if(!b||!ac)return false;const s=ac.createBufferSource();s.buffer=b;const g=ac.createGain();g.gain.value=vol||1;s.connect(g);g.connect(ac.destination);s.start();return true}
const AMB={on:false,nodes:null};
function ambStart(){if(AMB.on)return;const ac=audioCtx();if(!ac)return;AMB.on=true;sndLoad();try{const T=ac.currentTime,out=ac.createGain();out.gain.setValueAtTime(0,T);out.gain.linearRampToValueAtTime(.055,T+4);out.connect(ac.destination);
  const o1=ac.createOscillator(),o2=ac.createOscillator();o1.type='sawtooth';o2.type='sawtooth';o1.frequency.value=41;o2.frequency.value=41.6;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;lp.Q.value=4;
  const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.07;lg.gain.value=60;lfo.connect(lg);lg.connect(lp.frequency);o1.connect(lp);o2.connect(lp);lp.connect(out);
  // a hiss of wind through the spires
  const nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l}const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.6;const ng=ac.createGain();ng.gain.value=.9;ns.connect(bp);bp.connect(ng);ng.connect(out);
  [o1,o2,lfo,ns].forEach(x=>x.start(T));AMB.nodes={out,stop:[o1,o2,lfo,ns],fire:null}}catch(e){AMB.on=false}}
function ambStop(){if(!AMB.on||!AMB.nodes)return;AMB.on=false;const ac=audioCtx();try{const T=ac.currentTime;AMB.nodes.out.gain.cancelScheduledValues(T);AMB.nodes.out.gain.setValueAtTime(AMB.nodes.out.gain.value,T);AMB.nodes.out.gain.linearRampToValueAtTime(0,T+1.5);AMB.nodes.stop.forEach(x=>x.stop(T+1.6))}catch(e){}AMB.nodes=null}
// fire crackle: little bursts of noise, louder the nearer you stand to a brazier
function ambTick(t,dt){if(!AMB.on)return;const ac=audioCtx();if(!ac||!AB.braz)return;let dmin=1e9;AB.braz.forEach(b=>{dmin=Math.min(dmin,Math.hypot(heroPos.x-b.x,heroPos.z-b.z)-b.r)});const v=clampN(1-dmin/90,0,1);
 if(v>.02&&Math.random()<dt*14){try{const T=ac.currentTime,len=.03+Math.random()*.06,b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),dd=b.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=(Math.random()*2-1)*Math.pow(1-i/dd.length,3);
   const s=ac.createBufferSource();s.buffer=b;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=900+Math.random()*1500;const g=ac.createGain();g.gain.value=.05*v*(.4+Math.random());s.connect(f);f.connect(g);g.connect(ac.destination);s.start(T)}catch(e){}}}
// ---- the island's underside. The courtyard and the fortress stand on a slab of rock; under it now hangs a mountain turned upside down:
// a rocky lip right under the slab's edge, then strata and ledges, ribs and gullies worn down its sides, veins of lava in its cracks,
// and spires of rock hanging from its belly, so from anywhere the island reads as a real piece of the world torn loose in the void.
// Its far sister islands get the same mountain under them.
const NZ3=(()=>{const P=new Uint8Array(512);let sd=1337;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const p=[];for(let i=0;i<256;i++)p.push(i);
 for(let i=255;i>0;i--){const j=Math.floor(rr()*(i+1)),q=p[i];p[i]=p[j];p[j]=q}for(let i=0;i<512;i++)P[i]=p[i&255];
 const fd=t=>t*t*(3-2*t),h=(x,y,z)=>P[P[P[x&255]+(y&255)]+(z&255)]/255;
 const n=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=fd(x-X),v=fd(y-Y),w=fd(z-Z);
  const a=h(X,Y,Z),b=h(X+1,Y,Z),c=h(X,Y+1,Z),d=h(X+1,Y+1,Z),e=h(X,Y,Z+1),f=h(X+1,Y,Z+1),g=h(X,Y+1,Z+1),k=h(X+1,Y+1,Z+1);
  return ((a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v)*(1-w)+((e*(1-u)+f*u)*(1-v)+(g*(1-u)+k*u)*v)*w};
 const fbm=(x,y,z,o)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=a*n(x*f+i*17.1,y*f+i*3.7,z*f+i*9.3);t+=a;f*=2.03;a*=.5}return s/t};
 const rdg=(x,y,z,o)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(n(x*f+i*5.3,y*f+i*11.1,z*f+i*2.9)*2-1));t+=a;f*=2.1;a*=.5}return s/t};
 return {n,fbm,rdg}})();
function cragMat(){if(AB.cragM)return AB.cragM;const m=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.93,metalness:0,envMapIntensity:.25});
 rockSkin(m,{s0:420,s1:70,s2:15,amt:.85,nrm:.9,cav:.45,fade:700,lava:{s:70,k:2.4}});return AB.cragM=m}
function abyssCrag(f,base){if(AB.crag||!f||!base)return;const G=AB.G;f.updateMatrix();base.updateMatrix();const M=f.matrix.clone().multiply(base.matrix);const NZ=NZ3,o={NR:150,NM:480,detK:1,terr:.07,cavK:2.2,spN:22};
 // the slab's outline: its outermost rock and its lowest point, all the way round
 const P=base.geometry.attributes.position,v=new V3(),NA=180,rmax=new Float32Array(NA),ybot=new Float32Array(NA).fill(1e9),cnt=new Int32Array(NA);
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(v.y>30)continue;const a=Math.atan2(v.z,v.x),k=Math.min(NA-1,Math.floor((a+Math.PI)/(2*Math.PI)*NA)),r=Math.hypot(v.x,v.z);if(r>rmax[k])rmax[k]=r;if(v.y<ybot[k])ybot[k]=v.y;cnt[k]++}
 for(let k=0;k<NA;k++)if(!cnt[k]){let a=1;while(!cnt[(k-a+NA)%NA]&&a<NA)a++;let b=1;while(!cnt[(k+b)%NA]&&b<NA)b++;const ka=(k-a+NA)%NA,kb=(k+b)%NA,w=a/(a+b);rmax[k]=rmax[ka]*(1-w)+rmax[kb]*w;ybot[k]=ybot[ka]*(1-w)+ybot[kb]*w}
 const sm=(A,n)=>{for(let it=0;it<n;it++){const B=A.slice();for(let k=0;k<NA;k++)A[k]=(B[(k-1+NA)%NA]+B[k]*2+B[(k+1)%NA])/4}};sm(rmax,3);sm(ybot,4);
 let ravg=0;for(let k=0;k<NA;k++)ravg+=rmax[k]/NA;const Dh=ravg*1.55;AB.cragInfo={ravg,D:Dh};
 // the mountain: rings from the slab's edge down to the point of its belly (a fine mesh: terraces, lobes, ribs and gullies, fractures, grain)
 const NR=o.NR,NM=o.NM,cols=NM+1,pos=new Float32Array(cols*(NR+1)*3),col=new Float32Array(cols*(NR+1)*3),rad=new Float32Array(cols*(NR+1));
 const C1=[.03,.022,.02],C2=[.068,.03,.02],C3=[.085,.056,.034],C4=[.018,.015,.016],C5=[.05,.045,.043];
 const surf=(a,t,out)=>{const u=(a+Math.PI)/(2*Math.PI)*NA-.5,k=((Math.floor(u)%NA)+NA)%NA,k2=(k+1)%NA,w=u-Math.floor(u);
  const R=rmax[k]*(1-w)+rmax[k2]*w,yb=ybot[k]*(1-w)+ybot[k2]*w,ca=Math.cos(a),sa=Math.sin(a);
  let sh=t<.05?1+.02*Math.sin(t/.05*Math.PI*.5):1.02*Math.pow(1-(t-.05)/.95,.6);   // a lip that swells a little under the slab, then the long taper
  // terraces: the strata step in and out in uneven bands (sharper than a sine: a tilted sawtooth softened at its corners)
  const tb=t*9+NZ.n(ca*1.7+3,t*3,sa*1.7+3)*1.6,ph=tb-Math.floor(tb),stp=Math.pow(ph,3.5);sh*=1-o.terr*t*(stp-.35)*1.4;
  sh*=.8+.4*NZ.fbm(ca*1.4+7,t*2.4,sa*1.4+7,3);                        // great lobes and buttresses
  let r=Math.max(0,R*sh-3*(t<.02?1:0)),y=yb+8-Dh*t*(.86+.28*NZ.fbm(ca*1.1+2,0,sa*1.1+2,2));
  const x0=ca*r,z0=sa*r;const rib=NZ.rdg(x0*.028,y*.0045,z0*.028,4),gr=NZ.fbm(x0*.011,y*.011,z0*.011,4);
  const fn=NZ.fbm(x0*.034+9,y*.034,z0*.034+9,4),fr=Math.pow(NZ.rdg(x0*.07+3,y*.05,z0*.07+3,3),3),gn=NZ.fbm(x0*.14,y*.14,z0*.14,3);
  const env=Math.min(1,t*14)*(1-t*.5);r+=((rib-.55)*26+(gr-.5)*30+(fn-.5)*12+(fr-.2)*9*o.detK+(gn-.5)*4.5*o.detK)*env;r=Math.max(0,r);
  out[0]=ca*r;out[1]=y+(fn-.5)*6*Math.min(1,t*10);out[2]=sa*r;return {rib,gr,fr,r}};
 const o3=[0,0,0];
 for(let j=0;j<=NR;j++){const t=Math.pow(j/NR,1.12);for(let i=0;i<cols;i++){const a=((i%NM)+.5)/NM*2*Math.PI-Math.PI,q=surf(a,t,o3),idx=(j*cols+i)*3;pos[idx]=o3[0];pos[idx+1]=o3[1];pos[idx+2]=o3[2];rad[j*cols+i]=q.r;
  // strata colours: dark basalt, rust-red and ochre bands, wavering; darker and sootier toward the belly; fractures show paler rock
  const b=(o3[1]*.011+q.gr*1.6)%3,bb=b<0?b+3:b,band=bb<1?[C1,C2,bb]:bb<2?[C2,C3,bb-1]:[C3,C1,bb-2];const kk=band[2]*band[2]*(3-2*band[2]);
  const dk=(.62+.38*(1-t))*(.75+.5*q.rib);for(let c=0;c<3;c++){let cc=(band[0][c]*(1-kk)+band[1][c]*kk)*(1-t*.35)+C4[c]*t*.35;cc=cc*(1-q.fr*.35)+C5[c]*q.fr*.35;col[idx+c]=cc*dk}}}
 // cavity shade: a vertex sunk below its neighbours is darker, one standing proud of them catches light (worn edges)
 {const cv=new Float32Array(cols*(NR+1));for(let j=1;j<NR;j++)for(let i=0;i<cols;i++){const id=j*cols+i,il=j*cols+((i-1+NM)%NM),ir=j*cols+((i+1)%NM),iu=(j-1)*cols+i,id2=(j+1)*cols+i;cv[id]=rad[id]-(rad[il]+rad[ir]+rad[iu]+rad[id2])*.25}
  for(let j=0;j<=NR;j++)for(let i=0;i<cols;i++){const id=j*cols+i,s=Math.max(-1,Math.min(1,cv[id]*o.cavK/4)),m=s<0?1+s*.55:1+s*.35;for(let c=0;c<3;c++)col[id*3+c]*=m}}
 const ind=[];for(let j=0;j<NR;j++)for(let i=0;i<NM;i++){const a=j*cols+i,b=a+1,c=a+cols,d=c+1;ind.push(a,c,b,b,c,d)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(ind);geo.computeVertexNormals();
 // the seam column shares its normals so no line shows where the ring closes
 {const N=geo.attributes.normal;for(let j=0;j<=NR;j++){const a=j*cols,b=j*cols+NM;const nx=N.getX(a)+N.getX(b),ny=N.getY(a)+N.getY(b),nz=N.getZ(a)+N.getZ(b),l=Math.hypot(nx,ny,nz)||1;N.setXYZ(a,nx/l,ny/l,nz/l);N.setXYZ(b,nx/l,ny/l,nz/l)}}
 geo.computeBoundingSphere();
 const mat=cragMat(),mesh=new THREE.Mesh(geo,mat);mesh.layers.set(1);mesh.frustumCulled=false;mesh.receiveShadow=false;G.add(mesh);
 // spires of rock hanging from its belly: roots that flare up into the mountain (no caps to show), lumpy, bent, ringed with ledges; a few great
 // ones low down, many smaller ones all over
 const spireGeo=vv=>{const g=new THREE.CylinderGeometry(1,.015,1.4,18,40,true);g.translate(0,-.5+.2,0);const p=g.attributes.position,w=new V3();
  for(let i=0;i<p.count;i++){w.fromBufferAttribute(p,i);const k=-w.y,a=Math.atan2(w.z,w.x);const lump=NZ.fbm(Math.cos(a)*1.3+vv*7,k*4.5,Math.sin(a)*1.3+vv*3,4),ledge=.07*Math.sin(k*Math.PI*7+vv*2+lump*3),fr=Math.pow(NZ.rdg(Math.cos(a)*2.2+vv,k*6,Math.sin(a)*2.2,3),3);
   const kk=Math.max(-.2,k),s=(k<0?1+Math.pow(-k/.4,2)*.8:Math.pow(1-k,.85))*(.72+.6*lump)*(1+ledge*(1-Math.max(0,k)))*(1-fr*.12);const r=Math.hypot(w.x,w.z)||1e-6;w.x=w.x/r*s;w.z=w.z/r*s;
   w.x+=Math.sin(kk*2.6+vv)*.22*kk*kk;w.z+=Math.cos(kk*2.1+vv*2)*.14*kk*kk;p.setXYZ(i,w.x,w.y,w.z)}
  g.computeVertexNormals();const c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=Math.max(0,Math.min(1,-p.getY(i))),b=(.5+.5*Math.sin(k*19+vv));for(let q=0;q<3;q++)c[i*3+q]=((C1[q]*(1-b)+C2[q]*b)*(1-k*.5)+C4[q]*k*.5)*(.85+.3*NZ.n(i*.37,vv,k*9))}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
 const SG=[spireGeo(0),spireGeo(1),spireGeo(2)];let sd=97;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const sp=[];
 for(let i=0;i<4;i++){const a=i/4*6.28+rr()*.9,t=.76+rr()*.12;surf(a,t,o3);sp.push([o3[0]*.84,o3[1]+14,o3[2]*.84,Dh*(.36+rr()*.24),.15+rr()*.05])}   // the great ones under the belly
 {surf(0,.985,o3);sp.push([0,o3[1]+30,0,Dh*.5,.12])}   // and the root at its very point
 for(let i=0;i<o.spN;i++){const a=rr()*6.28,t=.38+rr()*.5;surf(a,t,o3);const h=40+rr()*120*(.3+t);sp.push([o3[0]*.9,o3[1]+h*.12,o3[2]*.9,h,.13+rr()*.09])}
 const Mx=new THREE.Matrix4(),Qx=new THREE.Quaternion(),Sx=new V3(),parts=[[],[],[]];sp.forEach((s2,i)=>{const h=s2[3],r=h*s2[4];Qx.setFromEuler(new THREE.Euler((rr()-.5)*.22,rr()*6.28,(rr()-.5)*.22));Sx.set(r,h,r);Mx.compose(new V3(s2[0],s2[1],s2[2]),Qx,Sx);parts[i%3].push(Mx.clone())});
 const sps=parts.map((L,vv)=>{const m=new THREE.InstancedMesh(SG[vv],mat,L.length);L.forEach((Mm,i)=>m.setMatrixAt(i,Mm));m.layers.set(1);m.frustumCulled=false;G.add(m);return m});
 AB.crag={mesh,sps};
 // the far islands: the same mountain under each (mapped from this island's space into theirs)
 const inv=f.matrix.clone().invert();(AB.farF||[]).forEach(F=>{const m=new THREE.Mesh(geo,mat);m.matrixAutoUpdate=false;m.matrix.copy(inv);m.layers.set(1);m.frustumCulled=false;F.g.add(m);
  sps.forEach((src,vv)=>{const s3=new THREE.InstancedMesh(SG[vv],mat,src.count);s3.instanceMatrix.copy(src.instanceMatrix);s3.matrixAutoUpdate=false;s3.matrix.copy(inv);s3.layers.set(1);s3.frustumCulled=false;F.g.add(s3)})})}
// ---- the courtyard where you fight: old flagstones of the Tyrant's keep, baked once on the graphics card into 2048 maps that tile every
// 48 paces: irregular slabs each at its own level and tilt, chipped and worn bevels, some split by cracks, grit and pebbles packed in the
// seams, mottled and stained stone. On the floor they get real depth (parallax: the seams sink in as you walk by), the stone's own grain up
// close, broad scorch and dust across the whole yard so the tiling never shows, and glowing fissures torn through it from the Tyrant's circle.
const CY={TILE:48,N:2048};
function cyBakePass(frag,uniforms,w,h,o){const rt=new THREE.WebGLRenderTarget(w,h,Object.assign({wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,stencilBuffer:false},o||{}));
 const mat=new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag});
 const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;sc.add(q);const prev=R.getRenderTarget(),ac=R.autoClear;R.autoClear=true;R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(prev);R.autoClear=ac;mat.dispose();q.geometry.dispose();return rt}
const CY_NOISE=`
vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float hash1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vnoise(vec2 x,float P){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=hash1(mod(i,P)),b=hash1(mod(i+vec2(1.,0.),P)),c=hash1(mod(i+vec2(0.,1.),P)),d=hash1(mod(i+vec2(1.,1.),P));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbmP(vec2 uv,float P0,int oct){float s=0.,a=.5,t=0.,P=P0;for(int i=0;i<6;i++){if(i>=oct)break;s+=a*vnoise(uv*P+float(i)*7.13,P);t+=a;P*=2.;a*=.5;}return s/t;}
`;
function courtyardBake(){if(AB.cyB)return AB.cyB;const N=tyLite()?1024:CY.N,px=new THREE.Vector2(1/N,1/N);
 // pass 1: the stones' height (16-bit, in red+green), the seams (blue), each stone's own number (alpha)
 const A=cyBakePass('precision highp float;varying vec2 vUv;uniform float uN;'+CY_NOISE+`
vec4 voro(vec2 uv,float N){vec2 x=uv*N,n=floor(x),f=fract(x),mg=vec2(0.),mr=vec2(0.);float md=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=.5+(hash2(mod(n+g,N))-.5)*.76,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),o=.5+(hash2(mod(n+g,N))-.5)*.76,r=g+o-f;if(dot(mr-r,mr-r)>.00001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
 return vec4(md/N,hash1(mod(n+mg,N)+.17),mr/N);}
void main(){vec2 uv=vUv;vec4 v=voro(uv,uN);float e=v.x,id=v.y,cell=1./uN;vec2 toC=v.zw;
 vec2 td=hash2(vec2(id*91.7,id*13.3))-.5;float lvl=.78+.12*(hash1(vec2(id,3.1))-.5)*2.,tilt=dot(-toC/cell,td)*.07;
 float bw=cell*(.03+.06*fbmP(uv,32.,3));float bev=pow(smoothstep(0.,bw,e-cell*(.01+.012*fbmP(uv,48.,2))),.7);
 float chip=smoothstep(.56,.74,fbmP(uv,120.,3))*(1.-smoothstep(0.,bw*2.6,e));bev*=1.-chip*.3;   // chipped corners and edges
 float und=(fbmP(uv+id,8.,3)-.5)*.07,pit=smoothstep(.6,.8,fbmP(uv,96.,3))*.07,grain=(fbmP(uv,256.,2)-.5)*.03;
 float cr=0.;if(id>.6){vec2 cd=normalize(hash2(vec2(id*7.,id*3.))-.5),q=-toC;float w=dot(q,vec2(-cd.y,cd.x))+(fbmP(uv,64.,2)-.5)*cell*.3;cr=(1.-smoothstep(0.,cell*.014,abs(w)))*smoothstep(cell*.02,cell*.14,e);}
 float hs=(lvl+tilt+und-pit+grain)*bev-cr*.2;float seam=1.-smoothstep(cell*.004,cell*.03,e);float grit=.16+.14*fbmP(uv,128.,3)+.08*smoothstep(.7,.76,fbmP(uv,220.,2));
 float h=clamp(mix(hs,grit,seam*(1.-bev*.85)),0.,1.);float H=floor(h*65535.+.5),hi=floor(H/256.),lo=H-hi*256.;gl_FragColor=vec4(hi/255.,lo/255.,seam,id);}`,{uN:{value:8}},N,N,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
 const HD='uniform sampler2D tA;uniform vec2 px;float Hh(vec2 o){vec4 a=texture2D(tA,vUv+o*px);return (a.r*255.*256.+a.g*255.)/65535.;}';
 // pass 2: colour (stored as its square root, for clean darks) and roughness
 const C=cyBakePass('precision highp float;varying vec2 vUv;'+HD+CY_NOISE+`
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){vec4 a=texture2D(tA,vUv);float h=Hh(vec2(0.)),seam=a.b,id=a.a;
 float k=fract(id*13.7);vec3 base=k<.34?lin(vec3(.23,.18,.16)):k<.58?lin(vec3(.28,.17,.14)):k<.84?lin(vec3(.21,.2,.2)):lin(vec3(.29,.21,.16));base*=.78+.4*fract(id*91.3);
 float m1=fbmP(vUv,12.,3),m2=fbmP(vUv,64.,3),m3=fbmP(vUv,300.,2);base*=(.76+.48*m1)*(.88+.24*m2)*(.93+.14*m3);
 float st=smoothstep(.56,.8,fbmP(vUv+.3,4.,4));base=mix(base,base*vec3(.42,.2,.16),st*.6);
 float hl=(Hh(vec2(4.,0.))+Hh(vec2(-4.,0.))+Hh(vec2(0.,4.))+Hh(vec2(0.,-4.)))*.25;base*=1.+clamp((h-hl)*6.,-.25,.22);   // worn edges catch the light, hollows hold dirt
 vec3 grit=lin(vec3(.13,.11,.1))*(.55+.9*fbmP(vUv,180.,2));float peb=smoothstep(.68,.76,fbmP(vUv,220.,2));grit=mix(grit,lin(vec3(.42,.36,.31)),peb*.65);
 vec3 alb=mix(base,grit,seam);float rough=clamp(mix(.84-.14*m2+.1*st,.97,seam),.5,1.);gl_FragColor=vec4(sqrt(alb),rough);}`,{tA:{value:A.texture},px:{value:px}},N,N,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});
 // pass 3: the relief (normal xy), the height (for parallax) and the hollows' shade (ambient occlusion)
 const Nm=cyBakePass('precision highp float;varying vec2 vUv;uniform float uK;'+HD+`
void main(){float c=Hh(vec2(0.)),l=Hh(vec2(-1.,0.)),r=Hh(vec2(1.,0.)),d=Hh(vec2(0.,-1.)),u=Hh(vec2(0.,1.)),tl=Hh(vec2(-1.,1.)),tr=Hh(vec2(1.,1.)),bl=Hh(vec2(-1.,-1.)),br=Hh(vec2(1.,-1.));
 vec2 g=vec2((tr+2.*r+br)-(tl+2.*l+bl),(tl+2.*u+tr)-(bl+2.*d+br))*uK;vec3 n=normalize(vec3(-g,1.));
 float s=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec2 o=vec2(cos(a),sin(a));s+=Hh(o*3.)+Hh(o*9.);}s/=16.;float ao=clamp(1.-(s-c)*3.,.3,1.);
 gl_FragColor=vec4(n.xy*.5+.5,c,ao);}`,{tA:{value:A.texture},px:{value:px},uK:{value:.9/(8*CY.TILE/N)}},N,N,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});
 const an=Math.min(16,R.capabilities.getMaxAnisotropy());C.texture.anisotropy=an;Nm.texture.anisotropy=an;A.dispose();
 AB.cyB={alb:C.texture,nrm:Nm.texture,rts:[C,Nm]};return AB.cyB}
// glowing fissures torn through the paving from the Tyrant's circle (world space over the whole yard)
function cyFissures(RF){if(AB.cyF)return AB.cyF;const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,S,S);
 let sd=4711;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const W=x=>(x/(2*RF)+.5)*S;
 const crack=(x,z,a,len,w0,depth)=>{const pts=[[x,z]];let px=x,pz=z,ang=a;const n=Math.max(4,Math.floor(len/5));for(let i=0;i<n;i++){ang+=(rr()-.5)*.7;px+=Math.cos(ang)*len/n;pz+=Math.sin(ang)*len/n;pts.push([px,pz]);
   if(depth<2&&rr()<.12)crack(px,pz,ang+(rr()<.5?-1:1)*(.5+rr()*.6),len*(.25+rr()*.3),w0*.55,depth+1)}
  for(const [lw,col] of [[w0*9,'rgba(0,255,0,0.07)'],[w0*4,'rgba(0,255,0,0.14)'],[w0*1.6,'rgba(160,255,0,0.6)'],[w0*.8,'rgba(255,255,0,1)']]){g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';
   for(let i=1;i<pts.length;i++){const k=i/pts.length;g.lineWidth=Math.max(.6,lw*(1-k*.85)*S/(2*RF)*.5);g.beginPath();g.moveTo(W(pts[i-1][0]),W(pts[i-1][1]));g.lineTo(W(pts[i][0]),W(pts[i][1]));g.stroke()}}};
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2+rr()*.4,r0=10+rr()*16;crack(Math.cos(a)*r0,Math.sin(a)*r0,a+(rr()-.5)*.4,AB.R*(.55+rr()*.45),1.6+rr()*.8,0)}
 for(let i=0;i<7;i++){const a=rr()*6.28,r0=AB.R*(.35+rr()*.5);crack(Math.cos(a)*r0,Math.sin(a)*r0,rr()*6.28,20+rr()*40,1.1,1)}
 const T=new THREE.CanvasTexture(c);T.minFilter=THREE.LinearMipmapLinearFilter;T.anisotropy=8;AB.cyF=T;return T}
function courtyardMat(AR){const B=courtyardBake(),Fz=cyFissures(AR*1.25),RT=rockTex();AB.rockTime=AB.rockTime||{value:0};
 const pom=!!(R.capabilities.isWebGL2&&!(typeof GFX==='function'&&GFX().q==='low'));
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,envMapIntensity:.32});
 const U={tCA:{value:B.alb},tCN:{value:B.nrm},tCF:{value:Fz},tRA:{value:RT.a},tRN:{value:RT.n},uRT:AB.rockTime};const RR=(AR*1.25).toFixed(1),F=v=>(+v).toFixed(5);
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLP;varying vec3 vCP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position.xy;vCP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLP;varying vec3 vCP;uniform sampler2D tCA;uniform sampler2D tCN;uniform sampler2D tCF;uniform sampler2D tRA;uniform sampler2D tRN;uniform float uRT;\nfloat eh(float x){return fract(sin(x*127.1)*43758.5453);}float en(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(eh(i),eh(i+1.),f);}')
   .replace('void main() {','void main() {\n{float a=atan(vLP.y,vLP.x)*9.549;float rr=length(vLP)/'+RR+';float nn=en(a)*.55+en(a*2.7+13.)*.3+en(a*7.3+5.)*.15;if(rr>.80+nn*.13)discard;}\n'+
    'vec2 cyUV=vCP.xz/'+CY.TILE.toFixed(1)+';\n'+(pom?'{vec2 dx=dFdx(cyUV),dy=dFdy(cyUV);vec3 V=normalize(cameraPosition-vCP);vec3 Vt=vec3(V.x,V.z,V.y);float fad=clamp(1.-length(cameraPosition-vCP)/140.,0.,1.);\n'+
    ' if(fad>0.){vec2 P=Vt.xy/max(Vt.z,.3)*'+F(.9/CY.TILE)+'*fad;float dl=1./18.;vec2 duv=P*dl,uv=cyUV,puv=uv;float cur=0.,hg=1.-texture2DGradEXT(tCN,uv,dx,dy).b,pd=0.,ph=hg;\n'+
    '  for(int i=0;i<18;i++){if(cur>=hg)break;puv=uv;pd=cur;ph=hg;uv-=duv;cur+=dl;hg=1.-texture2DGradEXT(tCN,uv,dx,dy).b;}\n'+
    '  float aa=hg-cur,bb=ph-pd;cyUV=mix(uv,puv,clamp(aa/(aa-bb+1e-5),0.,1.));}}\n':'')+
    'vec4 cyA=texture2D(tCA,cyUV),cyN=texture2D(tCN,cyUV);vec4 cyM=texture2D(tRA,vCP.xz/310.),cyM2=texture2D(tRA,vCP.xz/73.+.37);vec4 cyF=texture2D(tCF,vCP.xz/'+F(2*AR*1.25)+'+.5);\n'+
    'float cyNear=clamp(1.-length(cameraPosition-vCP)/45.,0.,1.);vec2 cyG=cyUV*'+F(CY.TILE/2.7)+';vec4 cyMa=texture2D(tRA,cyG),cyMn=texture2D(tRN,cyG);\n')
   .replace('#include <map_fragment>','{vec3 alb=cyA.rgb*cyA.rgb;alb*=mix(1.,cyMa.r*1.15+.42,cyNear*.8);alb*=(.72+.56*cyM.r)*(.86+.28*cyM2.r);alb=mix(alb,alb*vec3(.5,.3,.25),smoothstep(.55,.85,cyM.r)*.35);alb*=1.-cyF.r*.85;diffuseColor.rgb*=alb*mix(1.,cyN.a,.85);}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(cyA.a+(cyMa.r-.48)*.22*cyNear,.34,.98);')
   .replace('#include <normal_fragment_maps>','{vec2 nx=cyN.xy*2.-1.+(cyMn.xy*2.-1.)*cyNear*.66;vec3 nt=vec3(nx,sqrt(max(0.,1.-dot(nx,nx))));vec3 nw=normalize(vec3(nt.x,nt.z,nt.y));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float pul=.7+.3*sin(uRT*1.7+vCP.x*.05+vCP.z*.04);totalEmissiveRadiance+=(vec3(1.,.26,.04)*cyF.r*1.1+vec3(.9,.18,.03)*cyF.g*.42)*pul;}')};
 m.customProgramCacheKey=()=>'w3court2'+(pom?'p':'');stoneLight(m,true);return m}
// ---- the island sheds: pebbles and grit fall from its belly and the tips of its spires, drops of lava fall burning from its veins, and every few
// seconds a chunk breaks off its rim and tumbles into the void (seen from the courtyard's edge and in every wide shot)
function cragFallInit(){if(AB.cragFall||!AB.crag||!AB.G)return;const G=AB.G;const pts=[];const P=AB.crag.mesh.geometry.attributes.position,N=AB.crag.mesh.geometry.attributes.normal;
 for(let i=0;i<P.count;i+=7)if(N.getY(i)<-.25)pts.push([P.getX(i),P.getY(i),P.getZ(i)]);if(!pts.length)return;
 const rk=instancedParticles(new THREE.DodecahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x2a1d18,transparent:true,depthWrite:false}),70);G.add(rk);
 const lv=instancedParticles(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xff6a1a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),40);G.add(lv);
 const S=[];for(let i=0;i<110;i++)S.push({lava:i>=70,j:i>=70?i-70:i,t:Math.random()*6,life:4+Math.random()*4,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,live:false});
 AB.cragFall={rk,lv,S,pts}}
function cragFallTick(t,dt){if(!AB.cragFall){cragFallInit();if(!AB.cragFall)return}const F=AB.cragFall;
 for(const p of F.S){p.t+=dt;const im=p.lava?F.lv:F.rk;
  if(!p.live||p.t>p.life){if(p.t<p.life+Math.random()*3&&p.live){im.userData.put(p.j,0,-9999,0,0,0);continue}const q=F.pts[(Math.random()*F.pts.length)|0];p.x=q[0];p.y=q[1];p.z=q[2];p.vx=(Math.random()-.5)*3;p.vz=(Math.random()-.5)*3;p.vy=-Math.random()*2;p.t=0;p.life=p.lava?3+Math.random()*3:5+Math.random()*5;p.s=p.lava?.5+Math.random()*.9:.4+Math.random()*(Math.random()<.08?6:1.6);p.live=true}
  p.vy-=9.8*dt*(p.lava?1.4:1);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const a=Math.min(1,p.t*3)*Math.max(0,1-p.t/p.life);im.userData.put(p.j,p.x,p.y,p.z,p.s*(p.lava?1+Math.sin(t*20+p.j)*.2:1),a*(p.lava?.95:.85))}
 F.rk.userData.flush();F.lv.userData.flush()}

// ---------------------------------------------------------------- FACES for the cinematics
// Stinksheet'O Brown: his chin (the skin below the mouth, the lower teeth and the tongue) swings on a hinge behind the mouth,
// the brows lift or knit, the lids blink or squint, the eyes look where they are told.
// Stinkza: his chin drops on a hinge, the mouth corners lift (a smirk) or sag, the brow band rises or drops, the eyes squint,
// and a dark mouth opens in front of the painted one while he talks.
const g4=v=>(+v).toFixed(4);
// a copy of a material without its userData (the game keeps object references there, which three.js would try to serialise)
function matCopy(m){const ud=m.userData;m.userData={};let c;try{c=new m.constructor();c.copy(m)}finally{m.userData=ud}return c}
function faceStink(api){const F=api&&api.face;if(!F||!F.body)return null;if(F.rig)return F.rig;
 const HY=4.17,hy=HY-.36,hz=-.12,U={value:0};
 const glsl='{float w=(1.-smoothstep('+g4(HY-.6)+','+g4(HY-.42)+',transformed.y))*smoothstep('+g4(HY-1.36)+','+g4(HY-1.12)+',transformed.y)*smoothstep(.05,.35,transformed.z)*(1.-smoothstep(.52,.74,abs(transformed.x)));'+
  'float a=uJaw*w,qy=transformed.y-('+g4(hy)+'),qz=transformed.z-('+g4(hz)+'),c=cos(a),s=sin(a);transformed.y=qy*c-qz*s+('+g4(hy)+');transformed.z=qy*s+qz*c+('+g4(hz)+');}';
 const patch=m=>{if(!m||m.userData.faceJaw)return m;const c=matCopy(m);c.userData.faceJaw=true;
  c.onBeforeCompile=sh=>{sh.uniforms.uJaw=U;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uJaw;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+glsl)};
  c.customProgramCacheKey=()=>'faceStinkJaw|'+(c.type||'');return c};
 F.body.material=patch(F.body.material);F.body.children.forEach(o=>{if(o.isMesh)o.material=patch(o.material)});
 const lo=F.lo.concat(F.tongue?[F.tongue]:[]);lo.forEach(m=>{m.userData.p0=m.position.clone();m.userData.r0=m.rotation.x});
 F.brows.forEach(b=>{b.geometry.computeBoundingBox();b.userData.c=b.geometry.boundingBox.getCenter(new V3());b.userData.side=b.userData.c.x<0?-1:1});
 F.eyes.forEach(e=>{e.look0=e.look.slice();e.rx0=e.L.rotation.x;e.s0=e.E.scale.x});
 const st={jaw:0,brow:0,knit:0,lid:0,wide:0,look:[0,0]};
 const rig={st,apply(){const j=st.jaw;U.value=j;
   lo.forEach(m=>{const p=m.userData.p0,qy=p.y-hy,qz=p.z-hz,c=Math.cos(j),s=Math.sin(j);m.position.set(p.x,qy*c-qz*s+hy,qy*s+qz*c+hz);m.rotation.x=m.userData.r0+j});
   // brows: lift (surprise) / knit (fury: inner ends drop, outer ends rise)
   F.brows.forEach(b=>{const c=b.userData.c,th=-b.userData.side*st.knit*.32+b.userData.side*st.brow*.08,co=Math.cos(th),si=Math.sin(th);
    b.rotation.z=th;b.position.set(c.x-(co*c.x-si*c.y),c.y-(si*c.x+co*c.y)+st.brow*.12-st.knit*.03,0)});
   // lids close over the front of the eye; wide eyes swell a little; irises follow the look
   F.eyes.forEach(e=>{e.L.rotation.x=e.rx0+clampN(st.lid,0,1)*.95-st.wide*.25;const k=1+st.wide*.08;e.E.scale.setScalar(e.s0*k);e.look[0]=e.look0[0]+st.look[0];e.look[1]=e.look0[1]+st.look[1]})}};
 F.rig=rig;return rig}
function faceZ(C){if(!C||!C.mesh)return null;if(C.face)return C.face;const mesh=C.mesh;
 const U={uJaw:{value:0},uSmile:{value:0},uBrow:{value:0},uSquint:{value:0}};
 const MX=.0446,MY=.600,EY=.687,BY=.725,HYP=.618,HZP=.12;
 const glsl='{vec3 p=transformed;'+
  'float wj=(1.-smoothstep('+g4(MY-.010)+','+g4(MY+.003)+',p.y))*smoothstep('+g4(MY-.065)+','+g4(MY-.040)+',p.y)*smoothstep(.150,.185,p.z)*(1.-smoothstep(.045,.080,abs(p.x-'+g4(MX)+')));'+
  'float a=uJaw*wj,qy=p.y-'+g4(HYP)+',qz=p.z-'+g4(HZP)+',c=cos(a),s=sin(a);p.y=qy*c-qz*s+'+g4(HYP)+';p.z=qy*s+qz*c+'+g4(HZP)+';'+
  'float dl=length(vec2(p.x-'+g4(MX-.027)+',p.y-'+g4(MY-.004)+')),dr=length(vec2(p.x-'+g4(MX+.022)+',p.y-'+g4(MY-.004)+'));'+
  'p.y+=uSmile*.009*(1.-smoothstep(0.,.022,min(dl,dr)))*smoothstep(.17,.20,p.z);'+
  'float wb=smoothstep('+g4(BY-.028)+','+g4(BY-.008)+',p.y)*(1.-smoothstep('+g4(BY+.012)+','+g4(BY+.034)+',p.y))*smoothstep(.17,.21,p.z)*(1.-smoothstep(.10,.15,abs(p.x-'+g4(MX)+')));'+
  'p.y+=uBrow*.013*wb;'+
  'float we=(1.-smoothstep(.007,.03,abs(p.y-'+g4(EY)+')))*smoothstep(.15,.19,p.z)*(1.-smoothstep(.11,.15,abs(p.x-'+g4(MX)+')));'+
  'p.y=mix(p.y,'+g4(EY)+'+(p.y-'+g4(EY)+')*(1.-.5*uSquint),we);transformed=p;}';
 const m=matCopy(mesh.material);m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uJaw,uSmile,uBrow,uSquint;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+glsl)};
 m.customProgramCacheKey=()=>'faceZ';mesh.material=m;
 // the open mouth: a dark oval on the face, on the head bone, as tall as the jaw is open
 let mouth=null;try{const head=mesh.skeleton.getBoneByName('head');const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');const gr=g.createRadialGradient(32,26,2,32,32,32);gr.addColorStop(0,'#5a1414');gr.addColorStop(.55,'#260707');gr.addColorStop(1,'#0c0303');g.fillStyle=gr;g.beginPath();g.ellipse(32,32,31,31,0,0,6.283);g.fill();
  g.fillStyle='rgba(200,80,90,.55)';g.beginPath();g.ellipse(32,50,14,8,0,0,6.283);g.fill();
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;
  mouth=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));
  mouth.rotation.y=.17;mouth.visible=false;head.add(mouth);mouth.userData.base=new V3(MX-head.position.x,MY-.585,.2205-.06)}catch(e){mouth=null}
 const st={jaw:0,smile:0,brow:0,squint:0,look:0};
 const face={st,apply(){U.uJaw.value=st.jaw;U.uSmile.value=st.smile;U.uBrow.value=st.brow;U.uSquint.value=st.squint;
   if(mouth){const h=.0015+st.jaw*.055;mouth.visible=st.jaw>.02;mouth.scale.set(.017+st.jaw*.02,h,1);const b=mouth.userData.base;mouth.position.set(b.x,b.y-h*.85,b.z)}
   // the head turns toward whoever he is talking to (after the body animation has posed it)
   try{const hb=mesh.skeleton.getBoneByName('head');hb.rotation.y+=st.look}catch(e){}}};
 C.face=face;return face}
// ---------------------------------------------------------------- VOICES: a syllable at a time, one timbre per character, under the subtitles
const VOX={S:{f:118,q:5,form:[620,1180],type:'sawtooth',gain:.16},Z:{f:232,q:7,form:[900,2300],type:'square',gain:.09}};
function voxSyl(who,t0,len,acc){try{const ac=audioCtx();if(!ac)return;const V=VOX[who],T=ac.currentTime+Math.max(0,t0);const o=ac.createOscillator();o.type=V.type;
  const f=V.f*(1+(Math.random()-.5)*.18+acc*.12);o.frequency.setValueAtTime(f*1.08,T);o.frequency.exponentialRampToValueAtTime(f*.9,T+len);
  const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=V.form[(Math.random()*2)|0]*(1+(Math.random()-.5)*.2);bp.Q.value=V.q;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;const g=ac.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(V.gain*(.7+acc*.5),T+.025);g.gain.exponentialRampToValueAtTime(.0005,T+len);
  o.connect(bp);bp.connect(lp);lp.connect(g);g.connect(ac.destination);o.start(T);o.stop(T+len+.05)}catch(e){}}
// a line of dialogue: its syllables (vowel groups) spread over its time; the jaw follows the same beats
function lineMake(who,text,t0,dur){const words=text.replace(/[^A-Za-z' ]/g,' ').split(/\s+/).filter(Boolean);const syl=[];let n=0;
 words.forEach(w=>{const k=Math.max(1,(w.toLowerCase().match(/[aeiouy]+/g)||[]).length);for(let i=0;i<k;i++)syl.push({acc:i===0?1:0,wEnd:i===k-1});n+=k});
 const step=dur*.88/Math.max(1,n);syl.forEach((s,i)=>{s.t=t0+i*step+(s.wEnd?0:0);s.len=step*(s.wEnd?.95:.8)});return {who,text,t0,dur,syl,said:false,voiced:0}}
// the jaw at time c for a line: open on each syllable, closed between words and at the end
function lineJaw(L,c){if(c<L.t0||c>L.t0+L.dur)return 0;let j=0;for(const s of L.syl){const k=(c-s.t)/s.len;if(k>=0&&k<=1){j=Math.max(j,Math.sin(k*Math.PI)*(s.acc?1:.75))}}return j}

// ---------------------------------------------------------------- TRANSITION: the end panel falls away, reality tears, a rainbow portal opens
W3.onL2End=function(){try{W3.fetchChunks()}catch(e){}   // his bytes come down now; he is built once World 2 is gone (startCave), so both are never in memory at once
clearTimeout(W3._tearT);W3._tearT=setTimeout(tear,3500)};
function rainbowMat(){return new THREE.ShaderMaterial({uniforms:{uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec2 vUv;uniform float uT;vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}\nvoid main(){vec2 p=vUv-.5;float r=length(p)*2.;if(r>1.)discard;float a=atan(p.y,p.x);float sw=a/6.2832+r*1.6-uT*.45;vec3 c=hue(fract(sw));float swirl=.5+.5*sin(a*6.+uT*3.-r*14.);\nvec3 core=mix(vec3(1.),c,smoothstep(.0,.55,r));vec3 col=mix(core,c*1.6,swirl*.35)*(1.4-r*.4);float al=1.-smoothstep(.9,1.,r);gl_FragColor=vec4(col*1.6,al);}'})}
function tear(){if(W3.on||W3.portal||!L2.ended)return;const p=$('endp');if(p){p.classList.add('w3drop');setTimeout(()=>{p.style.display='none';p.classList.remove('w3drop')},1050)}
 shake=Math.max(shake,2.8);fade(.75,.08,'#ead6ff');setTimeout(()=>fade(0,.9),140);abyssSfx('thunder',.6,0);abyssSfx('boom',.5,.15);
 setTimeout(()=>{if(paused)setPaused(false,true);shake=Math.max(shake,1.8);openRainbow();bossYell('REALITY HAS BEEN TORN APART.','A rainbow portal opens. Step through.')},700)}
function openRainbow(){if(W3.portal)return;if(L2.endPortal){world.remove(L2.endPortal);L2.endPortal=null}   // the purple exit closes as the rainbow opens
 const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);const px=heroPos.x+fx*14,pz=heroPos.z+fz*14;
 const g=buildPortal(0xffffff,null);g.userData.disc.material=rainbowMat();g.scale.setScalar(1.35);g.position.set(px,heightAt(px,pz),pz);g.traverse(o=>o.layers.set(1));world.add(g);W3.portal=g;W3.portalT=now();
 for(let k=0;k<10;k++)dustPuff(px+(Math.random()-.5)*7,heightAt(px,pz),pz+(Math.random()-.5)*7,now())}
function rainbowTick(t,dt){const g=W3.portal;if(!g)return;g.rotation.y=Math.atan2(heroPos.x-g.position.x,heroPos.z-g.position.z);g.userData.disc.material.uniforms.uT.value=t;
 const k=Math.min(1,(t-W3.portalT)/.8);const s=1.35*(1-Math.pow(1-k,3));g.scale.setScalar(Math.max(.01,s));
 const c=new THREE.Color().setHSL((t*.15)%1,.9,.6);g.traverse(o=>{if(o.isMesh&&o!==g.userData.disc&&o.material&&o.material.color&&o.material.blending===THREE.AdditiveBlending)o.material.color.copy(c);if(o.isPointLight)o.color.copy(c)});
 if(g.userData.light)g.userData.light.intensity=2.4+Math.sin(t*9)*.6;
 // walking up to it no longer takes you: the page's portal prompt does, on the interact button (the owner)
}
// someone stepped through: everyone goes (the host keeps the order)
W3.enter=function(fromNet){if(W3.on)return;try{normalForm()}catch(e){}W3.on=true;W3.seq++;if(MP.on&&!fromNet)mpQueue({k:'w3go'});try{W3.fetchChunks()}catch(e){}
 const p=$('endp');if(p)p.style.display='none';if(paused)setPaused(false,true);L2.ended=true;L2.phase='w3';
 const bb=$('bossbar');if(bb)bb.style.display='none';try{musicW2(null)}catch(e){}try{if(typeof gogo!=='undefined'&&gogo&&typeof setGogo==='function')setGogo(false)}catch(e){}
 fade(1,.35,'#ffffff');setTimeout(startCave,420)};

// ---------------------------------------------------------------- THE CAVE: a narrow, lit tunnel with light at the end
const CV={};
// The cave uses the same rock detail as the courtyard, at human scale.
function caveStone(m,wet){
 const relief=rockTex().n;
 m.normalMap=relief;
 m.normalScale.setScalar(wet?.36:.54);
 m.roughness=wet?.63:.82;
 m.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',
    '#include <roughnessmap_fragment>\n{float grain=texture2D(normalMap,vUv).b;roughnessFactor=clamp(roughnessFactor-.18+.72*(1.-grain),.29,.96);}');
 };
}
function caveGate(){
 return new THREE.ShaderMaterial({
   uniforms:{uT:{value:0},rush:{value:0}},
   vertexShader:'varying vec2 uvGate;void main(){uvGate=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:[
    'uniform float uT,rush;varying vec2 uvGate;',
    'void main(){vec2 p=2.*uvGate-1.;float r=length(p);float a=atan(p.y,p.x);',
    'float ring=abs(r-.52-.02*sin(a*8.+uT));',
    'float beam=pow(max(0.,cos(a*24.+uT*.66)),8.);',
    'float wake=sin(r*35.-uT*3.+sin(a*5.+r*7.));',
    'vec3 col=mix(vec3(.12,.08,.44),vec3(.32,.88,1.),1.-smoothstep(.26,.77,r));',
    'col+=vec3(.84,.59,1.)*(exp(-ring*49.)+.22*beam+.12*wake);',
    'col=mix(col,vec3(1.,.97,.92),1.-smoothstep(.12,.52,r));',
    'gl_FragColor=vec4(mix(col,vec3(1.),rush*.62),1.);',
    '#include <encodings_fragment>','}'].join('\n')
 });
}
function buildCave(){if(CV.scene)return;const sc=new THREE.Scene();sc.fog=new THREE.FogExp2(0x191735,.016);sc.background=new THREE.Color(0x060403);sc.environment=S.environment;
 const dl=new THREE.DirectionalLight(0xffd8b0,.55);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60});dl.position.set(4,18,6);sc.add(dl);sc.add(dl.target);CV.dl=dl;
 sc.add(new THREE.HemisphereLight(0xada2be,0x352032,.91));
 // Keep the hairline and shoulders legible against the dark tunnel.
 const edgeLight=new THREE.DirectionalLight(0x85caff,1.28);
 edgeLight.position.set(-2,3,4);sc.add(edgeLight);sc.add(edgeLight.target);
 AB.seed=919;const T=abyssTextures();const rock=new THREE.MeshStandardMaterial({color:0x5a4434,map:T.rock,roughness:.95,flatShading:true,side:THREE.BackSide});
 const path=new THREE.CatmullRomCurve3([0,-25,-50,-75,-100,-128].map((z,i)=>new V3(Math.sin(i*1.3)*2.2,4.2,z)));
 const tube=new THREE.TubeGeometry(path,140,6.4,18,false);const P=tube.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const n=Math.sin(x*1.7+z*.37)*.45+Math.sin(y*2.1-z*.53)*.35+(Math.random()-.5)*.5;const c=path.getPointAt(Math.min(1,Math.max(0,-z/128)));const dx=x-c.x,dy=y-c.y,L=Math.hypot(dx,dy)||1;P.setXYZ(i,x+dx/L*n,y+dy/L*n,z)}tube.computeVertexNormals();
 // Repeat around the circumference and down the tunnel. Close the seam
 // after displacement so the backdrop never leaks through a slit.
 const uv=tube.attributes.uv;
 for(let i=0;i<P.count;i++){
   uv.setXY(i,uv.getX(i)*18,uv.getY(i)*6);
   if(i%19===18)P.copyAt(i,P,i-18);
 }
 tube.computeVertexNormals();caveStone(rock,false);
 const tm=new THREE.Mesh(tube,rock);tm.receiveShadow=true;sc.add(tm);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,140,4,70),new THREE.MeshStandardMaterial({color:0x4a3828,map:T.rock,roughness:.97}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,-64);fl.receiveShadow=true;sc.add(fl);
 const floorUV=fl.geometry.attributes.uv;
 for(let i=0;i<floorUV.count;i++)floorUV.setXY(i,floorUV.getX(i)*1.6,floorUV.getY(i)*22.4);
 caveStone(fl.material,true);
 const stone=new THREE.MeshStandardMaterial({color:0x4a3a30,map:T.rock,roughness:.92,flatShading:true});
 for(let i=0;i<46;i++){const z=-4-Math.random()*118,c=path.getPointAt(Math.min(1,-z/128));const side=Math.random()<.5?-1:1;
  if(i%3===0){const s=new THREE.Mesh(new THREE.ConeGeometry(sr(.25,.6),sr(1.2,3.5),6),stone);s.position.set(c.x+sr(-3,3),9.2+sr(-.6,.4),z);s.rotation.x=Math.PI;sc.add(s)}
  else{const b=new THREE.Mesh(new THREE.DodecahedronGeometry(sr(.5,1.4),0),stone);b.position.set(c.x+side*sr(3.6,4.8),sr(.2,.8),z);b.castShadow=true;sc.add(b)}}
 // violet crystals along the walls: the Abyss is close
 const cry=new THREE.MeshStandardMaterial({color:0x6337bf,emissive:0x230d49,emissiveIntensity:.78,roughness:.19,metalness:.3,flatShading:true});
 rimGlow(cry,0x69eaff,2.4,.73);
 CV.crystal=cry;
 for(let i=0;i<22;i++){const z=-20-Math.random()*100,c=path.getPointAt(Math.min(1,-z/128));const side=Math.random()<.5?-1:1;const cl=new THREE.Group();cl.position.set(c.x+side*sr(3.8,4.6),sr(.2,3),z);cl.rotation.z=-side*sr(.4,.9);sc.add(cl);
  for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(sr(.25,.6),0),cry);m.scale.y=sr(2,3.4);m.position.set(sr(-.4,.4),sr(0,.6),sr(-.4,.4));m.rotation.set(sr(-.4,.4),sr(0,3),sr(-.4,.4));cl.add(m)}}
 // torches every few steps
 CV.flames=[];for(let i=0;i<6;i++){const z=-8-i*20,c=path.getPointAt(Math.min(1,-z/128)),side=i%2?1:-1;const x=c.x+side*4.6;
  const br=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,1.1),stone);br.position.set(x-side*.3,3.6,z);br.rotation.y=Math.PI/2;sc.add(br);
  const f=new THREE.Group();f.position.set(x-side*.5,4.1,z);sc.add(f);for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(.28-k*.07,.9-k*.18,8),new THREE.MeshBasicMaterial({color:[0xff5a10,0xffa02a,0xfff0a0][k],transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.y=.35+k*.06;f.add(m)}CV.flames.push(f);
  const L=new THREE.PointLight(0xffa050,2.4,24,1.6);L.position.set(x-side*1.2,4.2,z);sc.add(L)}
 // the light at the end
 const ex=new THREE.Mesh(new THREE.CircleGeometry(7.5,40),caveGate());ex.position.set(path.getPointAt(1).x,4,-127);sc.add(ex);CV.exit=ex;
 for(let k=0;k<6;k++){const sh=new THREE.Mesh(new THREE.ConeGeometry(sr(1.4,2.6),sr(26,40),12,1,true),new THREE.MeshBasicMaterial({color:0xf0dcff,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));sh.rotation.x=-Math.PI/2;sh.position.set(ex.position.x+sr(-3,3),4+sr(-2,2),-112+sr(-4,4));sc.add(sh)}
 const XL=new THREE.PointLight(0xe8d8ff,2.5,60,1.2);XL.position.set(ex.position.x,4,-118);sc.add(XL);CV.exitL=XL;
 {const n=400,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=sr(-4,4);pos[i*3+1]=sr(.3,8);pos[i*3+2]=-Math.random()*128}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const pm=new THREE.Points(g,new THREE.PointsMaterial({size:.08,color:0xffe0b0,transparent:true,opacity:.6,depthWrite:false}));sc.add(pm)}
 CV.path=path;CV.scene=sc;CV.cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,300)}
// people in the scene: you, and the other player if there is one. Player one is Stinksheet'O Brown (S), everyone else Stinkza (Z).
function cvActors(solo){const A=[];A.push({o:hero,cg:heroCG,isMe:true,api:charApi,redCap:P2ME(),who:P2ME()?'Z':'S'});
 if(MP.on&&!solo)for(const id in MP.players){const P=MP.players[id];if(P.g&&P.cg&&P.st&&!P.st.dead){const z=peerZ(P);A.push({o:P.g,cg:P.cg,isMe:false,api:P.api,P,redCap:z,who:z?'Z':'S'});break}}
 // their faces (Stinkza's only when his figure is loaded; Red Cap stands in silently otherwise)
 A.forEach(a=>{try{if(a.who==='S')a.face=faceStink(a.api);else{const M=a.o.userData.rc;if(M&&M.kind==='p2')a.face=faceZ(M.C)}}catch(e){a.face=null;console.error('cinematic face',e&&e.message,e&&e.stack)}a.fs={};a.blinkT=1+Math.random()*2});
 return A}
// ---- the script: what is said, by whom, with which face, from which camera (seconds from the start of the cave)
const CAVE2=[
 {t:1.0,who:'Z',text:'This cave reeks of something ancient.',dur:2.6,face:{squint:.65,smile:.8,brow:-.3},cam:'walk'},
 {t:4.0,who:'S',text:'Ancient? Smells like my gym bag.',dur:2.4,face:{knit:.5,wide:.3,lid:0},cam:'walk'},
 {t:6.9,ev:'rumble'},
 {t:8.3,who:'Z',text:'Did you feel that? Something huge is waiting out there.',dur:3.3,face:{brow:.9,smile:-.5,squint:0},cam:'cuZ',point:true},
 {t:11.9,who:'S',text:'Huge? Good. The bigger they are, the harder I hit.',dur:3.1,face:{knit:1,wide:.15},cam:'cuS'},
 {t:15.2,ev:'look',cam:'two'},
 {t:15.6,who:'Z',text:'Try not to die before I do.',dur:2.1,face:{smile:1,squint:.45,brow:-.25},cam:'cuZ'},
 {t:18.0,who:'S',text:"Oh, let's get it.",dur:1.6,face:{knit:.45,wide:.35},cam:'cuS'},
 {t:19.7,ev:'run',cam:'run'},{t:22.6,ev:'fade'},{t:24.0,ev:'end'}];
const CAVE1=[
 {t:1.0,who:'S',text:'Smells like something died down here. A long time ago.',dur:3.3,face:{lid:.4,knit:.3},zf:{squint:.4,brow:.3,smile:-.2},cam:'walk'},
 {t:5.0,ev:'rumble'},
 {t:6.4,who:'S',text:"Whatever you are... I'm coming for you.",dur:2.8,face:{knit:1,wide:.2},zf:{brow:.9,smile:-.4},cam:'cuS'},
 {t:9.7,who:'S',text:"Oh, let's get it.",dur:1.6,face:{knit:.5,wide:.35},zf:{smile:1,squint:.45,brow:-.25},cam:'cuS'},
 {t:11.5,ev:'run',cam:'run'},{t:14.4,ev:'fade'},{t:15.8,ev:'end'}];
const WHO_NAME={S:"STINKSHEET'O BROWN",Z:'STINKZA'};
// the script for who is in the scene: both figures -> the two-player film; one figure -> the solo film, spoken by whichever figure that is
function caveScript(A){const two=A.length>1&&A.some(a=>a.who==='S')&&A.some(a=>a.who==='Z');const w=A[0].who;
 const src=two?CAVE2:CAVE1.map(b=>b.who?Object.assign({},b,{who:w,face:w==='Z'?(b.zf||{}):b.face,cam:b.cam==='cuS'?'cu'+w:b.cam}):(b.cam==='cuS'?Object.assign({},b,{cam:'cu'+w}):b));
 return src.map(b=>Object.assign({},b,b.text?{L:lineMake(b.who,b.text,b.t,b.dur)}:{}))}
function startCave(){buildCave();buildAbyss();try{if(typeof worldReleaseNow==='function')worldReleaseNow()}catch(e){}W3.preload();   // the realm is built while the screen is white; World 2 is let go of, then he is built
 const A=cvActors();CV.A=A;CV.t0=now();CV.c=0;CV.lr=0;CV.saved=A.map(a=>({o:a.o,par:a.o.parent,pos:a.o.position.clone(),rot:a.o.rotation.y}));
 A.forEach((a,i)=>{a.o.parent&&a.o.parent.remove(a.o);CV.scene.add(a.o);a.o.position.set(A.length>1?(i?1.25:-1.25):0,0,-6);a.o.rotation.set(0,Math.PI,0);a.o.visible=true;if(a.cg)a.cg.visible=true;
  if(a.isMe&&L2.mech){a.mech=L2.mech;L2.mech.visible=false}if(a.P&&a.P.mech){a.mech=a.P.mech;a.P.mech.visible=false}});
 // the script for who is here; two players need both of them in the scene
 CV.script=caveScript(A);CV.end=CV.script.find(b=>b.ev==='end').t;
 CV.z=-6;CV.mode='walk';CV.shot='walk';CV.shotT=0;CV.rumbleT=-9;CV.dust=[];CV.said=0;CV.prevPose=null;CV.curPose=null;
 if(!CV.faceL){CV.faceL=new THREE.PointLight(0xffe4cc,0,9,2);CV.scene.add(CV.faceL)}
 W3.ph='cave';W3.cine=true;cineUI(true);sub('');try{const p0=AB.G.position.clone();warmUp(AB.G);AB.G.position.copy(p0);AB.G.updateMatrixWorld(true)}catch(e){}   // warmUp parks what it draws 600 below you: put the realm back
 setTimeout(()=>fade(0,1.3),60)}
function walkAnim(a,t,dt,moving,run,pt){try{if(a.api&&a.api.anim)a.api.anim(t,moving,false,0,run)}catch(e){}try{if(typeof MSC!=='undefined')MSC.tick(a.o,a.cg,a.redCap,moving?(run?2:1):0,t,dt,false,pt||null)}catch(e){}}
function cineRender(scene,camera){if(W3._noRender)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();lbPre(scene,camera,camera.position);
 try{if(composer){const rp=composer.passes[0];const s0=rp.scene,c0=rp.camera;rp.scene=scene;rp.camera=camera;try{composer.render()}finally{rp.scene=s0;rp.camera=c0}}else R.render(scene,camera)}finally{lbPost()}}
// where a face is (for the camera) and which way it looks
function faceAt(a){if(a.who==='Z'){const M=a.o.userData.rc;if(M&&M.C&&M.C.mesh)return M.C.mesh.localToWorld(new V3(.045,.66,.2))}return (a.cg||a.o).localToWorld(new V3(0,4.17-.1,.95))}
function fwdOf(a){const y=a.o.rotation.y;return new V3(Math.sin(y),0,Math.cos(y))}
const easeTo=(o,k,v,r)=>{o[k]=(o[k]||0)+(v-(o[k]||0))*r};
function caveTick(t,dt){{const r=performance.now()/1000;CV.c=(CV.c||0)+(CV.lr?Math.min(r-CV.lr,.25):0);CV.lr=r}const c=CV.c,A=CV.A,two=A.length>1,S=CV.script;   // the film's own clock (real time): it keeps pace at any frame rate down to 4 a second, and a long stall only pauses it, never skips a line
 // the beats that have started
 let line=null,shot='walk';for(const b of S){if(c<b.t)break;if(b.cam)shot=b.cam;if(b.L&&(c<b.t+b.dur+.25||!b.subbed))line=b;   // (a line a very slow frame jumped over still gets its subtitle)
  if(b.ev&&!b.done){b.done=true;
   if(b.ev==='rumble'){CV.rumbleT=c;CV.mode='stop';abyssSfx('thunder',.75,0);abyssSfx('boom',.5,.1);
    for(let k=0;k<46;k++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.03+Math.random()*.07,0),new THREE.MeshLambertMaterial({color:0x6a5240}));const cx0=CV.path.getPointAt(Math.min(1,Math.max(0,-CV.z/128))).x;
     m.position.set(cx0+(Math.random()-.5)*7,8.6+Math.random()*.6,CV.z+(Math.random()-.5)*8);CV.scene.add(m);CV.dust.push({m,v:-Math.random()*1.5,t0:c})}}
   else if(b.ev==='run')CV.mode='run';
   else if(b.ev==='fade'){fade(1,1.1,'#ffffff')}
   else if(b.ev==='end'){if(CV.intro)introEnd();else endCave();return}}}
 // walking until the rumble stops them, standing through the talk, then running for the light (from the clock, so a slow frame never puts them behind the script)
 const W=2.4,RUN=7.5,tS=(S.find(b=>b.ev==='rumble')||{t:99}).t+.4,tR=(S.find(b=>b.ev==='run')||{t:99}).t;CV.z=-6-W*Math.min(c,tS)-RUN*Math.max(0,c-tR);
 const z=CV.z,cx=CV.path.getPointAt(Math.min(1,Math.max(0,-z/128))).x,mv=c<tS||c>=tR,run=c>=tR;
 const talking=!mv&&c-CV.rumbleT>1.2;
 A.forEach((a,i)=>{const side=two?(i?1.25:-1.25):0;a.o.position.set(cx+side,0,z);
  // facing: down the tunnel while walking; turned toward each other (alone: toward the camera) while they talk; a look back up at the ceiling when it shakes
  let yaw=Math.PI;if(talking&&!run)yaw=two?Math.PI+(i?1:-1)*1.05:Math.PI+.35;
  a.yaw=(a.yaw===undefined?yaw:a.yaw+angN(yaw-a.yaw)*Math.min(1,dt*4));a.o.rotation.y=a.yaw;
  const pt=(line&&line.point&&line.who===a.who&&a.who==='Z')?{point:true,aim:new V3(cx,4,z-60),kick:0}:null;
  walkAnim(a,t,dt,mv,run,pt)});
 // faces: the speaker's jaw follows his syllables, his expression eases in; the listener looks at him; everyone blinks
 const rumbling=c-CV.rumbleT<1.6;
 // the line being spoken: its subtitle and its voice, syllable by syllable (with or without a face to move)
 if(line){if(!line.subbed){line.subbed=true;CV.subLine=line;sub(line.text,WHO_NAME[line.who])}const late=c>line.t+line.dur;for(const sy of line.L.syl){if(!sy.v&&c>=sy.t){sy.v=1;if(!late)voxSyl(line.who,0,sy.len,sy.acc)}}}
 A.forEach(a=>{if(!a.face)return;const f=a.face.st,sp=line&&line.who===a.who,L=sp?line.L:null,want=sp?line.face:{};
  const jaw=L?lineJaw(L,c):0;a.blinkT-=dt;let blink=0;if(a.blinkT<0){blink=1;if(a.blinkT<-.13)a.blinkT=2+Math.random()*2.6}
  if(a.who==='S'){easeTo(f,'jaw',jaw*.3+(rumbling?.12:0)+(want.jaw||0),.55);easeTo(f,'knit',rumbling?0:(want.knit!==undefined?want.knit:.25),dt*6);easeTo(f,'brow',rumbling?1:(want.brow||0),dt*6);easeTo(f,'wide',rumbling?1:(want.wide||0),dt*6);
   f.lid=Math.max(blink,(want.lid||0)*(1-blink));f.look=rumbling?[0,.35]:(two&&line&&!sp?[a.o.position.x<0?.18:-.18,.02]:[0,0])}
  else{easeTo(f,'jaw',jaw*.34+(rumbling?.1:0),.55);easeTo(f,'smile',rumbling?-.3:(want.smile!==undefined?want.smile:.15),dt*6);easeTo(f,'brow',rumbling?1:(want.brow||0),dt*6);
   f.squint=Math.max(blink,(want.squint||0)*(1-blink));easeTo(f,'look',two&&line&&!sp?(a.o.position.x<0?-.45:.45):0,dt*4)}
  a.face.apply()});
 if(CV.subLine&&c>CV.subLine.t+CV.subLine.dur+.15){CV.subLine=null;sub('')}
 // the falling dust from the rumble
 CV.dust=CV.dust.filter(d=>{d.v-=9.8*dt;d.m.position.y+=d.v*dt;d.m.rotation.x+=dt*5;if(d.m.position.y<.05||c-d.t0>3){CV.scene.remove(d.m);d.m.geometry.dispose();return false}return true});
 CV.flames.forEach((f,i)=>f.children.forEach((m,k)=>m.scale.set(1+Math.sin(t*14+k+i)*.15,1+Math.sin(t*11+k*2+i)*.25,1)));
 const runK=CV.mode==='run'?Math.min(1,(c-S.find(b=>b.ev==='run').t)/2.6):0;CV.exitL.intensity=2.5+runK*10;CV.exit.scale.setScalar(1+runK*.6);
 CV.exit.material.uniforms.uT.value=c;
 CV.exit.material.uniforms.rush.value=runK;
 CV.crystal.emissiveIntensity=.82+.23*Math.sin(c*1.58)+runK*.65;
 CV.dl.position.set(cx+4,18,z+6);CV.dl.target.position.set(cx,0,z);CV.dl.target.updateMatrixWorld();R.shadowMap.needsUpdate=!(frame&1);
 // camera: every shot keeps moving (a slow drift, a push in, an arc); a new shot glides out of the last one instead of cutting
 const cam2=CV.cam;if(shot!==CV.shot){CV.prevPose=CV.curPose?{p:CV.curPose.p.clone(),l:CV.curPose.l.clone(),fov:CV.curPose.fov}:null;CV.shot=shot;CV.shotT=c}const k=c-CV.shotT;let fov=50,faceLight=0;
 const actor=w=>A.find(a=>a.who===w)||A[0];const P=new V3(),Lk=new V3();
 if(shot==='walk'){const sw=Math.sin(c*.33);if(two){
  // Dolly along the centre line so both characters stay in the same depth plane.
  P.set(cx,2.32+sw*.09,z-8.72+Math.min(k,5)*.075);
  Lk.set(cx,2.13,z);fov=48;faceLight=1.1;
 }else{P.set(cx+1.9+sw*1.1,2.05+Math.sin(c*.21)*.18,z-7.2+Math.min(k,5)*.16);Lk.set(cx+sw*.25,2.25,z);fov=48}}
 else if(shot==='cuS'||shot==='cuZ'){const a=actor(shot==='cuS'?'S':'Z'),fp=faceAt(a),fw=fwdOf(a),rt=new V3(fw.z,0,-fw.x);const d=(a.who==='S'?3.3:2.4)-sstep(0,4,k)*.55,arc=(a.who==='S'?.85:.65)-sstep(0,4,k)*.25;
  P.copy(fp).addScaledVector(fw,d).addScaledVector(rt,arc);P.y+=(a.who==='S'?.32:.22)-sstep(0,4,k)*.08;Lk.set(fp.x,fp.y+(a.who==='S'?.12:.06),fp.z);fov=34;faceLight=1.5}
 else if(shot==='two'){const a0=A[0],a1=A[1]||A[0],m=a0.o.position.clone().lerp(a1.o.position,.5);P.set(m.x,2.64+.09*Math.sin(k*.5),m.z-7.8+sstep(0,3,k)*.5);Lk.set(m.x,2.72,m.z);fov=43;faceLight=1.35}
 else{const kk=sstep(0,1.6,k),sw=Math.sin(kk*Math.PI);P.set(cx+lerpN(.6,.4,kk)+sw*5.2,lerpN(2.5,1.8,kk)+sw*.8,lerpN(z-5.4,z+6.5,kk));Lk.set(cx,lerpN(2.5,3.4,kk),lerpN(z,z-20,kk));fov=lerpN(48,58,kk)}
 let pose={p:P,l:Lk,fov};if(CV.prevPose){const b=sstep(0,shot==='run'?.5:.95,k);if(b<1)pose=poseMix(CV.prevPose,pose,EZ.io(b))}
 CV.curPose={p:pose.p.clone(),l:pose.l.clone(),fov:pose.fov};cam2.position.copy(pose.p);cam2.lookAt(pose.l);fov=pose.fov;
 // the rumble shakes the camera
 const rk=c-CV.rumbleT;if(rk>=0&&rk<1.4){const a=(1-rk/1.4)*.12;cam2.position.x+=(Math.random()-.5)*a;cam2.position.y+=(Math.random()-.5)*a;cam2.position.z+=(Math.random()-.5)*a}
 if(Math.abs(cam2.fov-fov)>.01){cam2.fov=fov;cam2.updateProjectionMatrix()}
 CV.faceL.intensity+=(faceLight-CV.faceL.intensity)*Math.min(1,dt*6);CV.faceL.position.copy(cam2.position).add(new V3(0,.6,0));
 cineRender(CV.scene,cam2)}
function endCave(){if(W3.ph!=='cave')return;sub('');
 CV.A.forEach(a=>{if(!a.face)return;const f=a.face.st;for(const k in f)f[k]=Array.isArray(f[k])?[0,0]:0;try{a.face.apply()}catch(e){}});   // faces back to rest
 CV.dust.forEach(d=>CV.scene.remove(d.m));CV.dust=[];
 // everyone back into the world, on the south edge of the arena, facing the fortress
 CV.A.forEach((a,i)=>{CV.scene.remove(a.o);world.add(a.o);if(a.mech)a.mech.visible=true;});
 heroPos.set(CV.A.length>1?-3:0,0,AB.R-22);hero.position.set(heroPos.x,0,heroPos.z);heroYaw=Math.PI;hero.rotation.set(0,Math.PI,0);camYaw=0;camPitch=.3;
 CV.A.forEach(a=>{if(!a.isMe&&a.P){a.P.cur=null}});
 W3.ph='load';CV.loadT=now()}
// waiting on a white screen for the Tyrant to finish loading (normally he is long since ready)
function loadTick(t,dt){const L=$('w3load');if(W3.ready){L.style.opacity=0;try{abyssAttachFort()}catch(e){console.warn('World 3: fortress',e)}if(!CV.warmed){CV.warmed=true;try{placeTyrantHidden();const p0=TY.g.position.clone();warmUp(TY.g);TY.g.position.copy(p0);TY.g.updateMatrixWorld(true)}catch(e){console.warn(e)}}fade(0,1.6);filmArrival();return}
 if(W3.err){L.style.opacity=1;L.textContent='THE TYRANT COULD NOT BE SUMMONED · '+String(W3.err.message||W3.err).slice(0,80);if(t-CV.loadT>6){fade(0,1.6);filmArrival()}return}
 L.style.opacity=1;L.textContent='THE ABYSS IS FORMING… '+Math.round(W3.loadP*100)+'%';cineRender(CV.scene,CV.cam)}
// ---------------------------------------------------------------- THE REVEAL: a flight over the realm, the title, then you
function startReveal(){W3.ph='reveal';CV.r0=now();fade(0,1.6);
 const back=new V3(heroPos.x+Math.sin(camYaw)*Math.cos(camPitch)*camDist,Math.sin(camPitch)*camDist+2,heroPos.z+Math.cos(camYaw)*Math.cos(camPitch)*camDist);
 CV.fly=new THREE.CatmullRomCurve3([new V3(-430,190,560),new V3(-260,140,330),new V3(-40,95,120),new V3(150,60,60),new V3(90,30,190),back],false,'centripetal');
 CV.look=[new V3(0,190,-560),new V3(0,120,-420),new V3(0,40,-80),new V3(0,15,0),new V3(heroPos.x,6,heroPos.z-20),new V3(heroPos.x,2.2,heroPos.z)];
 setTimeout(()=>{$('w3title').style.opacity=1},1500);setTimeout(()=>{$('w3title').style.opacity=0},6400)}
function revealTick(t,dt){const c=t-CV.r0,D=9;const k=Math.min(1,c/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
 cam.position.copy(CV.fly.getPointAt(e));const L=CV.look,f=e*(L.length-1),i=Math.min(L.length-2,Math.floor(f));const tgt=new V3().lerpVectors(L[i],L[i+1],f-i);cam.lookAt(tgt);
 abyssTick(t,dt);if(TY.g&&TY.g.parent)TY.mixer.update(dt);
 CV.A.forEach(a=>walkAnim(a,t,dt,false,false));
 lbPre(S,cam,heroPos);try{if(composer)composer.render();else R.render(S,cam)}finally{lbPost()}
 if(c>D){W3.cine=false;cineUI(false);W3.ph='arrive';W3.arriveT=t;toast('THE ABYSSAL REALM');if(!MP.client)W3.hostPhase('entrance',2.2)}}
// ---------------------------------------------------------------- THE OPENING FILM (the owner): the solo cave film plays as the game's intro, then back to the swamp where you stood
W3.playIntro=function(done){if(W3.introOn||W3.on)return false;try{buildCave()}catch(e){console.warn('intro cave',e);return false}
 const A=cvActors(true);CV.A=A;CV.saved=A.map(a=>({o:a.o,par:a.o.parent,pos:a.o.position.clone(),rot:a.o.rotation.clone()}));CV.intro=true;CV.introDone=done||null;
 A.forEach(a=>{a.o.parent&&a.o.parent.remove(a.o);CV.scene.add(a.o);a.o.position.set(0,0,-6);a.o.rotation.set(0,Math.PI,0);a.o.visible=true;if(a.cg)a.cg.visible=true});
 CV.script=caveScript(A);CV.end=CV.script.find(b=>b.ev==='end').t;CV.t0=now();CV.c=0;CV.lr=0;
 CV.z=-6;CV.mode='walk';CV.shot='walk';CV.shotT=0;CV.rumbleT=-9;CV.dust=[];CV.said=0;CV.prevPose=null;CV.curPose=null;CV.subLine=null;
 if(!CV.faceL){CV.faceL=new THREE.PointLight(0xffe4cc,0,9,2);CV.scene.add(CV.faceL)}
 W3.introOn=true;cineUI(true);sub('');fade(1,.01,'#000000');setTimeout(()=>fade(0,1.3),80);return true};
W3.introTick=function(t,dt){if(!W3.introOn)return;try{caveTick(t,dt)}catch(e){console.error('intro film',e);introEnd()}};
function introEnd(){if(!W3.introOn)return;sub('');
 CV.A.forEach(a=>{if(!a.face)return;const f=a.face.st;for(const k in f)f[k]=Array.isArray(f[k])?[0,0]:0;try{a.face.apply()}catch(e){}});
 CV.dust.forEach(d=>CV.scene.remove(d.m));CV.dust=[];
 (CV.saved||[]).forEach(q=>{CV.scene.remove(q.o);(q.par||world).add(q.o);q.o.position.copy(q.pos);q.o.rotation.copy(q.rot)});
 W3.introOn=false;CV.intro=false;cineUI(false);fade(0,1.2);const d=CV.introDone;CV.introDone=null;if(d)try{d()}catch(e){console.warn(e)}}
W3.introSkip=introEnd;W3._cv=CV;
W3.cineTick=function(t,dt){if(cam.fov!==55){cam.fov=55;cam.updateProjectionMatrix()}if(W3.ph==='cave')caveTick(t,dt);else if(W3.ph==='load')loadTick(t,dt);else if(W3.ph==='reveal')revealTick(t,dt);else if(W3.ph==='film'||FILM.on)filmTick(t,dt);else{W3.cine=false;cineUI(false)}};

// ---------------------------------------------------------------- FILM: cinematic camera work in the realm (the arrival, his entrance, the phase changes, his fall)
// A film is a list of shots. Each shot is a camera move (eased, through a curve of points; points can follow moving things), shots can
// blend into each other instead of cutting, a shot can hold until something happens (he lands), and the end hands the camera back to you
// by easing into exactly where the game camera wants to be. The realm, the Tyrant and the effects keep living while it plays.
const FILM={on:false,shots:[],i:0,s0:0,t0:0,opt:null,last:null,from:null,hand:0};
const EZ={io:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,o:k=>1-Math.pow(1-k,3),i:k=>k*k*k,l:k=>k,s:k=>k*k*(3-2*k),o2:k=>1-(1-k)*(1-k)};
// where the game camera wants to be right now (the same rule as the game's own camera, without its shake)
function gameCamPose(){if(DUEL.on&&!fpCam&&!bossCam)return duelCamPose();const mech=L2.on&&L2.mechOn,dst=camDist*(mech?2.5:1)*(W3.on?W3.camMul():1),pit=camPitch,h=hero.position;
 const p=new V3(h.x+Math.sin(camYaw)*Math.cos(pit)*dst,h.y+Math.sin(pit)*dst+2,h.z+Math.cos(camYaw)*Math.cos(pit)*dst);p.y=Math.max(p.y,heightAt(p.x,p.z)+1.2);
 const ly=h.y+(mech?7.8*MECH_BIG*.75:(gogo?4.4:2.2)*sizeMul())+Math.max(0,-camPitch)*48+(W3.on?W3.lookUp():0);return {p,l:new V3(h.x,ly,h.z),fov:W3.fovT?W3.fovT():55}}
const fpt=(v,k)=>typeof v==='function'?v(k):Array.isArray(v)?new V3(v[0],v[1],v[2]):v.clone();
function curvePt(list,e,k){if(list.length===1)return fpt(list[0],k);if(list.length===2)return fpt(list[0],k).lerp(fpt(list[1],k),e);
 const P=list.map(v=>fpt(v,k));return new THREE.CatmullRomCurve3(P,false,'centripetal').getPoint(e)}
function shotPose(s,k){const e=(EZ[s.ease||'io'])(clampN(k,0,1));const p=curvePt(s.p,e,k),l=curvePt(s.l,s.lease?(EZ[s.lease])(clampN(k,0,1)):e,k);
 const f=Array.isArray(s.fov)?lerpN(s.fov[0],s.fov[1],e):(s.fov||55);return {p,l,fov:f}}
function poseMix(a,b,k){return {p:a.p.clone().lerp(b.p,k),l:a.l.clone().lerp(b.l,k),fov:lerpN(a.fov,b.fov,k)}}
// start a film: shots = [{d, p:[...], l:[...], fov, ease, blend, until, shake, at(c)}], opt = {fromGame, toGame (seconds), onEnd, ph}
function filmPlay(shots,opt){if(!shots||!shots.length)return;FILM.on=true;FILM.shots=shots;FILM.i=0;FILM.t0=now();FILM.s0=FILM.t0;FILM.opt=opt||{};FILM.hand=0;
 FILM.from=FILM.opt.fromGame?gameCamPose():null;FILM.last=null;shots.forEach(s=>{s.fired=false});W3.cine=true;FILM.prevPh=W3.ph;W3.ph='film';cineUI(true);sub('')}
function filmEnd(){if(!FILM.on)return;FILM.on=false;W3.cine=false;cineUI(false);W3.ph=FILM.opt.ph||FILM.prevPh||'fight';if(W3.ph==='film')W3.ph='fight';sub('');const f=FILM.opt.onEnd;FILM.opt={};if(f)try{f()}catch(e){console.error('film end',e)}}
function filmStop(){if(FILM.on){FILM.opt.onEnd=null;filmEnd()}}
// the people in the realm keep breathing while the camera does its work
function filmActors(t,dt){const A=(CV.A&&CV.A.length)?CV.A:[{o:hero,cg:heroCG,isMe:true,api:charApi,redCap:P2ME()}];A.forEach(a=>{if(FIN.busy&&FIN.actor&&FIN.actor.o===a.o)return;walkAnim(a,t,dt,false,false)})}
function filmTick(t,dt){const S0=FILM.shots;let s=S0[FILM.i];const c=t-FILM.s0;
 // advance: a shot ends when its time is up (and its 'until' holds); its last pose is kept for the next shot's blend
 while(s&&c>=s.d&&(!s.until||s.until()||c>s.d+6)){   // a held shot never waits more than six seconds (nothing can leave you stuck in a film)
FILM.last=shotPose(s,1);FILM.i++;FILM.s0=t;s=S0[FILM.i];if(s)s.fired=false;break}
 if(s&&!s.fired&&s.at){s.fired=true;try{s.at()}catch(e){}}
 // the realm, the Tyrant (his brain keeps running on the host), the effects
 abyssTick(t,dt);pillarsTick(t,dt);fxTick(t,dt);riftTick(t);if(B.ty)tyFrame(t,dt);rewardTick(t,dt);if(AB.glowBoost){AB.glowBoost=Math.max(0,AB.glowBoost-dt*1.4);AB.glowM.opacity=Math.min(1,AB.glowM.opacity+AB.glowBoost*.2)}filmActors(t,dt);try{duelFilmTick(t,dt)}catch(e){if(!W3._duelErr2){W3._duelErr2=1;console.error('duel film',e)}}
 let pose;
 if(s){const k=Math.min(1,(t-FILM.s0)/s.d);pose=shotPose(s,k);const src=FILM.i===0?FILM.from:FILM.last;if(src&&s.blend){const b=sstep(0,s.blend,t-FILM.s0);if(b<1)pose=poseMix(src,pose,b)}
  if(s.shake){const a=typeof s.shake==='function'?s.shake(k):s.shake;pose.p.x+=(Math.random()-.5)*a;pose.p.y+=(Math.random()-.5)*a;pose.p.z+=(Math.random()-.5)*a}}
 else{// handing back to the game camera
  const H=FILM.opt.toGame||0;FILM.hand+=dt;const g=gameCamPose();pose=H>0&&FILM.last?poseMix(FILM.last,g,EZ.s(clampN(FILM.hand/H,0,1))):g;if(FILM.hand>=H){FILM.last=null;cam.position.copy(g.p);cam.lookAt(g.l);filmEnd();return}}
 // the game's shake still reads through a film (a little)
 const sk=Math.min(1.2,shake*shake)*.5;if(sk>.01){pose.p.x+=(Math.random()-.5)*sk;pose.p.y+=(Math.random()-.5)*sk*.7;pose.p.z+=(Math.random()-.5)*sk}shake=Math.max(0,shake-dt*2.2);
 cam.position.copy(pose.p);cam.lookAt(pose.l);if(Math.abs(cam.fov-pose.fov)>.01){cam.fov=pose.fov;cam.updateProjectionMatrix()}
 if(W3._noRender)return;lbPre(S,cam,heroPos);try{if(composer)composer.render();else R.render(S,cam)}finally{lbPost()}}
// ---- moving targets for shots
const tyHead=(dy)=>()=>{try{const p=TY.head.getWorldPosition(new V3());p.y+=dy||0;return p}catch(e){return new V3(B.px,40,B.pz)}};
const tyAt=(y)=>()=>new V3(B.px,(B.y||0)+(y||0),B.pz);
const heroAt=(dx,dy,dz)=>()=>new V3(hero.position.x+(dx||0),hero.position.y+(dy||0),hero.position.z+(dz||0));
// ---------------------------------------------------------------- THE ARRIVAL: out of deep space, past drifting rock, over his fortress and down into the courtyard behind you
function filmArrival(){const H=heroAt(0,0,0)();ambStart();
 filmPlay([
  {d:5.2,ease:'o2',fov:[46,50],p:[[1900,640,2250],[1250,420,1500],[760,270,920]],l:[[0,40,-120],[0,60,-160],[0,80,-200]],at:()=>{setTimeout(()=>{$('w3title').style.opacity=1},900);setTimeout(()=>{$('w3title').style.opacity=0},5600)}},
  {d:4.6,ease:'io',fov:[50,58],p:[[760,270,920],[420,170,470],[150,96,250],[H.x+60,48,H.z+70]],l:[[0,80,-200],[0,110,-260],[0,60,-120],[H.x*.5,20,H.z*.4]]},
  {d:2.4,ease:'io',fov:[58,55],blend:.3,p:[[H.x+60,48,H.z+70],()=>gameCamPose().p],l:[[H.x*.5,20,H.z*.4],()=>gameCamPose().l]}
 ],{toGame:.6,ph:'arrive',onEnd:()=>{W3.arriveT=now();toast('THE ABYSSAL REALM');if(!MP.client)W3.hostPhase('entrance',1.6)}})}
// ---------------------------------------------------------------- HIS ENTRANCE: the sky splits, he falls, the courtyard breaks under him, he rises and roars
function filmEntrance(){const H=hero.position.clone();
 filmPlay([
  // the sky above the arena tears open (you look up from where you stand)
  {d:2.7,ease:'s',fov:[60,64],p:[[H.x+8,6,H.z+18],[H.x+5,8,H.z+12]],l:[[0,120,-20],[0,280,-10]],blend:.7},
  // he drops through: the camera, low at the edge of the courtyard, follows him all the way down
  {d:1.2,ease:'io',fov:[58,52],p:[[70,14,120],[58,10,104]],l:[tyAt(30),tyAt(26)],until:()=>B.st!=='fall'},
  // the courtyard shatters under him; he rises out of the dust (a slow push in, circling)
  {d:2.6,ease:'o',fov:[48,42],p:[[44,6,70],[30,9,58],[18,12,54]],l:[tyAt(22),tyHead(-6)],shake:k=>Math.max(0,1-k*2)*2.2},
  // his face as he roars
  {d:2.3,ease:'io',fov:[34,30],p:[()=>{const h=tyHead(0)();return new V3(h.x+Math.sin(B.a)*34+10,h.y-3,h.z+Math.cos(B.a)*34+6)},()=>{const h=tyHead(0)();return new V3(h.x+Math.sin(B.a)*27+6,h.y-5,h.z+Math.cos(B.a)*27+4)}],l:[tyHead(-2),tyHead(-3)],blend:.5}
 ],{toGame:1.3,ph:'fight'})}
// ---------------------------------------------------------------- THE PHASE CHANGES: the camera finds him and the sky while he changes (he cannot be hurt; nothing can hurt you)
function filmPhase(to,age){if((age||0)>1||FILM.on)return;const H=hero.position.clone();
 if(to===2)filmPlay([
  {d:2.4,ease:'io',fov:[52,56],blend:.6,p:[[H.x*.6+30,10,H.z*.6+30],[H.x*.5+40,22,H.z*.5+40]],l:[tyAt(24),tyAt(40)]},
  {d:1.8,ease:'io',fov:[56,62],p:[[H.x*.5+40,22,H.z*.5+40],[H.x*.5+20,30,H.z*.5+60]],l:[tyAt(40),[0,260,-300]]}
 ],{toGame:1.0,ph:'fight'});
 else filmPlay([
  {d:1.8,ease:'o',fov:[44,40],blend:.6,p:[()=>new V3(B.px+40,14,B.pz+52),()=>new V3(B.px+34,18,B.pz+46)],l:[tyHead(-4),tyHead(4)]},
  {d:2.8,ease:'l',fov:[40,46],p:[()=>new V3(B.px+34,18,B.pz+46),()=>new V3(B.px+56,22,B.pz+8),()=>new V3(B.px+40,26,B.pz-40)],l:[tyHead(0),tyHead(0)]},
  {d:1.0,ease:'o',fov:[46,60],p:[()=>new V3(B.px+40,26,B.pz-40),()=>new V3(B.px+30,40,B.pz+110)],l:[tyAt(30),tyAt(26)],shake:k=>(1-k)*2}
 ],{toGame:.8,ph:'fight'})}
// ---------------------------------------------------------------- HIS FALL: light bursts out of him, the blast, the eclipse breaking over the fortress
function filmFall(){if(FILM.on)filmStop();
 filmPlay([
  {d:3.6,ease:'l',fov:[42,38],blend:.8,p:[()=>new V3(B.px+46,16,B.pz+40),()=>new V3(B.px+52,20,B.pz-6)],l:[tyHead(-6),tyHead(-10)]},
  {d:2.6,ease:'o',fov:[50,62],p:[()=>new V3(B.px+52,20,B.pz-6),()=>new V3(B.px+120,60,B.pz+150)],l:[tyAt(10),tyAt(4)],shake:k=>(1-k)*2.4},
  {d:3.2,ease:'io',fov:[60,56],p:[()=>new V3(B.px+120,60,B.pz+150),[60,70,240]],l:[tyAt(4),[0,180,-500]]}
 ],{toGame:1.6,ph:'fight'})}

// ---------------------------------------------------------------- EFFECTS: particles (fire, sparks, glows, smoke, dust), light flashes, shockwaves, scorch marks, telegraphs
// Two pooled particle clouds drawn in one call each (additive light, and soft smoke), camera-facing on the graphics card; sparks stretch along their motion.
const FX={add:null,smk:null,lights:[],rings:[],t:0};
function fxCloud(n,additive){const g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const A={pos:new Float32Array(n*3),col:new Float32Array(n*4),sz:new Float32Array(n*2),rot:new Float32Array(n),vel:new Float32Array(n*3),kind:new Float32Array(n)};
 const at=(k,d)=>{const a=new THREE.InstancedBufferAttribute(A[k],d);a.setUsage(THREE.DynamicDrawUsage);return a};
 g.setAttribute('iPos',at('pos',3));g.setAttribute('iCol',at('col',4));g.setAttribute('iSz',at('sz',2));g.setAttribute('iRot',at('rot',1));g.setAttribute('iVel',at('vel',3));g.setAttribute('iKind',at('kind',1));g.instanceCount=0;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false,uniforms:{uT:{value:0}},
  vertexShader:'attribute vec3 iPos;attribute vec4 iCol;attribute vec2 iSz;attribute float iRot;attribute vec3 iVel;attribute float iKind;varying vec2 vUv;varying vec4 vCol;varying float vKind;varying float vSeed;\n'+
  'void main(){vUv=uv;vCol=iCol;vKind=iKind;vSeed=fract(iRot*7.13);vec4 mv=viewMatrix*vec4(iPos,1.);vec2 c=position.xy;\n'+
  ' if(iKind>1.5&&iKind<2.5){vec3 v=(viewMatrix*vec4(iVel,0.)).xyz;float sp=length(v.xy);vec2 dir=sp>1e-4?v.xy/sp:vec2(0.,1.);float len=iSz.x*(1.+iSz.y*sp*.08);mv.xy+=vec2(dir.y,-dir.x)*c.x*iSz.x*.22+dir*c.y*len;}\n'+
  ' else{float s=sin(iRot),co=cos(iRot);mv.xy+=mat2(co,-s,s,co)*c*iSz.x;}gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uT;varying vec2 vUv;varying vec4 vCol;varying float vKind;varying float vSeed;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
  'void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a;vec3 c=vCol.rgb;\n'+
  ' if(vKind<.5){a=exp(-r*r*3.5)*(1.-smoothstep(.8,1.,r));}\n'+
  ' else if(vKind<1.5){float q=n(vUv*3.5+vSeed*17.)*.6+n(vUv*8.+vSeed*5.)*.4;a=(1.-smoothstep(.15,1.,r+(q-.5)*.6));c=mix(c,vec3(1.,.9,.6),pow(1.-smoothstep(0.,.55,r+q*.2),2.)*.8);}\n'+
  ' else if(vKind<2.5){a=(1.-smoothstep(.0,.5,abs(p.x)*2.))*(1.-smoothstep(.25,.5,abs(p.y)));c+=vec3(.4,.3,.2)*(1.-abs(p.y)*2.);}\n'+
  ' else{float q=n(vUv*3.+vSeed*13.)*.65+n(vUv*7.-vSeed*3.)*.35;a=(1.-smoothstep(.2,1.,r+(q-.5)*.7))*(.55+.45*q);}\n'+
  ' a*=vCol.a;if(a<.004)discard;gl_FragColor=vec4(c*'+(additive?'a':'1.')+','+(additive?'a':'a')+');}'});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.layers.set(1);mesh.renderOrder=additive?5:4;
 return {mesh,A,g,n,P:[],m}}
// particle: kind 0 glow dot, 1 fire puff, 2 spark streak, 3 smoke/dust (smoke goes in the soft cloud)
function fxInit(par){if(FX.add&&FX.add.mesh.parent===par)return;FX.add=fxCloud(1600,true);FX.smk=fxCloud(700,false);par.add(FX.add.mesh);par.add(FX.smk.mesh);
 // a pool of lights that always exist (the shaders never rebuild because a light came or went); flashes borrow them
 FX.lights=[];for(let i=0;i<3;i++){const L=new THREE.PointLight(0xffa060,0,1,1.6);L.position.set(0,-500,0);par.add(L);FX.lights.push({L,t0:-9,life:1,i0:0})}
 FX.rings=[]}
// one particle: o = {x,y,z, vx,vy,vz, life, s0,s1 (size), c0:[r,g,b,a], c1:[r,g,b,a], kind, grav, drag, rot, spin, stretch}
function fxP(o){const C=o.kind===3?FX.smk:FX.add;if(!C||C.P.length>=C.n)return;C.P.push({x:o.x,y:o.y,z:o.z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,age:0,life:o.life||1,s0:o.s0||1,s1:o.s1===undefined?o.s0||1:o.s1,c0:o.c0||[1,.6,.2,1],c1:o.c1||[.5,.1,0,0],kind:o.kind||0,grav:o.grav||0,drag:o.drag||0,rot:o.rot===undefined?Math.random()*6.28:o.rot,spin:o.spin||0,st:o.stretch||0})}
const rnd=(a,b)=>a+Math.random()*(b-a);
// ready-made bursts
const FXK={
 fire(x,y,z,n,pw,sz){for(let i=0;i<n;i++){const a=Math.random()*6.28,u=Math.random()*.9+.1,s=rnd(.4,1)*pw;fxP({x:x+rnd(-1,1)*sz*.2,y:y+rnd(0,1)*sz*.2,z:z+rnd(-1,1)*sz*.2,vx:Math.cos(a)*s*(1-u),vy:s*u*1.2,vz:Math.sin(a)*s*(1-u),life:rnd(.5,1.1),s0:sz*rnd(.5,.9),s1:sz*rnd(1.2,2),c0:[1,.62,.22,1],c1:[.8,.12,.02,0],kind:1,drag:2.2,grav:-6,spin:rnd(-1,1)})}},
 sparks(x,y,z,n,pw,col){for(let i=0;i<n;i++){const a=Math.random()*6.28,e=rnd(.15,1.2),s=rnd(.5,1)*pw;fxP({x,y,z,vx:Math.cos(a)*Math.cos(e)*s,vy:Math.sin(e)*s,vz:Math.sin(a)*Math.cos(e)*s,life:rnd(.4,.9),s0:rnd(.5,1)*(pw/40),s1:.1,c0:col||[1,.8,.45,1],c1:[1,.3,.05,0],kind:2,grav:38,drag:.6,stretch:1.4})}},
 smoke(x,y,z,n,sz,col,rise){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=rnd(2,7);fxP({x:x+Math.cos(a)*rnd(0,sz*.4),y:y+rnd(0,sz*.3),z:z+Math.sin(a)*rnd(0,sz*.4),vx:Math.cos(a)*s,vy:rnd(2,6)*(rise||1),vz:Math.sin(a)*s,life:rnd(1.6,3.2),s0:sz*rnd(.4,.7),s1:sz*rnd(1.4,2.4),c0:col||[.16,.11,.09,.55],c1:[.1,.07,.06,0],kind:3,drag:.9,spin:rnd(-.4,.4)})}},
 dust(x,y,z,n,r,col){for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-.2,.2),s=rnd(14,34)*(r/20);fxP({x:x+Math.cos(a)*r*.3,y:y+.5,z:z+Math.sin(a)*r*.3,vx:Math.cos(a)*s,vy:rnd(1,4),vz:Math.sin(a)*s,life:rnd(1.2,2.2),s0:r*.25,s1:r*rnd(.6,.9),c0:col||[.32,.22,.17,.5],c1:[.2,.14,.11,0],kind:3,drag:2.4,spin:rnd(-.3,.3)})}},
 glow(x,y,z,s,col,life){fxP({x,y,z,life:life||.4,s0:s*.6,s1:s,c0:col||[1,.7,.4,1],c1:[1,.3,.1,0],kind:0})},
 embers(x,y,z,n,r,col){for(let i=0;i<n;i++){const a=Math.random()*6.28,rr=Math.random()*r;fxP({x:x+Math.cos(a)*rr,y:y+rnd(0,2),z:z+Math.sin(a)*rr,vx:rnd(-2,2),vy:rnd(6,16),vz:rnd(-2,2),life:rnd(1,2.2),s0:rnd(.4,.9),s1:.1,c0:col||[1,.6,.25,1],c1:[1,.2,.05,0],kind:0,drag:.4})}}};
// a flash of real light at a point (borrowed from the pool)
function fxLight(x,y,z,col,i0,dist,life){if(i0>=3)Astra.hit(x,y,z,col,Math.min(16,dist*.09));if(!FX.lights.length)return;let best=FX.lights[0];FX.lights.forEach(l=>{if(l.t0<best.t0)best=l});best.t0=now();best.life=life||.5;best.i0=i0;best.L.color.setHex(col);best.L.distance=dist||160;best.L.position.set(x,y,z)}
// a shockwave ring racing out over the floor
function fxRing(x,z,r1,col,life,w){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,96,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,uniforms:{uK:{value:0},uC:{value:new THREE.Color(col||0xffa060)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform float uK;uniform vec3 uC;varying vec2 vUv;
  void main(){
    vec2 p=vUv-.5;float angle=atan(p.y,p.x);float r=length(p)*2.;
    float ridge=1.-smoothstep(.002,.014,abs(r-.98));
    float wake=exp(-abs(r-.96)*38.);
    float streak=pow(max(0.,sin(angle*29.+uK*6.)),5.);
    float f=(ridge*.8+wake*(.55+streak))*(1.-uK);
    gl_FragColor=vec4(mix(uC,vec3(1.,.87,.76),ridge*.68),f);
  }`}));
 m.rotation.x=-Math.PI/2;m.position.set(x,.35,z);m.layers.set(1);m.renderOrder=6;(AB.G||world).add(m);FX.rings.push({m,t0:now(),life:life||.8,r1,w:w||1})}
// every frame
function fxTick(t,dt){if(!FX.add)return;FX.t=t;dt=Math.min(dt,.05);
 [FX.add,FX.smk].forEach(C=>{const P=C.P,A=C.A;let j=0;for(let i=0;i<P.length;i++){const p=P[i];p.age+=dt;if(p.age>=p.life)continue;const k=p.age/p.life;
   p.vy-=p.grav*dt;const dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vy*=dr;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.2&&p.kind===2){p.y=.2;p.vy*=-.3;p.vx*=.6;p.vz*=.6}p.rot+=p.spin*dt;
   P[j++]=p;const o3=(j-1)*3,o4=(j-1)*4,o2=(j-1)*2;A.pos[o3]=p.x;A.pos[o3+1]=p.y;A.pos[o3+2]=p.z;A.vel[o3]=p.vx;A.vel[o3+1]=p.vy;A.vel[o3+2]=p.vz;
   for(let q=0;q<4;q++)A.col[o4+q]=p.c0[q]+(p.c1[q]-p.c0[q])*k;A.sz[o2]=p.s0+(p.s1-p.s0)*k;A.sz[o2+1]=p.st;A.rot[j-1]=p.rot;A.kind[j-1]=p.kind}
  P.length=j;C.g.instanceCount=j;['iPos','iCol','iSz','iRot','iVel','iKind'].forEach(a=>{const at=C.g.attributes[a];at.needsUpdate=true;at.updateRange.offset=0;at.updateRange.count=j*at.itemSize});C.m.uniforms.uT.value=t});
 FX.lights.forEach(l=>{const k=(t-l.t0)/l.life;l.L.intensity=k>=0&&k<1?l.i0*(1-k)*(1-k):0;if(k>=1)l.L.position.y=-500});
 FX.rings=FX.rings.filter(R=>{const k=(t-R.t0)/R.life;if(k>=1){if(R.m.parent)R.m.parent.remove(R.m);R.m.geometry.dispose();R.m.material.dispose();return false}const r=2+R.r1*(1-Math.pow(1-k,2.2));R.m.scale.set(r,r,1);R.m.material.uniforms.uK.value=k;return true})}
// ---- an impact, in full: flash, light, shockwave, fire, sparks, dust, smoke (pw: 0.5 small .. 2 enormous)
function fxImpact(x,z,pw,col){Astra.hit(x,3,z,col||0xff8540,22*pw);const c=col||0xff8a3a;FXK.glow(x,4*pw,z,40*pw,[1,.75,.45,1],.35);fxLight(x,10*pw,z,c,6*pw,140*pw,.55);fxRing(x,z,40*pw,c,.75);
 FXK.fire(x,1,z,Math.round(14*pw),28*pw,9*pw);FXK.sparks(x,2,z,Math.round(22*pw),40*pw);FXK.dust(x,0,z,Math.round(12*pw),18*pw);FXK.smoke(x,2,z,Math.round(6*pw),14*pw)}
// ---------------------------------------------------------------- TELEGRAPHS, redrawn: a dark-red field, a bright rune-dashed border, and a fill that sweeps out until the blow lands
// shape 0: round (circle, ring, sector: radius in uv), 1: a strip (uv.y along its length)
function teleMat(shape,inner){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,side:THREE.DoubleSide,
 uniforms:{uP:{value:0},uT:{value:0},uS:{value:shape||0},uIn:{value:inner||0},uC:{value:new THREE.Color(0xff0c06)},uA0:{value:0},uA1:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uP;uniform float uT;uniform float uS;uniform float uIn;uniform vec3 uC;uniform float uA0;uniform float uA1;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
 'void main(){float d,along,fillv;vec2 p=vUv-.5;\n'+
 ' if(uS<.5){float r=length(p)*2.;d=min(1.-r,uIn>0.?r-uIn:9.);float an=atan(p.y,p.x);along=an*6.;fillv=uIn>0.?(r-uIn)/(1.-uIn):r;if(uA1>uA0){float d0=mod(an-uA0+3.14159,6.28318)-3.14159,d1=mod(uA1-an+3.14159,6.28318)-3.14159;d=min(d,r*sin(clamp(min(d0,d1),0.,1.57)));}}\n'+
 ' else{d=min(min(vUv.x,1.-vUv.x)*4.,min(vUv.y,1.-vUv.y)*12.);along=vUv.y*30.;fillv=vUv.y;}\n'+
 ` if(d<0.)discard;
    // A constant perimeter marks the actual hitbox. The advancing line is
    // driven by the same attack timer on host and guest, without strobing.
    float danger=smoothstep(.76,1.,uP);
    float border=1.-smoothstep(.012,.039,d);
    float inset=1.-smoothstep(.006,.022,abs(d-.068));
    float cells=uS<.5?along*.63661977:along*.4;
    float x=abs(fract(cells)-.5);
    float teeth=(1.-smoothstep(.013,.033,abs(d-.087-.17*x)))*(1.-smoothstep(.33,.43,x));
    float filled=1.-smoothstep(uP-.01,uP+.01,fillv);
    float lead=(1.-smoothstep(.006,.032,abs(fillv-uP)))*smoothstep(.015,.075,uP);
    float tex=n(vUv*22.+uT*.3)*.5+n(vUv*55.)*.5;
    float heat=clamp(.44*border+.74*lead+.27*teeth+.27*danger,0.,1.);
    vec3 c=mix(uC*.87,vec3(1.,.84,.56),heat);
    c*=1.-inset*.57;
    float a=.18+.09*tex+filled*(.29+.08*tex)+border*.85+inset*.49+teeth*.7+lead*.66+.1*danger;
    gl_FragColor=vec4(c,clamp(a,0.,1.));}`})}
// ---------------------------------------------------------------- HIS WEAPON'S TRAIL: a ribbon of fire following the blade through every swing
const TRAIL={N:22,mesh:null,hist:[],on:0};
function trailInit(par){if(TRAIL.mesh&&TRAIL.mesh.parent===par)return;const N=TRAIL.N,g=new THREE.BufferGeometry(),P=new Float32Array(N*2*3),U=new Float32Array(N*2*2),I=[];
 for(let i=0;i<N;i++){U[i*4]=i/(N-1);U[i*4+1]=0;U[i*4+2]=i/(N-1);U[i*4+3]=1;if(i<N-1){const a=i*2,b=a+1,c=a+2,d=a+3;I.push(a,b,c,b,d,c)}}
 g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,uniforms:{uA:{value:0},uT:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform float uA;uniform float uT;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
  `void main(){
    float age=vUv.x;float edge=vUv.y;float q=n(vec2(age*9.-uT*4.,edge*3.));
    float fire=n(vec2(age*28.-uT*7.,edge*15.+q*4.));
    float strand=exp(-abs(edge-.78-.09*sin(age*15.+q*4.))*39.);
    float tip=exp(-abs(.97-edge)*45.);
    float heat=pow(1.-age,1.35)*smoothstep(0.,.33,edge);
    float alpha=(.18+fire*.55+q*.38+strand*.55+tip)*heat*uA;
    vec3 c=mix(vec3(.72,.04,.095),vec3(1.,.51,.085),fire);
    c+=vec3(.7,.79,.55)*(strand*.85+tip);
    gl_FragColor=vec4(c,alpha);
  }`});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.layers.set(1);mesh.renderOrder=6;par.add(mesh);TRAIL.mesh=mesh;TRAIL.hist=[]}
function trailTick(t,dt,swinging){if(!TRAIL.mesh||!TY.weapon||!TY.hand)return;const W=TY.weapon;
 if(!TY.wTip){const g=W.geometry,P=g.attributes.position;W.updateMatrixWorld(true);const inv=W.matrixWorld.clone().invert(),h=TY.hand.getWorldPosition(new V3()).applyMatrix4(inv);let best=0,bi=0;for(let i=0;i<P.count;i+=2){const dx=P.getX(i)-h.x,dy=P.getY(i)-h.y,dz=P.getZ(i)-h.z,d=dx*dx+dy*dy+dz*dz;if(d>best){best=d;bi=i}}TY.wTip=new V3().fromBufferAttribute(P,bi);TY.wMid=h.clone().lerp(TY.wTip,.4)}
 TRAIL.on+=((swinging?1:0)-TRAIL.on)*Math.min(1,dt*(swinging?14:5));const tip=TY.wTip.clone().applyMatrix4(W.matrixWorld),mid=TY.wMid.clone().applyMatrix4(W.matrixWorld);
 TRAIL.hist.unshift([mid,tip]);if(TRAIL.hist.length>TRAIL.N)TRAIL.hist.length=TRAIL.N;const P=TRAIL.mesh.geometry.attributes.position;
 for(let i=0;i<TRAIL.N;i++){const s=TRAIL.hist[Math.min(i,TRAIL.hist.length-1)];P.setXYZ(i*2,s[0].x,s[0].y,s[0].z);P.setXYZ(i*2+1,s[1].x,s[1].y,s[1].z)}P.needsUpdate=true;
 TRAIL.mesh.material.uniforms.uA.value=TRAIL.on;TRAIL.mesh.material.uniforms.uT.value=t;TRAIL.mesh.visible=TRAIL.on>.01}
// a sheet or column of light: brightest at its base, fading upward, streaks of energy climbing it (for walls of force, pillars, eruptions)
function sheetMat(col,a,speed){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.FrontSide,uniforms:{uT:{value:0},uA:{value:a===undefined?1:a},uC:{value:new THREE.Color(col)},uS:{value:speed||1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;uniform float uA;uniform vec3 uC;uniform float uS;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
 'void main(){float y=vUv.y;float fade=pow(1.-y,1.8);float s=n(vec2(vUv.x*26.,y*3.-uT*uS*1.6))*.6+n(vec2(vUv.x*61.,y*7.-uT*uS*2.7))*.4;float edge=1.-smoothstep(0.,.08,y);float a=(fade*(.45+.55*s)+edge*.8)*uA;gl_FragColor=vec4(uC*a,a);}'})}
// The two beams share a material. A fixed bright middle shows the true axis
// while each side of the double helix advances in the direction of travel.
function beamFloorMat(giant=false){return new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,
 uniforms:{uT:{value:0},uL:{value:100},uA:{value:1},uShade:{value:new THREE.Color(giant?0x359aff:0x993cff)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`uniform float uT,uL,uA;uniform vec3 uShade;varying vec2 vUv;
 void main(){
   float x=abs(vUv.x-.5)*2.;
   float core=exp(-x*x*38.);
   float glow=exp(-x*x*3.5)*(1.-smoothstep(.85,1.,x));
   float f=vUv.y*uL*.067-uT*3.25;
   float knot=.5+.5*cos(f*6.2831853);
   float helix=exp(-abs(x-.49*abs(sin(f*2.0944)))*25.);
   float tip=1.-smoothstep(.93,1.,vUv.y);
   vec3 c=uShade*(.6+.58*glow)+vec3(.94,.95,1.)*core*1.17;
   c+=mix(uShade,vec3(1.),.68)*(helix*.84+knot*glow*.39);
   float a=(glow*.56+core+helix*.62)*tip*uA;
   gl_FragColor=vec4(c,a);
 }`})}
// a black star's accretion disk: a swirl of violet fire around a white-hot rim
function diskMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uA:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;uniform float uA;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n'+
 `void main(){
   vec2 p=vUv-.5;float r=length(p)*2.;
   if(r>1.)discard;
   float a=atan(p.y,p.x);
   float sw=n(vec2(a*3.+r*6.-uT*2.4,r*5.))*.65+n(vec2(a*7.-uT*3.1,r*11.))*.35;
   float v=(r-.36)/.035;
   float rim=exp(-v*v);
   float body=smoothstep(.32,.42,r)*(1.-smoothstep(.55,1.,r));
   float filament=pow(.5+.5*sin(a*5.+12.*sw+r*50.-uT*6.),6.);
   vec3 c=mix(vec3(.43,.12,.9),vec3(.23,.65,1.),filament)*body*(.5+.84*sw);
   c+=vec3(1.,.9,1.)*rim*1.6;
   float al=(body*(.33+.51*sw+.4*filament)+rim)*uA;
   gl_FragColor=vec4(c*al,al);
 }`})}

// ---------------------------------------------------------------- THE TYRANT'S POWERS
// Big telegraphed attacks that play out the same on every screen. The host starts a power with its parameters (seeded and rounded);
// its snapshot carries every live power (id, kind, age, params) to the other players, who build the same effects on their own clock.
// Every player is hurt by what they see: each machine checks only its own hero against the same shapes the effects draw.
// Each power: wind-up with a telegraph -> active -> recovery; the brain adds a cooldown per power.
const MX={list:[],seen:new Set(),id:0,stats:{dodges:0,hits:0}};
const MXK=['stomp','riftslam','meteors','beam','summon','charge','gravity','wrath','vents'];
const MXD={};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
function mxRand(seed){let s=(seed|0)%2147483647;if(s<=0)s+=2147483646;return ()=>{s=s*16807%2147483647;return (s-1)/2147483646}}
function mxStart(kind,P){const m={id:(MP.client?0:1e6)+(++MX.id),kind,t0:now(),P:P||{},fx:[],hits:{},done:false};MX.list.push(m);MX.seen.add(m.id);if(kind!=='vents')AB.runePulse=now();try{MXD[kind].build(m)}catch(e){console.error('power '+kind,e)}return m}
function mxTick(t,dt){MX.list=MX.list.filter(m=>{if(m.done)return false;const D=MXD[m.kind],k=t-m.t0;try{D.tick(m,k,t,dt)}catch(e){console.error('power '+m.kind,e)}if(k>D.dur){mxEnd(m);return false}return true});
 // his biggest moves: while the telegraph plays, the duel camera eases back and up so you see him whole and the arena he is about to fill
 {let want=0;MX.list.forEach(m=>{const k=t-m.t0;if(BIGMX[m.kind]&&k<BIGMX[m.kind])want=1});W3.bigK=(W3.bigK||0)+(want-(W3.bigK||0))*Math.min(1,dt*2.2)}}
const BIGMX={meteors:2.6,wrath:3.2,beam:2.4,gravity:2.6,summon:2.2,riftslam:1.4};
function mxEnd(m){if(m.done)return;m.done=true;try{const D=MXD[m.kind];if(D.end)D.end(m)}catch(e){}(m.deb||[]).forEach(d=>world.remove(d.o));m.deb=[];m.fx.forEach(o=>{if(o.parent)o.parent.remove(o);if(o.geometry)o.geometry.dispose()});m.fx=[]}
function mxClear(){MX.list.forEach(mxEnd);MX.list=[];TY.pose&&(TY.pose.legR=TY.pose.arms=TY.pose.lean=0)}
function mxSnap(){return MX.list.filter(m=>!m.done).map(m=>[m.id,MXK.indexOf(m.kind),r2(now()-m.t0),m.P])}
function mxApply(list){if(!Array.isArray(list))return;const t=now();list.forEach(q=>{if(!Array.isArray(q)||MX.seen.has(q[0]))return;MX.seen.add(q[0]);const kind=MXK[q[1]|0];if(!kind||!MXD[kind])return;
  const age=+q[2]||0;if(age>MXD[kind].dur)return;const m={id:q[0],kind,t0:t-age,P:q[3]||{},fx:[],hits:{},done:false};MX.list.push(m);if(kind!=='vents'&&age<.5)AB.runePulse=t-age;try{MXD[kind].build(m)}catch(e){console.error('power '+kind,e)}})}
function mxBusy(){return MX.list.some(m=>!m.done&&MXD[m.kind].blocking&&now()-m.t0<MXD[m.kind].dur)}
// ---- sounds for the powers, synthesised (no recordings exist for them): a tone that slides, a rushing noise
function sfxTone(type,f0,f1,len,vol,lp){try{const ac=audioCtx();if(!ac)return null;const T=ac.currentTime;const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),T+len);
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp||1200;const g=ac.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(vol,T+Math.min(.3,len*.3));g.gain.setValueAtTime(vol,T+len*.85);g.gain.linearRampToValueAtTime(0,T+len);
  o.connect(f);f.connect(g);g.connect(ac.destination);o.start(T);o.stop(T+len+.05);return {stop(){try{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.08);o.stop(t+.1)}catch(e){}}}}catch(e){return null}}
const NOISE={b:null};
function sfxRush(len,vol,f0,f1){try{const ac=audioCtx();if(!ac)return;if(!NOISE.b){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NOISE.b=b}
  const T=ac.currentTime,s=ac.createBufferSource();s.buffer=NOISE.b;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(f0,T);f.frequency.exponentialRampToValueAtTime(f1,T+len);
  const g=ac.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(vol,T+len*.9);g.gain.linearRampToValueAtTime(0,T+len+.05);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(T);s.stop(T+len+.1)}catch(e){}}
// ---- shared pieces
function fx(m,o,par){(par||world).add(o);m.fx.push(o);return o}
function onFloor(o,y){o.rotation.x=-Math.PI/2;o.position.y=y||.25;return o}
function heroAir(){return hero.position.y>heightAt(heroPos.x,heroPos.z)+1.3}
function meDead(){return deadT>0}
// hurt my hero once per key; and count the dodge if I was in the danger zone during the warning and got out in time
function mxHit(m,key,dmg,raw){if(m.hits[key]||meDead())return false;m.hits[key]=1;MX.stats.hits++;hurtPlayer(Math.round(raw?dmg:dmg*dmgMul()));return true}
function mxWarned(m,key,inside){if(inside&&!meDead())m['w_'+key]=1}
function mxDodge(m,key){if(m['w_'+key]&&!m.hits[key]&&!m['d_'+key]){m['d_'+key]=1;MX.stats.dodges++;if(Math.random()<.5)floatText(heroPos.x,hero.position.y+5,heroPos.z,'DODGED!','#7affc0',2.2)}}
// a flat telegraph that fills up as the blow comes (red), or a safe zone (gold)
function teleCircle(m,x,z,r){const o=new THREE.Mesh(new THREE.CircleGeometry(r,56),teleMat());onFloor(o,.22);o.position.x=x;o.position.z=z;o.layers.set(1);return fx(m,o)}
function teleRing(m,x,z,r0,r){const o=new THREE.Mesh(new THREE.RingGeometry(r0,r,64,1),teleMat(0,r0/r));onFloor(o,.22);o.position.x=x;o.position.z=z;o.layers.set(1);return fx(m,o)}
function teleRect(m,x,z,a,w,len){const g=new THREE.PlaneGeometry(w,len);g.translate(0,len/2,0);const o=new THREE.Mesh(g,teleMat(1));onFloor(o,.23);o.position.x=x;o.position.z=z;o.rotation.z=a+Math.PI;o.layers.set(1);return fx(m,o)}   // (+half turn: flat shapes point to -z; they were drawn backwards)
function teleSet(o,p,t){if(!o)return;AB.teleT=t;o.material.uniforms.uP.value=clampN(p,0,1);o.material.uniforms.uT.value=t}
function glowMat(col,op){return new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op===undefined?1:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide})}
// a burst of light (sprite) that swells and fades
function flare(m,x,y,z,col,s0,s1,life){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.position.set(x,y,z);sp.layers.set(1);fx(m,sp);sp.userData={s0,s1,life,t0:now()};(m.flares=m.flares||[]).push(sp);return sp}
function flaresTick(m){if(!m.flares)return;const t=now();m.flares=m.flares.filter(sp=>{const u=sp.userData,k=(t-u.t0)/u.life;if(k>=1){sp.visible=false;return false}const s=lerpN(u.s0,u.s1,1-Math.pow(1-k,2));sp.scale.set(s,s,1);sp.material.opacity=1-k;return true})}
// rocks thrown out of an impact (a handful, they fall and vanish)
const DEB={geo:null,mat:null};
function debris(m,x,z,n,pow){if(!DEB.geo){DEB.geo=new THREE.DodecahedronGeometry(1,0);DEB.mat=AB.rockM||new THREE.MeshStandardMaterial({color:0x5a4a52})}
 for(let i=0;i<n;i++){const o=new THREE.Mesh(DEB.geo,DEB.mat);const s=.6+Math.random()*1.6;o.scale.setScalar(s);o.position.set(x+(Math.random()-.5)*6,1,z+(Math.random()-.5)*6);o.layers.set(1);world.add(o);const a=Math.random()*6.28,v=(8+Math.random()*14)*(pow||1);
  (m.deb=m.deb||[]).push({o,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:14+Math.random()*16*(pow||1),r:Math.random()*4,t0:now()})}}
function debrisTick(m,dt){if(!m.deb)return;const t=now();m.deb=m.deb.filter(d=>{d.vy-=38*dt;d.o.position.x+=d.vx*dt;d.o.position.y+=d.vy*dt;d.o.position.z+=d.vz*dt;d.o.rotation.x+=d.r*dt;d.o.rotation.y+=d.r*dt;
  if(d.o.position.y<.3&&d.vy<0){d.vy*=-.35;d.vx*=.6;d.vz*=.6;d.o.position.y=.3}if(t-d.t0>2.4){world.remove(d.o);return false}return true})}
function scorch(m,x,z,r){const cv=scorch.cv||(scorch.cv=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(10,4,2,.95)');gr.addColorStop(.55,'rgba(30,10,6,.7)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);return t})());
 const o=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({map:cv,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));onFloor(o,.12);o.position.x=x;o.position.z=z;o.layers.set(1);return fx(m,o)}
// is a spot inside (or too close to) one of the braziers?
const inBraz=(x,z,pad)=>(AB.braz||[]).some(b=>Math.hypot(x-b.x,z-b.z)<b.r+(pad||0));
// my hero inside shapes
const meIn={circle:(x,z,r)=>Math.hypot(heroPos.x-x,heroPos.z-z)<r,
 rect:(x,z,a,w,len)=>{const dx=heroPos.x-x,dz=heroPos.z-z,fx_=Math.sin(a),fz=Math.cos(a),al=dx*fx_+dz*fz,sd=dx*fz-dz*fx_;return al>0&&al<len&&Math.abs(sd)<w/2}};
// ---- the boss's pose layer: a raised leg (stomp), arms up (summoning), a lean back (charging the beam). Applied on top of whatever clip plays.
TY.pose={legR:0,arms:0,lean:0,hit:0,hitA:0,side:0};
function tyPoseApply(){const P=TY.pose;if(!TY.root)return;if(!TY.pb){const f=n=>{let r=null;TY.root.traverse(o=>{if(!r&&o.name&&o.name.replace(/_\d+$/,'')===n)r=o});return r};
  TY.pb={upR:f('mixamorigRightUpLeg'),legR:f('mixamorigRightLeg'),armL:f('mixamorigLeftArm'),armR:f('mixamorigRightArm'),foreL:f('mixamorigLeftForeArm'),foreR:f('mixamorigRightForeArm'),sp:f('mixamorigSpine1'),sp2:f('mixamorigSpine2'),neck:f('mixamorigNeck'),head:f('mixamorigHead')}}
 const b=TY.pb,q=TY._pq||(TY._pq=new THREE.Quaternion()),e=TY._pe||(TY._pe=new THREE.Euler());
 const add=(bone,x,y,z)=>{if(!bone||(!x&&!y&&!z))return;e.set(x,y,z);q.setFromEuler(e);bone.quaternion.multiply(q)};
 if(P.legR>0){add(b.upR,-1.15*P.legR,0,.12*P.legR);add(b.legR,1.25*P.legR,0,0)}
 if(P.arms>0){add(b.armL,0,0,-1.1*P.arms);add(b.armR,0,0,1.1*P.arms);add(b.foreL,0,0,-.4*P.arms);add(b.foreR,0,0,.4*P.arms)}
 if(P.lean){add(b.sp,-.32*P.lean,0,0);add(b.sp2,-.22*P.lean,0,0)}
 // a big melon landing on him: his body snaps back and twists away from the side it hit, his head jerks, then he recovers (every screen)
 {const dt=TY._dt||0;P.hitA+=(P.hit-P.hitA)*Math.min(1,dt*28);P.hit=Math.max(0,P.hit-dt*2.6);const h=P.hitA;if(h>.003){add(b.sp,.13*h,.07*h*P.side,0);add(b.sp2,.1*h,.06*h*P.side,.03*h*P.side);add(b.neck,.12*h,.1*h*P.side,0);add(b.head,.16*h,.12*h*P.side,.05*h*P.side)}}
 try{if(typeof tyLegs==='function'){TY.g.updateMatrixWorld(true);tyLegs(TY._dt||0)}}catch(e){if(!TY._legErr){TY._legErr=1;console.warn('legs',e)}}}
function poseEase(key,v,dt,rate){TY.pose[key]+=(v-TY.pose[key])*Math.min(1,dt*(rate||6))}
// the sky and the runes answer the powers
function skyDark(v){if(AB.sky&&AB.sky.material.uniforms.uDark)AB.sky.material.uniforms.uDark.value=v}
function runeTint(col,k){if(!AB.glowM)return;const c=AB._runeBase||(AB._runeBase=AB.glowM.color.clone());AB.glowM.color.copy(c).lerp(new THREE.Color(col),clampN(k,0,1))}

// 1. ABYSSAL STOMP — he lifts a leg high, holds it (the circle fills), slams: the ground under him erupts and a shockwave rolls out (jump it)
MXD.stomp={dur:3.0,cd:9,blocking:true,
 start(){const fx_=Math.sin(B.a),fz=Math.cos(B.a);return {x:r1(B.px+fx_*8),z:r1(B.pz+fz*8)}},
 build(m){m.tl=teleCircle(m,m.P.x,m.P.z,30);m.rl=teleRing(m,m.P.x,m.P.z,30,34);abyssSfx('thunder',.35,0);abyssSfx('roar',.3,.05);if(!MP.client){B.st='mech';tyPlay('Idle_1',.3,1)}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);
  if(k<1.6){poseEase('legR',sstep(0,1.1,k),dt,8);teleSet(m.tl,k/1.6,t);teleSet(m.rl,k/1.6,t);mxWarned(m,'in',meIn.circle(m.P.x,m.P.z,30));if(frame%3===0)FXK.embers(m.P.x,0,m.P.z,2,28)}
  else if(!m.slam){m.slam=true;TY.pose.legR=0;shake=Math.max(shake,2.4);AB.flash=.5;abyssSfx('boom',.9,0);[m.tl,m.rl].forEach(o=>o&&(o.visible=false));
   fxImpact(m.P.x,m.P.z,1.7);FXK.dust(m.P.x,0,m.P.z,22,34);debris(m,m.P.x,m.P.z,10,1);flare(m,m.P.x,3,m.P.z,0xff7a3a,8,46,.6);
   const w=waveMake(m.P.x,m.P.z,t);B.waves.push(w);AB.glowBoost=2;W3.pillarHit(m.P.x,m.P.z,95,1);W3.kick(3);
   if(meIn.circle(m.P.x,m.P.z,30))mxHit(m,'in',30);else mxDodge(m,'in')}
  else poseEase('legR',0,dt,5)},
 end(m){TY.pose.legR=0;if(!MP.client&&B.st==='mech')B.st='idle'}};

// 2. RIFT SLAM — an overhead slam splits the floor: glowing cracks run out from the blow, pulse, then erupt (step off the lines)
MXD.riftslam={dur:4.4,cd:12,blocking:true,
 start(){const R=mxRand(Math.random()*1e9),fx_=Math.sin(B.a),fz=Math.cos(B.a),ox=r1(B.px+fx_*22),oz=r1(B.pz+fz*22),C=[];const n=5+((R()*3)|0);
  for(let i=0;i<n;i++){const a=B.a+(i-(n-1)/2)*(.55+R()*.25)+(R()-.5)*.3,len=55+R()*55;C.push([r2(a),r1(len)]);if(R()<.4){const a2=a+(R()<.5?-1:1)*(.6+R()*.5);C.push([r2(a2),r1(25+R()*30),r1(len*(.4+R()*.3))])}}
  return {x:ox,z:oz,c:C}},
 build(m){m.cr=[];if(!MP.client){B.st='mech';tyPlay('Attack_3',.18,tsMul())}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);const P=m.P,T0=1.3/tsMul();
  if(k>=T0&&!m.split){m.split=true;shake=Math.max(shake,1.8);abyssSfx('boom',.7,0);abyssSfx('crackle',.8,.05);flare(m,P.x,2,P.z,0xb070ff,6,30,.5);debris(m,P.x,P.z,8,.8);fxImpact(P.x,P.z,1.1,0xc070ff);
   P.c.forEach((q,i)=>{const a=q[0],len=q[1],off=q[2]||0,sx=P.x+Math.sin(a)*off,sz=P.z+Math.cos(a)*off;const tl=teleRect(m,sx,sz,a,7,len);
    const g=new THREE.PlaneGeometry(1.4,len);g.translate(0,len/2,0);const core=new THREE.Mesh(g,glowMat(0xd090ff,.0));onFloor(core,.3);core.position.x=sx;core.position.z=sz;core.rotation.z=a+Math.PI;core.layers.set(1);fx(m,core);
    m.cr.push({sx,sz,a,len,tl,core,wall:null})})}
  if(m.split){const kk=k-T0;
   m.cr.forEach(c=>{const grow=sstep(0,.45,kk);c.core.scale.y=Math.max(.01,grow);c.core.material.opacity=.4+.6*Math.abs(Math.sin(t*9))*sstep(.4,1.3,kk);teleSet(c.tl,kk/1.3,t);
    mxWarned(m,'c',meIn.rect(c.sx,c.sz,c.a,7,c.len));if(!m.erupt&&Math.random()<.35){const f=Math.random()*c.len*Math.min(1,kk/.45);FXK.embers(c.sx+Math.sin(c.a)*f,0,c.sz+Math.cos(c.a)*f,1,2,[.85,.5,1,1])}});
   if(kk>=1.3&&!m.erupt){m.erupt=true;shake=Math.max(shake,1.4);W3.pillarHit(P.x,P.z,110,.8);W3.kick(2);abyssSfx('boom',.6,0);abyssSfx('thunder',.35,.05);let hit=false;
    m.cr.forEach(c=>{c.tl.visible=false;const g=new THREE.PlaneGeometry(6,c.len);g.translate(0,c.len/2,0);const w=new THREE.Mesh(g,glowMat(0xb060ff,.6));w.position.set(c.sx,.2,c.sz);w.rotation.order='YXZ';w.rotation.y=c.a+Math.PI;w.rotation.x=-Math.PI/2;
     w.userData.k0=t;w.layers.set(1);fx(m,w);c.wall=w;
     const v=new THREE.Mesh(new THREE.PlaneGeometry(c.len,16),sheetMat(0xa050ff,.75,2.2));v.material.side=THREE.DoubleSide;v.geometry.translate(c.len/2,8,0);v.position.set(c.sx,0,c.sz);v.rotation.y=c.a-Math.PI/2;v.layers.set(1);fx(m,v);c.v=v;
     for(let i=0;i<4;i++){const f=(i+.5)/4*c.len,x=c.sx+Math.sin(c.a)*f,z=c.sz+Math.cos(c.a)*f;FXK.fire(x,0,z,3,22,7);FXK.sparks(x,1,z,4,30,[.9,.6,1,1]);FXK.dust(x,0,z,3,8)}fxLight(c.sx+Math.sin(c.a)*c.len*.5,8,c.sz+Math.cos(c.a)*c.len*.5,0xb060ff,4,120,.5);
     if(meIn.rect(c.sx,c.sz,c.a,7,c.len))hit=true});
    if(hit)mxHit(m,'c',26);else mxDodge(m,'c')}
   if(m.erupt){const ek=kk-1.3;m.cr.forEach(c=>{const f=Math.max(0,1-ek/1.2);if(c.v){c.v.scale.y=.2+Math.min(1,ek*5)*f;c.v.material.uniforms.uA.value=.75*f;c.v.material.uniforms.uT.value=t}if(c.wall)c.wall.material.opacity=.6*f;c.core.material.opacity*=f})}}},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};

// 3. METEOR APOCALYPSE — he calls the sky down: it darkens, burning rocks fall onto marked circles across the arena, a few at a time
MXD.meteors={dur:9.6,cd:26,blocking:false,
 start(){const R=mxRand(Math.random()*1e9),L=players(),T=[];const n=10+((R()*5)|0)+(B.phase>=3?4:0);
  for(let i=0;i<n;i++){let x,z;const p=L.length?L[i%L.length]:{x:0,z:0};if(i%3!==2){const a=R()*6.28,d=6+R()*26;x=p.x+Math.cos(a)*d;z=p.z+Math.sin(a)*d}else{const a=R()*6.28,d=R()*(AB.R-30);x=Math.cos(a)*d;z=Math.sin(a)*d}
   const rr=Math.hypot(x,z),mx=AB.R-14;if(rr>mx){x*=mx/rr;z*=mx/rr}T.push([r1(x),r1(z),r2(2.2+i*(5.4/n)+R()*.3)])}
  return {T}},
 build(m){m.rocks=[];bossYell('METEOR APOCALYPSE','The sky is falling. Get off the marked circles!');abyssSfx('thunder',.7,0);abyssSfx('roar',.45,.2);if(!MP.client){B.st='mech';B.mxArms=1}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);const P=m.P;
  skyDark(sstep(0,1.2,k)*(1-sstep(8.4,9.6,k)));if(k<1.8)poseEase('arms',sstep(0,1,k),dt,6);else poseEase('arms',0,dt,3);
  if(!MP.client&&k>1.9&&B.st==='mech'&&B.mxArms){B.mxArms=0;B.st='idle'}
  rocksTick(m,P.T,k,t,dt,24);
  // the scorch marks fade away near the end
  if(k>8)m.fx.forEach(o=>{if(o.material&&o.material.map===scorch.cv)o.material.opacity=Math.max(0,1-(k-8)/1.5)})},
 end(m){skyDark(0);TY.pose.arms=0;if(!MP.client&&B.st==='mech')B.st='idle'}};

// burning rocks: each lands on its marked circle (radius 11) at its time; the circle fills for 1.7 s before it lands
const ROCK={geo:null,mat:null,trail:null};
function rocksTick(m,T,k,t,dt,dmg){if(!ROCK.geo){ROCK.geo=new THREE.DodecahedronGeometry(3.2,1);ROCK.mat=new THREE.MeshStandardMaterial({color:0x2a1810,emissive:0xff4a10,emissiveIntensity:1.6,roughness:.8,flatShading:true});ROCK.trail=new THREE.ConeGeometry(2.6,26,10,1,true);ROCK.trail.translate(0,13,0)}
 m.rocks=m.rocks||[];T.forEach((q,i)=>{const x=q[0],z=q[1],ti=q[2],w0=ti-1.7;const r=m.rocks[i]||(m.rocks[i]={});
  if(k>=w0&&!r.tl){r.tl=teleCircle(m,x,z,11);if(Math.hypot(x-heroPos.x,z-heroPos.z)<90)sfxRush(1.7,.10,300,1800);const rock=new THREE.Mesh(ROCK.geo,ROCK.mat);rock.layers.set(1);rock.position.set(x+60,190,z-40);world.add(rock);r.rock=rock;m.fx.push({parent:{remove:()=>world.remove(rock)}});
   const trail=new THREE.Mesh(ROCK.trail,glowMat(0xff7a2a,.55));trail.layers.set(1);rock.add(trail);r.ax=x+60;r.az=z-40}
  if(r.tl&&!r.hit){const kk=(k-w0)/1.7;teleSet(r.tl,kk,t);mxWarned(m,'m'+i,meIn.circle(x,z,11));const e=kk*kk;r.rock.position.set(lerpN(r.ax,x,e),lerpN(190,1.5,e),lerpN(r.az,z,e));r.rock.lookAt(x,0,z);
   if(frame%2===0){const q=r.rock.position;fxP({x:q.x,y:q.y,z:q.z,vx:rnd(-2,2),vy:rnd(1,4),vz:rnd(-2,2),life:rnd(.35,.6),s0:5,s1:11,c0:[1,.6,.22,1],c1:[.7,.1,.02,0],kind:1,drag:1.5});if(frame%4===0)fxP({x:q.x,y:q.y,z:q.z,vx:rnd(-1,1),vy:rnd(0,2),vz:rnd(-1,1),life:rnd(1.2,2),s0:4,s1:12,c0:[.12,.08,.07,.45],c1:[.08,.06,.05,0],kind:3,drag:.8})}
   if(kk>=1){r.hit=true;r.tl.visible=false;r.rock.visible=false;shake=Math.max(shake,.9);abyssSfx('boom',.45,0);flare(m,x,4,z,0xff8a3a,6,34,.55);fxImpact(x,z,.85);debris(m,x,z,4,.6);scorch(m,x,z,10);
    if(meIn.circle(x,z,11))mxHit(m,'m'+i,dmg);else mxDodge(m,'m'+i)}}})}

// 4. VOID BEAM — he leans back and charges a beam in his chest, then sweeps it across part of the arena.
//    The warning shows the whole sweep; the pillars block it (hide behind one), or jump... no: get out of the sweep or behind cover.
MXD.beam={dur:6.6,cd:20,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};const aim=Math.atan2(p.x-B.px,p.z-B.pz),dir=Math.random()<.5?-1:1,sw=1.5+Math.random()*.4;
  const a0=aim-dir*sw*.55,a1=aim+dir*sw*.45,cov=[];
  for(let i=0;i<3;i++){const a=lerpN(a0,a1,.2+i*.3)+(Math.random()-.5)*.12,d=52+Math.random()*44;let x=B.px+Math.sin(a)*d,z=B.pz+Math.cos(a)*d;const rr=Math.hypot(x,z),mx=AB.R-34;if(rr>mx){x*=mx/rr;z*=mx/rr}if(!inBraz(x,z,10))cov.push([r1(x),r1(z)])}
  return {x:r1(B.px),z:r1(B.pz),a0:r2(a0),a1:r2(a1),cov}},
 build(m){const P=m.P,len=165;const lo=Math.min(P.a0,P.a1),hi=Math.max(P.a0,P.a1);
  const wedge=new THREE.Mesh(new THREE.CircleGeometry(len,48,lo-Math.PI/2,hi-lo),teleMat());wedge.material.uniforms.uA0.value=lo-Math.PI/2;wedge.material.uniforms.uA1.value=hi-Math.PI/2;/* lying flat, angle th points to (cos th,-sin th): the sweep's own directions */onFloor(wedge,.21);wedge.position.x=P.x;wedge.position.z=P.z;wedge.layers.set(1);fx(m,wedge);m.wedge=wedge;
  m.start=teleRect(m,P.x,P.z,P.a0,8,len);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),glowMat(0xd8a0ff,1));orb.layers.set(1);fx(m,orb);m.orb=orb;
  const bg=new THREE.CylinderGeometry(2.6,2.6,1,16,1,true);bg.rotateX(Math.PI/2);bg.translate(0,0,.5);const beam=new THREE.Mesh(bg,glowMat(0xc070ff,.8));beam.visible=false;beam.layers.set(1);fx(m,beam);m.beam=beam;
  const cg=new THREE.CylinderGeometry(.9,.9,1,12,1,true);cg.rotateX(Math.PI/2);cg.translate(0,0,.5);const core=new THREE.Mesh(cg,glowMat(0xffffff,1));beam.add(core);
  const fg=new THREE.PlaneGeometry(8.4,1);fg.rotateZ(Math.PI);fg.translate(0,-.5,0);const fl=new THREE.Mesh(fg,beamFloorMat());fl.rotation.order='YXZ';fl.rotation.x=-Math.PI/2;fl.visible=false;fl.layers.set(1);fl.renderOrder=6;fx(m,fl);m.floorB=fl;
  const wg=new THREE.PlaneGeometry(1,7);wg.translate(.5,3.5,0);const wl=new THREE.Mesh(wg,sheetMat(0xb070ff,.55,2));wl.material.side=THREE.DoubleSide;wl.visible=false;wl.layers.set(1);fx(m,wl);m.wallB=wl;
  m.cov=(P.cov||[]).map(q=>{const g=new THREE.Group();g.position.set(q[0],-16,q[1]);g.rotation.y=Math.atan2(P.x-q[0],P.z-q[1]);
   const slab=new THREE.Mesh(new THREE.BoxGeometry(14,13,3),AB.mats?AB.mats.stone:new THREE.MeshStandardMaterial({color:0x8a7a90}));slab.position.y=6.5;g.add(slab);
   const face=new THREE.Mesh(new THREE.PlaneGeometry(11,9),glowMat(0xffd27a,.55));face.position.set(0,6.5,1.56);g.add(face);const back=new THREE.Mesh(new THREE.PlaneGeometry(11,9),glowMat(0xffe0a0,.35));back.position.set(0,6.5,-1.56);back.rotation.y=Math.PI;g.add(back);
   const cap=new THREE.Mesh(new THREE.BoxGeometry(14.6,.8,3.6),glowMat(0xffe7a0,.9));cap.position.y=13.2;g.add(cap);
   g.traverse(o=>o.layers.set(1));fx(m,g);return {g,x:q[0],z:q[1]}});
  bossYell('VOID BEAM','Hide behind a golden barrier, or get out of the sweep!');abyssSfx('thunder',.4,0);abyssSfx('charge',.5,.1,2.2);if(!MP.client){B.st='mech';tyPlay('Idle_2',.3,1)}},
 tick(m,k,t,dt){flaresTick(m);const P=m.P;let src=new V3(P.x,24,P.z);try{src=TY.chest.getWorldPosition(new V3());src.y+=2}catch(e){}
  // the barriers rise out of the floor, stand through the sweep, then sink; you cannot walk through them
  if(m.cov)m.cov.forEach(c=>{c.g.position.y=-16+16*sstep(.2,1.3,k)*(1-sstep(5.9,6.5,k));if(c.g.position.y>-6){const dx=heroPos.x-c.x,dz=heroPos.z-c.z,d=Math.hypot(dx,dz);if(d<6.2&&d>.01){heroPos.x=c.x+dx/d*6.2;heroPos.z=c.z+dz/d*6.2}}});
  // wind-up: lean back, the orb swells, the warning fills
  if(k<2.4){poseEase('lean',1,dt,4);m.orb.position.copy(src);if(frame%2===0){const a=Math.random()*6.28,e=rnd(-.8,.8),d=rnd(14,26),px=src.x+Math.cos(a)*Math.cos(e)*d,py=src.y+Math.sin(e)*d,pz=src.z+Math.sin(a)*Math.cos(e)*d;fxP({x:px,y:py,z:pz,vx:(src.x-px)*1.6,vy:(src.y-py)*1.6,vz:(src.z-pz)*1.6,life:.6,s0:1.4,s1:.4,c0:[.8,.55,1,1],c1:[1,1,1,0],kind:0})}m.orb.scale.setScalar(.5+sstep(0,2.4,k)*4.5+Math.sin(t*30)*.3);teleSet(m.wedge,k/2.4*.6,t);teleSet(m.start,k/2.4,t);
   if(!MP.client)B.a+=angN(P.a0-B.a)*Math.min(1,dt*3);mxWarned(m,'b',beamCovers(P,P.a0,P.a1))}
  else if(k<5.6){if(!m.sndOn&&k<5.4){m.sndOn=1;m.snd=sfxTone('sawtooth',58,46,5.6-k,.09,700)}const kk=(k-2.4)/3.2,a=lerpN(P.a0,P.a1,sstep(0,1,kk));poseEase('lean',-.25,dt,6);m.start.visible=false;teleSet(m.wedge,.6+.4*kk,t);
   if(!MP.client)B.a=a;const len=beamLen(P.x,P.z,a,P.cov);const dir=new V3(Math.sin(a),0,Math.cos(a));const end=new V3(P.x,0,P.z).addScaledVector(dir,len);const g0=new V3(P.x,1.5,P.z).addScaledVector(dir,Math.min(14,len));
   m.beam.visible=true;m.beam.position.copy(src);m.beam.lookAt(g0);const pul=1+Math.sin(t*40)*.12;m.beam.scale.set(pul,pul,src.distanceTo(g0));m.orb.scale.setScalar(4+Math.sin(t*25)*.4);
   const fl=m.floorB,fk=Math.max(1,len-Math.min(14,len));fl.visible=true;fl.position.copy(g0);fl.position.y=1.2;fl.rotation.y=a;fl.scale.set(pul,fk,1);fl.material.uniforms.uT.value=t;fl.material.uniforms.uL.value=fk;
   const wl=m.wallB;wl.visible=true;wl.position.set(g0.x,0,g0.z);wl.rotation.y=a-Math.PI/2;wl.scale.set(fk,1+Math.sin(t*30)*.15,1);wl.material.uniforms.uT.value=t;
   if(frame%3===0){const f=Math.random()*fk,q=g0.clone().addScaledVector(dir,f);FXK.sparks(q.x,1,q.z,2,22,[.85,.6,1,1])}
   if(frame%2===0){FXK.sparks(end.x,1,end.z,3,34,[.9,.7,1,1]);FXK.fire(end.x,0,end.z,1,16,6);if(frame%6===0){FXK.smoke(end.x,1,end.z,1,10);fxLight(end.x,6,end.z,0xc070ff,3.2,90,.25)}if(frame%9===0){flare(m,end.x,2,end.z,0xc080ff,4,16,.35);if(len<160)scorch(m,end.x,end.z,5)}}shake=Math.max(shake,.35);
   // in the beam: a hit every quarter second (the beam stops at the first pillar in its way)
   const dx=heroPos.x-P.x,dz=heroPos.z-P.z,al=dx*dir.x+dz*dir.z,sd=Math.abs(dx*dir.z-dz*dir.x);
   if(al>0&&al<len&&sd<4.2&&!meDead()){const key='b'+Math.floor(k*4);if(!m.hits[key]){m.hits[key]=1;m.hitAny=1;MX.stats.hits++;hurtPlayer(Math.round(9*dmgMul()))}}}
  else{m.beam.visible=false;m.orb.visible=false;m.wedge.visible=false;m.floorB.visible=false;m.wallB.visible=false;poseEase('lean',0,dt,4);if(!m.dodgeDone){m.dodgeDone=1;if(!m.hitAny&&m.w_b)MX.stats.dodges++}}},
 end(m){TY.pose.lean=0;if(m.snd)m.snd.stop();if(!MP.client&&B.st==='mech')B.st='idle'}};
// how far the beam reaches along angle a before a pillar stops it
function beamLen(x,z,a,cov){let L=165;const fx_=Math.sin(a),fz=Math.cos(a);const blk=(px,pz,r)=>{const dx=px-x,dz=pz-z,al=dx*fx_+dz*fz;if(al<=0||al>L)return;const sd=Math.abs(dx*fz-dz*fx_);if(sd<r)L=Math.min(L,al-Math.sqrt(r*r-sd*sd))};
 (AB.pillars||[]).forEach(p=>{if(!p.down)blk(p.x,p.z,p.r)});(AB.braz||[]).forEach(b=>blk(b.x,b.z,b.r));(cov||[]).forEach(q=>blk(q[0],q[1],7));return L}
function beamCovers(P,a0,a1){const a=Math.atan2(heroPos.x-P.x,heroPos.z-P.z),lo=Math.min(a0,a1),hi=Math.max(a0,a1);const aa=lo+angN(a-lo);return aa>=lo&&aa<=hi&&Math.hypot(heroPos.x-P.x,heroPos.z-P.z)<165}

// 5. SUMMONED MINIONS — he raises his arms and PORTALS tear open around you (the owner: "I've never even seen portals actually appear"):
// a glowing sigil spreads on the floor, a pillar of light punches up, and a standing ring of void fire bursts open over it, a swirl turning
// inside and a violet corona around it. His creatures come through: Da Nag Dabloons leap out of it, the rest step out. Every screen builds
// the same portals in the same places, facing the middle of the arena (seen from either side).
MXD.summon={dur:5.4,cd:24,blocking:true,
 start(){const R=mxRand(Math.random()*1e9),L=players(),pts=[];const n=6;
  for(let i=0;i<n;i++){const base=L.length?L[i%L.length]:{x:0,z:0};const a=R()*6.28,d=26+R()*20;let x=base.x+Math.cos(a)*d,z=base.z+Math.sin(a)*d;const rr=Math.hypot(x,z),mx=AB.R-20;if(rr>mx){x*=mx/rr;z*=mx/rr}
   pts.push([r1(x),r1(z),(R()*5)|0])}return {pts,n:B.phase>=3?10:8}},
 build(m){m.rf=m.P.pts.map(q=>{const o=new THREE.Mesh(new THREE.CircleGeometry(7.5,48),riftDiscMat());onFloor(o,.3);o.position.x=q[0];o.position.z=q[1];o.scale.setScalar(.01);o.layers.set(1);fx(m,o);
   const pg=new THREE.Group();pg.position.set(q[0],0,q[1]);pg.rotation.y=Math.atan2(-q[0],-q[1]);pg.scale.setScalar(.01);fx(m,pg);
   const sw=new THREE.Mesh(new THREE.CircleGeometry(4.4,48),riftDiscMat());sw.material.side=THREE.DoubleSide;sw.position.y=5.4;pg.add(sw);
   const halo=new THREE.Mesh(new THREE.PlaneGeometry(24,24),diskMat());halo.position.y=5.4;pg.add(halo);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(4.6,.42,12,72),glowMat(0xc070ff,.95));ring.position.y=5.4;pg.add(ring);
   const ring2=new THREE.Mesh(new THREE.TorusGeometry(5.05,.16,8,72),glowMat(0xffffff,.55));ring2.position.y=5.4;pg.add(ring2);
   pg.traverse(c=>c.layers.set(1));
   const pil=new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.6,90,20,1,true),sheetMat(0xd8a0ff,0,1.4));pil.position.set(q[0],45,q[1]);pil.layers.set(1);fx(m,pil);
   const L=new THREE.PointLight(0xa040ff,0,44,1.6);L.position.set(q[0],5,q[1]);fx(m,L);return {o,pg,sw,halo,ring,ring2,pil,L,q,spawned:0,boom:0}});
  bossYell('RISE, MY CHILDREN','Portals are tearing open. His creatures are coming through!');abyssSfx('thunder',.5,0);abyssSfx('shimmer',.8,.3);abyssSfx('roar',.35,0);if(!MP.client){B.st='mech';B.mxArms=1}},
 tick(m,k,t,dt){if(k<1.4)poseEase('arms',sstep(0,1,k),dt,6);else poseEase('arms',0,dt,3);if(!MP.client&&k>1.5&&B.mxArms){B.mxArms=0;if(B.st==='mech')B.st='idle'}
  m.rf.forEach((r,i)=>{const open=sstep(.3,1.1,k)*(1-sstep(4.6,5.4,k));const pop=k<1.1?open*(1+.22*Math.sin(Math.min(1,open)*Math.PI)):open;
   r.o.scale.setScalar(Math.max(.01,Math.min(1,open*1.15)));r.o.material.uniforms.uT.value=t;
   r.pg.scale.setScalar(Math.max(.01,pop));r.sw.material.uniforms.uT.value=t*1.7;r.sw.rotation.z=-t*1.1;r.ring.rotation.z=t*.7;r.ring2.rotation.z=-t*1.2;r.ring.material.opacity=.7+.3*Math.sin(t*9+i*1.7);
   r.halo.material.uniforms.uT.value=t;r.halo.material.uniforms.uA.value=.85*open;r.halo.rotation.z=t*.25;
   const pk=k-.3;r.pil.material.uniforms.uA.value=pk>0&&pk<1.1?Math.sin(Math.min(1,pk/1.1)*Math.PI)*1.1:0;r.pil.material.uniforms.uT.value=t;r.pil.scale.x=r.pil.scale.z=1+Math.max(0,pk)*.5;
   r.L.intensity=open*5+(pk>0&&pk<.5?(.5-pk)*16:0);
   if(!r.boom&&k>.32){r.boom=1;abyssSfx('boom',.22,0);flare(m,r.q[0],5.4,r.q[1],0xc080ff,6,30,.5);FXK.sparks(r.q[0],5,r.q[1],14,30,[.9,.65,1,1]);FXK.dust(r.q[0],0,r.q[1],8,12)}
   if(open>.2&&frame%2===i%2){const a=Math.random()*6.283,ry=r.pg.rotation.y,lx=Math.cos(a)*4.6*pop;FXK.sparks(r.q[0]+lx*Math.cos(ry),5.4*pop+Math.sin(a)*4.6*pop,r.q[1]-lx*Math.sin(ry),2,16,[.85,.55,1,1])}
   if(open>.2&&frame%3===i%3)FXK.embers(r.q[0],0,r.q[1],1,6,[.8,.45,1,1]);
   if(k>1.2+i*.12&&r.spawned<m.P.n&&k<4.5&&k>1.2+i*.12+r.spawned*.28){r.spawned++;if(!MP.client)mxMinion(r.q[0]+(Math.random()-.5)*3,r.q[1]+(Math.random()-.5)*3,['zombie','redcap','toast','tiki','doubloon'][(r.q[2]+r.spawned)%5],r.pg.rotation.y);/* the burst on every screen */FXK.glow(r.q[0],5,r.q[1],22,[.85,.5,1,1],.35);FXK.sparks(r.q[0],3,r.q[1],10,26,[.85,.6,1,1]);FXK.dust(r.q[0],0,r.q[1],6,8)}})},
 end(m){TY.pose.arms=0;if(!MP.client&&B.st==='mech')B.st='idle'}};
function riftDiscMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{uT:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform float uT;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p)*2.;if(r>1.)discard;float a=atan(p.y,p.x);float sw=sin(a*5.+r*12.-uT*6.)*.5+.5;float c=(1.-smoothstep(.2,1.,r));vec3 col=mix(vec3(.05,0.,.12),vec3(.75,.35,1.),sw*(1.-r)+smoothstep(.8,1.,r)*1.5);gl_FragColor=vec4(col*c*1.4,c);}'})}
// a minion through a rift: an existing horde creature (World 2's), reusing a fallen one when it can; the snapshot carries it to everyone
function mxMinion(x,z,kind,fa){const alive=enemies.filter(e=>e.kind&&e.hp>0).length;if(alive>=(B.phase>=3?60:50))return;
 let e=enemies.find(q=>q.kind===kind&&q.hp<=0&&q.minion&&now()-q.dead>2);
 if(!e){try{e=l2AddHorde(kind)}catch(err){console.warn('minion',err);return}e.minion=true}
 // their health follows your blaster, not World 2's late-game horde (the owner: shots barely dented them): about 5-9 plain melons each, a charged one nearly clears a pack
 {const bh=(kind==='toast'?55:kind==='zombie'?95:kind==='doubloon'?85:80)*(.85+Math.random()*.3);e.mhp=Math.round(bh*DPW()*(B.phase>=3?1.2:1)*(MP.on?1.3:1))}
 e.hp=e.mhp;e.dead=-9;e.x=e.hx=x;e.z=e.hz=z;e.state='chase';if(e.g){e.g.rotation.x=0;e.g.position.set(x,0,z);e.g.visible=true}
 if(fa!==undefined){e.a=fa;if(e.g)e.g.rotation.y=fa;if(kind==='doubloon'){const t=now(),M=AB.R-14;let x1=x+Math.sin(fa)*9,z1=z+Math.cos(fa)*9;const rr=Math.hypot(x1,z1);if(rr>M){x1*=M/rr;z1*=M/rr}e.block=t;e.swing=-9;e.lp={x0:x,z0:z,x1,z1,hit:1}}}}

// his minions on the move (the owner: they bunched up, all shot from one spot and got stuck): each has its own side of you and its own
// range — shooters anywhere from close to far, brawlers flanking — they keep apart from each other, and one that stops making headway picks a new way round
(function(){const base=hordeTick;
 hordeTick=function(e,t,dt){if(!(window.W3&&W3.on&&e.minion&&!MP.client&&e.hp>0))return base(e,t,dt);return w3MinionTick(e,t,dt,base)}})();
function w3MinionTick(e,t,dt,base){const tp=mpTarget(e.x,e.z);if(!tp||tp.dead)return base(e,t,dt);
 if(e.slotA===undefined){e.slotA=Math.random()*6.283;e.drift=(Math.random()<.5?-1:1)*(.05+Math.random()*.12);
  if(e.kind==='toast'){e.rng=12+Math.random()*34;e.reach=e.rng+10}else e.rng=0;e.prog={x:e.x,z:e.z,t}}
 e.slotA+=e.drift*dt;
 // where I want to be: on my side of the target, at my range (brawlers come round to their side first, then close in)
 const dx0=tp.x-e.x,dz0=tp.z-e.z,d0=Math.hypot(dx0,dz0);let r=e.rng;if(!r)r=d0>16?9:1.6;
 let gx=tp.x+Math.sin(e.slotA)*r,gz=tp.z+Math.cos(e.slotA)*r;const M=AB.R-16,gr=Math.hypot(gx,gz);if(gr>M){gx*=M/gr;gz*=M/gr}
 let vx=gx-e.x,vz=gz-e.z;const gd=Math.hypot(vx,vz);
 // keep apart from the others
 let sx=0,sz=0;for(const o of enemies){if(o===e||!o.kind||o.hp<=0)continue;const ax=e.x-o.x,az=e.z-o.z,q=ax*ax+az*az;if(q<36&&q>1e-4){const L=Math.sqrt(q),k=(6-L)/6;sx+=ax/L*k;sz+=az/L*k}}
 // not getting anywhere: go round another way
 if(t-e.prog.t>1.6){const moved=Math.hypot(e.x-e.prog.x,e.z-e.prog.z);if(gd>4&&moved<1.2){e.slotA+=(Math.random()<.5?-1:1)*(1+Math.random()*1.5);e.kick={a:Math.random()*6.283,t}}e.prog={x:e.x,z:e.z,t}}
 let mvx=0,mvz=0;if(gd>1.2){mvx=vx/gd;mvz=vz/gd}mvx+=sx*1.4;mvz+=sz*1.4;if(e.kick&&t-e.kick.t<.7){mvx+=Math.sin(e.kick.a)*.9;mvz+=Math.cos(e.kick.a)*.9}
 const ml=Math.hypot(mvx,mvz);let walking=false;
 if(ml>.15){const spd=e.spd*(gd>30?1.15:1)*Math.min(1,ml);let nx=e.x+mvx/ml*spd*dt,nz=e.z+mvz/ml*spd*dt;const nr=Math.hypot(nx,nz);if(nr>AB.R-12){nx*=(AB.R-12)/nr;nz*=(AB.R-12)/nr}
  if(typeof inBraz==='function'&&inBraz(nx,nz,3)){nx=e.x;nz=e.z;e.slotA+=.8*dt}
  if(nx!==e.x||nz!==e.z){e.x=nx;e.z=nz;walking=true}}
 // the hit or the shot (the base tick does it, with the real target), but its own walking is off: move nothing, then restore
 const sp=e.spd;e.spd=0;const keep=e.keep;if(e.kind==='toast')e.keep=0;e.w3walk=walking;try{base(e,t,dt)}finally{e.spd=sp;e.w3walk=false;if(keep!==undefined)e.keep=keep}
 e.a=Math.atan2(dx0,dz0);if(e.g)e.g.rotation.y=e.a;e.mvK=walking;
 // the walk cycle (the base tick played idle)
 if(walking){const adt=Math.min(dt,.1);try{if(e.kind==='zombie')zombieAnim(e,t,adt,true);else if(e.kind==='toast')e.T.anim(t,'run',e.spd);else if(e.kind==='redcap')rcAnim(e,t,adt,true,true);else if(e.B){const ts=HZ.tikiSt||(HZ.tikiSt={alert:1,look:null,vel:0});ts.vel=e.spd;e.B.update(t,adt,ts)}}catch(err){}}}
// 6. DIMENSIONAL CHARGE — he sinks into a rift under his feet and bursts out of the floor at a marked spot near one of you
MXD.charge={dur:3.6,cd:14,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};let a=Math.random()*6.28,d=9+Math.random()*7,x=0,z=0;for(let j=0;j<12;j++){x=p.x+Math.cos(a)*d;z=p.z+Math.sin(a)*d;const rr=Math.hypot(x,z),mx=AB.R-28;if(rr>mx){x*=mx/rr;z*=mx/rr}if(!inBraz(x,z,14))break;a+=.52}
  return {x0:r1(B.px),z0:r1(B.pz),x:r1(x),z:r1(z)}},
 build(m){const P=m.P;m.r0=new THREE.Mesh(new THREE.CircleGeometry(16,40),riftDiscMat());onFloor(m.r0,.32);m.r0.position.x=P.x0;m.r0.position.z=P.z0;m.r0.layers.set(1);fx(m,m.r0);
  m.r1=new THREE.Mesh(new THREE.CircleGeometry(16,40),riftDiscMat());onFloor(m.r1,.32);m.r1.position.x=P.x;m.r1.position.z=P.z;m.r1.scale.setScalar(.01);m.r1.layers.set(1);fx(m,m.r1);
  m.tl=teleCircle(m,P.x,P.z,28);abyssSfx('thunder',.45,0);abyssSfx('charge',.4,.2,1.8);if(!MP.client){B.st='mech';tyPlay('Idle_2',.2,1)}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);const P=m.P;[m.r0,m.r1].forEach(o=>o.material.uniforms.uT.value=t);
  m.r0.scale.setScalar(Math.max(.01,sstep(0,.4,k)*(1-sstep(1.1,1.6,k))));m.r1.scale.setScalar(Math.max(.01,sstep(.4,.9,k)*(1-sstep(2.6,3.4,k))));
  teleSet(m.tl,(k-.3)/1.9,t);if(k>.3&&k<2.2)mxWarned(m,'c',meIn.circle(P.x,P.z,28));if(k<1.1&&frame%2===0){FXK.dust(P.x0,0,P.z0,2,12);FXK.embers(P.x0,0,P.z0,1,12,[.8,.45,1,1])}if(k>.4&&k<2.2&&frame%3===0)FXK.embers(P.x,0,P.z,2,16,[.85,.5,1,1]);
  if(!MP.client){if(k<1.0)B.y=-sstep(.15,1.0,k)*60;else if(k<2.2){B.y=-60;B.px=P.x;B.pz=P.z;const L=players(),p=L[0];if(p)B.a=Math.atan2(p.x-P.x,p.z-P.z)}else B.y=Math.min(0,-60+(k-2.2)*260)}
  if(k>=2.2&&!m.burst){m.burst=true;m.tl.visible=false;shake=Math.max(shake,2.6);AB.flash=.7;abyssSfx('boom',1,0);abyssSfx('whoosh',.9,0);abyssSfx('roar',.4,.1);abyssSfx('thunder',.5,.1);flare(m,P.x,6,P.z,0xc070ff,10,60,.7);debris(m,P.x,P.z,12,1.1);
   fxImpact(P.x,P.z,2,0xc070ff);FXK.fire(P.x,0,P.z,14,36,12);FXK.dust(P.x,0,P.z,20,30);B.waves.push(waveMake(P.x,P.z,t));W3.pillarHit(P.x,P.z,90,1.2);W3.kick(4);if(!MP.client&&B.st==='mech')tyPlay('Attack_3',.05,1.2,1.25);/* (only while the charge still has him: it once cut into a swing and froze him) */
   if(meIn.circle(P.x,P.z,28))mxHit(m,'c',34);else mxDodge(m,'c')}},
 end(m){if(!MP.client){B.y=0;if(B.st==='mech')B.st='idle'}}};

// 7. GRAVITY COLLAPSE — a black star forms at a marked point and drags everyone toward it; run against the pull, then it bursts
MXD.gravity={dur:5.4,cd:22,blocking:false,
 start(){const L=players();let cx=0,cz=0;L.forEach(p=>{cx+=p.x;cz+=p.z});if(L.length){cx/=L.length;cz/=L.length}const a=Math.random()*6.28,d=8+Math.random()*10;return {x:r1(cx+Math.cos(a)*d),z:r1(cz+Math.sin(a)*d)}},
 build(m){const P=m.P;m.tl=teleCircle(m,P.x,P.z,32);const core=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0x050008}));core.position.set(P.x,6,P.z);core.layers.set(1);fx(m,core);m.core=core;
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.6),diskMat());halo.position.copy(core.position);halo.layers.set(1);fx(m,halo);m.halo=halo;
  m.rings=[0,1,2].map(i=>{const o=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),glowMat(0x9a50ff,.6));onFloor(o,.3);o.position.x=P.x;o.position.z=P.z;o.layers.set(1);fx(m,o);return o});
  bossYell('GRAVITY COLLAPSE','It is pulling you in. Run against it!');abyssSfx('thunder',.45,0);abyssSfx('drone',.9,.2);if(!MP.client){B.mxArms=1}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);const P=m.P;if(k<1)poseEase('arms',sstep(0,1,k)*.6,dt,6);else poseEase('arms',0,dt,3);if(!MP.client&&k>1&&B.mxArms)B.mxArms=0;
  const on=k>.8&&k<4.2;m.core.scale.setScalar(Math.max(.01,sstep(.2,4.2,k)*6*(k<4.2?1:0)));m.halo.lookAt(cam.position);m.halo.scale.setScalar(m.core.scale.x*1.05+Math.sin(t*12)*.08);m.halo.material.uniforms.uT.value=t;m.halo.visible=k<4.2;
  m.rings.forEach((o,i)=>{const f=((t*.6+i/3)%1);o.scale.setScalar(Math.max(.5,90*(1-f)));o.material.opacity=on?.5*f:0});
  teleSet(m.tl,(k-.8)/3.4,t);if(on&&frame%2===0)for(let i=0;i<2;i++){const a=Math.random()*6.28,d=rnd(30,80),px=P.x+Math.cos(a)*d,pz=P.z+Math.sin(a)*d;fxP({x:px,y:rnd(1,10),z:pz,vx:(P.x-px)*.9-Math.sin(a)*22,vy:rnd(0,4),vz:(P.z-pz)*.9+Math.cos(a)*22,life:1.1,s0:.9,s1:.2,c0:[.8,.6,1,1],c1:[.5,.3,1,0],kind:2,stretch:1.2})}
  // the pull: my hero drifts toward the centre (slower than you can run)
  if(on&&!meDead()){const dx=P.x-heroPos.x,dz=P.z-heroPos.z,d=Math.hypot(dx,dz);if(d>1&&d<110){const s=6.2*(1-d/130)*dt;heroPos.x+=dx/d*s;heroPos.z+=dz/d*s}mxWarned(m,'g',d<32)}
  if(k>=4.2&&!m.burst){m.burst=true;m.tl.visible=false;shake=Math.max(shake,2.2);AB.flash=.6;fxImpact(P.x,P.z,1.5,0xd0b0ff);W3.pillarHit(P.x,P.z,75,.9);W3.kick(2.5);abyssSfx('boom',.9,0);flare(m,P.x,6,P.z,0xe0c0ff,8,70,.7);debris(m,P.x,P.z,10,1);B.waves.push(waveMake(P.x,P.z,t));
   const d=Math.hypot(heroPos.x-P.x,heroPos.z-P.z);if(d<32){if(mxHit(m,'g',32)){const s=14/Math.max(1,d);heroPos.x+=(heroPos.x-P.x)*s;heroPos.z+=(heroPos.z-P.z)*s}}else mxDodge(m,'g')}},
 end(m){TY.pose.arms=0}};

// 8. TYRANT'S WRATH — the whole arena turns against you; only the golden circles are safe when he unleashes it
MXD.wrath={dur:9.2,cd:40,blocking:true,
 start(o){const L=players(),Z=[];const ok=(x,z)=>Math.hypot(x,z)<AB.R-22&&Math.hypot(x-B.px,z-B.pz)>38&&!inBraz(x,z,16)&&Z.every(q=>Math.hypot(q[0]-x,q[1]-z)>46);
  L.forEach(p=>{for(let i=0;i<30;i++){const a=Math.random()*6.28,d=24+Math.random()*26,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(ok(x,z)){Z.push([r1(x),r1(z)]);break}}});
  for(let n=0;n<60&&Z.length<3;n++){const a=Math.random()*6.28,d=40+Math.random()*(AB.R-70),x=Math.cos(a)*d,z=Math.sin(a)*d;if(ok(x,z))Z.push([r1(x),r1(z)])}
  // never fewer than one safe circle per player (fall back to a spot beside each of them)
  L.forEach((p,i)=>{if(!Z.some(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<60)){let a=Math.random()*6.28;for(let j=0;j<12&&inBraz(p.x+Math.cos(a)*30,p.z+Math.sin(a)*30,16);j++)a+=.52;const x=clampN(p.x+Math.cos(a)*30,-AB.R+30,AB.R-30),z=clampN(p.z+Math.sin(a)*30,-AB.R+30,AB.R-30);Z.push([r1(x),r1(z)])}});
  const P={Z};
  // the combined form: rocks rain on the open floor (never on a safe circle, never in the last second before the blast)
  if(o&&o.combo){const T=[];P.combo=1;for(let n=0;n<80&&T.length<14;n++){const p=L.length&&n%2===0?L[n%L.length]:{x:0,z:0},a=Math.random()*6.28,d=n%2===0?8+Math.random()*30:Math.random()*(AB.R-30);
    const x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(Math.hypot(x,z)>AB.R-16)continue;if(Z.some(q=>Math.hypot(q[0]-x,q[1]-z)<13+11+3))continue;T.push([r1(x),r1(z),r2(2.6+T.length*.27)])}P.T=T}
  return P},
 build(m){m.zs=m.P.Z.map(q=>{const g=new THREE.Group();g.position.set(q[0],0,q[1]);const disc=new THREE.Mesh(new THREE.CircleGeometry(13,48),glowMat(0xffe7a0,.45));onFloor(disc,.35);g.add(disc);
   const ring=new THREE.Mesh(new THREE.RingGeometry(12.4,13.4,64),glowMat(0xfff4d0,.95));onFloor(ring,.36);g.add(ring);
   const pil=new THREE.Mesh(new THREE.CylinderGeometry(12.6,12.6,110,40,1,true),sheetMat(0xffd890,.42,1.4));pil.position.y=55;g.add(pil);g.userData.pil=pil;g.scale.setScalar(.01);g.traverse(o=>o.layers.set(1));fx(m,g);return g});
  MX.list.forEach(o=>{if(o.kind==='vents'&&!o.done)mxEnd(o)});   // the floor calms so the light reads clearly
  m.cd=document.createElement('div');m.cd.style.cssText='position:fixed;left:0;right:0;top:30%;text-align:center;z-index:71;pointer-events:none;font:900 clamp(60px,12vw,140px) Bangers,Impact,sans-serif;color:#ffd27a;text-shadow:0 0 30px #ff3a0a,0 6px 0 #000;opacity:0;transition:opacity .2s';document.body.appendChild(m.cd);m.fx.push({parent:{remove:()=>m.cd.remove()}});
  if(m.P.combo)bossYell('THE END OF EVERYTHING','Reach the light — and stay off the burning circles!');else bossYell("TYRANT'S WRATH",'REACH THE LIGHT!');abyssSfx('thunder',.8,0);abyssSfx('boom',.6,.2);if(!MP.client){B.st='mech';B.mxArms=1;tyPlay('Idle_2',.3,1)}},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);const T=6.8;
  poseEase('arms',k<T?sstep(0,1,k):0,dt,k<T?5:2);runeTint(0xff2a10,sstep(0,1,k)*(1-sstep(T+.6,T+2,k)));skyDark(.5*sstep(0,1,k)*(1-sstep(T+.5,T+2.2,k)));
  m.zs.forEach((g,i)=>{g.scale.setScalar(Math.max(.01,sstep(.6,1.2,k)*(1-sstep(T+.4,T+1.2,k))));g.children[1].material.opacity=.7+.3*Math.sin(t*10+i);if(g.userData.pil)g.userData.pil.material.uniforms.uT.value=t});
  if(k>.8&&k<T&&frame%3===0)m.P.Z.forEach(q=>FXK.embers(q[0],0,q[1],1,12,[1,.85,.45,1]));
  const safe=m.P.Z.some(q=>Math.hypot(heroPos.x-q[0],heroPos.z-q[1])<13);
  if(!m.snd&&k>.6&&k<T-1){m.snd=sfxTone('sawtooth',70,420,T-k,.05,900);abyssSfx('charge',.55,0,T-k);abyssSfx('roar',.5,.2)}
  if(m.P.T)rocksTick(m,m.P.T,k,t,dt,20);
  if(k>.8&&k<T){const n=Math.ceil(T-k);if(m.cd.textContent!==String(n))m.cd.textContent=String(n);m.cd.style.opacity=1;mxWarned(m,'w',!safe)}else m.cd.style.opacity=0;
  if(k>=T&&!m.blast){m.blast=true;shake=Math.max(shake,3);AB.flash=1;W3.pillarHit(0,0,400,1.4);W3.kick(5);abyssSfx('boom',1,0);abyssSfx('thunder',.9,.1);fade(.55,.08,'#ffd0a0');setTimeout(()=>fade(0,.6),120);
   for(let i=0;i<14;i++){const a=Math.random()*6.28,d=20+Math.random()*130,x=Math.cos(a)*d,z=Math.sin(a)*d;if(m.P.Z.some(q=>Math.hypot(x-q[0],z-q[1])<16))continue;FXK.fire(x,0,z,6,30,12);FXK.sparks(x,1,z,5,36);if(i%3===0){flare(m,x,5,z,0xff5a1a,8,40,.8);debris(m,x,z,3,1)}}fxLight(0,30,0,0xff6a2a,8,420,.8);fxRing(B.px,B.pz,170,0xff8a3a,1.1);B.waves.push(waveMake(B.px,B.pz,t));
   if(!safe)mxHit(m,'w',Math.round(maxHP()*.6),true);else mxDodge(m,'w')}   // a fixed share of your health on every difficulty: caught twice without healing is death
  if(!MP.client&&k>T+.5&&B.mxArms){B.mxArms=0;if(B.st==='mech')B.st='idle'}},
 end(m){TY.pose.arms=0;runeTint(0xff2a10,0);skyDark(0);if(m.cd)m.cd.remove();if(m.snd)m.snd.stop();if(!MP.client&&B.st==='mech')B.st='idle'}};

// 9. MOLTEN VENTS (phases 2 and 3, the arena itself) — spots on the floor glow orange, then lava bursts up out of them
MXD.vents={dur:4.2,cd:0,blocking:false,
 start(){const L=players(),V=[];const n=B.phase>=3?4:3;for(let i=0;i<n;i++){const p=L.length?L[i%L.length]:{x:0,z:0};let x,z,ok=false;for(let j=0;j<20&&!ok;j++){const a=Math.random()*6.28,d=10+Math.random()*40;x=p.x+Math.cos(a)*d;z=p.z+Math.sin(a)*d;ok=Math.hypot(x,z)<AB.R-16&&!inBraz(x,z,10)&&V.every(q=>Math.hypot(q[0]-x,q[1]-z)>20)}if(ok)V.push([r1(x),r1(z)])}return {V}},
 build(m){m.vs=m.P.V.map(q=>{const tl=teleCircle(m,q[0],q[1],9);const col=new THREE.Mesh(new THREE.CylinderGeometry(4.5,7,1,20,1,true),glowMat(0xff6a1a,.85));col.geometry.translate(0,.5,0);col.position.set(q[0],0,q[1]);col.scale.y=.01;col.visible=false;col.layers.set(1);fx(m,col);return {q,tl,col}})},
 tick(m,k,t,dt){flaresTick(m);debrisTick(m,dt);m.vs.forEach((v,i)=>{const[x,z]=v.q;
   if(k<2.2){teleSet(v.tl,k/2.2,t);mxWarned(m,'v'+i,meIn.circle(x,z,9));if(frame%3===i%3)FXK.embers(x,0,z,1,7)}
   else if(!v.out){v.out=true;v.tl.visible=false;v.col.visible=true;abyssSfx('boom',.35,0);flare(m,x,3,z,0xff7a2a,4,22,.5);debris(m,x,z,3,.5);fxLight(x,8,z,0xff7a2a,4,100,.7);FXK.sparks(x,1,z,10,40);if(meIn.circle(x,z,9))mxHit(m,'v'+i,18);else mxDodge(m,'v'+i)}
   if(v.out){const kk=k-2.2;v.col.scale.y=Math.max(.01,Math.sin(Math.min(1,kk/1.4)*Math.PI)*34);v.col.material.opacity=.85*(1-Math.min(1,kk/1.8));if(kk<1.2){for(let j=0;j<2;j++)fxP({x:x+rnd(-3,3),y:1,z:z+rnd(-3,3),vx:rnd(-3,3),vy:rnd(30,52),vz:rnd(-3,3),life:rnd(.5,.9),s0:6,s1:13,c0:[1,.62,.22,1],c1:[.8,.1,.02,0],kind:1,drag:1.2,grav:10});if(frame%5===0)FXK.smoke(x,20,z,1,12)}}})}};
// his voice (the owner's clips): 'KNEEL BEFORE THE ABYSS.' and 'YOU DARE?!'
const VOX_URI={breaker:'data:audio/mpeg;base64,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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5LEOQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5LEOQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5LEOQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5DEOYPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5LEOQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+5LEOQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uSxDkDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7ksQ5A8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=',kneel:'data:audio/mpeg;base64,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pycquJAAwjzN4dg+325YuYbile/L+/vsap32eOGmFxV/bDlRa/bm605PxiIwxTwXR8gW/jjjZ///////////////////v/+Wff/////////////+f/6uAADMAAANwAEGiRwQYcQDGXqgyBl31Zpe0Ku8ClbyW5T9l4hodiDHYNBBuHkpJQD0D4IxZUtg8cegbkAan31nYLUp/thuxevqK/74ekilJ5Zt1//8TD9/EuqPbENiXHT5INST2081JsRX//////Dquv/7q//+Hfaxuo0J3jBWAAQrAAAjYAAgLjE4IyA+OFYgsJITHdauozrWI65VJ1qaKj8qZ6h52HAh7SnD+KwAHnkUCtZ1hzgsRZLwMVJPQ2/+YVpW16u90e/tD7ij35///aY0/f/7csT/ACVmFTM5zQAB96xpd7awATZWp3R4TJGSBIRUYcIYNgqWKsa8f///7wt91ZDP7wrY4OmXAAqyAAAxsAoUSF5jLDTIfwALZezd2m0xlEJjdO7Erk8c7cxhv4k0hansQbglKhPafI4xOT/DwuI7qgwgWfH//vYQuseP/mP87e9ghEW/qfM2S0xXernt2FYRAgQCgZB2IhMcLWLHvr//HGUucIe+qoaOWoSBbl4ABaYAAdgA6NGIII0cGURxg4s/UCs0dS28jSJDBdDEoch3KpQUlK0VStdzBqCYQrIhJPtr9epKJeagy4TIIiRwmfvchERmTozuv2ZB48BxN0adyPbVP8fVaMk1Q8VCcEsKh+LDkU5j0m+L///+0Ms+GU9q/CxgToJgBf6EAAYoABkRsIJkSB1Zpji8//twxL0ADwUzS629B8Hapao1ox7YBqlV6zNtakAQxBj88oIljZgCVQU6DNGowIw9S9Osv8pzLpm9yditSWTnaSkogMWOBv6SBjo1SKv/XQIIF2b2WT/n7nOVQh8qqUVA3w6UMHaxZgkALPipMHhpo/h/4qNNodUAAOsAACIgAmIm5sA6bCunbLZmYwX0BwM8yzoq8jyKwz0QiUQj2pdBUia8youEXeaiWWYuiMYSJJufG43firNYTRSyPUEPSgnjeVtWn+iYVMcsc5qnz3EfMvNzc+kuarT8y3rbH/NPl7DQsZEwcorH8hiQET46FB3EY1J5OJT1DA5Uf//85whS01O0o1q/3Ec/3d/VHohDxVr6UkAHcADAAAsWbE/GQlJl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maeheKIhcwQfIi2RRZ3F0AEJglgfA+iOwbmbQkCAWNDgQB0QxWB8R05IJ4lpz+E8KhMJCPCQSCY4hiWWzTl4lm6tMVDw7cWHnTe9//3u7csmDlwQBCEGIIdd86LucY6IxoVEZdnmY56ewQQ06DGzGuEIQyzyacfSd60YsAZVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAsBKZymign0iELCL+sgbM/TSXll3BCO1A4gChSiHIAYDyo5JROuSRJPYBCBsephCBsOz44giB0+1aYiS//twxOkAEaVJKU0wz0pkqN9BthoxTT2h0Yk0946EoSlWnRkZRmgEAosRIotVVv/aq1zSJLTSJEjhxJHKrXmceZmZ9EpztVVWtVa5qPqZz1VHEp7HEiVbJxJLQUVBNClMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7csSwA9C5OvYMMM3IAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',dare:'data:audio/mpeg;base64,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2pma/97/f//3rFrc+zCG140rhvtL4AnYtOy2mbjnY/9a/X///GnBZnJ34kE1Ln9n4btwze98aNrsklU3KMJdQRmmpZTQb3////+v//+r8Bw3h/e//f//5z///////idO7tbKrcrV6Tlq9S1rtWkp6kxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqokIttw4kSsiEoscRAJHCQCSLImokmFNqz/+3LE6gARVa03FZWAC/6+5SM3kADMagKwUQYUagKwjf/+gqIKipTQp4v//4RwKSGBWIqEK/+sguQ2K2aFPjDeioWRwKwM//+KbCbNBchuI3/9oKSgsLI4FcEgvnai1UxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7cMSeg8wkVsx8YYAIAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU='};const VOXB={},VOXP={};
function voxLoad(k){if(VOXB[k]||VOXP[k])return VOXP[k];try{const ac=audioCtx();if(!ac)return null;VOXP[k]=fetch(VOX_URI[k]).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>ac.decodeAudioData(a,ok,no))).then(x=>{VOXB[k]=x;return x}).catch(e=>{VOXP[k]=null;console.warn('boss voice',k,e)})}catch(e){}return VOXP[k]}
W3._vox=()=>Object.keys(VOXB);W3._voxLoad=voxLoad;
function tauntYell(who,roar){const x=TAUNTS[(Math.random()*TAUNTS.length)|0];if(/^KNEEL/.test(x))bossVoice('kneel');bossYell(x,who);B.yN=(B.yN|0)+1;B.yK=TAUNTS.indexOf(x);B.yR=roar?1:0}
// a line every screen shows (the host's floating words reach the others through the page's effect channel)
function ftw(x,y,z,txt,col,size){if(typeof ftW==='function')ftW(x,y,z,txt,col,size);else floatText(x,y,z,txt,col,size)}
// his words reach every screen (the host decides them; the snapshot carries which): -1 YOU DARE?!, -2 NOT. YET., else a taunt
function yellApply(y){if(!Array.isArray(y)){if(B.ySeen===undefined)B.ySeen=0;return}if(B.ySeen===undefined){B.ySeen=y[0];return}if(y[0]<=B.ySeen)return;B.ySeen=y[0];const k=y[1],W='— NAGROCK, THE NAG DESTROYER';
 if(k===-1){bossVoice('dare');bossYell('YOU DARE?!',W)}else if(k===-2)bossYell('NOT. YET.',W);else if(TAUNTS[k]){if(/^KNEEL/.test(TAUNTS[k]))bossVoice('kneel');bossYell(TAUNTS[k],W);if(y[2])abyssSfx('roar',.4,.1)}}
function bossVoice(k){(W3._vlog||(W3._vlog=[])).push(k);if(W3._vlog.length>20)W3._vlog.shift();try{const ac=audioCtx();if(!ac)return;const go=x=>{if(!x)return;const s=ac.createBufferSource();s.buffer=x;const g=ac.createGain();g.gain.value=1.1;s.connect(g);g.connect(ac.destination);s.start()};if(VOXB[k])go(VOXB[k]);else{const p=voxLoad(k);if(p)p.then(go)}}catch(e){}}

// ---------------------------------------------------------------- THE ABYSSAL TYRANT: the fight
// The host runs his mind; everyone else plays back what the host's snapshot says (position, clip, clip time, attack, powers, phase).
// Every player is hurt by what they see on their own screen: each machine checks its own hero against the shapes it draws.
const CLIPN=['Idle_1','Idle_2','Walk','Turn_left','Turn_right','Attack_1','Attack_2','Attack_3','Attack_4','Attack_5','Hurt_1','Hurt_2','Hurt_3','Die'];
const ATK={
 cleave:{clip:'Attack_1',hit:.91,shape:'sector',r:50,half:.66,off:.22,turn:-.61,dmg:22,cd:0,min:0,max:46},
 spin:{clip:'Attack_2',hit:1.0,shape:'sector',r:54,inner:20,half:.85,off:0,turn:.28,dmg:20,cd:7,min:16,max:48},
 exec:{clip:'Attack_3',hit:1.3,shape:'circle',r:13,dist:24,turn:-2.43,dmg:28,cd:5,min:10,max:38,wave:true,open:1.7},
 impale:{clip:'Attack_4',hit:1.05,shape:'sector',r:50,inner:18,half:.68,off:0,turn:.75,dmg:30,cd:4,min:20,max:48},
 leap:{clip:'Attack_5',hit:2.09,shape:'circle',r:28,dmg:34,cd:10,min:44,max:150,wave:true,open:2}};
const ATKN=Object.keys(ATK);
const TAUNTS=['KNEEL BEFORE THE ABYSS.','YOUR WORLD IS ASH.','I HAVE DEVOURED STARS.','RUN, LITTLE SPARK.','THE VOID REMEMBERS YOUR NAME.','THIS REALM WAS BUILT ON BONES LIKE YOURS.','CRAWL.'];
// the three phases: health where each begins, what he may use, how hard he pushes
const PHASES={1:{name:'THE AWAKENING',melee:1,mech:['stomp','charge'],pMech:.3,ts:1.05,dmg:1,gap:[.9,1.6]},
 2:{name:'WORLD BREAKER',from:.65,mech:['stomp','charge','riftslam','meteors','gravity','summon'],pMech:.48,ts:1.197,dmg:1.15,gap:[.6,1.2]},
 3:{name:'THE END OF EVERYTHING',from:.30,mech:['stomp','charge','riftslam','meteors','gravity','summon','beam','wrath'],pMech:.58,ts:1.344,dmg:1.3,gap:[.35,.85]}};
const BREAK_AT=.06;   // at critical health he drops to a knee: everyone's damage counts triple for a few seconds
const B={};W3.B=B;
function placeTyrantHidden(){}
function tyHPmax(){const n=1+(MP.on?Object.keys(MP.players||{}).length:0);return Math.round(5940*1.3*(L2_DIFF[L2.diff]?L2_DIFF[L2.diff].hp:1)*n)}   // (the owner: two players, twice his health; Oct 20 20:43: +30%)
const STAG_BASE=1/1.3;   // the stagger still comes from the same amount of damage as before the +30% (the owner wanted him easy to stagger)
function tySpawn(){mxClear();if(W3.envReset)W3.envReset();Object.assign(B,{ty:true,lava:false,g:TY.g,px:0,pz:0,x:0,z:0,a:Math.PI,y:420,hp:tyHPmax(),maxHp:0,R:12,AY:22,HY:20,HH:22,CY:22,st:'fall',stT:now(),atk:null,phase:1,stag:0,stagT:-9,openT:-9,tgt:null,tgtT:0,threat:{},cds:{},nextAtk:now()+3,tauntT:now()+20,dead:-9,flash:-9,meteors:[],waves:[],barT:now()+10,vy:0,landed:false,yelled:false,
  trans:null,inv:false,breaks:0,brk:null,mxNext:now()+8,lastMx:'',won:false,sunk:false,an:0,wrathN:0,comboAt:0,fightSeen:false});
 B.maxHp=B.hp;const g=TY.g;g.position.set(0,B.y,0);g.rotation.y=B.a;g.scale.setScalar(TY.SC);if(g.parent!==world)world.add(g);g.visible=true;tyPlay('Idle_2',0,1);boss=B;
 const bar=$('bossbar');if(bar){bar.style.display='block';const n=$('bossn');if(n)n.textContent='NAGROCK · THE NAG DESTROYER';const f=$('bossf');if(f)f.style.width='100%';bossNotches()}}
// the health bar shows where the next phases begin
function bossNotches(){const bg=$('bossbg');if(!bg||bg.querySelector('.w3n'))return;bg.style.position='relative';[.65,.30,BREAK_AT].forEach((v,i)=>{const n=document.createElement('i');n.className='w3n';n.style.cssText='position:absolute;top:-3px;bottom:-3px;width:3px;left:'+(v*100)+'%;background:'+(i<2?'#ffe8a0':'#7affc0')+';box-shadow:0 0 6px #000;border-radius:2px;pointer-events:none';bg.appendChild(n)})}
// ---- telegraphs: glowing red shapes on the floor that fill up until the blow lands
function teleGeo(A,k){if(A.shape==='circle'){const g=new THREE.CircleGeometry(A.r,48);if(A.dist)g.translate(0,A.dist,0);return g}if(A.shape==='ring')return new THREE.RingGeometry(A.inner,A.r,64,1);if(A.shape==='sector'){return A.inner?new THREE.RingGeometry(A.inner,A.r,40,1,Math.PI/2-A.half,A.half*2):new THREE.CircleGeometry(A.r,40,Math.PI/2-A.half,A.half*2)}
 const l0=A.l0||0,g=new THREE.PlaneGeometry(A.w,A.len-l0,1,1);g.translate(0,l0+(A.len-l0)/2,0);return g}
function teleMake(A,x,z,a){const m=new THREE.Mesh(teleGeo(A),teleMat(A.shape==='line'?1:0,(A.shape==='ring'||A.shape==='sector')&&A.inner?A.inner/A.r:0));if(A.shape==='circle'&&A.dist)m.material.uniforms.uS.value=0;if(A.shape==='sector'){m.material.uniforms.uA0.value=Math.PI/2-A.half;m.material.uniforms.uA1.value=Math.PI/2+A.half}m.rotation.x=-Math.PI/2;m.position.set(x,.2,z);m.rotation.z=a+(A.off||0)+Math.PI;   // shapes point along +Y before lying flat, which then points to -z: a half turn more faces them along a (they were drawn behind him)
 m.layers.set(1);world.add(m);return m}
// local frame of an attack: origin + facing
function inShape(A,ox,oz,a,px,pz){a+=A.off||0;if(A.shape==='circle'&&A.dist){ox+=Math.sin(a)*A.dist;oz+=Math.cos(a)*A.dist}const dx=px-ox,dz=pz-oz,fx=Math.sin(a),fz=Math.cos(a);const along=dx*fx+dz*fz,side=dx*fz-dz*fx,d=Math.hypot(dx,dz);
 if(A.shape==='circle')return d<A.r;if(A.shape==='ring')return d<A.r&&d>A.inner;if(A.shape==='sector')return d<A.r&&d>(A.inner||0)&&Math.abs(Math.atan2(side,along))<A.half;return along>(A.l0||0)&&along<A.len&&Math.abs(side)<A.w/2}
// the middle of a blow's area (for the impact, the shockwave)
function atkCenter(A,ox,oz,a){a+=A.off||0;const r=A.shape==='circle'?(A.dist||0):A.shape==='line'?((A.l0||0)+A.len)*.55:A.shape==='sector'?((A.inner||0)+A.r)*.5:0;return [ox+Math.sin(a)*r,oz+Math.cos(a)*r]}
function players(){const L=[];if(!MP_LOCAL.dead)L.push(MP_LOCAL);if(MP.on&&MP.host)for(const id in MP.players){const p=MP.players[id];if(p.st&&!p.st.dead)L.push(p.st)}return L}
// my hero only: the same rule on every screen
function selfShape(A,ox,oz,a,dmg){if(deadT>0)return false;if(inShape(A,ox,oz,a,heroPos.x,heroPos.z)){MX.stats.hits++;hurtPlayer(Math.round(dmg));return true}return false}
function dmgMul(){return .9*(L2.dmgIn||1)*(PHASES[B.phase]?PHASES[B.phase].dmg:1)}
function tsMul(){return (PHASES[B.phase]?PHASES[B.phase].ts:1)*1.07}   // 7% faster in everything: walk, turns, swings, powers (the owner, Oct 20 20:43)
// ---- a shockwave ring rolling out from a slam: jump it
function waveMake(x,z,t){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.55,6,64),new THREE.MeshBasicMaterial({color:0xff6a2a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.set(x,1.2,z);m.layers.set(1);world.add(m);return {m,x,z,t,hit:false}}
function wavesTick(t){B.waves=B.waves.filter(w=>{const k=t-w.t,r=6+k*40;w.m.scale.set(r,r,Math.max(1,3-k));w.m.material.opacity=Math.max(0,1-k/2.8);
 if(!w.hit&&deadT<=0){const d=Math.hypot(heroPos.x-w.x,heroPos.z-w.z);if(Math.abs(d-r)<3.2&&!heroAir()){w.hit=true;hurtPlayer(Math.round(12*dmgMul()))}}
 if(k>2.8){world.remove(w.m);w.m.geometry.dispose();return false}return true})}
// ---- the brain
// his attention is shared out evenly (the owner: "my partner is not even getting attacked"): a target for 7-10 s, then whoever he has
// given the least time to. A friend's place is looked up fresh every frame (their state object is replaced with every update).
function pickTarget(t){const L=players();if(!L.length)return null;B.att=B.att||{};const dt=Math.min(.1,Math.max(0,t-(B.attT===undefined?t:B.attT)));B.attT=t;
 const idOf=p=>p===MP_LOCAL?'me':p.peer;const cur=L.find(p=>idOf(p)===B.tgtId);if(cur)B.att[B.tgtId]=(B.att[B.tgtId]||0)+dt;
 if(cur&&t<B.tgtT){B.tgt=cur;return cur}
 let best=null,ba=1e18,bd=1e9;for(const p of L){const a=B.att[idOf(p)]||0,d=Math.hypot(p.x-B.px,p.z-B.pz);if(a<ba-.5||(Math.abs(a-ba)<=.5&&d<bd)){ba=a;bd=d;best=p}}
 if(cur&&best!==cur&&MP.on&&t-(B.swT||-99)>20){B.swT=t;tauntYell('— NAGROCK, THE NAG DESTROYER')}
 B.tgt=best;B.tgtId=idOf(best);B.tgtT=t+rand(7,10);return best}
function chooseAttack(d,t){const ok=ATKN.filter(n=>{const A=ATK[n];return d>=A.min&&d<=A.max&&t>=(B.cds[n]||0)});if(!ok.length)return null;
 const w=ok.map(n=>n==='leap'?(B.phase===3?3:1.6):n==='cleave'?1.2:1);let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<ok.length;i++){r-=w[i];if(r<=0)return ok[i]}return ok[0]}
// which power next: off its cooldown, allowed in this phase, sensible for the distance, never the same twice in a row
function chooseMech(d,t){const P=PHASES[B.phase];if(t<B.mxNext)return null;
 const ok=P.mech.filter(k=>t>=(B.cds['mx_'+k]||0)&&k!==B.lastMx&&!(k==='stomp'&&d>42)&&!(k==='charge'&&d<20)&&!(k==='wrath'&&B.wrathN>0&&B.hp/B.maxHp>.22)&&!(k==='summon'&&enemies.filter(e=>e.kind&&e.hp>0).length>=4));
 if(!ok.length)return null;const w=ok.map(k=>k==='wrath'?3:k==='stomp'&&d<30?2:k==='charge'&&d>60?2:1);let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<ok.length;i++){r-=w[i];if(r<=0)return ok[i]}return ok[0]}
function startMech(k,t,opt){const D=MXD[k];const P=D.start(opt);mxStart(k,P);B.lastMx=k;if(k==='wrath')B.wrathN++;B.cds['mx_'+k]=t+D.cd/(B.phase===3?1.25:1);B.mxNext=t+D.dur*(D.blocking?.6:.35)+rand(2,4)/tsMul();B.an=(B.an|0)+1;
 if(!D.blocking)B.nextAtk=Math.max(B.nextAtk,t+1.2)}
function startAttack(n,t,tp){const A=ATK[n];const ts=tsMul()*1.35;B.st='attack';B.atk={n,t0:t,ts,done:false,ox:B.px,oz:B.pz,a:B.a,k:1,tx:tp.x,tz:tp.z};
 if(n==='leap'){const d=Math.hypot(tp.x-B.px,tp.z-B.pz);const travel=clampN(d-36,0,108);const full=2.28*TY.SC;B.atk.k=travel/full;const lx=B.px+Math.sin(B.a)*(travel+36),lz=B.pz+Math.cos(B.a)*(travel+36);B.atk.sx=lx;B.atk.sz=lz}
 tyPlay(A.clip,.18,ts);B.cds[n]=t+A.cd*(B.phase===3?.6:B.phase===2?.8:1)+A.hit/ts;
 if(n==='leap'||n==='exec')abyssSfx('roar',n==='leap'?.5:.35,0);abyssSfx('whoosh',n==='spin'?.7:.5,Math.max(0,A.hit/ts-.32));
 B.atk.tl=n==='leap'?teleMake(A,B.atk.sx,B.atk.sz,0):teleMake(A,B.px,B.pz,B.a)}
function attackTick(t,dt){const at=B.atk,A=ATK[at.n],ct=tyClipT();const hitT=A.hit;
 if(A.turn&&!at.done)B.a=at.a+A.turn*sstep(0,Math.min(.6,hitT*.6),ct);   // he pivots as he winds up, so the blade comes down where the marking is
 if(at.tl){AB.teleT=t;at.tl.material.uniforms.uP.value=Math.min(1,ct/hitT);at.tl.material.uniforms.uT.value=t;if(at.n!=='leap'){at.tl.position.set(B.px,.2,B.pz)}}
 if(at.n==='leap'&&TY.rm.Attack_5){const C=TY.rm.Attack_5;const dx=curveAt(C,C.dx,ct)*TY.SC*at.k;const step=dx-(TY.rmPrev||0);TY.rmPrev=dx;if(ct<hitT+.05){B.px+=Math.sin(B.a)*step;B.pz+=Math.cos(B.a)*step;tyClampArena()}}
 if(!at.done&&ct>=hitT){at.done=true;if(TY.cur)TY.cur.timeScale=at.ts/1.35;if(at.tl){world.remove(at.tl);at.tl=null}
  let ox=B.px,oz=B.pz;if(at.n==='leap'){ox=at.sx;oz=at.sz}
  shake=Math.max(shake,at.n==='leap'?2.6:at.n==='exec'?1.8:1.1);abyssSfx('boom',at.n==='leap'?.8:.5,0);
  const C=at.n==='leap'?[ox,oz]:atkCenter(A,ox,oz,at.a);fxImpact(C[0],C[1],at.n==='leap'?2:at.n==='exec'?1.5:1);
  selfShape(A,ox,oz,at.n==='leap'?0:at.a,A.dmg*dmgMul());
  if(A.wave||(at.n==='cleave'&&B.phase>=2))B.waves.push(waveMake(C[0],C[1],t));
  if(A.open)B.openT=t+A.open}
 const dur=TY.clips[A.clip].duration;if(!at.w0)at.w0=t;
 // never stuck mid-swing (the owner saw him freeze): the swing ends when its clip ends, if another clip took over, or when it has run far longer than it should
 const lost=(TY.curName!==A.clip&&t-at.w0>1)||t-at.w0>dur/Math.max(.3,Math.min(at.ts||1,1.35)/1.35)+2.5;
 if(ct>=dur-.05||lost){if(lost){W3._stuckN=(W3._stuckN|0)+1;console.warn('boss swing watchdog',at.n,TY.curName,A.clip,ct.toFixed(2));if(TY.cur)TY.cur.timeScale=1}if(at.tl){world.remove(at.tl);at.tl=null}B.atk=null;B.st='idle';const g=PHASES[B.phase].gap;B.nextAtk=t+rand(g[0],g[1])*.75/tsMul();tyPlay('Idle_1',.3,1);
  // phase 3: sometimes he chains straight into a power
  if(B.phase===3&&Math.random()<.35)B.mxNext=Math.min(B.mxNext,t+.3)}}
function tyClampArena(){const r=Math.hypot(B.px,B.pz),m=AB.R-26;if(r>m){B.px*=m/r;B.pz*=m/r}}
// ---- phases: crossing a threshold holds his health there, makes him untouchable and plays the change; the next phase starts after it
function phaseLine(n){return Math.ceil(B.maxHp*PHASES[n].from)}
function phaseCheck(t){const f=B.hp/B.maxHp;
 // weak points open as he crosses a phase line: that window plays out first (up to 2.5 s; your damage in it counts), then the change
 // (the owner: the World Breaker film cut off the joints it had just told you to shoot)
 const hold=()=>{if(!(B.holdT>0))B.holdT=t;let o=false;try{o=Object.keys(wpOpen()).length>0}catch(e){}return o&&t-B.holdT<2.5};
 if(B.phase===1&&B.hp<=phaseLine(2)){B.hp=Math.max(B.hp,phaseLine(3)+1);if(hold())return;B.holdT=0;startTrans(2,t)}
 else if(B.phase===2&&B.hp<=phaseLine(3)){B.hp=Math.max(B.hp,Math.ceil(B.maxHp*BREAK_AT)+1);if(hold())return;B.holdT=0;startTrans(3,t)}
 else if(B.phase===3&&B.breaks<2&&f<=(B.breaks?BREAK_AT*.45:BREAK_AT)&&B.hp>0&&!B.brk){B.hp=Math.max(1,Math.ceil(B.maxHp*(B.breaks?BREAK_AT*.45:BREAK_AT)));startBreak(t)}}
function startTrans(to,t){mxClear();B.stag=0;B.counter=false;if(B.atk&&B.atk.tl)world.remove(B.atk.tl);B.atk=null;B.st='trans';B.trans={to,t0:t};B.inv=true;B.an=(B.an|0)+1;tyPlay(to===2?'Idle_2':'Attack_3',.25,to===2?1:.7);W3.transFx(to,0)}
function transTick(t,dt){const T=B.trans,k=t-T.t0,dur=T.to===2?5.2:6.4;
 if(T.to===3&&k>1.0&&k<1.2&&TY.curName==='Attack_3'&&TY.cur)TY.cur.timeScale=0;   // he holds the weapon high while he changes
 if(T.to===3&&k>4.4&&TY.cur&&TY.cur.timeScale===0)TY.cur.timeScale=1;
 if(k>=dur){B.phase=T.to;B.trans=null;B.inv=false;B.st='idle';B.stag=0;B.stagT=t;B.nextAtk=t+.8;B.mxNext=t+2.5;tyPlay('Idle_1',.3,1);if(T.to===3){B.lastMx='';startMech('wrath',t)}}}
// the break: on one knee, wide open; triple damage until he gets up (or dies)
function startBreak(t){mxClear();if(B.atk&&B.atk.tl)world.remove(B.atk.tl);B.atk=null;B.st='break';B.brk={t0:t};B.breaks++;B.an=(B.an|0)+1;tyPlay('Hurt_3',.15,.8);W3.breakFx(true)}
function breakTick(t,dt){const k=t-B.brk.t0;if(k>.9&&TY.cur&&TY.curName==='Hurt_3'&&TY.cur.timeScale!==0&&tyClipT()>1.2)TY.cur.timeScale=0;
 if(k>=8){B.brk=null;B.st='idle';B.stag=0;B.stagT=t;B.counter=false;if(TY.cur)TY.cur.timeScale=1;tyPlay('Idle_1',.3,1);W3.breakFx(false);bossYell('NOT. YET.','— NAGROCK, THE NAG DESTROYER');B.yN=(B.yN|0)+1;B.yK=-2;B.lastMx='';B.nextAtk=t+2;B.mxNext=t+4;if(B.breaks===1)B.comboAt=t+1.5}}
function hostBrain(t,dt){if(B.st==='dead'||B.st==='fall'||B.st==='land')return;
 if(B.st==='trans'){transTick(t,dt);return}
 if(B.st==='break'){breakTick(t,dt);return}
 phaseCheck(t);if(B.st==='trans'||B.st==='break')return;
 if(B.comboAt&&t>=B.comboAt&&!mxBusy()&&B.st!=='attack'){B.comboAt=0;startMech('wrath',t,{combo:1});return}
 // a power that holds him in place (stomp, slam, beam...) runs his body; if one was lost, never stay stuck
 if(B.st==='mech'){if(!mxBusy())B.st='idle';else return}
 // the stagger: enough damage in a short time knocks him back on his heels, and he is open to extra damage
 B.stag=Math.max(0,B.stag-B.maxHp*STAG_BASE*.03*dt);
 B.stagK=Math.min(1,B.stag/(B.maxHp*STAG_BASE*.05));   // (shown under his health bar)
 if(B.st!=='hurt'&&B.stag>B.maxHp*STAG_BASE*.05&&t-B.stagT>7&&!(B.atk&&B.atk.n==='leap'&&tyClipT()>.5)){if(B.atk&&B.atk.tl)world.remove(B.atk.tl);B.atk=null;B.st='hurt';B.stagT=t;B.stag=0;const h=['Hurt_1','Hurt_2','Hurt_3'][(Math.random()*3)|0];tyPlay(h,.12,1);abyssSfx('grunt',.7,0);floatText(B.x,40,B.z,'STAGGERED!','#ffd23a',6);B.counter=true;return}
 if(B.st==='hurt'){const c=TY.clips[TY.curName];if(tyClipT()>=c.duration-.05){B.st='idle';B.coreT=t+2;if(B.counter){B.counter=false;bossVoice('dare');bossYell('YOU DARE?!','— NAGROCK, THE NAG DESTROYER');B.yN=(B.yN|0)+1;B.yK=-1;const tp=pickTarget(t);if(tp){B.a=Math.atan2(tp.x-B.px,tp.z-B.pz);{const dd=Math.hypot(tp.x-B.px,tp.z-B.pz);startAttack(dd<16?'cleave':dd<46?'spin':'impale',t,tp)}}}else tyPlay('Idle_1',.3,1)}return}
 if(B.st==='attack'){attackTick(t,dt);return}
 if(B.st==='turn'){const C=TY.yaw[TY.curName];if(C){const y=curveAt(C,C.d,tyClipT());B.a+=y-(TY.yawPrev||0);TY.yawPrev=y}if(tyClipT()>=TY.clips[TY.curName].duration-.05){B.st='idle';tyPlay('Idle_1',.2,1)}return}
 const tp=pickTarget(t);if(!tp){if(TY.curName!=='Idle_1')tyPlay('Idle_1',.4,1);return}
 const dx=tp.x-B.px,dz=tp.z-B.pz,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz),off=angN(want-B.a);
 if(t>B.tauntT){B.tauntT=t+rand(24,34);tauntYell('— NAGROCK, THE NAG DESTROYER',true);abyssSfx('roar',.4,.1)}
 // a power, when one is ready
 if(t>=B.nextAtk&&!mxBusy()&&Math.random()<PHASES[B.phase].pMech+(t-B.mxNext>6?.25:0)){const k=chooseMech(d,t);if(k){B.a+=off*.7;startMech(k,t);return}}
 // turn in place when you get behind him
 if(Math.abs(off)>1.7&&d<90){B.st='turn';tyPlay(off>0?'Turn_left':'Turn_right',.2,1.56*tsMul());return}
 if(t>=B.nextAtk&&Math.abs(off)<.5){const n=chooseAttack(d,t);if(n){B.a+=off*.8;startAttack(n,t,tp);return}}
 // walk to them: the feet set the speed, so he never slides
 const ts=.62*tsMul()*1.0476*1.3;const close=d<(t>=B.nextAtk?30:24);
 B.a+=clampN(off,-1,1)*Math.min(1,dt*(close?3.15:1.57));
 if(!close){if(TY.curName!=='Walk'||Math.abs(TY.ts-ts)>.01)tyPlay('Walk',TY.curName==='Walk'?.3:.5,ts);const sp=.52*TY.SC*ts;B.px+=Math.sin(B.a)*sp*dt;B.pz+=Math.cos(B.a)*sp*dt;tyClampArena()}
 else if(TY.curName==='Walk'||TY.curName==='')tyPlay('Idle_1',.5,1)}
// ---- arrival from the sky
W3.hostPhase=function(ph,delay){setTimeout(()=>{if(!W3.on)return;W3.hph=ph;W3.hphT=now();if(ph==='entrance')entranceStart()},(delay||0)*1000)};
function entranceStart(){voxLoad('kneel');voxLoad('dare');voxLoad('breaker');if(B.ty&&B.st!=='dead'&&boss===B)return;if(!W3.ready){if(!tyLoad)W3.preload();setTimeout(entranceStart,1000);return}W3.ph='entrance';W3.entT=now();
 // a rift tears open above the arena
 const m=new THREE.Mesh(new THREE.PlaneGeometry(60,380),riftMat());m.position.set(0,300,-10);m.scale.set(.01,1,1);m.layers.set(1);world.add(m);W3.bigRift=m;W3.bigRiftT=now();AB.flash=1;abyssSfx('thunder',.7,0);filmEntrance();
 bossYell('THE SKY SPLITS OPEN','Something enormous is coming through.');setTimeout(()=>{if(W3.on)tySpawn()},2600)}
function landHurt(){if(deadT<=0&&Math.hypot(heroPos.x-B.px,heroPos.z-B.pz)<32)hurtPlayer(Math.round(10*dmgMul()))}
function fallTick(t,dt){if(B.st==='fall'){B.vy-=90*dt;B.y+=B.vy*dt;tyPlay('Idle_2',0,1);if(B.y<=0){B.y=0;B.st='land';B.stT=t;shake=3;AB.flash=.8;abyssSfx('boom',1,0);abyssSfx('thunder',.5,.2);
   fxImpact(B.px,B.pz,2.6);FXK.dust(B.px,0,B.pz,30,46);B.waves.push(waveMake(B.px,B.pz,t));landHurt();
   tyPlay('Attack_3',.05,1,1.35);AB.glowBoost=2.5;W3.landFx2&&W3.landFx2(t)}}
 else if(B.st==='land'){if(t-B.stT>1.6&&!B.yelled){B.yelled=true;tyPlay('Idle_2',.4,1);bossVoice('kneel');bossYell('KNEEL BEFORE THE ABYSS.','— NAGROCK, THE NAG DESTROYER');try{bigBanner('NAGROCK','THE NAG DESTROYER OF THE 5TH LITTLE NAG BRIGADE','#ffd27a',4200)}catch(e){}try{musicW2('boss')}catch(e){}setTimeout(()=>{W3.phaseBanner&&W3.phaseBanner(1)},4400)}if(t-B.stT>4.2){B.st='idle';B.nextAtk=t+1.5;if(FILM.on)FILM.opt.ph='fight';else W3.ph='fight'}}}   // (a film playing keeps the screen until it ends)
// ---- every frame
function tyFrame(t,dt){if(!B.ty||!TY.g)return;
 if(!MP.client){if(B.st==='fall'||B.st==='land')fallTick(t,dt);else if(B.st!=='dead')hostBrain(t,dt)}
 else if(B.st==='fall'||B.st==='land'){if(B.st==='land'&&!B.yelled&&t-B.stT>1.6){B.yelled=true;bossVoice('kneel');bossYell('KNEEL BEFORE THE ABYSS.','— NAGROCK, THE NAG DESTROYER');try{bigBanner('NAGROCK','THE NAG DESTROYER OF THE 5TH LITTLE NAG BRIGADE','#ffd27a',4200)}catch(e){}try{musicW2('boss')}catch(e){}setTimeout(()=>{W3.phaseBanner&&W3.phaseBanner(1)},4400)}}
 // a guest whose World 3 finished loading after he had already landed never saw the landing: the fight's music starts for him anyway
 else if(!B.yelled&&B.st!=='dead'&&!(typeof DG!=='undefined'&&DG.on)){B.yelled=true;try{musicW2('boss')}catch(e){}}
 if(B.st==='dead'){deadTick(t,dt)}
 if(B.st==='land'&&!B.fightSeen){B.fightSeen=true;RW.fightT0=now()}
 mxTick(t,dt);if(W3.envTick)W3.envTick(t,dt);
 TY.mixer.update(dt);
 const g=TY.g;g.position.set(B.px,B.y,B.pz);g.rotation.y=B.a;const sc=TY.SC*(B.phase>=3&&!B.trans?1.12:B.trans&&B.trans.to===3?1+.12*sstep(1.6,4.6,t-B.trans.t0):1);g.scale.setScalar(sc);g.updateMatrixWorld(true);
 TY._dt=dt;tyPoseApply();   // (after he is placed, so his legs can plant their feet in the world)
 // his weapon's fiery trail through every swing (melee, the slams, the transformation)
 {const cn=TY.curName||'';trailTick(t,dt,B.st!=='dead'&&(/^Attack_/.test(cn)&&tyClipT()>.25&&tyClipT()<(TY.clips[cn]?TY.clips[cn].duration-.35:9)))}
 // hit tests follow his body, not his feet
 const hp=TY.hips.getWorldPosition(new V3());B.x=hp.x;B.z=hp.z;
 // footsteps: the ground shakes when a foot comes down near you
 [TY.footL,TY.footR].forEach((f,i)=>{const p=f.getWorldPosition(new V3());const k='fy'+i;const was=B[k]||0;B[k]=p.y;if(was>3&&p.y<=3&&B.st!=='fall'&&B.y>-1){const d=Math.hypot(p.x-heroPos.x,p.z-heroPos.z);shake=Math.max(shake,clampN(1.2-d/120,0,1.1));FXK.dust(p.x,0,p.z,7,9);if(d<90)abyssSfx('step',.5*clampN(1-d/90,0,1),0)}});
 // nobody walks through him (unless he is under the floor)
 const dx=heroPos.x-B.x,dz=heroPos.z-B.z,d=Math.hypot(dx,dz),rr=10;if(d<rr&&d>.01&&B.st!=='dead'&&hero.position.y<30&&B.y>-8){heroPos.x=B.x+dx/d*rr;heroPos.z=B.z+dz/d*rr}
 // hit flash and the bar
 const fl=t-B.flash<.12;if(fl!==B.wasFl){B.wasFl=fl;TY.meshes.forEach(m=>{if(m.isSkinnedMesh)m.material.emissive.setHex(fl?0x661010:0x120203)})}
 const f=$('bossf');if(f)f.style.width=Math.max(0,B.hp/B.maxHp*100)+'%';
 if(B.openT>t&&frame%20===0)floatText(B.x,46,B.z,'OPENING!','#7affc0',3);
 wavesTick(t);
}
function riftTick(t){if(W3.bigRift){const k=t-W3.bigRiftT;W3.bigRift.material.uniforms.uT.value=t;W3.bigRift.scale.set(Math.max(.01,Math.min(1,k/.9))*(k>9?Math.max(0,1-(k-9)/2):1),1,1);if(k>11){world.remove(W3.bigRift);W3.bigRift=null}}}
// damage taken (from index.html's damageBoss): threat for target choice, the stagger meter, openings hurt more; untouchable while changing phase
W3.onDamage=function(dmg){if(B.inv||B.st==='dead'){B.hp+=dmg;return}const who=MP.hitBy||'me';B.threat[who]=(B.threat[who]||0)+dmg;B.stag+=dmg;const t=now();
 if(B.st==='break'){const extra=dmg*2;B.hp-=extra;B.threat[who]+=extra;if(frame%2===0)ftw(B.x,38,B.z,'×3','#7affc0',3)}
 else if(B.st==='hurt'||B.openT+2>t||B.coreT>t){const extra=Math.round(dmg*.5);B.hp-=extra;B.threat[who]+=extra;if(extra>0&&frame%3===0)ftw(B.x,38,B.z,'+'+extra+' CRIT','#7affc0',3)}
 // a phase line holds until the change has played
 if(B.phase<3){const line=phaseLine(B.phase+1);if(B.hp<line)B.hp=line}
 if(B.hp<=0&&B.phase<3)B.hp=1};
// ---- death: everything stops, he falls, the abyss takes him back, the eclipse breaks
W3.bossDied=function(t){if(B.st==='dead')return;B.st='dead';B.dead=t;mxClear();
 // his creatures fall with him (the owner: after the fight the melon blaster could not touch the ones still standing)
 try{for(const e of enemies){if(e.kind&&e.hp>0){FXK.sparks(e.x,2,e.z,14,22,[.85,.6,1,1]);FXK.glow(e.x,3,e.z,14,[.85,.5,1,1],.3);if(!MP.client)damageEnemy(e,e.hp+1,t)}}}catch(err){console.warn('minions',err)}
B.trans=null;B.brk=null;B.inv=true;if(B.atk&&B.atk.tl)world.remove(B.atk.tl);B.atk=null;B.waves.forEach(w=>world.remove(w.m));B.waves=[];
 if(TY.cur)TY.cur.timeScale=1;tyPlay('Die',.2,1);try{musicW2(null)}catch(e){}
 const bar=$('bossbar');if(bar)bar.style.display='none';shake=Math.max(shake,2.5);W3.deathFx&&W3.deathFx(t)};
function deadTick(t,dt){const k=t-B.dead;if(k>3.6&&!B.sunk){B.sunk=true;AB.flash=1;abyssSfx('thunder',.8,0);for(let i=0;i<24;i++)hitSpark(B.x+(Math.random()-.5)*30,Math.random()*30,B.z+(Math.random()-.5)*30,t,true)}
 if(k>3.6){B.y=-Math.pow(k-3.6,2)*6}
 if(k>9.5&&!B.won){B.won=true;W3.victory?W3.victory():victory()}}
function victory(){const p=$('endp');if(!p)return;const h=p.querySelector('h2'),q=p.querySelector('p');if(h)h.textContent='NAGROCK HAS FALLEN';if(q)q.textContent='You conquered the Abyssal Realm. Thanks for playing.';
 const k=$('endk');if(k)k.textContent=L2.kills+' kills · level '+level;p.style.display='flex';setPaused(true,true)}

// ---------------------------------------------------------------- PHASES, THE ARENA'S MOODS, THE DEFEAT
// What every screen shows when the fight changes: the phase banners, the World Breaker sky, the transformation, the break, the fall.
// The host decides when (e_boss.js); these only draw, so they run the same on every machine.
const ENV={tint:0,rage:0,win:0,deathT:-1,rifts:[],plats:null,beams:[],ventT:0,trans:null,swirl:null,brkT:0};
const ENVC={orange:null,red:null,hotRim:null,brkRim:null,tmp:null};
// a banner across the middle of the screen
function bigBanner(top,sub,col,ms){let el=$('w3big');if(!el){el=document.createElement('div');el.id='w3big';el.style.cssText='position:fixed;left:0;right:0;top:22%;z-index:73;text-align:center;pointer-events:none;opacity:0;transition:opacity .45s, transform .45s;transform:scale(.92)';document.body.appendChild(el)}
 el.innerHTML='<div style="font:900 clamp(34px,6.4vw,78px) Bangers,Impact,sans-serif;letter-spacing:.06em;color:'+(col||'#ffd27a')+';text-shadow:0 0 26px rgba(255,60,20,.75),0 5px 0 #000">'+top+'</div>'+(sub?'<div style="font:700 clamp(13px,1.6vw,18px) system-ui,sans-serif;letter-spacing:.28em;color:#ffe8c8;text-shadow:0 2px 0 #000;margin-top:6px">'+sub+'</div>':'');
 el.style.opacity=1;el.style.transform='scale(1)';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.opacity=0;el.style.transform='scale(.96)'},ms||3200)}
W3.bigBanner=bigBanner;
W3.phaseBanner=function(n){const P=PHASES[n];if(!P)return;bigBanner(P.name,n===1?'PHASE ONE':n===2?'PHASE TWO':'FINAL PHASE',n===3?'#ff6a3a':'#ffd27a',3400)};
// a deep, rolling growl (synthesised: the game has no recorded roar for him)
function roar(vol,len){if(sndPlay('roar',vol||1))return;try{const ac=audioCtx();if(!ac)return;const T=ac.currentTime,L=len||2.2;const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(70,T);o.frequency.linearRampToValueAtTime(52,T+L);
  const o2=ac.createOscillator();o2.type='square';o2.frequency.setValueAtTime(36,T);const lfo=ac.createOscillator();lfo.frequency.value=17;const lg=ac.createGain();lg.gain.value=9;lfo.connect(lg);lg.connect(o.frequency);
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(900,T);f.frequency.linearRampToValueAtTime(260,T+L);const g=ac.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.5*(vol||1),T+.18);g.gain.exponentialRampToValueAtTime(.001,T+L);
  o.connect(f);o2.connect(f);f.connect(g);g.connect(ac.destination);[o,o2,lfo].forEach(x=>{x.start(T);x.stop(T+L+.1)})}catch(e){}abyssSfx('boom',.4*(vol||1),.05)}
W3.roar=roar;
// the boss music climbs a little in the last phase (the same track, a touch faster and louder)
function musicPush(on){try{const c=M2&&M2.cur;if(!c||!AC)return;const T=AC.currentTime;c.s.playbackRate.cancelScheduledValues(T);c.s.playbackRate.setValueAtTime(c.s.playbackRate.value,T);c.s.playbackRate.linearRampToValueAtTime(on?1.07:1,T+3);
  c.g.gain.cancelScheduledValues(T);c.g.gain.setValueAtTime(c.g.gain.value,T);c.g.gain.linearRampToValueAtTime(musicVol()*(on?1.2:1),T+3)}catch(e){}}
// a bright closing chord when he falls
function victorySting(){try{const ac=audioCtx();if(!ac)return;const T=ac.currentTime+.1;[261.6,329.6,392,523.2,659.3].forEach((f,i)=>{const o=ac.createOscillator();o.type=i%2?'triangle':'sawtooth';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;const g=ac.createGain();
  g.gain.setValueAtTime(0,T+i*.08);g.gain.linearRampToValueAtTime(.07,T+i*.08+.06);g.gain.exponentialRampToValueAtTime(.001,T+3.6);o.connect(lp);lp.connect(g);g.connect(ac.destination);o.start(T+i*.08);o.stop(T+3.7)})}catch(e){}}
W3.victorySting=victorySting;
// ---- the change into a new phase (every screen; 'age' lets a late snapshot join part-way through)
W3.transFx=function(to,age){ENV.trans={to,t0:now()-(age||0)};if((age||0)<1.5){roar(1.2,2.6);/* a guest whose word of it came late still hears the roar */shake=Math.max(shake,1.6);AB.flash=Math.max(AB.flash,.7);
  if(to===2){bossVoice('breaker');W3.phaseBanner(2);bossYell('THE ABYSS ANSWERS ME.','— NAGROCK, THE NAG DESTROYER')}else{W3.phaseBanner(3);bossYell('ENOUGH. NOW YOU BURN.','— NAGROCK, THE NAG DESTROYER')}}
 if(to===3)musicPush(true);filmPhase(to,age)};
// floating platforms: slabs of rock that rise out of the abyss around the arena in phase two and keep drifting
function platsBuild(){if(ENV.plats)return;const g=new THREE.Group();g.name='w3plats';(AB.G||world).add(g);const L=[];const M=AB.mats;
 for(let i=0;i<7;i++){const a=i/7*6.283+.35,d=AB.R+58+(i%3)*26,r=13+(i*7%9);const I=island(g,Math.cos(a)*d,-320,Math.sin(a)*d,r,r*2.4,700+i,(gg,rr)=>{
   if(i%2===0&&M)obelisk(gg,0,1.4,0,10+(i%3)*4,M);
   const rune=new THREE.Mesh(new THREE.RingGeometry(rr*.35,rr*.42,24),ENV.platRune||(ENV.platRune=new THREE.MeshBasicMaterial({color:0xa050ff,toneMapped:false,side:THREE.DoubleSide})));rune.rotation.x=-Math.PI/2;rune.position.y=1.6;gg.add(rune)});
  I.traverse(o=>o.layers.set(1));L.push({g:I,a,d,y:-6+(i%4)*7,ph:i*1.7,t0:now()+i*.35})}
 ENV.plats={g,L}}
function platsTick(t,dt){const P=ENV.plats;if(!P)return;const ph=B.phase||1,sp=ph>=3?.05:.028;if(ENV.platRune&&AB.glowM)ENV.platRune.color.copy(AB.glowM.color);
 P.L.forEach(p=>{const k=sstep(0,4.5,t-p.t0);p.a+=sp*dt*(p.ph%2?1:-1);const y=lerpN(-320,p.y+Math.sin(t*.45+p.ph)*(ph>=3?7:4),k);p.g.position.set(Math.cos(p.a)*p.d,y,Math.sin(p.a)*p.d);p.g.rotation.y+=dt*.05})}
function transTickFx(t,dt){const T=ENV.trans;if(!T)return;const k=t-T.t0;
 if(T.to===2){
  // the sky tears open: four great rifts, the platforms rise, more lightning
  if(k>.6&&ENV.rifts.length<4&&k<4){const i=ENV.rifts.length,a=i/4*6.28+.7,d=520;const m=new THREE.Mesh(new THREE.PlaneGeometry(120,640),riftMat());m.position.set(Math.cos(a)*d,300,Math.sin(a)*d);m.lookAt(0,300,0);m.rotation.z+=(Math.random()-.5)*.5;m.scale.set(.01,1,1);m.layers.set(1);G3().add(m);ENV.rifts.push({m,t0:t});AB.rifts.push(m);abyssSfx('thunder',.5,0);AB.flash=.8}
  if(k>1.2&&!ENV.plats)platsBuild();
  if(k>5.4)ENV.trans=null}
 else{
  // the transformation: rings of energy climb around him, the eclipse bleeds red, he grows, then a blast as he finishes
  if(!ENV.swirl&&k<6){const g=new THREE.Group();for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(18+i*6,.8,6,48),new THREE.MeshBasicMaterial({color:i%2?0xff5a1a:0xb040ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));r.rotation.x=Math.PI/2;g.add(r)}g.traverse(o=>o.layers.set(1));world.add(g);ENV.swirl=g}
  const sw=ENV.swirl;if(sw){sw.position.set(B.px,0,B.pz);sw.children.forEach((r,i)=>{r.position.y=((k*14+i*12)%46);r.rotation.z=t*(i%2?-1.5:2);r.material.opacity=.7*sstep(0,.6,k)*(1-sstep(4.6,5.4,k))})}
  if(k>1.6&&k<4.6){shake=Math.max(shake,.6+(k-1.6)*.25);if(frame%2===0){const a=Math.random()*6.28,d=rnd(20,40);fxP({x:B.px+Math.cos(a)*d,y:rnd(0,6),z:B.pz+Math.sin(a)*d,vx:-Math.cos(a)*8,vy:rnd(20,40),vz:-Math.sin(a)*8,life:1.2,s0:1.2,s1:.2,c0:[1,.4,.2,1],c1:[.7,.2,1,0],kind:2,stretch:1.4})}}
  if(k>4.6&&!T.blast){T.blast=true;shake=3;AB.flash=1;W3.pillarHit(B.px,B.pz,400,1.3);W3.kick(4);fxImpact(B.px,B.pz,2.6,0xff3a1a);FXK.fire(B.px,10,B.pz,30,60,16);abyssSfx('boom',1,0);roar(1.4,2);B.waves.push(Object.assign(waveMake(B.px,B.pz,t),{hit:true}))}   // part of the show: this ring does not hurt
  if(k>6.4){if(sw)world.remove(sw);ENV.swirl=null;ENV.trans=null}}}
// ---- the break: he is down on one knee
W3.breakFx=function(on){if(on){bigBanner('BREAK HIM!','HE IS ON ONE KNEE · ALL DAMAGE ×3','#7affc0',3600);roar(.7,1.6);ENV.brkT=now()}
 else{ENV.brkT=0;bigBanner('HE RISES','','#ff6a3a',1800)}};
// ---- every frame: the arena follows the phase
W3.envTick=function(t,dt){if(!AB.built)return;const ph=B.phase||1;transTickFx(t,dt);platsTick(t,dt);
 if(!ENVC.orange){ENVC.orange=new THREE.Color(0xff7a2a);ENVC.red=new THREE.Color(0xff2a10);ENVC.hotRim=new THREE.Color(0xff4410).multiplyScalar(1.1);ENVC.brkRim=new THREE.Color(0x40ffa0).multiplyScalar(.9);ENVC.tmp=new THREE.Color()}
 const wrathOn=MX.list.some(m=>m.kind==='wrath'&&!m.done);
 // rune colour: violet -> molten orange (phase two) -> blood red (phase three); a brief flare when a power begins
 const tgt=ph===1?0:ph===2?.55:1;ENV.tint+=(tgt-ENV.tint)*Math.min(1,dt*.8);
 if(AB.glowM&&!wrathOn&&ENV.deathT<0){const base=AB._runeBase||(AB._runeBase=AB.glowM.color.clone());const c=AB.glowM.color;
  if(ENV.tint<=.55)c.copy(base).lerp(ENVC.orange,ENV.tint/.55);else c.copy(ENVC.orange).lerp(ENVC.red,(ENV.tint-.55)/.45);
  const pk=AB.runePulse?Math.max(0,1-(t-AB.runePulse)/1.1):0;if(pk>0){c.lerp(ENVC.tmp.setRGB(1,.92,.8),pk*.6);AB.glowM.opacity=Math.min(1,AB.glowM.opacity+pk*.3)}}
 // the eclipse bleeds red in the last phase; lightning comes faster as the fight goes on
 const rage=ph>=3?1:(ENV.trans&&ENV.trans.to===3?sstep(1,4.6,t-ENV.trans.t0):0);ENV.rage+=(rage-ENV.rage)*Math.min(1,dt*1.5);
 const U=AB.sky&&AB.sky.material.uniforms;if(U&&U.uRage)U.uRage.value=ENV.rage*(1-ENV.win);
 if(AB.boltT>0&&ph>1)AB.boltT-=dt*(ph-1)*.9;
 AB.debK=ph===1?1:ph===2?2.2:3.4;
 // his burning rim heats up through the fight (green-white while he is broken)
 if(TY.bodyM&&TY.bodyM.userData.rim){const base=ENV.rimBase||(ENV.rimBase=TY.bodyM.userData.rim.value.clone());const v=TY.bodyM.userData.rim.value;
  if(ENV.brkT)v.copy(base).lerp(ENVC.brkRim,.85);else v.copy(base).lerp(ENVC.hotRim,clampN(ENV.rage,0,1))}
 if(TY.weapon&&TY.weapon.material&&TY.weapon.material.emissiveIntensity!==undefined){if(ENV.wEI===undefined)ENV.wEI=TY.weapon.material.emissiveIntensity;TY.weapon.material.emissiveIntensity=ENV.wEI*(1+ENV.rage*.9)}
 // the rifts of phase two keep burning
 ENV.rifts.forEach(R=>{R.m.scale.x=Math.min(1,(t-R.t0)/.8)});
 // molten vents (host): the arena itself erupts every so often in phases two and three
 if(!MP.client&&ph>=2&&!ENV.trans&&B.st!=='trans'&&B.st!=='dead'&&B.st!=='break'&&B.st!=='fall'&&B.st!=='land'&&!wrathOn){if(!ENV.ventT)ENV.ventT=t+6;if(t>ENV.ventT){ENV.ventT=t+(ph>=3?rand(7,10):rand(10,14));mxStart('vents',MXD.vents.start())}}
 deathTickFx(t,dt)};
W3.landFx2=function(t){W3.pillarHit(B.px,B.pz,160,1.5);W3.kick(5);try{const m={fx:[],hits:{}};debris(m,B.px,B.pz,14,1.2);ENV.landDeb=m}catch(e){}};
// ---- the fall: light breaks out of him, he goes down, the abyss swallows him, the eclipse breaks and gold light comes back
W3.deathFx=function(t){filmFall();ENV.deathT=t;ENV.dm={fx:[],hits:{}};bigBanner('NAGROCK HAS FALLEN.','',"#ffe8a0",7000);roar(1.4,3.2);shake=Math.max(shake,2.4);musicPush(false);setTimeout(victorySting,4200)};
function deathTickFx(t,dt){if(ENV.landDeb){debrisTick(ENV.landDeb,dt);if(!ENV.landDeb.deb||!ENV.landDeb.deb.length)ENV.landDeb=null}
 if(ENV.deathT<0)return;const k=t-ENV.deathT,m=ENV.dm;flaresTick(m);debrisTick(m,dt);
 // bursts of light out of his body, faster and faster
 if(k<3.6){m.next=m.next||0;if(k>m.next){m.next=k+Math.max(.12,.32-k*.06);let p=new V3(B.x||B.px,20+Math.random()*24,B.z||B.pz);try{const bs=[TY.head,TY.chest,TY.hips,TY.hand,TY.footL,TY.footR].filter(Boolean);const b=bs[(Math.random()*bs.length)|0];p=b.getWorldPosition(new V3())}catch(e){}
   flare(m,p.x,p.y,p.z,Math.random()<.5?0xd8a0ff:0xffc070,3,18,.5);FXK.sparks(p.x,p.y,p.z,6,30,[1,.85,.6,1]);if(m.flares&&m.flares.length>18){const o=m.flares.shift();o.visible=false}abyssSfx('boom',.25,0);
   if(ENV.beams.length<8){const b=new THREE.Mesh(new THREE.CylinderGeometry(.6,1.6,140,8,1,true),glowMat(0xd0a0ff,.5));b.geometry.translate(0,70,0);b.position.copy(p);b.rotation.set((Math.random()-.5)*1.6,0,(Math.random()-.5)*1.6);b.layers.set(1);world.add(b);ENV.beams.push({b,t0:t})}}}
 ENV.beams=ENV.beams.filter(o=>{const a=t-o.t0;o.b.material.opacity=.5*Math.max(0,1-a/2.2);if(a>2.2){world.remove(o.b);o.b.geometry.dispose();return false}return true});
 // the blast
 if(k>3.6&&!m.blast){m.blast=true;shake=3.2;AB.flash=1;W3.kick(6);abyssSfx('boom',1,0);abyssSfx('thunder',1,.15);fade(.85,.06,'#fff2ff');setTimeout(()=>fade(0,1.4),160);
  const x=B.x||B.px,z=B.z||B.pz;fxImpact(x,z,3.2,0xffd0a0);FXK.fire(x,14,z,40,70,18);FXK.smoke(x,10,z,14,40);flare(m,x,20,z,0xffffff,20,180,1.4);flare(m,x,6,z,0xc070ff,10,120,1.1);debris(m,x,z,26,1.6);for(let i=0;i<3;i++)setTimeout(()=>{if(W3.on)B.waves.push(Object.assign(waveMake(x,z,now()),{hit:true}))},i*260);
  FXK.dust(x,0,z,36,60);
  // the arena answers: the runes flare white and die, some pillars give way
  ENV.runeFlash=t;(AB.pillars||[]).forEach((p,i)=>{if(i%2===0&&!p.fall){p.fall={t0:t+Math.random()*1.4,dir:Math.random()*6.28,r0:p.g.rotation.clone()}}})}
 if(ENV.runeFlash&&AB.glowM){const a=t-ENV.runeFlash;AB.glowM.color.setRGB(1,1,1).multiplyScalar(Math.max(.15,1.6-a*.5));AB.glowM.opacity=Math.max(.15,1-a/4)}
 (AB.pillars||[]).forEach(p=>{if(!p.fall)return;const a=clampN((t-p.fall.t0)/1.6,0,1);if(a<=0)return;const e=a*a;p.g.rotation.x=p.fall.r0.x+Math.cos(p.fall.dir)*1.45*e;p.g.rotation.z=p.fall.r0.z+Math.sin(p.fall.dir)*1.45*e;if(a>=1&&!p.fall.dust){p.fall.dust=true;FXK.dust(p.x,0,p.z,10,14);abyssSfx('boom',.35,0);p.down=true}});
 // the eclipse breaks: gold light floods the realm
 if(k>4){ENV.win=sstep(4,9,k);const U=AB.sky&&AB.sky.material.uniforms;if(U&&U.uWin)U.uWin.value=ENV.win;hemi.intensity+=ENV.win*.6;skyDark(0)}}
// ---- a fresh fight in the same realm (retry, or a new run): the arena goes back to how it began
W3.envReset=function(){ENV.tint=0;ENV.rage=0;ENV.win=0;ENV.deathT=-1;ENV.trans=null;ENV.brkT=0;ENV.ventT=0;ENV.runeFlash=0;
 if(ENV.swirl){world.remove(ENV.swirl);ENV.swirl=null}
 ENV.beams.forEach(o=>world.remove(o.b));ENV.beams=[];
 ENV.rifts.forEach(R=>{if(R.m.parent)R.m.parent.remove(R.m);const i=AB.rifts.indexOf(R.m);if(i>=0)AB.rifts.splice(i,1)});ENV.rifts=[];
 if(ENV.plats){if(ENV.plats.g.parent)ENV.plats.g.parent.remove(ENV.plats.g);ENV.plats=null}
 if(ENV.dm){(ENV.dm.fx||[]).forEach(o=>o.parent&&o.parent.remove(o));(ENV.dm.deb||[]).forEach(d=>world.remove(d.o));ENV.dm=null}
 (AB.pillars||[]).forEach(p=>{if(p.fall){p.g.rotation.copy(p.fall.r0);p.fall=null;p.down=false}});
 const U=AB.sky&&AB.sky.material.uniforms;if(U){if(U.uWin)U.uWin.value=0;if(U.uRage)U.uRage.value=0;if(U.uDark)U.uDark.value=0}
 if(AB.glowM&&AB._runeBase){AB.glowM.color.copy(AB._runeBase);AB.glowM.opacity=1}
 if(TY.bodyM&&TY.bodyM.userData.rim&&ENV.rimBase)TY.bodyM.userData.rim.value.copy(ENV.rimBase);
 if(TY.weapon&&TY.weapon.material&&ENV.wEI!==undefined)TY.weapon.material.emissiveIntensity=ENV.wEI;
 AB.debK=1;musicPush(false)};

// ---------------------------------------------------------------- THE REWARD: the Abyssal Treasure Chest, the Crown and the title, your numbers, fight again or go home
// Rewards go into the game's own inventory; what you have won is remembered in this browser (the game already keeps your settings and name the same way).
const RW={chest:null,lid:null,opened:false,openT:0,panel:null,fightT0:0,deaths:0,shown:false,rays:[]};
const PROG_KEY='mistySwampProgress';
function progLoad(){try{const p=JSON.parse(localStorage.getItem(PROG_KEY)||'{}');return p&&typeof p==='object'?p:{}}catch(e){return {}}}
function progSave(p){try{localStorage.setItem(PROG_KEY,JSON.stringify(p))}catch(e){}}
// ---- the crown: black iron and gold, horns swept back like his, a burning garnet
function crownModel(){const g=new THREE.Group();const gold=new THREE.MeshStandardMaterial({color:0xe0a640,metalness:1,roughness:.28,envMapIntensity:1.4}),iron=new THREE.MeshStandardMaterial({color:0x2a2228,metalness:.8,roughness:.45});
 const band=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.12,.55,28,1,true),gold);band.material.side=THREE.DoubleSide;g.add(band);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.1,.07,8,32),iron);rim.rotation.x=Math.PI/2;rim.position.y=-.26;g.add(rim);const rim2=rim.clone();rim2.position.y=.27;rim2.scale.setScalar(.97);g.add(rim2);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2,big=i%2===0;const sp=new THREE.Mesh(new THREE.ConeGeometry(big?.2:.13,big?1.05:.6,6),big?iron:gold);sp.position.set(Math.cos(a)*1.06,.27+(big?.5:.28),Math.sin(a)*1.06);sp.rotation.z=-Math.cos(a)*.18;sp.rotation.x=Math.sin(a)*.18;g.add(sp)}
 [-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.ConeGeometry(.16,1.6,8),iron);h.position.set(s*1.1,.5,-.15);h.rotation.set(-.5,0,-s*.95);g.add(h)});
 const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),new THREE.MeshStandardMaterial({color:0xff2a10,emissive:0xff2a10,emissiveIntensity:1.6,metalness:.2,roughness:.2}));gem.position.set(0,.05,1.12);gem.scale.set(1,1.3,.6);g.add(gem);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.layers.set(1)}});return g}
// put the crown on (or take it off) your hero: on Stinksheet it sits on the afro, on Stinkza on his head bone
function wearCrown(on){try{const p=progLoad();p.w3=p.w3||{};p.w3.wear=!!on;progSave(p)}catch(e){}
 if(RW.crown&&RW.crown.parent)RW.crown.parent.remove(RW.crown);if(!on||!hero)return;const C=RW.crown||(RW.crown=crownModel());
 let par=null;try{const M=hero.userData&&hero.userData.rc;if(M&&M.kind==='p2'&&M.C&&M.C.mesh){const hb=M.C.mesh.skeleton.getBoneByName('head');if(hb){par=hb;C.position.set(0,.2,0);C.scale.setScalar(.07);C.rotation.set(0,0,0)}}}catch(e){}
 if(!par&&typeof heroCG!=='undefined'&&heroCG){par=heroCG;C.position.set(.15,4.17+2.75,-.25);C.scale.setScalar(.9);C.rotation.set(-.08,0,.06)}
 if(par)par.add(C)}
// the Void Ember: a spark of the abyss that orbits you (a second victory)
function wearEmber(on){try{const p=progLoad();p.w3=p.w3||{};p.w3.ember=p.w3.ember||on;p.w3.wearE=!!on;progSave(p)}catch(e){}
 if(RW.ember&&RW.ember.parent)RW.ember.parent.remove(RW.ember);if(!on||!hero)return;if(!RW.ember){const g=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:i?0xff5a1a:0xb070ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));s.scale.setScalar(i?.9:1.5);g.add(s)}g.userData.emb=true;RW.ember=g}
 hero.add(RW.ember)}
function emberTick(t){const g=RW.ember;if(!g||!g.parent)return;g.children.forEach((s,i)=>{const a=t*(1.6+i*.4)+i*2.1;s.position.set(Math.cos(a)*2.2,3+Math.sin(t*2+i)*.6+i*.4,Math.sin(a)*2.2)})}
// the title under your name
function showTitle(){let el=$('ptitle');const p=progLoad(),on=p.w3&&p.w3.wins>0;if(!on){if(el)el.remove();return}
 if(!el){const n=$('pname');if(!n)return;el=document.createElement('span');el.id='ptitle';el.style.cssText="display:block;font:800 10px/1.1 system-ui,sans-serif;letter-spacing:.22em;color:#ffcf6a;text-shadow:0 1px 0 #000,0 0 8px rgba(255,90,20,.6);margin:-2px 0 3px";n.insertAdjacentElement('afterend',el)}el.textContent='☠ TYRANT SLAYER'}
// the inventory knows the crown and the ember, and can put them on or take them off
(function(){try{ITEMS.crown={n:'Abyssal Crown',i:'👑',d:'Torn from the brow of Nagrock, the Nag Destroyer. Only Tyrant Slayers wear it.'};ITEMS.ember={n:'Void Ember',i:'🔥',d:'A spark of the abyss that orbits you. Proof that you felled the Tyrant twice.'};
  const p=progLoad();if(p.w3&&p.w3.crown)inv.items.crown=1;if(p.w3&&p.w3.ember)inv.items.ember=1;
  const r0=renderInv;renderInv=function(){r0();const g=$('invlist');if(!g)return;g.querySelectorAll('.ir').forEach(row=>{const nm=row.querySelector('.nm');if(!nm)return;const id=nm.textContent===ITEMS.crown.n?'crown':nm.textContent===ITEMS.ember.n?'ember':null;if(!id)return;
    const P=progLoad().w3||{},on=id==='crown'?!!P.wear:!!P.wearE;const b=document.createElement('button');b.type='button';b.className='sm'+(on?' on':'');b.textContent=on?'Worn':'Wear';b.onclick=()=>{if(id==='crown')wearCrown(!on);else wearEmber(!on);toast((on?'Took off':'Wearing')+' the '+ITEMS[id].n);renderInv()};row.appendChild(b)})};
  setTimeout(()=>{try{const P=progLoad().w3||{};if(P.wear)wearCrown(true);if(P.wearE)wearEmber(true);showTitle()}catch(e){}},2500)}catch(e){console.warn('World 3: rewards',e)}})();
// ---- the chest: dark bone-wood from his fortress, gold bands, iron spikes, a skull lock, light pouring out when it opens
function abyssChest(){const g=new THREE.Group(),W=13,D=8.5,H=5.6;const wood=AB.chestWood||(AB.chestWood=(()=>{const m=new THREE.MeshStandardMaterial({color:0x5a3226,roughness:.8,metalness:0});try{addDetail(m,5,.55)}catch(e){}return m})()),gold=new THREE.MeshStandardMaterial({color:0xd99a3a,metalness:1,roughness:.3,envMapIntensity:1.3}),iron=new THREE.MeshStandardMaterial({color:0x221c22,metalness:.85,roughness:.42}),bone=new THREE.MeshStandardMaterial({color:0xd8ccb4,roughness:.6});
 const body=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),wood);body.position.y=H/2;g.add(body);
 [-1,0,1].forEach(k=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.8,H+.12,D+.16),gold);b.position.set(k*W*.36,H/2,0);g.add(b)});
 const trim=new THREE.Mesh(new THREE.BoxGeometry(W+.3,.5,D+.3),iron);trim.position.y=.25;g.add(trim);const trim2=trim.clone();trim2.position.y=H-.2;g.add(trim2);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.45,1.6,6),iron);c.position.set(sx*W/2,H+.4,sz*D/2);g.add(c);const f=new THREE.Mesh(new THREE.BoxGeometry(1.1,H+.3,1.1),iron);f.position.set(sx*(W/2-.1),H/2,sz*(D/2-.1));g.add(f)});
 const sk=new THREE.Group();sk.position.set(0,H*.62,D/2+.25);g.add(sk);const sh=new THREE.Mesh(new THREE.SphereGeometry(.95,16,12),bone);sh.scale.set(1,1.08,.75);sk.add(sh);[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),new THREE.MeshBasicMaterial({color:0xff3a10,toneMapped:false}));e.position.set(s*.34,.12,.62);sk.add(e)});const jaw=new THREE.Mesh(new THREE.BoxGeometry(.9,.36,.5),bone);jaw.position.set(0,-.78,.24);sk.add(jaw);
 // the lid hinges at the back
 const lid=new THREE.Group();lid.position.set(0,H,-D/2);g.add(lid);const lg=new THREE.CylinderGeometry(D/2,D/2,W,24,1,false,0,Math.PI);lg.rotateZ(Math.PI/2);lg.rotateX(Math.PI/2);lg.translate(0,0,D/2);
 const lm=new THREE.Mesh(lg,wood);lid.add(lm);[-1,0,1].forEach(k=>{const b=new THREE.Mesh(new THREE.TorusGeometry(D/2+.06,.34,6,20,Math.PI),gold);b.rotation.y=Math.PI/2;b.position.set(k*W*.36,0,D/2);lid.add(b)});
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(W-1,D-1),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));glow.rotation.x=-Math.PI/2;glow.position.y=H-.3;g.add(glow);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.layers.set(1)}});glow.castShadow=false;g.userData={lid,glow,H};return g}
// ---- he has fallen: the numbers are kept, the chest rises out of the courtyard
W3.victory=function(){if(RW.shown)return;RW.shown=true;const t=now();
 const P=progLoad();P.w3=P.w3||{};const first=!(P.w3.wins>0);P.w3.wins=(P.w3.wins|0)+1;const dur=Math.max(0,(B.dead||t)-(RW.fightT0||t));if(dur>5&&(!P.w3.best||dur<P.w3.best))P.w3.best=Math.round(dur);progSave(P);RW.first=first;RW.dur=dur;
 const c=abyssChest();c.position.set(0,-9,6);c.rotation.y=0;world.add(c);RW.chest=c;RW.lid=c.userData.lid;RW.riseT=t;RW.opened=false;
 FXK.dust(0,0,6,24,26);FXK.embers(0,0,6,30,10,[1,.75,.35,1]);fxLight(0,10,6,0xffb050,5,120,1.4);toast('THE ABYSSAL TREASURE RISES · WALK TO IT');bossYell('NAGROCK HAS FALLEN','His treasure rises from the courtyard. Claim it.')};
// ---- every frame in the realm: the chest rising, opening when you reach it, the light pouring out
function rewardTick(t,dt){emberTick(t);const c=RW.chest;if(!c)return;const k=clampN((t-RW.riseT)/2.2,0,1);c.position.y=-9+9*(1-Math.pow(1-k,3));if(k<1&&frame%3===0)FXK.dust(c.position.x,0,c.position.z,2,14);
 if(!RW.opened&&k>=1&&deadT<=0&&Math.hypot(heroPos.x-c.position.x,heroPos.z-c.position.z)<14)rewardOpen(t);
 if(RW.opened){const o=clampN((t-RW.openT)/1.1,0,1);RW.lid.rotation.x=-1.9*(1-Math.pow(1-o,3));c.userData.glow.material.opacity=.9*o;if(frame%2===0)FXK.embers(c.position.x,c.userData.H,c.position.z,2,4,[1,.8,.4,1]);
  RW.rays.forEach((r,i)=>{r.material.opacity=.16*o*(.8+.2*Math.sin(t*2+i));r.rotation.y+=dt*.2})}}
function rewardOpen(t){RW.opened=true;RW.openT=t;const c=RW.chest;abyssSfx('boom',.4,0);fxLight(c.position.x,12,c.position.z,0xffc060,6,140,2.2);FXK.sparks(c.position.x,6,c.position.z,30,40,[1,.85,.5,1]);FXK.glow(c.position.x,8,c.position.z,40,[1,.8,.5,1],.8);
 for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.5,3.5,90,10,1,true),new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));r.geometry.translate(0,45,0);r.position.set(c.position.x+(i-2)*1.8,c.userData.H,c.position.z);r.rotation.z=(i-2)*.12;r.layers.set(1);world.add(r);RW.rays.push(r)}
 // the reward: the Crown the first time, the Void Ember the second, after that the chest holds only glory
 const P=progLoad();P.w3=P.w3||{};let got=null;if(!P.w3.crown){P.w3.crown=true;P.w3.wear=true;got='crown'}else if(!P.w3.ember){P.w3.ember=true;P.w3.wearE=true;got='ember'}progSave(P);
 if(got==='crown'){invAdd('crown');setTimeout(()=>wearCrown(true),900)}else if(got==='ember'){invAdd('ember');setTimeout(()=>wearEmber(true),900)}showTitle();
 setTimeout(()=>rewardPanel(got),1600)}
// ---- your numbers, the reward, and what next
function rewardPanel(got){let el=$('w3rw');if(!el){el=document.createElement('div');el.id='w3rw';el.style.cssText='position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(20,6,4,.55),rgba(0,0,0,.82));opacity:0;transition:opacity .6s';document.body.appendChild(el)}
 const name=k=>{if(k==='me'){if(MP.client){const h=MP.players&&MP.hostPeer&&MP.players[MP.hostPeer];return (h&&h.name?h.name:'Host')+' (host)'}return (MP.name||'You')+(MP.on?' (host)':'')}const p=MP.players&&MP.players[k];return p?(p.name||'Player'):(k===MP.me?(MP.name||'You'):'Player')};
 const th=B.threat||{},tot=Object.values(th).reduce((a,b)=>a+(+b||0),0)||1;const rows=Object.keys(th).sort((a,b)=>th[b]-th[a]).map(k=>'<tr><td>'+String(name(k)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</td><td style="text-align:right">'+Math.round(th[k]).toLocaleString()+'</td><td style="text-align:right;color:#ffcf6a">'+Math.round(th[k]/tot*100)+'%</td></tr>').join('');
 const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');const P=progLoad().w3||{};
 const rw=got==='crown'?'<div style="font-size:54px">👑</div><div class="rwn">THE ABYSSAL CROWN</div><div class="rwd">It is on your head now. Find it in your inventory to take it off.</div><div class="rwt">TITLE UNLOCKED · ☠ TYRANT SLAYER</div>':got==='ember'?'<div style="font-size:54px">🔥</div><div class="rwn">THE VOID EMBER</div><div class="rwd">A spark of the abyss now orbits you. Wear it or not from your inventory.</div>':'<div style="font-size:40px">✨</div><div class="rwn">THE CHEST HOLDS ONLY GLORY</div><div class="rwd">You have already taken everything he had.</div>';
 const host=!MP.on||!MP.client;
 el.innerHTML='<div class="qbox w3laurel" role="dialog" aria-labelledby="w3victory">'+
  '<div class="w3chapter">THE ABYSS &nbsp; · &nbsp; BOSS 1 OF 2</div>'+
  '<h2 id="w3victory">NAGROCK HAS FALLEN</h2>'+rw+
  '<div class="st"><div><b>'+mm(RW.dur||0)+'</b>fight time</div><div><b>'+(DUEL.perfects|0)+'</b>perfect dodges</div><div><b>'+(DUEL.wpHits|0)+'</b>weak-point hits</div><div><b>'+(DUEL.shots?Math.round(DUEL.hits/DUEL.shots*100):0)+'%</b>accuracy</div><div><b>'+(MX.stats.hits|0)+'</b>hits taken</div><div><b>'+(RW.deaths|0)+'</b>falls</div></div>'+
  '<table><thead><tr><th>Player</th><th>Damage</th><th>Share</th></tr></thead>'+rows+'</table>'+
  '<div class="rwd">Victories: '+(P.wins|0)+(P.best?' · best time '+mm(P.best):'')+'</div>'+
  '<div class="w3actions">'+(host?(typeof window.dblLoad==='function'?'<button type="button" id="w3dbl">Fight Da Nag Dabloon &nbsp; ›</button>':'')+'<button type="button" id="w3again">Rematch Nagrock</button>':'<p class="note">The host can start another fight'+(typeof window.dblLoad==='function'?', or call Da Nag Dabloon.':'.')+'</p>')+'<button type="button" id="w3home">Back to the swamp</button><button type="button" id="w3stay">Stay in the Abyss</button></div></div>';
 requestAnimationFrame(()=>{el.style.opacity=1});el.style.pointerEvents='auto';
 const a=$('w3again');if(a)a.onclick=()=>{rewardHide();W3.replay(false)};const db=$('w3dbl');if(db)db.onclick=()=>{rewardHide();if(W3.dblStart)W3.dblStart(false)};$('w3home').onclick=()=>location.reload();$('w3stay').onclick=()=>rewardHide()}
function rewardHide(){const el=$('w3rw');if(el){el.style.opacity=0;el.style.pointerEvents='none';setTimeout(()=>{if(el.style.opacity==='0')el.remove()},700)}}
// ---- fight him again (the host decides for everyone)
W3.replay=function(fromNet){if(MP.on&&!fromNet&&MP.client)return;if(MP.on&&!fromNet)mpQueue({k:'w3again'});try{livesReset();deadT=0;if(hero){hero.visible=true;hero.rotation.x=0}}catch(e){}rewardHide();
 if(RW.chest){world.remove(RW.chest);RW.chest=null}RW.rays.forEach(r=>world.remove(r));RW.rays=[];RW.shown=false;RW.deaths=0;MX.stats.dodges=0;MX.stats.hits=0;
 Object.assign(DUEL,{meter:0,perfects:0,wpHits:0,shots:0,hits:0,dmg:0,barrage:null,lock:false,shownBreak:-1});FIN.busy=false;FIN.actor=null;if(FIN.melon){world.remove(FIN.melon);FIN.melon=null}
 if(FILM.on)filmStop();if(TY.g&&TY.g.parent)TY.g.parent.remove(TY.g);B.ty=false;B.st='';boss=null;W3.hph='';W3.entSeen=false;W3.ph='arrive';
 heroPos.set(MP.client?3:-3,0,AB.R-22);if(typeof W3.respawnFull==='function')W3.respawnFull();playerHP=maxHP();deadT=0;updateHUD();camYaw=0;camPitch=.3;
 if(W3.envReset)W3.envReset();try{musicW2(null)}catch(e){}toast('HE RISES AGAIN');if(!MP.client)W3.hostPhase('entrance',2.5)};
// ---------------------------------------------------------------- THE DUEL: how you fight the Tyrant
// One weapon: the Watermelon Shooter, rebuilt. A tap fires a fast melon the moment you press; keep holding to charge a melon bomb that bursts
// on release. A dodge roll you are untouchable in (roll just as a blow lands for a PERFECT dodge). Weak points glow on him after his big moves
// (hands and knees after a slam, the chest while he charges his beam, everything while he is on his knee): hits there count two and a half
// times. Weak-point hits and perfect dodges fill the BUSHIDO meter for the Melon Barrage. When he drops to his knee: the finishing strike.
// Keyboard & mouse: click the game to aim with the mouse (Esc frees it) · left shoot / hold to charge · right aim · Q (or Ctrl) dodge ·
// E Melon Barrage / finishing strike · T or middle mouse lock on. Controller: RT shoot / hold · LT aim · B dodge · Y barrage / finisher · LB lock on.
const DUEL={on:false,charge:0,chargeOn:false,c0:0,fireT:-9,proj:[],dodgeT:-9,de:1,dodgeDir:new V3(),iframe:-9,perfectWin:-9,perfectT:-9,meter:0,lock:false,lockBreak:0,
 prev:{},ui:null,body:null,wp:{},wpFx:{},open:{},barrage:null,lmb:false,rmb:false,mmb:false,touchFire:false,noLock:false,hitT:-9,hitWp:false,recoil:0,pitch:0,
 ads:false,adsK:0,keysT:-9,quiet:false,mouseT:-9,fbDown:null,splats:[],shards:[],perfects:0,wpHits:0,shots:0,hits:0,dmg:0,shownBreak:-1};
const DPW=()=>1+(PWR()-1)*.4;
const isTouchDev=()=>{try{return matchMedia('(hover:none) and (pointer:coarse)').matches}catch(e){return false}};
const pLocked=()=>document.pointerLockElement===cv;
// ---------------------------------------------------------------- the look of melons: rind, cut face, the fissures of a charged melon, the weak-point mark, a juice splat
const DT={};
function dTex(){if(DT.ok)return DT;DT.ok=true;let sd=11;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 {const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#86c95e';g.fillRect(0,0,512,256);
  const N=10;for(let i=0;i<N;i++){const x0=i*512/N,w=24+(i*37)%10;g.fillStyle='#1f5a26';g.beginPath();
   for(let y=0;y<=256;y+=8){const x=x0+Math.sin(y*.05+i*1.7)*6+Math.sin(y*.13+i)*3;y===0?g.moveTo(x,y):g.lineTo(x,y)}
   for(let y=256;y>=0;y-=8){const x=x0+w+Math.sin(y*.045+i*2.3)*7+Math.sin(y*.11+i*.5)*3;g.lineTo(x,y)}g.closePath();g.fill();
   g.strokeStyle='#2c6e30';g.lineWidth=2;for(let y=0;y<256;y+=4){const xa=x0+Math.sin(y*.05+i*1.7)*6+Math.sin(y*.13+i)*3,xb=x0+w+Math.sin(y*.045+i*2.3)*7+Math.sin(y*.11+i*.5)*3;
    g.beginPath();g.moveTo(xa,y);g.lineTo(xa-3-rr()*7,y+2);g.stroke();g.beginPath();g.moveTo(xb,y);g.lineTo(xb+3+rr()*7,y+2);g.stroke()}}
  for(let i=0;i<3200;i++){g.fillStyle=rr()<.5?'rgba(255,255,220,'+(rr()*.09)+')':'rgba(0,28,0,'+(rr()*.12)+')';g.fillRect(rr()*512,rr()*256,1+rr()*2,1)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;DT.rind=t}
 {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),C=128;
  g.fillStyle='#1d5524';g.beginPath();g.arc(C,C,128,0,6.283);g.fill();g.fillStyle='#e6efc4';g.beginPath();g.arc(C,C,117,0,6.283);g.fill();
  const gr=g.createRadialGradient(C,C,8,C,C,106);gr.addColorStop(0,'#ff5266');gr.addColorStop(.7,'#ee2440');gr.addColorStop(1,'#ff9a9a');g.fillStyle=gr;g.beginPath();g.arc(C,C,106,0,6.283);g.fill();
  for(let i=0;i<700;i++){const a=rr()*6.283,r=rr()*100;g.fillStyle='rgba(255,'+(170+rr()*80|0)+','+(180+rr()*60|0)+','+(rr()*.16)+')';g.fillRect(C+Math.cos(a)*r,C+Math.sin(a)*r,2,1)}
  for(let k=0;k<2;k++)for(let i=0;i<14;i++){const a=i/14*6.283+k*.22,r=46+k*24;g.save();g.translate(C+Math.cos(a)*r,C+Math.sin(a)*r);g.rotate(a+Math.PI/2);g.fillStyle='#140a06';g.beginPath();g.ellipse(0,0,4.2,7.5,0,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-1.2,-2.4,1.2,2,0,0,6.283);g.fill();g.restore()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;DT.face=t}
 {const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,256);g.lineCap='round';g.lineJoin='round';
  const crack=(x,y,n,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(x,y);for(let s=0;s<n;s++){x+=(rr()-.5)*40;y+=(rr()-.5)*30;g.lineTo(x,y);if(rr()<.18&&w>1.2){g.stroke();crack(x,y,(n-s)>>1,w*.6);g.lineWidth=w;g.beginPath();g.moveTo(x,y)}}g.stroke()};
  g.shadowColor='#ff5a7a';g.shadowBlur=10;g.strokeStyle='#ffe0e8';for(let i=0;i<14;i++)crack(rr()*512,rr()*256,12,3);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;DT.crack=t}
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),C=64;
  const rg=g.createRadialGradient(C,C,0,C,C,64);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.1,'rgba(190,255,225,.95)');rg.addColorStop(.28,'rgba(60,255,170,.22)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,128,128);
  g.strokeStyle='rgba(180,255,225,1)';g.lineWidth=5;g.beginPath();g.arc(C,C,38,0,6.283);g.stroke();g.lineWidth=4;
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;g.beginPath();g.moveTo(C+Math.cos(a)*45,C+Math.sin(a)*45);g.lineTo(C+Math.cos(a)*58,C+Math.sin(a)*58);g.stroke()}
  DT.ret=new THREE.CanvasTexture(c)}
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(190,10,30,.9)';
  for(let i=0;i<26;i++){const a=rr()*6.283,r=rr()*42,s=4+rr()*16;g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,s*(1-r/60),0,6.283);g.fill()}
  g.beginPath();g.arc(64,64,24,0,6.283);g.fill();g.fillStyle='rgba(20,8,6,.9)';for(let i=0;i<10;i++){const a=rr()*6.283,r=10+rr()*34;g.beginPath();g.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r,2,3.5,a,0,6.283);g.fill()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;DT.splat=t}
 DT.rindM=new THREE.MeshPhysicalMaterial({map:DT.rind,roughness:.36,metalness:0,clearcoat:.55,clearcoatRoughness:.3,envMapIntensity:.9});
 DT.faceM=new THREE.MeshStandardMaterial({map:DT.face,roughness:.5,emissive:0x3a0408,envMapIntensity:.6});
 DT.brassM=new THREE.MeshStandardMaterial({color:0xd6a548,metalness:.85,roughness:.3,emissive:0x1c1004,envMapIntensity:1.4});
 DT.darkM=new THREE.MeshStandardMaterial({color:0x2a2420,metalness:.35,roughness:.55,envMapIntensity:.8});
 DT.leatherM=new THREE.MeshStandardMaterial({color:0x4a2a18,roughness:.75,envMapIntensity:.5});
 DT.olM=new THREE.MeshBasicMaterial({color:0x120a08,side:THREE.BackSide});
 DT.glassM=new THREE.MeshStandardMaterial({color:0xffd0dc,roughness:.08,metalness:0,transparent:true,opacity:.28,depthWrite:false,envMapIntensity:1.6});
 DT.coreM=new THREE.MeshBasicMaterial({color:0xff3a64,toneMapped:false});
 DT.shotGeo=new THREE.SphereGeometry(1,20,14);DT.splatGeo=new THREE.PlaneGeometry(1,1);DT.shardGeo=new THREE.BoxGeometry(.5,.12,.3);
 return DT}
// ---------------------------------------------------------------- the new Watermelon Shooter: a two-handed melon blaster (Bushido holds it where he held the AK,
// one hand on the grip, one round the barrel); player two carries a compact one in the right hand
function shooterModel(kind){const T=dTex(),g=new THREE.Group();g.name='melonShooter2';const hand=kind==='hand';
 // the hand version is a stubby hand cannon: everything ahead of the grip is drawn in to 56% of the rifle's length (zz), the grip is long enough for
 // player two's big closed fist to wrap round it with its brass butt showing below
 const Lz=hand?.56:1,zz=z=>z<=-.3?z:-.3+(z+.3)*Lz;
 const add=(geo,mat,x,y,z,rx,ry,rz,ol)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;g.add(m);
  if(ol){const o=new THREE.Mesh(geo,T.olM);o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale).multiplyScalar(ol);g.add(o);m.userData.ol=o}return m};
 // the barrel: a long melon, fattest just ahead of the drum, tapering to the muzzle (its stripes run its length)
 const prof=[[.17,-.5],[.26,-.42],[.30,-.2],[.31,.25],[.30,.8],[.28,1.3],[.26,1.62]].map(p=>new THREE.Vector2(p[0],zz(p[1])));
 add(new THREE.LatheGeometry(prof,40),T.rindM,0,0,0,Math.PI/2,0,0,1.05);
 // the muzzle: a flared bell with a brass lip, pink flesh inside, seeds around the bore
 {const geo=new THREE.CylinderGeometry(.385,.255,.36,40,1,true),bell=new THREE.Mesh(geo,T.rindM.clone());bell.material.side=THREE.DoubleSide;bell.rotation.x=Math.PI/2;bell.position.z=zz(1.62)+.17;bell.castShadow=true;g.add(bell);
  const o=new THREE.Mesh(geo,T.olM);o.rotation.copy(bell.rotation);o.position.copy(bell.position);o.scale.setScalar(1.05);g.add(o)}
 const mz=zz(1.62)+.35;   // the mouth of the bell
 {const inner=new THREE.Mesh(new THREE.CylinderGeometry(.34,.2,.35,40,1,true),new THREE.MeshStandardMaterial({color:0xf03a52,roughness:.55,emissive:0x400810,side:THREE.BackSide}));inner.rotation.x=Math.PI/2;inner.position.z=mz-.17;g.add(inner)}
 add(new THREE.TorusGeometry(.38,.038,10,40),T.brassM,0,0,mz);
 for(let i=0;i<12;i++){const a=i/12*6.283;add(new THREE.SphereGeometry(.026,6,4),T.darkM,Math.cos(a)*.29,Math.sin(a)*.29,mz-.01).scale.set(1,1.6,1)}
 // brass bands, the fore-grip collar where the front hand holds it, a sight ring
 [[-.3,.305],[.42,.318],[.85,.305],[1.5,.268]].forEach(([z,r])=>add(new THREE.TorusGeometry(r,.032,10,40),T.brassM,0,0,zz(z)));
 add(new THREE.CylinderGeometry(.322,.322,.2*Lz+.02*(1-Lz),40,1,true),T.leatherM,0,0,zz(.85),Math.PI/2,0,0);
 add(new THREE.TorusGeometry(.055,.014,6,16),T.brassM,0,.33,zz(1.32),0,0,0);add(new THREE.BoxGeometry(.03,.07,.03),T.brassM,0,.29,zz(1.32));
 // the drum at the back: half a melon, its red cut face toward you (seeds and all), ringed in brass
 add(new THREE.SphereGeometry(.4,36,18,0,Math.PI*2,0,Math.PI/2),T.rindM,0,.0,-.5,-Math.PI/2,0,0,1.04).scale.set(1,.7,1);
 add(new THREE.CircleGeometry(.4,40),T.faceM,0,0,-.505,0,Math.PI,0);
 add(new THREE.TorusGeometry(.4,.035,10,40),T.brassM,0,0,-.505);
 if(!hand){// the stock: a brass tube back to a leather butt pad
  add(new THREE.CylinderGeometry(.055,.055,.62,12),T.brassM,0,-.08,-.84,Math.PI/2+.12,0,0);add(new THREE.BoxGeometry(.14,.36,.1),T.leatherM,0,-.14,-1.15,.12,0,0,1.08)}
 // the charge cell on top: a glass tube, a glowing core that fills as you hold the trigger, brass caps and posts
 const cellY=.43,cellL=.74*(hand?.8:1),cellZ=hand?zz(.12)-.04:.12;add(new THREE.CylinderGeometry(.095,.095,cellL,18,1,true),T.glassM,0,cellY,cellZ,Math.PI/2,0,0);
 [-1,1].forEach(sd=>add(new THREE.CylinderGeometry(.115,.115,.07,18),T.brassM,0,cellY,cellZ+sd*(cellL/2+.01),Math.PI/2,0,0));
 [-.3,.32].forEach(f=>add(new THREE.BoxGeometry(.05,.14,.05),T.darkM,0,cellY-.12,cellZ+f*cellL));
 const core=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,1,14),T.coreM.clone());core.rotation.x=Math.PI/2;core.position.set(0,cellY,cellZ-cellL/2);core.scale.set(1,.02,1);g.add(core);
 // the pistol grip and trigger guard
 if(hand){add(new THREE.BoxGeometry(.17,.95,.21),T.leatherM,0,-.634,-.354,.42,0,0,1.06);add(new THREE.BoxGeometry(.19,.07,.23),T.brassM,0,-1.086,-.556,.42,0,0)}   // a long handle: his fist closes round it, the brass butt shows below
 else add(new THREE.BoxGeometry(.13,.34,.17),T.leatherM,0,-.36,-.3,.42,0,0,1.07);add(new THREE.TorusGeometry(.08,.016,6,16,Math.PI),T.darkM,0,-.29,-.13,0,Math.PI/2,Math.PI);
 // the charge glow at the muzzle
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:0xff5a7a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));glow.position.set(0,0,mz+.08);glow.scale.setScalar(.01);g.add(glow);
 g.traverse(o=>{if(o.isMesh){o.userData.noFade=true;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.userData.noFade=true})}});   // a held gun never fades with its holder (its materials are shared by every blaster in the game)
 g.userData={core,glow,muzzle:new V3(0,0,mz+.11),cellZ,coreLen:cellL};return g}
// Bushido: the blaster rides the AK's place in his hands (the game already poses both arms for it and kicks it back on each shot); the AK's own parts stay hidden
// where his fists close on it, in the AK's own space (the rifle sits a little left of the AK's line so the left arm reaches the barrel): the right
// fist round the pistol grip, the left under the barrel ahead of the drum; the game's arm solver follows the rifle as it kicks and tilts
const DUELGUN={pos:[-.25,.1,.05],sc:[1.22,1.22,1.12]};const DUELHOLD={R:[-.25,-.339,-.286],L:[-.372,-.534,.554],pitch:0,pR:[.5,-.3,-1],pL:[-.4,-.2,-1]};
function duelRifleOn(AK){if(!AK.userData.duelS){AK.userData.akParts=AK.children.slice();const g=shooterModel('rifle');g.position.set(...DUELGUN.pos);g.scale.set(...DUELGUN.sc);AK.add(g);AK.userData.duelS=g}return AK.userData.duelS}
function armDuelGun(){const AK=charApi&&charApi.AK;if(!AK)return null;duelRifleOn(AK);try{if(charApi.akHold)charApi.akHold(DUELHOLD)}catch(e){}
 if(charApi.weapon()!=='ak')try{charApi.equip('ak')}catch(e){}const S=AK.userData.duelS;S.visible=true;AK.userData.akParts.forEach(c=>{if(c.visible)c.visible=false});return S}
function disarmDuelGun(){const AK=charApi&&charApi.AK;try{if(charApi&&charApi.akHold)charApi.akHold(null)}catch(e){}if(!AK||!AK.userData.duelS)return;DUELHOLD.pitch=0;AK.userData.duelS.visible=false;AK.userData.akParts.forEach(c=>c.visible=true)}
// player two (online, Stinkza) holds the hand version in his right fist, gunslinger style. His fists are closed (the figure has no finger bones),
// so the handle runs THROUGH the fist: the fist's hole goes from the little finger to the index knuckle, the handle sits in it, the barrel rides
// on top of the fist along the line of the forearm (when he points, the melons leave exactly along his arm) and the wrist cocks to the handle's
// rake. The gun is a child of his hand bone, so it follows every swing and walk cycle and grows and shrinks with him at every size, on every screen.
const P2GRIP={FIST:new V3(-.19,.232,.078),HAND:new V3(-.21,.305,.05),KNU:new V3(-.178,.236,.108),FC:[.005,.011,.045],RAKE:.42,SC:.16,GRIP:new V3(0,-.629,-.352),q:null,p:null,cock:null};
function p2GripFrame(){if(P2GRIP.q)return;const G=P2GRIP,f=G.FIST.clone().sub(G.HAND).normalize(),u0=G.KNU.clone().sub(G.FIST),u=u0.addScaledVector(f,-u0.dot(f)).normalize(),r=new V3().crossVectors(u,f).normalize();
 const c=Math.cos(G.RAKE),s=Math.sin(G.RAKE),X=r,Y=u.clone().multiplyScalar(c).addScaledVector(f,-s),Z=u.clone().multiplyScalar(s).addScaledVector(f,c);
 G.q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
 const fc=r.clone().multiplyScalar(G.FC[0]).addScaledVector(u,G.FC[1]).addScaledVector(f,G.FC[2]);   // the middle of the closed fist, from the wrist
 G.p=fc.sub(G.GRIP.clone().multiplyScalar(G.SC).applyQuaternion(G.q));
 G.cock=new THREE.Quaternion().setFromAxisAngle(r,G.RAKE)}
// the socket in a player-two figure's right hand (made once per figure), with the gun in it
function p2GunSock(C){const hand=C&&(C.handR||(C.bones&&C.bones.handR));if(!hand)return null;let S=hand.userData.gunSock;
 if(!S){p2GripFrame();S=new THREE.Group();S.name='p2GunSock';S.position.copy(P2GRIP.p);S.quaternion.copy(P2GRIP.q);S.scale.setScalar(P2GRIP.SC);
  hand.userData.finger=hand.children.find(o=>o.isMesh)||null;hand.add(S);hand.userData.gunSock=S;hand.userData.gunOn=false;S.visible=false}
 return S}
function p2GunFor(C){const S=p2GunSock(C);if(!S)return null;if(!S.userData.gun){const g=shooterModel('hand');g.traverse(o=>{if(o.isMesh||o.isSprite)o.layers.set(0)});g.userData.hand=S.parent;g.visible=false;S.add(g);S.userData.gun=g}S.visible=true;return S.userData.gun}
// showing or hiding a held gun also opens or closes the hand round it
function gunVis(g,on){if(!g)return;g.visible=!!on;const h=g.userData.hand;if(h)h.userData.gunOn=!!on}
function p2GunShow(C,on){gunVis(p2GunFor(C),on)}
// after the figure's own pose each frame: a hand holding the gun cocks to the handle and keeps the pointing finger closed on it
const _gq=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],_gv=[new V3(),new V3(),new V3(),new V3()];
function p2GripPose(holder){const M=holder&&holder.userData&&holder.userData.rc;if(!M||M.kind!=='p2'||!M.C)return;const C=M.C,hand=C.handR||(C.bones&&C.bones.handR);
 if(!hand||!hand.userData.gunOn)return;p2GripFrame();hand.quaternion.multiply(P2GRIP.cock);const fg=hand.userData.finger;if(fg)fg.visible=false;
 // while he points, the straight arm rolls about its own line so the gun rides upright on top of the fist (a real one-handed aim), whatever
 // the direction; the roll comes from the shoulder, so the wrist and elbow never twist
 const pw=C.state?C.state.pw:0,arm=C.bones&&C.bones.armR,S=hand.userData.gunSock;if(pw<.01||!arm||!arm.parent||!S)return;
 S.updateWorldMatrix(true,false);const e=S.matrixWorld.elements,up=_gv[0].set(e[4],e[5],e[6]).normalize(),fw=_gv[1].set(e[8],e[9],e[10]).normalize();
 const want=_gv[2].set(0,1,0).addScaledVector(fw,-fw.y);if(want.lengthSq()<1e-4)return;want.normalize();
 const ang=Math.atan2(_gv[3].crossVectors(up,want).dot(fw),up.dot(want))*Math.min(1,pw*pw*(3-2*pw)*1.15);
 const pq=arm.parent.getWorldQuaternion(_gq[0]),qw=_gq[1].setFromAxisAngle(fw,ang),X=_gq[2].copy(pq).invert().multiply(qw).multiply(pq);arm.quaternion.premultiply(X)}
if(typeof MSC!=='undefined'&&MSC.tick&&!MSC.tick.__grip){const t0=MSC.tick;MSC.tick=function(holder){const r=t0.apply(this,arguments);try{p2GripPose(holder)}catch(e){}return r};MSC.tick.__grip=true}
const P2S={g:null,tip:new V3(),dir:new V3()};const P2S_ready=()=>{const rc=hero.userData.rc;return !!(rc&&rc.kind==='p2'&&rc.C)};
function p2Shooter(){if(!P2ME())return null;const rc=hero.userData.rc;if(!rc||rc.kind!=='p2'||!rc.C)return null;P2S.g=p2GunFor(rc.C);return P2S.g}
function p2ShooterPlace(aim){const S=p2Shooter();if(!S)return;const rc=hero.userData.rc,ok=!W3.cine&&!FIN.busy&&hero.visible&&rc.wrap.visible;p2GunShow(rc.C,ok)}
// ---------------------------------------------------------------- on and off
// World 2's power-ups stay in World 2: the Nago Wizard (robes, flight, fireballs) and Naggomaxxxing (rampage, the hat) end at the realm's door
// everyone back to their normal self before the realm's films (the owner: a friend in Go-Go mode broke the cinematic)
function normalForm(){try{if(gogo)setGogo(false)}catch(e){}w2ModesOff();if(L2.mechOn){try{if(L2.mech&&L2.mech.parent)L2.mech.parent.remove(L2.mech)}catch(e){}L2.mechOn=false;L2.mech=null;if(heroCG)heroCG.visible=true}L2.burst=null;try{setGogoLook(false)}catch(e){}W3.gl=false}
function w2ModesOff(){try{if(L2.wizard)setWizard(false)}catch(e){}L2.flyT=0;if(L2.rage){L2.rage=false;try{if(charApi&&charApi.rage)charApi.rage(false)}catch(e){}}}
function duelOn(){if(DUEL.on)return;DUEL.on=true;w2ModesOff();DUEL.meter=0;DUEL.charge=0;DUEL.chargeOn=false;DUEL.lock=false;DUEL.ads=false;DUEL.adsK=0;DUEL.perfects=DUEL.wpHits=DUEL.shots=DUEL.hits=DUEL.dmg=0;
 try{if(gogo)setGogo(false)}catch(e){}try{if(fpCam)setFP(false);if(bossCam)setBossCam(false)}catch(e){}
 if(L2.mechOn){try{if(L2.mech&&L2.mech.parent)L2.mech.parent.remove(L2.mech)}catch(e){}L2.mechOn=false;L2.mech=null;if(heroCG)heroCG.visible=true}
 try{armDuelGun()}catch(e){console.warn('duel gun',e)}
 duelUI(true);DUEL.keysT=-99;DUEL.keysShown=false;const h=document.getElementById('hint');if(h){if(DUEL.hint0===undefined)DUEL.hint0=h.innerHTML;h.innerHTML=isTouchDev()?'Hold FIRE to charge a melon bomb · DODGE rolls you through a blow · AIM to zoom · BARRAGE when the Bushido meter is full':'<b>Click</b> to take the mouse · <b>Left</b> shoot, hold to charge · <b>Right</b> aim · <b>Q</b> dodge roll · <b>E</b> barrage · <b>T</b> lock on · <b>Space</b> jump · 🎮 RT shoot · LT aim · B dodge · Y barrage · LB lock · <b>Esc</b> settings'}}
function duelOff(){if(!DUEL.on)return;DUEL.on=false;if(W3.gl){W3.gl=false;try{setGogoLook(false)}catch(e){}}heroFade(0);gunVis(P2S.g,false);duelUI(false);try{disarmDuelGun()}catch(e){}{const h=document.getElementById('hint');if(h&&DUEL.hint0!==undefined){h.innerHTML=DUEL.hint0;h.style.opacity='';h.style.pointerEvents=''}}DUEL.proj.forEach(p=>world.remove(p.m));DUEL.proj=[];DUEL.splats.forEach(s=>world.remove(s.m));DUEL.splats=[];DUEL.shards.forEach(s=>world.remove(s.m));DUEL.shards=[];
 for(const k in DUEL.wpFx)DUEL.wpFx[k].visible=false;if(pLocked())try{document.exitPointerLock()}catch(e){}chargeSnd(false);for(const id in PCS)peerChargeSnd(id,0)}
// ---------------------------------------------------------------- the duel's screen: crosshair, charge ring, hit marker, lock-on ring, the Bushido meter, hints, the finishing-strike call, touch buttons
function duelUI(on){let u=DUEL.ui;if(!u&&on){u=document.createElement('div');u.id='w3duel';const touch=isTouchDev();u.innerHTML=
 '<style>#w3duel{position:fixed;inset:0;pointer-events:none;z-index:40;font-family:system-ui,sans-serif}body.w3cine #w3duel{visibility:hidden}#w3duel .x{position:absolute;left:50%;top:46%;width:34px;height:34px;margin:-17px 0 0 -17px;transition:transform .08s}'+
 '#w3duel .x i{position:absolute;background:#fff;box-shadow:0 0 2px #000,0 0 4px rgba(0,0,0,.6);border-radius:1px}#w3duel .x .a{left:16px;top:0;width:2px;height:10px}#w3duel .x .b{left:16px;bottom:0;width:2px;height:10px}#w3duel .x .c{top:16px;left:0;width:10px;height:2px}#w3duel .x .d{top:16px;right:0;width:10px;height:2px}#w3duel .x .o{left:15px;top:15px;width:4px;height:4px;border-radius:50%}'+
 '#w3duel .x.on i{background:#ffd7de}#w3duel .x.wp i{background:#8affc8;box-shadow:0 0 6px #00ff90}#w3duel .hm{position:absolute;left:50%;top:46%;width:30px;height:30px;margin:-15px 0 0 -15px;opacity:0}#w3duel .hm i{position:absolute;left:14px;top:-3px;width:2px;height:12px;background:#fff;box-shadow:0 0 3px #000;transform-origin:1px 18px}'+
 '#w3duel .hm.wp i{background:#7affc0;box-shadow:0 0 6px #00ff90}#w3duel svg.cr{position:absolute;left:50%;top:46%;width:70px;height:70px;margin:-35px 0 0 -35px;opacity:.95}'+
 '#w3duel .bm{position:absolute;left:22px;bottom:30px;width:min(300px,40vw);height:12px;border:2px solid #c0582a;border-radius:8px;background:rgba(12,4,2,.66);overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.5)}#w3duel .bm b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff6a1a,#ffd27a);box-shadow:0 0 10px #ff9a3a;transition:width .15s}'+
 '#w3duel .bl{position:absolute;left:24px;bottom:46px;font-weight:900;font-size:11px;letter-spacing:.32em;color:#ffcf6a;text-shadow:0 1px 0 #000,0 0 6px rgba(0,0,0,.8);white-space:nowrap}#w3duel .bl.full{animation:w3dp .45s infinite alternate}#w3duel .bl{bottom:50px;left:20px;font:400 22px/1 Bangers,Impact,Arial Black,sans-serif;letter-spacing:.08em;color:#ffe066;-webkit-text-stroke:1px #1a0800;text-shadow:2px 2px 0 #1a0800,3px 3px 0 #c0582a;transform:rotate(-2deg);transform-origin:left bottom}#w3duel .bl small{display:block;margin-top:3px;font:800 13px/1.2 system-ui,-apple-system,Segoe UI,Arial,sans-serif;letter-spacing:.04em;color:#1a0800;-webkit-text-stroke:0;text-shadow:none}#w3duel .bl.full{padding:9px 18px 8px 14px;color:#1a0800;-webkit-text-stroke:0;text-shadow:1px 1px 0 #fff3a0;background:#ffd23a;border:3px solid #1a0800;border-radius:6px;box-shadow:4px 4px 0 #1a0800,0 0 18px rgba(255,190,60,.6);background-image:radial-gradient(circle,rgba(255,120,40,.35) 1.5px,transparent 2px);background-size:7px 7px;animation:w3pow .7s cubic-bezier(.3,1.7,.5,1) 1,w3powb 1.1s ease-in-out .7s infinite alternate}#w3duel .bl.full small{color:#1a0800}@keyframes w3pow{0%{transform:rotate(-8deg) scale(.3)}100%{transform:rotate(-3deg) scale(1)}}@keyframes w3powb{from{transform:rotate(-3deg) scale(1)}to{transform:rotate(-1deg) scale(1.06)}}#w3duel .bm{height:16px;bottom:28px;border:3px solid #1a0800;border-radius:4px;box-shadow:3px 3px 0 #1a0800}@keyframes w3dp{to{color:#fff;text-shadow:0 0 14px #ff9a3a,0 1px 0 #000}}'+
 '#w3duel .hint{position:absolute;left:50%;top:60%;transform:translateX(-50%);font-weight:800;font-size:14px;color:#fff;background:rgba(10,4,4,.55);padding:7px 14px;border-radius:9px;opacity:0;transition:opacity .35s;text-align:center;white-space:nowrap;text-shadow:0 1px 0 #000}'+
 '#w3duel .lk{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;border:2px solid #ff6a3a;border-radius:50%;box-shadow:0 0 12px #ff5a2a,inset 0 0 8px rgba(255,90,40,.6);display:none}#w3duel .lk:after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff8a5a}'+
 '#w3duel .fin{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:900 clamp(28px,4.4vw,52px) Bangers,Impact,sans-serif;letter-spacing:.06em;color:#8affc8;text-shadow:0 0 22px #00ff90,0 4px 0 #000;display:none;animation:w3dp2 .32s infinite alternate;text-align:center;line-height:1.05;white-space:nowrap;cursor:pointer}'+
 '#w3duel .fin small{display:block;font:800 clamp(13px,1.6vw,18px) system-ui;letter-spacing:.2em;color:#fff;text-shadow:0 2px 0 #000}@keyframes w3dp2{to{transform:translateX(-50%) scale(1.06);color:#fff}}'+
 '#w3duel .tb{position:absolute;right:18px;width:68px;height:68px;border-radius:50%;border:2px solid rgba(255,220,180,.6);background:rgba(20,8,6,.55);color:#fff;font-weight:900;font-size:11px;letter-spacing:.06em;pointer-events:auto;display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;touch-action:none}'+
 '#w3duel .tb.dg{bottom:200px}#w3duel .tb.br{bottom:280px}#w3duel .tb.ad{bottom:360px}#w3duel.touch .bm{bottom:auto;top:118px}#w3duel.touch .bl{bottom:auto;top:100px}</style>'+
 '<div class="x"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><i class="o"></i></div><div class="hm"><i style="transform:rotate(45deg)"></i><i style="transform:rotate(135deg)"></i><i style="transform:rotate(225deg)"></i><i style="transform:rotate(315deg)"></i></div>'+
 '<svg class="cr" viewBox="0 0 70 70"><circle cx="35" cy="35" r="29" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="3"/><circle class="cf" cx="35" cy="35" r="29" fill="none" stroke="#ff5a7a" stroke-width="4" stroke-linecap="round" stroke-dasharray="182.2" stroke-dashoffset="182.2" transform="rotate(-90 35 35)"/></svg>'+
 '<div class="bl">BUSHIDO</div><div class="bm"><b></b></div><div class="hint"></div><div class="lk"></div><div class="fin">FINISH HIM!<small>'+(touch?'TAP HERE':'PRESS E · Ⓨ')+'</small></div>'+
 (touch?'<div class="tb dg">DODGE</div><div class="tb br">BARRAGE</div><div class="tb ad">AIM</div>':'');if(touch)u.classList.add('touch');document.body.appendChild(u);DUEL.ui=u;
 const q=s=>u.querySelector(s);DUEL.el={x:q('.x'),hm:q('.hm'),cf:q('.cf'),bm:q('.bm b'),bl:q('.bl'),hint:q('.hint'),lk:q('.lk'),fin:q('.fin'),cr:q('svg.cr')};
 DUEL.el.fin.addEventListener('pointerdown',e=>{e.stopPropagation();if(B.st==='break')finisherStart(false)});DUEL.el.fin.style.pointerEvents='auto';
 if(touch){q('.tb.dg').addEventListener('pointerdown',e=>{e.stopPropagation();duelDodge(now())});q('.tb.br').addEventListener('pointerdown',e=>{e.stopPropagation();if(B.st==='break')finisherStart(false);else duelBarrage(now())});
  const ad=q('.tb.ad');ad.addEventListener('pointerdown',e=>{e.stopPropagation();DUEL.touchAds=!DUEL.touchAds;ad.style.background=DUEL.touchAds?'rgba(255,120,60,.6)':'rgba(20,8,6,.55)'})}}
 if(u)u.style.display=on?'block':'none'}
function duelHint(txt,ms){const h=DUEL.el&&DUEL.el.hint;if(!h)return;h.textContent=txt;h.style.opacity=txt?1:0;clearTimeout(h._t);h._t=setTimeout(()=>{h.style.opacity=0},ms||3000)}
// ---------------------------------------------------------------- mouse: click the game to take the mouse; where it cannot be taken (some embedded pages), a click shoots and dragging looks
cv.addEventListener('mousedown',e=>{if(!DUEL.on||W3.cine)return;if(e.button===0)DUEL.lmb=true;else if(e.button===2)DUEL.rmb=true;else if(e.button===1){DUEL.mmb=true;e.preventDefault()}
 if(!pLocked()&&!DUEL.noLock&&!isTouchDev()&&cv.requestPointerLock&&!uiBlock()){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{DUEL.noLock=true})}catch(err){DUEL.noLock=true}DUEL.fbDown=null;return}
 if(!pLocked()&&e.button===0)DUEL.fbDown={x:e.clientX,y:e.clientY,t:now(),drag:false}});
document.addEventListener('mouseup',e=>{if(e.button===0){DUEL.lmb=false;if(DUEL.fbDown&&!DUEL.fbDown.drag&&!pLocked()&&DUEL.on&&now()-DUEL.fbDown.t<.22)DUEL.fbUp=true;DUEL.fbDown=null}else if(e.button===2)DUEL.rmb=false;else if(e.button===1)DUEL.mmb=false});
document.addEventListener('mousemove',e=>{if(!DUEL.on)return;if(DUEL.fbDown&&Math.hypot(e.clientX-DUEL.fbDown.x,e.clientY-DUEL.fbDown.y)>8)DUEL.fbDown.drag=true;
 if(!pLocked()||W3.cine)return;const s=(SET.mouseSens||1)*(DUEL.adsK>.5?.62:1);camYaw-=e.movementX*s*.0032;camPitch=clampN(camPitch+e.movementY*s*.0024*(SET.invertY?-1:1),-1.35,1.45);DUEL.mouseT=now();
 if(DUEL.lock)DUEL.lockBreak+=Math.abs(e.movementX)+Math.abs(e.movementY)});
document.addEventListener('pointerlockchange',()=>{if(DUEL.on&&!pLocked()&&!W3.cine&&!uiBlock()&&B.st!=='dead')duelHint('Click the game to aim with the mouse again',2600)});
document.addEventListener('pointerlockerror',()=>{DUEL.noLock=true});
{const atk=document.getElementById('atk');if(atk){atk.addEventListener('pointerdown',()=>{if(DUEL.on)DUEL.touchFire=true});document.addEventListener('pointerup',()=>{DUEL.touchFire=false});document.addEventListener('pointercancel',()=>{DUEL.touchFire=false})}}
// ---------------------------------------------------------------- his body: capsules between his bones (in his own units, so they grow with him), and his weak points
const BODY=[['Hips','Spine2',.13],['Spine2','Neck',.125],['Neck','Head',.07],['Head','HeadTop_End',.085],
 ['LeftArm','LeftForeArm',.06],['RightArm','RightForeArm',.06],['LeftForeArm','LeftHand',.055],['RightForeArm','RightHand',.055],['LeftHand','LeftHandMiddle1',.06],['RightHand','RightHandMiddle1',.06],
 ['LeftUpLeg','LeftLeg',.075],['RightUpLeg','RightLeg',.075],['LeftLeg','LeftFoot',.058],['RightLeg','RightFoot',.058],['LeftFoot','LeftToeBase',.05],['RightFoot','RightToeBase',.05],['LeftShoulder','LeftArm',.07],['RightShoulder','RightArm',.07]];
// a weak point: [bone, forward offset, up offset, radius] (offsets and radius in his own units)
const WPN={core:['Spine2',.1,.02,.055],head:['Head',.07,.06,.05],handR:['RightHand',0,0,.062],handL:['LeftHand',0,0,.062],kneeR:['RightLeg',.05,0,.05],kneeL:['LeftLeg',.05,0,.05]};
function boneFind(n){let r=null;if(!TY.root)return null;TY.root.traverse(o=>{if(!r&&o.name&&o.name.replace(/_\d+$/,'').replace(/^mixamorig:?/,'')===n)r=o});return r}
function bodyInit(){if(DUEL.body||!TY.root)return;const L=[];
 BODY.forEach(([a,b,r])=>{const A=boneFind(a),Bn=b?boneFind(b):null;if(!A)return;L.push({A,B:Bn,r,n:a,a:new V3(),b:new V3(),R:1})});DUEL.body=L;
 DUEL.wp={};for(const k in WPN){const w=WPN[k],bn=boneFind(w[0]);if(bn)DUEL.wp[k]={bn,f:w[1],u:w[2],r:w[3],p:new V3(),R:1,k}}
 const T=dTex();DUEL.wpFx={};for(const k in DUEL.wp){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.ret,color:0x9affd0,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.renderOrder=20;sp.visible=false;world.add(sp);DUEL.wpFx[k]=sp}}
const _f=new V3(),_u=new V3(0,1,0),HD={up:new V3(0,1,0),face:new V3(0,0,1)};
function bodyTick(){if(!DUEL.body||!B.ty||!TY.g)return;const sc=TY.g.scale.x;TY.g.updateMatrixWorld(true);
 DUEL.body.forEach(q=>{q.A.getWorldPosition(q.a);if(q.B)q.B.getWorldPosition(q.b);else q.b.copy(q.a);q.R=q.r*sc});
 _f.set(Math.sin(B.a),0,Math.cos(B.a));
 // the head: its up runs from the head bone to the top of his skull; his face looks along his facing, bent by that tilt
 {const hc=DUEL.body.find(q=>q.n==='Head');if(hc&&hc.B){HD.up.copy(hc.b).sub(hc.a).normalize();HD.face.copy(_f).addScaledVector(HD.up,-_f.dot(HD.up)).normalize()}else{HD.up.set(0,1,0);HD.face.copy(_f)}}
 for(const k in DUEL.wp){const w=DUEL.wp[k];w.bn.getWorldPosition(w.p);if(k==='head')w.p.addScaledVector(HD.face,w.f*sc).addScaledVector(HD.up,w.u*sc);else w.p.addScaledVector(_f,w.f*sc).addScaledVector(_u,w.u*sc);w.R=w.r*sc}}
// which weak points are open (from what every screen knows: his openings, his powers, the stagger and the break)
function wpOpen(){const t=now(),o={};if(!B.ty||B.st==='dead'||B.st==='fall'||B.st==='land'||B.st==='trans')return o;
 if(B.st==='break'){for(const k in WPN)o[k]=1;return o}
 if(B.openT>t){o.handR=1;o.kneeL=1;o.kneeR=1}if(B.st==='hurt'){o.core=1;o.head=1}
 MX.list.forEach(m=>{const k=t-m.t0;if(m.kind==='beam'&&k<2.8)o.core=1;if(m.kind==='stomp'&&k<1.8){o.kneeR=1;o.kneeL=1}if(m.kind==='summon'&&k<1.8){o.handL=1;o.handR=1}
  if(m.kind==='wrath'&&k<1.6)o.core=1;if(m.kind==='riftslam'&&k>1&&k<2.6){o.handR=1;o.handL=1}if(m.kind==='meteors'&&k<1.5)o.head=1;if(m.kind==='gravity'&&k<1.5)o.core=1});
 // every weak point stays open two seconds after its window closes (the owner)
 const L=B.wpL||(B.wpL={});for(const k in o)L[k]=t+3.5;for(const k in L)if(L[k]>t)o[k]=1;return o}
function wpTick(t){if(FIN.helmet&&!FIN.busy&&B.st!=='dead')finHelmetOff();if(!DUEL.wpFx)return;const o=wpOpen();const was=DUEL.open;DUEL.open=o;let any=false;
 for(const k in DUEL.wpFx){const sp=DUEL.wpFx[k],w=DUEL.wp[k];if(sp.parent!==world)world.add(sp);const on=!!o[k]&&DUEL.on&&!W3.cine;if(on)any=true;
  const a=on?.78+.22*Math.sin(t*11+k.length):0;sp.material.opacity+=(a-sp.material.opacity)*.25;if(w){sp.position.copy(w.p);const s=w.R*(2.6+.35*Math.sin(t*8));sp.scale.set(s,s,1);sp.material.rotation=t*.8}sp.visible=sp.material.opacity>.02}
 if(any&&!Object.keys(was||{}).length&&B.st!=='break'){duelHint(o.core&&!o.handR?'His chest is open — shoot the glow!':o.kneeR&&o.handR?'Weak points open — hands and knees!':o.kneeR?'His knees are open!':o.handR?'His hands are open!':'A weak point is open!',1700);try{sfxTone('sine',990,1480,.18,.05,7000)}catch(e){}}}
// ---------------------------------------------------------------- aim: straight through the crosshair; an open weak point near the crosshair pulls the shot onto it
// the shortest gap between segment p1-q1 and segment p2-q2 (Ericson): squared distance and where on the first segment
function segSeg(p1,q1,p2,q2){const d1x=q1.x-p1.x,d1y=q1.y-p1.y,d1z=q1.z-p1.z,d2x=q2.x-p2.x,d2y=q2.y-p2.y,d2z=q2.z-p2.z,rx=p1.x-p2.x,ry=p1.y-p2.y,rz=p1.z-p2.z;
 const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;let s=0,u=0;
 if(a<=1e-9&&e<=1e-9){s=u=0}else if(a<=1e-9){s=0;u=clampN(f/e,0,1)}else{const c=d1x*rx+d1y*ry+d1z*rz;if(e<=1e-9){u=0;s=clampN(-c/a,0,1)}
  else{const b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;s=den>1e-12?clampN((b*f-c*e)/den,0,1):0;u=(b*s+f)/e;if(u<0){u=0;s=clampN(-c/a,0,1)}else if(u>1){u=1;s=clampN((b-c)/a,0,1)}}}
 const cx=p1.x+d1x*s-(p2.x+d2x*u),cy=p1.y+d1y*s-(p2.y+d2y*u),cz=p1.z+d1z*s-(p2.z+d2z*u);return {d2:cx*cx+cy*cy+cz*cz,s}}
const RC=new THREE.Raycaster(),NDC=new THREE.Vector2(0,.08);
function aimPoint(){cam.updateMatrixWorld();RC.setFromCamera(NDC,cam);const o=RC.ray.origin.clone(),d=RC.ray.direction.clone(),L=800,e=o.clone().addScaledVector(d,L);
 if(B.ty&&DUEL.body&&B.st!=='dead'){
  // an open weak point: under the crosshair, or within a few degrees of it
  let wb=null,wa=.05;for(const k in DUEL.open){const w=DUEL.wp[k];if(!w)continue;const v=w.p.clone().sub(o),dist=v.length(),al=v.dot(d);if(al<=0)continue;
   const perp=Math.sqrt(Math.max(0,dist*dist-al*al)),ang=Math.atan2(Math.max(0,perp-w.R),al);if(ang<wa){wa=ang;wb=k}}
  if(wb)return {p:DUEL.wp[wb].p.clone(),wp:wb,body:true,o,d};
  let best=1e9,hq=null;for(const c of DUEL.body){const r=segSeg(o,e,c.a,c.b);if(r.d2<c.R*c.R){const al=r.s*L-Math.sqrt(c.R*c.R-r.d2);if(al<best){best=al;hq=c}}}
  if(hq)return {p:o.clone().addScaledVector(d,Math.max(2,best)),q:hq,body:true,o,d}}
 for(const en of enemies){if(!en.kind||en.hp<=0||!en.g)continue;const c=new V3(en.x,2.2,en.z),v=c.clone().sub(o),al=v.dot(d);if(al<=0||al>L)continue;if(v.addScaledVector(d,-al).length()<2.6)return {p:c,en,o,d}}
 if(d.y<-.005){const k=-o.y/d.y;if(k<L)return {p:o.clone().addScaledVector(d,k),floor:true,o,d}}
 return {p:o.clone().addScaledVector(d,420),o,d}}
// ---------------------------------------------------------------- shooting
function muzzlePos(out){const S=P2ME()?(P2S.g&&P2S.g.visible?P2S.g:null):(charApi&&charApi.AK&&charApi.AK.userData.duelS);if(S&&S.parent&&S.userData.muzzle){S.updateWorldMatrix(true,false);return out.copy(S.userData.muzzle).applyMatrix4(S.matrixWorld)}
 return out.set(heroPos.x,hero.position.y+2.6,heroPos.z)}
function shotMesh(big,charge){const T=dTex(),g=new THREE.Group();const m=new THREE.Mesh(T.shotGeo,big?new THREE.MeshPhysicalMaterial({map:T.rind,roughness:.35,clearcoat:.5,emissiveMap:T.crack,emissive:new THREE.Color(0xff3a6a),emissiveIntensity:1.2+charge*2.2,envMapIntensity:.9}):T.rindM);
 const r=big?.75+charge*.75:.5;m.scale.set(r,r*1.12,r);m.castShadow=true;g.add(m);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:big?0xff4a74:0xff7a8a,transparent:true,opacity:big?.85:.55,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));gl.scale.setScalar(big?r*6:2.8);g.add(gl);g.userData.r=r;return g}
function duelFire(t,charge,o){if(typeof p2BeamShot==='function')try{p2BeamShot()}catch(e){}/* Stinkza's line every 3rd to 6th shot (the page decides; only when he is Stinkza) */const A=o&&o.to?null:aimPoint();const from=muzzlePos(new V3());const tgt=o&&o.to?o.to:A.p;
 // he turns to the shot (Bushido's blaster tips up toward it; player two points at it)
 if(!o||!o.barrage){const yaw=Math.atan2(tgt.x-heroPos.x,tgt.z-heroPos.z);aimYaw=yaw;aimT=t;heroYaw=yaw;hero.rotation.y=yaw}try{charApi.fire(t)}catch(e){}
 if(P2ME()){P2L.pt=t+.7;P2L.aim.copy(tgt);P2L.hasAim=true;P2L.tgt=null}
 const big=charge>=.25;spawnShot(t,from,tgt,charge,o||{},false);netShot(from,tgt,charge,!!(o&&o.barrage));
 DUEL.shots++;DUEL.recoil=big?1:.45;shake=Math.max(shake,big?.5:.06);W3.kick(big?2.2:.35);if(!o||!o.barrage){fireSnd(big,charge,1);rumble(big?.55:.12,big?.6:.18,big?140:40)}}
// a melon in flight (yours, or a friend's shown on your screen: theirs only splash, their own game deals the damage)
function spawnShot(t,from,tgt,charge,o,remote){const big=charge>=.25;
 const sp=big?120:200,gr=big?24:10;const d=tgt.clone().sub(from),dist=d.length(),T=Math.max(.04,dist/sp);const v=d.multiplyScalar(1/T);v.y+=.5*gr*T;   // aimed so the drop lands it on the crosshair
 const m=shotMesh(big,charge);m.position.copy(from);world.add(m);
 const P={m,v,gr,big,charge,t0:t,life:big?3.4:2.4,prev:from.clone(),r:m.userData.r,spin:new V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),home:o.home||null,barrage:!!o.barrage,remote:!!remote};DUEL.proj.push(P);
 FXK.glow(from.x,from.y,from.z,big?8:3.2,big?[1,.4,.55,1]:[1,.6,.6,1],.16);
 for(let i=0;i<(big?16:5);i++)fxP({x:from.x,y:from.y,z:from.z,vx:v.x*.06+rnd(-5,5),vy:v.y*.06+rnd(-1,6),vz:v.z*.06+rnd(-5,5),life:rnd(.25,.55),s0:big?.5:.3,s1:.08,c0:[1,.22,.32,1],c1:[.7,.08,.12,0],kind:i%2?0:2,grav:30,stretch:1});
 if(big){fxLight(from.x,from.y,from.z,0xff5a7a,2.5,40,.25);for(let i=0;i<5;i++)fxP({x:from.x,y:from.y,z:from.z,vx:rnd(-3,3),vy:rnd(1,4),vz:rnd(-3,3),life:rnd(.6,1.1),s0:1.2,s1:2.6,c0:[.75,.68,.66,.35],c1:[.4,.36,.35,0],kind:3})}
 return P}
// a charged shot sounds deeper; every shot a juicy thump
function fireSnd(big,c,vol){const k=vol===undefined?1:vol;if(k<.05)return;try{if(big){sfxTone('sine',150,38,.42,.17*k,900);sfxRush(.28,.08*k,2400,260);sfxTone('square',90,45,.25,.03*k,500)}else{sfxTone('sine',280,95,.11,.09*k,2200);sfxRush(.06,.035*k,3600,900)}}catch(e){}}
function splatSnd(big,wp){try{sfxRush(big?.26:.1,big?.1:.045,big?1600:2400,big?200:500);sfxTone('triangle',big?120:210,big?50:90,big?.22:.08,big?.08:.04,1200);if(wp)sfxTone('sine',1240,1660,.16,.05,9000)}catch(e){}}
// the whine of a charging melon
let CS=null;function chargeSnd(on,k){try{const ac=audioCtx();if(!ac)return;if(on){if(!CS){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o2.type='sine';f.type='lowpass';f.frequency.value=1400;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(ac.destination);o.start();o2.start();CS={o,o2,g,f}}
  const T=ac.currentTime;CS.o.frequency.setTargetAtTime(110+k*330,T,.05);CS.o2.frequency.setTargetAtTime(220+k*660,T,.05);CS.f.frequency.setTargetAtTime(600+k*2600,T,.05);CS.g.gain.setTargetAtTime(.012+k*.03,T,.04)}
 else if(CS){const T=ac.currentTime;CS.g.gain.setTargetAtTime(0,T,.03);const c=CS;CS=null;setTimeout(()=>{try{c.o.stop();c.o2.stop()}catch(e){}},250)}}catch(e){}}
// the controller shakes in your hands
function rumble(strong,weak,ms){try{if(gpIdx<0)return;const gp=navigator.getGamepads&&navigator.getGamepads()[gpIdx];const va=gp&&gp.vibrationActuator;if(va&&va.playEffect)va.playEffect('dual-rumble',{duration:ms||80,strongMagnitude:clampN(strong,0,1),weakMagnitude:clampN(weak,0,1)})}catch(e){}}
function projTick(t,dt){DUEL.proj=DUEL.proj.filter(p=>{
  // the barrage seeks the open weak points (or his chest)
  if(p.home&&B.ty&&B.st!=='dead'){const w=DUEL.wp[p.home]||DUEL.wp.core;if(w){const want=w.p.clone().sub(p.m.position),L=want.length();if(L>1){want.multiplyScalar(Math.min(160,Math.max(90,p.v.length()))/L);p.v.lerp(want,Math.min(1,dt*3.2))}}}
  p.v.y-=p.gr*dt;const np=p.m.position.clone().addScaledVector(p.v,dt);p.m.children[0].rotation.x+=p.spin.x*dt;p.m.children[0].rotation.y+=p.spin.y*dt;
  // trail
  if(p.big){if(frame%2===0)fxP({x:np.x,y:np.y,z:np.z,vx:rnd(-1,1),vy:rnd(0,2),vz:rnd(-1,1),life:.45,s0:p.r*2,s1:.3,c0:[1,.32,.48,.8],c1:[.6,.1,.2,0],kind:0});if(frame%3===0)fxP({x:np.x,y:np.y,z:np.z,vx:p.v.x*-.04+rnd(-2,2),vy:rnd(-1,2),vz:p.v.z*-.04+rnd(-2,2),life:rnd(.3,.6),s0:.25,s1:.05,c0:[1,.8,.85,1],c1:[1,.3,.4,0],kind:2,stretch:1})}
  else{fxP({x:np.x,y:np.y,z:np.z,vx:p.v.x*.02,vy:p.v.y*.02,vz:p.v.z*.02,life:.22,s0:.9,s1:.15,c0:[1,.5,.6,.8],c1:[1,.2,.3,0],kind:0});if(frame%2===0)fxP({x:np.x,y:np.y,z:np.z,vx:-p.v.x*.03,vy:-p.v.y*.03,vz:-p.v.z*.03,life:.14,s0:.35,s1:.05,c0:[1,.85,.9,1],c1:[1,.4,.5,0],kind:2,stretch:1.2})}
  let hit=null,hq=null,hwp=null,hen=null;const seg=np.clone().sub(p.prev);
  if(B.ty&&B.st!=='dead'&&DUEL.body){let bs=2;
   for(const k in DUEL.open){const w=DUEL.wp[k];if(!w)continue;const r=segSeg(p.prev,np,w.p,w.p),rr=w.R+p.r*.8;if(r.d2<rr*rr&&r.s<bs){bs=r.s;hwp=k;hit=p.prev.clone().addScaledVector(seg,r.s)}}
   if(!hwp)for(const c of DUEL.body){const r=segSeg(p.prev,np,c.a,c.b),rr=c.R+p.r*.6;if(r.d2<rr*rr&&r.s<bs){bs=r.s;hq=c;hit=p.prev.clone().addScaledVector(seg,r.s)}}}
  if(!hit)for(const en of enemies){if(!en.kind||en.hp<=0)continue;if(Math.hypot(np.x-en.x,np.z-en.z)<2.4+p.r&&np.y<6+p.r){hit=np.clone();hen=en;break}}
  if(!hit&&AB.braz)for(const b of AB.braz){if(Math.hypot(np.x-b.x,np.z-b.z)<b.r+p.r&&np.y<(b.top||12)){hit=np.clone();break}}
  if(!hit&&np.y<=p.r*.6){hit=np.clone();hit.y=.2}
  if(!hit&&(Math.hypot(np.x,np.z)>AB.R+60||t-p.t0>p.life)){world.remove(p.m);return false}
  if(hit){melonImpact(hit,p,hq,hwp,hen,t);world.remove(p.m);return false}
  p.prev.copy(np);p.m.position.copy(np);return true})}
function melonImpact(at,p,q,wp,en,t){Astra.hit(at.x,at.y,at.z,wp?0xffd248:0xff4089,p.big?12:6);const big=p.big,onBody=!!(q||wp);
 // far from the camera a burst grows, so it still reads on screen (a hit at seventy paces is as clear as one at twenty)
 const vk=clampN(cam.position.distanceTo(at)/32,1,2.6),pw=(big?.7+p.charge*.9:.3)*vk;
 // juice, rind and seeds
 FXK.glow(at.x,at.y,at.z,big?16*pw:6.5*vk,[1,.35,.45,1],big?.32:.22);FXK.glow(at.x,at.y,at.z,big?6*pw:2.6*vk,[1,.95,.95,1],.14);
 for(let i=0;i<(big?60:18);i++){const a=Math.random()*6.283,e=rnd(-.2,1.2),s=rnd(10,34)*(big?pw:.65*vk);const c=i%6===0?[.3,.78,.32,1]:i%7===0?[.08,.05,.04,1]:[1,.16,.24,1];
  fxP({x:at.x,y:at.y,z:at.z,vx:Math.cos(a)*Math.cos(e)*s,vy:Math.sin(e)*s,vz:Math.sin(a)*Math.cos(e)*s,life:rnd(.4,.95),s0:rnd(.45,1)*(big?1.6:1)*vk,s1:.14*vk,c0:c,c1:[.55,.04,.08,0],kind:i%3===0?2:0,grav:42,drag:.6,stretch:1})}
 for(let i=0;i<(big?6:2);i++)fxP({x:at.x+rnd(-1,1),y:at.y+rnd(-1,1),z:at.z+rnd(-1,1),vx:rnd(-3,3),vy:rnd(0,4),vz:rnd(-3,3),life:rnd(.6,1.2),s0:big?2.5*pw:1.2,s1:big?6*pw:2.6,c0:[.85,.22,.3,.35],c1:[.5,.1,.15,0],kind:3,drag:1.5})
 if(big){fxRing(at.x,at.z,10+pw*10,0xff5a7a,.5);fxLight(at.x,at.y+3,at.z,0xff5a7a,3*pw,70,.4);FXK.smoke(at.x,Math.max(1,at.y),at.z,4,5*pw,[.45,.14,.16,.3]);shardBurst(at,8,pw);shake=Math.max(shake,.9*pw)}
 if(at.y<2.5)floorSplat(at.x,at.z,big?3+pw*4:1.6+Math.random());
 splatSnd(big,!!wp);
 if(onBody&&B.ty&&TY.pose){const kk=big?.5+.6*(p.charge||0):.1;TY.pose.hit=Math.min(1.25,TY.pose.hit+kk*(wp?1.3:1));const rx=Math.cos(B.a),rz=-Math.sin(B.a);TY.pose.side=((at.x-B.px)*rx+(at.z-B.pz)*rz)>0?-1:1}   // he flinches, on every screen
 if(p.remote)return;
 // a charged melon bursts over everyone around it (the owner): his minions in the blast take it too, less toward the edge
 if(big){const R=8+8*(p.charge||0),base=62.5*(.5+(p.charge||0))*DPW()*(p.barrage?.7055:1);for(const e of enemies){if(!e.kind||e.hp<=0||e===en)continue;const d=Math.hypot(e.x-at.x,e.z-at.z);if(d<R+1.5)damageEnemy(e,base*(1-.5*Math.min(1,d/R)),t)}}
 if(en){damageEnemy(en,(big?62.5*(.5+p.charge):14)*DPW()*(p.barrage?.7055:1),t);return}
 if(!onBody){if(big)splashBoss(at,pw,t,p.barrage?.7055:1);return}
 // the damage: weak points count two and a half times; charged melons more again
 let dmg=(p.barrage?16.93:big?50*(.45+p.charge*1.05):12)*DPW();if(wp)dmg*=2.5;
 if(wp){DUEL.meter=Math.min(1,DUEL.meter+(p.barrage?0:big?.14:.06));DUEL.wpHits++}else DUEL.meter=Math.min(1,DUEL.meter+(p.barrage?0:big?.03:.009));
 hitMark(!!wp,big);DUEL.hits++;if(MP.client&&wp&&typeof MPFX!=='undefined')MPFX.wpOut=true;try{dealBoss(dmg,t,at,!!wp,big)}finally{if(typeof MPFX!=='undefined')MPFX.wpOut=false}if(wp&&!MP.client)B.stag+=dmg*1.8;rumble(wp?.35:.15,wp?.5:.25,wp?90:50)}
// a charged melon that bursts beside him still splashes him
function splashBoss(at,pw,t,dk){if(!DUEL.body||!B.ty||B.st==='dead')return;const R=6+pw*6;let near=1e9;for(const c of DUEL.body){const r=segSeg(at,at,c.a,c.b);near=Math.min(near,Math.sqrt(r.d2)-c.R)}
 if(near<R){const k=1-Math.max(0,near)/R;dealBoss(22.5*pw*k*DPW()*(dk||1),t,at,false,true);hitMark(false,true)}}
// damage with its number where the melon burst (the game's own number is kept quiet while the duel deals it)
function dealBoss(dmg,t,at,wp,big){dmg=Math.max(1,Math.round(dmg));DUEL.dmg+=dmg;DUEL.quiet=true;try{damageBoss(dmg,t)}finally{DUEL.quiet=false}
 floatText(at.x,at.y+(wp?4:2.5),at.z,(wp?'✦ ':'')+dmg,wp?'#7affc0':big?'#ffb0c0':'#ffe24a',wp?3.4:big?3:2.2)}
// the stagger meter under his health bar: fills with damage (weak points most), empties on its own; full = he staggers
function stagBar(){const bar=document.getElementById('bossbar');if(!bar)return;let e=document.getElementById('w3stag');if(!e){e=document.createElement('div');e.id='w3stag';e.innerHTML='<i></i><span>STAGGER</span>';bar.appendChild(e);
 const st=document.createElement('style');st.textContent='#w3stag{position:relative;height:9px;margin:5px auto 0;width:62%;border-radius:5px;background:rgba(0,0,0,.55);border:1.5px solid rgba(255,210,58,.7);overflow:hidden}#w3stag i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb020,#ffe066);transition:width .12s}#w3stag span{position:absolute;inset:0;font:800 8px/9px system-ui,sans-serif;letter-spacing:.3em;color:#1a0800;text-align:center;opacity:.75}#w3stag.full i{background:#fff;box-shadow:0 0 10px #ffd23a}';document.head.appendChild(st)}
 const on=DUEL.on&&B.ty&&B.st!=='dead'&&B.st!=='trans';e.style.display=on?'block':'none';if(!on)return;const k=B.st==='hurt'?1:clampN(B.stagK||0,0,1);e.firstChild.style.width=(k*100).toFixed(1)+'%';e.classList.toggle('full',k>=1)}
function hitMark(wp,big){DUEL.hitT=now();DUEL.hitWp=wp;DUEL.hitBig=big}
// juice on the courtyard floor (fades), rind shards that bounce
function floorSplat(x,z,s){const T=dTex();const m=new THREE.Mesh(T.splatGeo,new THREE.MeshBasicMaterial({map:T.splat,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6.28;m.position.set(x,.12,z);m.scale.setScalar(s);world.add(m);
 DUEL.splats.push({m,t0:now()});if(DUEL.splats.length>40){const o=DUEL.splats.shift();world.remove(o.m)}}
function shardBurst(at,n,pw){const T=dTex();for(let i=0;i<n;i++){const m=new THREE.Mesh(T.shardGeo,T.rindM);m.position.copy(at);m.scale.setScalar(.6+pw*.6);m.castShadow=true;world.add(m);
  const a=Math.random()*6.28,s=rnd(8,22);DUEL.shards.push({m,v:new V3(Math.cos(a)*s,rnd(6,18),Math.sin(a)*s),w:new V3(rnd(-12,12),rnd(-12,12),rnd(-12,12)),t0:now()})}
 while(DUEL.shards.length>48){const o=DUEL.shards.shift();world.remove(o.m)}}
function debrisTick(t,dt){DUEL.splats=DUEL.splats.filter(s=>{const k=(t-s.t0)/7;if(k>1){world.remove(s.m);return false}s.m.material.opacity=.85*Math.min(1,(1-k)*2.2);return true});
 DUEL.shards=DUEL.shards.filter(s=>{const k=t-s.t0;if(k>2.2){world.remove(s.m);return false}s.v.y-=40*dt;s.m.position.addScaledVector(s.v,dt);if(s.m.position.y<.15){s.m.position.y=.15;s.v.y*=-.35;s.v.x*=.6;s.v.z*=.6;s.w.multiplyScalar(.6)}
  s.m.rotation.x+=s.w.x*dt;s.m.rotation.y+=s.w.y*dt;s.m.rotation.z+=s.w.z*dt;if(k>1.6)s.m.scale.multiplyScalar(.9);return true})}
// ---------------------------------------------------------------- the dodge roll: about sixteen paces the way you are moving (straight back without a direction); untouchable while you roll
function duelDodge(t){if(!DUEL.on||t-DUEL.dodgeT<.5||deadT>0||W3.cine||paused||FIN.busy)return;
 let mx=(held('right')?1:0)-(held('left')?1:0)+gpMx,mz=(held('back')?1:0)-(held('forward')?1:0)+gpMz;if(Math.hypot(mx,mz)<.25){mx=0;mz=1}const l=Math.hypot(mx,mz);mx/=l;mz/=l;
 const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);DUEL.dodgeDir.set(rx*mx-fx*mz,0,rz*mx-fz*mz).normalize();
 DUEL.dodgeT=t;DUEL.de=0;DUEL.iframe=t+.38;DUEL.perfectWin=t+.22;DNET.rolls++;DUEL.rollYaw=Math.atan2(DUEL.dodgeDir.x,DUEL.dodgeDir.z);
 FXK.dust(heroPos.x,0,heroPos.z,8,5);try{sfxRush(.28,.07,2200,420);sfxTone('sine',160,90,.12,.04,800)}catch(e){}rumble(.2,.3,70)}
function dodgeTick(t,dt){const k=(t-DUEL.dodgeT)/.32;
 const RG=rollTarget(hero,heroCG);
 // sixteen paces over the roll, fast out of the blocks: progress along the eased curve, so a slow frame never shortens it
 if(k>=0&&DUEL.de<1){const kk=Math.min(1,k),ee=1-(1-kk)*(1-kk),st=16*(ee-DUEL.de);DUEL.de=ee;heroPos.x+=DUEL.dodgeDir.x*st;heroPos.z+=DUEL.dodgeDir.z*st;{const rr=Math.hypot(heroPos.x,heroPos.z),M=PLAYR+25;if(rr>M){heroPos.x*=M/rr;heroPos.z*=M/rr}}}
 if(k<0||k>1){if(DUEL.rolled&&RG){RG.rotation.x=0;RG.position.set(0,0,0);DUEL.rolled=false}return}
 const e=1-(1-k)*(1-k);
 hero.position.x=heroPos.x;hero.position.z=heroPos.z;aimYaw=DUEL.rollYaw;aimT=t;heroYaw=DUEL.rollYaw;hero.rotation.y=DUEL.rollYaw;
 if(RG){const hc=2.0*(RG===heroCG?heroCG.scale.x:.62),a=Math.PI*2*e;RG.rotation.x=a;RG.position.set(0,hc-hc*Math.cos(a),-hc*Math.sin(a));DUEL.rolled=true}
 if(frame%2===0){fxP({x:heroPos.x,y:hero.position.y+1.6,z:heroPos.z,life:.4,s0:2.6,s1:1.6,c0:[.55,.75,1,.28],c1:[.4,.6,1,0],kind:0});FXK.dust(heroPos.x,0,heroPos.z,2,2)}}
// your hits taken: none while you roll; a roll just as the blow lands is PERFECT (the meter jumps, a blue flash)
function duelHurtGate(d){if(!DUEL.on)return true;const t=now();if(FIN.busy&&FIN.me)return false;if(t>=DUEL.iframe)return true;
 if(t<DUEL.perfectWin+.03&&t-DUEL.perfectT>.6){DUEL.perfectT=t;DUEL.perfects++;DUEL.meter=Math.min(1,DUEL.meter+.25);floatText(heroPos.x,hero.position.y+6,heroPos.z,'PERFECT!','#9fe4ff',3.6);
  FXK.glow(heroPos.x,hero.position.y+3,heroPos.z,16,[.55,.85,1,1],.3);fxRing(heroPos.x,heroPos.z,16,0x8fd8ff,.45);W3.kick(3);rumble(.6,.9,160);
  try{sfxTone('sine',880,1760,.32,.08,7000);sfxTone('triangle',440,880,.25,.05,4000)}catch(e){}MX.stats.dodges++;DNET.perf++}
 return false}
// ---------------------------------------------------------------- the Melon Barrage: fourteen glowing melons that seek his open weak points
function duelBarrage(t){if(!DUEL.on||DUEL.meter<1||!B.ty||B.st==='dead'||W3.cine||DUEL.barrage)return;DUEL.meter=0;DUEL.barrage={t0:t,n:0};DNET.bar++;duelHint('MELON BARRAGE!',1400);W3.kick(4);rumble(.7,.8,400);
 try{sfxTone('sawtooth',180,900,.7,.08,3000);sfxRush(.6,.06,800,4000)}catch(e){}}
function barrageTick(t){const b=DUEL.barrage;if(!b)return;if(!B.ty||B.st==='dead'){DUEL.barrage=null;return}const k=t-b.t0;const open=Object.keys(DUEL.open||{});
 while(b.n<14&&k>b.n*.075){b.n++;const home=open.length?open[b.n%open.length]:(['core','head','handR','handL'])[b.n%4];const w=DUEL.wp[home]||DUEL.wp.core;if(!w){DUEL.barrage=null;return}
  const to=w.p.clone().add(new V3(rnd(-8,8),rnd(-4,10),rnd(-8,8)));duelFire(t,.85,{to,home,barrage:true});const p=DUEL.proj[DUEL.proj.length-1];if(p){p.v.x+=rnd(-30,30);p.v.y+=rnd(10,40);p.v.z+=rnd(-30,30);p.life=4}
  if(b.n%2)try{sfxTone('sine',300+b.n*40,120,.12,.05,2400)}catch(e){}}
 if(b.n>=14)DUEL.barrage=null}
// ---------------------------------------------------------------- lock-on: the camera keeps his chest (or the open weak point nearest your aim) under the crosshair
function lockTick(t,dt){const L=DUEL.el&&DUEL.el.lk;if(!DUEL.lock||!B.ty||B.st==='dead'||!DUEL.body||W3.cine){if(L)L.style.display='none';if(DUEL.lock&&(!B.ty||B.st==='dead'))DUEL.lock=false;return}
 let tgt=DUEL.wp.core,bd=1e9;cam.updateMatrixWorld();for(const k in DUEL.open){const w=DUEL.wp[k];if(!w)continue;const s=w.p.clone().project(cam);const dd=Math.hypot(s.x,s.y-.08);if(s.z<1&&dd<bd){bd=dd;tgt=w}}
 if(!tgt)return;const s=tgt.p.clone().project(cam);if(s.z>=1)camYaw+=angN(Math.atan2(-(tgt.p.x-cam.position.x),-(tgt.p.z-cam.position.z))-camYaw)*Math.min(1,dt*5);
 else{camYaw-=clampN(s.x,-1.5,1.5)*dt*4.2;camPitch=clampN(camPitch-clampN(s.y-.08,-1.5,1.5)*dt*2.6,-1.35,1.45)}
 if(L){L.style.display=s.z<1?'block':'none';L.style.left=((s.x+1)/2*innerWidth)+'px';L.style.top=((1-s.y)/2*innerHeight)+'px'}
 if(DUEL.lockBreak>420){DUEL.lock=false;DUEL.lockBreak=0;duelHint('Lock-on released',1000)}DUEL.lockBreak=Math.max(0,DUEL.lockBreak-dt*300)}
// ---------------------------------------------------------------- the duel in multiplayer: your friend sees what you do and you see what they do,
// at full quality. Every shot and melon bomb flies from the shooter's own blaster and bursts where it lands; the blaster glows while they charge;
// they turn and point where they aim; their rolls and PERFECT dodges show. (Damage stays with the shooter's own game; the host keeps his health.)
const DNET={seq:0,ring:[],rolls:0,perf:0,bar:0};const rd1=v=>Math.round(v*10)/10;
function netShot(from,to,charge,barrage){if(!MP.on)return;DNET.seq++;DNET.ring.push([DNET.seq,rd1(from.x),rd1(from.y),rd1(from.z),rd1(to.x),rd1(to.y),rd1(to.z),+charge.toFixed(2),barrage?1:0]);if(DNET.ring.length>24)DNET.ring.shift()}   // (a whole barrage fits, even across a slow presence)
W3.duelPres=function(){if(!DUEL.on)return null;let a=null;try{if(!W3.cine&&!FIN.busy){const A=aimPoint();a=[rd1(A.p.x),rd1(A.p.y),rd1(A.p.z)]}}catch(e){}return {c:+DUEL.charge.toFixed(2),a,s:DNET.ring.slice(),r:DNET.rolls,p:DNET.perf,b:DNET.bar}};
// the other players' charge whine, quieter than your own (one voice per player; it stops when they stop or leave)
const PCS={};function peerChargeSnd(id,k){try{const ac=audioCtx();if(!ac)return;let C=PCS[id];
 if(k>.02){if(!C){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o2.type='sine';f.type='lowpass';f.frequency.value=1400;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(ac.destination);o.start();o2.start();C=PCS[id]={o,o2,g,f}}
  const T=ac.currentTime;C.o.frequency.setTargetAtTime(110+k*330,T,.05);C.o2.frequency.setTargetAtTime(220+k*660,T,.05);C.f.frequency.setTargetAtTime(600+k*2600,T,.05);C.g.gain.setTargetAtTime((.012+k*.03)*.5,T,.04)}
 else if(C){const T=ac.currentTime;C.g.gain.setTargetAtTime(0,T,.03);delete PCS[id];setTimeout(()=>{try{C.o.stop();C.o2.stop()}catch(e){}},250)}}catch(e){}}
// the figure a roll turns: player two's figure when that is what shows, else Bushido
function rollTarget(o,cg){const rc=o&&o.userData.rc;if(rc&&rc.kind==='p2'&&rc.wrap&&rc.wrap.visible)return rc.wrap;return cg||null}
function duelPeers(t,dt){if(!MP.on||!MP.players)return;
 for(const id in PCS)if(!MP.players[id]||!MP.players[id].w3d||!DUEL.on)peerChargeSnd(id,0);
 for(const id in MP.players){const P=MP.players[id];if(!P||!P.g||!P.st)continue;const d=P.w3d,N=P.dn||(P.dn={seq:-1,rolls:-1,perf:-1,bar:-1,gun:null,rollT:-9,rolled:false});
  const p2=peerZ(P);
  if(!d||!DUEL.on){if(N.gun)gunVis(N.gun,false);if(N.held&&P.api&&P.api.akHold){P.api.akHold(null);N.held=false}continue}
  // the blaster in their hands: Bushido holds it where he held the AK; player two points it from the fist
  let S=null;
  if(!p2&&P.api&&P.api.AK){try{if(P.api.weapon()!=='ak')P.api.equip('ak')}catch(e){}const AK=P.api.AK;duelRifleOn(AK);if(!N.held&&P.api.akHold){P.api.akHold(N.hold||(N.hold=Object.assign({},DUELHOLD,{pitch:0})));N.held=true}
   AK.userData.akParts.forEach(c=>{if(c.visible)c.visible=false});AK.userData.duelS.visible=true;S=AK.userData.duelS}
  else if(p2){if(d.a){P.p2pt=t+1.2;(P.p2aim||(P.p2aim=new V3())).set(d.a[0],d.a[1],d.a[2])}
   const rc=P.g.userData.rc;if(rc&&rc.kind==='p2'&&rc.C){N.gun=p2GunFor(rc.C);const ok=!P.st.dead&&P.g.visible&&rc.wrap.visible&&!W3.cine;p2GunShow(rc.C,ok);S=N.gun}}
  // their charge glows in their blaster
  if(S&&S.userData.core){const c=+d.c||0,U=S.userData,k=.02+c*.98;U.core.scale.y=k*U.coreLen;U.core.position.z=U.cellZ-U.coreLen/2+k*U.coreLen/2;U.core.material.color.setRGB(1,.22+c*.5,.38+c*.4);U.glow.material.opacity=c*.85;U.glow.scale.setScalar(.01+c*2.2)}
  peerChargeSnd(id,P.st.dead?0:(+d.c||0));
  // their shots, new since the last word from them
  if(Array.isArray(d.s)){if(N.seq<0)N.seq=d.s.length?d.s[d.s.length-1][0]:0;else for(const q of d.s){if(!Array.isArray(q)||q[0]<=N.seq)continue;N.seq=q[0];remoteShot(P,S,q,t)}}
  // their rolls and their PERFECT dodges
  if(N.rolls<0)N.rolls=d.r|0;else if((d.r|0)>N.rolls){N.rolls=d.r|0;N.rollT=t;FXK.dust(P.g.position.x,0,P.g.position.z,14,6);try{fxRing(P.g.position.x,P.g.position.z,9,0xcfe8ff,.3)}catch(e){}try{sfxRush(.28,.035,2200,420);sfxTone('sine',160,90,.12,.02,800)}catch(e){}}
  if(N.bar<0)N.bar=d.b|0;else if((d.b|0)>N.bar){N.bar=d.b|0;try{sfxTone('sawtooth',180,900,.7,.04,3000);sfxRush(.6,.03,800,4000)}catch(e){}const g=P.g.position;try{FXK.glow(g.x,g.y+3,g.z,22,[1,.55,.25,1],.5);fxRing(g.x,g.z,22,0xffa040,.6);floatText(g.x,g.y+7,g.z,'MELON BARRAGE!','#ffb060',3.4)}catch(e){}}
  if(N.perf<0)N.perf=d.p|0;else if((d.p|0)>N.perf){N.perf=d.p|0;const g=P.g.position;FXK.glow(g.x,g.y+3,g.z,16,[.55,.85,1,1],.3);fxRing(g.x,g.z,16,0x8fd8ff,.45);floatText(g.x,g.y+6,g.z,'PERFECT!','#9fe4ff',3);try{sfxTone('sine',880,1760,.32,.04,7000);sfxTone('triangle',440,880,.25,.025,4000)}catch(e){}}
  const RG=P.cg,rk=(t-N.rollT)/.32;
  if(RG){if(rk>=0&&rk<=1){const e=1-(1-rk)*(1-rk),a=Math.PI*2*e,hc=2.0*P.cg.scale.x;RG.rotation.x=a;RG.position.set(0,hc-hc*Math.cos(a),-hc*Math.sin(a));const W=rollTarget(P.g,P.cg);if(W&&W!==RG){W.rotation.x=a;W.position.copy(RG.position)}N.rolled=true;if(frame%2===0){const g=P.g.position;try{fxP({x:g.x,y:g.y+1.6,z:g.z,life:.4,s0:2.6,s1:1.6,c0:[.55,.75,1,.28],c1:[.4,.6,1,0],kind:0})}catch(e){}}}else if(N.rolled){RG.rotation.x=0;RG.position.set(0,0,0);const W=rollTarget(P.g,P.cg);if(W&&W!==RG){W.rotation.x=0;W.position.set(0,0,0)}N.rolled=false}}}}
function remoteShot(P,S,q,t){const from=new V3(q[1],q[2],q[3]),to=new V3(q[4],q[5],q[6]),c=+q[7]||0;
 // from their blaster as it shows here (their position on this screen trails theirs a little), else from where they said
 if(S&&S.visible!==false&&S.userData.muzzle){S.updateWorldMatrix(true,false);const m=S.userData.muzzle.clone().applyMatrix4(S.matrixWorld);if(m.distanceTo(from)<14)from.copy(m)}
 try{if(P.api&&P.api.fire)P.api.fire(t)}catch(e){}
 spawnShot(t,from,to,c,{barrage:!!q[8]},true);const dd=from.distanceTo(cam.position);if(!q[8]||Math.random()<.4)fireSnd(c>=.25,c,clampN(1-dd/160,.15,.8))}
// ---------------------------------------------------------------- every frame in the realm
const edge=(k,v)=>{const was=DUEL.prev[k];DUEL.prev[k]=v;return v&&!was};
function duelTick(t,dt){if(!DUEL.on)return;
 // from his second stage on, player one wears Go-Go mode's look (no powers) (the owner)
 {const want=!P2ME()&&!!B.ty&&B.phase>=3&&!FIN.busy&&B.st!=='dead';/* the Go-Go look from his last stage (the owner: one stage later) */if(want!==!!W3.gl){W3.gl=want;try{setGogoLook(want,want)}catch(e){}}}
camPitch=clampN(camPitch,PITCH_LO,PITCH_HI);try{duelPeers(t,dt)}catch(e){if(!W3._peerErr){W3._peerErr=1;console.error('duel peers',e)}}if(FIN.busy&&!W3.cine&&now()-FIN.t0>1)finRelease();if(!DUEL.body)bodyInit();bodyTick();wpTick(t);projTick(t,dt);debrisTick(t,dt);dodgeTick(t,dt);barrageTick(t);lockTick(t,dt);
 const GS=P2ME()?null:armDuelGun();
 const P2G=P2ME()?p2Shooter():null;
 const dead=B.st==='dead',noGun=dead&&!enemies.some(e=>e.kind&&e.hp>0),busy=W3.cine||deadT>0||paused||uiBlock()||FIN.busy;   // after he falls the blaster still works on anything left standing
 if((uiBlock()||(dead&&$('w3rw')))&&pLocked())try{document.exitPointerLock()}catch(e){}
 // aim: right mouse / LT / the touch AIM button; the camera closes in and slows down
 DUEL.ads=!busy&&!noGun&&(DUEL.rmb||isDown('p:6')||!!DUEL.touchAds);DUEL.adsK+=((DUEL.ads?1:0)-DUEL.adsK)*Math.min(1,dt*9);
 // fire: a press shoots at once; keep holding and a melon bomb charges (the cell and the ring fill); letting go throws it
 const lockFire=pLocked()&&DUEL.lmb,fb=!pLocked()&&DUEL.noLock&&DUEL.fbDown&&!DUEL.fbDown.drag&&now()-DUEL.fbDown.t>.22;
 const fireDown=!busy&&!noGun&&(lockFire||fb||held('attack')||DUEL.touchFire);
 if(fireDown){if(!DUEL.chargeOn){DUEL.chargeOn=true;DUEL.c0=t;DUEL.charge=0;if(!fb&&t-DUEL.fireT>.13){DUEL.fireT=t;duelFire(t,0)}}
  DUEL.charge=clampN((t-DUEL.c0-.24)/1.05,0,1);if(DUEL.charge>0){chargeSnd(true,DUEL.charge);aimT=t}}
 else if(DUEL.chargeOn){DUEL.chargeOn=false;chargeSnd(false);if(DUEL.charge>=.25&&!busy){DUEL.fireT=t;duelFire(t,DUEL.charge)}DUEL.charge=0}
 if(DUEL.fbUp){DUEL.fbUp=false;if(!busy&&!noGun&&t-DUEL.fireT>.13){DUEL.fireT=t;duelFire(t,0)}}
 // he faces the aim while you aim or charge (and briefly after each shot)
 let A=null;if((DUEL.adsK>.4||DUEL.charge>0)&&!busy){A=aimPoint();aimYaw=Math.atan2(A.p.x-heroPos.x,A.p.z-heroPos.z);aimT=t;heroYaw=aimYaw;hero.rotation.y=aimYaw}
 // the shooter: tips up to the aim, kicks back on each shot, the cell glows with the charge
 DUEL.recoil=Math.max(0,DUEL.recoil-dt*5);const c=DUEL.charge;
 if(GS){let want=0;if(t-aimT<.5||c>0||DUEL.adsK>.3){if(!A)A=aimPoint();const m=muzzlePos(new V3());want=clampN(Math.atan2(A.p.y-m.y,Math.hypot(A.p.x-m.x,A.p.z-m.z)),-.5,.9)}
  DUEL.pitch+=(want-DUEL.pitch)*Math.min(1,dt*10);if(charApi.akHold)DUELHOLD.pitch=DUEL.pitch*.32;else charApi.AK.rotation.x-=DUEL.pitch*.32}
 [GS,P2G].forEach(S=>{if(!S)return;const U=S.userData,k=.02+c*.98;U.core.scale.y=k*U.coreLen;U.core.position.z=U.cellZ-U.coreLen/2+k*U.coreLen/2;U.core.material.color.setRGB(1,.22+c*.5,.38+c*.4);U.glow.material.opacity=c*.85+(c>=1?.15*Math.sin(t*28):0);U.glow.scale.setScalar(.01+c*2.2)});
 if(c>0&&frame%3===0){const m=muzzlePos(new V3());fxP({x:m.x+rnd(-1.4,1.4)*c,y:m.y+rnd(-1.4,1.4)*c,z:m.z+rnd(-1.4,1.4)*c,vx:0,vy:0,vz:0,life:.3,s0:.2,s1:.05,c0:[1,.5,.65,1],c1:[1,.3,.5,0],kind:0})}
 if(P2ME()&&P2S_ready()){if(!A)A=aimPoint();P2L.pt=t+1.2;P2L.aim.copy(A.p);P2L.hasAim=true;P2L.tgt=null;p2ShooterPlace(A.p)}
 // dodge · barrage or the finishing strike · lock-on
 if(edge('dodge',!!(isDown('k:q')||isDown('k:control')||isDown('p:1')||isDown('p:5')))&&!busy)duelDodge(t);
 if(edge('sup',!!(isDown('k:e')||isDown('p:3')))&&!busy){if(B.st==='break')finisherStart(false);else duelBarrage(t)}
 if(edge('lock',!!(DUEL.mmb||isDown('k:t')||isDown('p:4')))&&!busy){DUEL.lock=!DUEL.lock&&!!B.ty&&!dead;DUEL.lockBreak=0;duelHint(DUEL.lock?'Locked on · flick the mouse to let go':'Lock-on off',1100)}
 duelHud(t)}
function duelHud(t){const E=DUEL.el;if(!E)return;const dead=B.st==='dead',show=!W3.cine&&(!dead||enemies.some(e=>e.kind&&e.hp>0));
 {const h=document.getElementById('hint');if(h){if(!DUEL.keysShown&&show&&B.ty&&B.st!=='fall'&&B.st!=='land'){DUEL.keysShown=true;DUEL.keysT=now()}const k=now()-DUEL.keysT,v=DUEL.keysShown&&k<14?(k>12?(14-k)/2:1):0;h.style.opacity=v.toFixed(2);h.style.pointerEvents=v>0?'':'none'}}
 E.x.style.display=E.cr.style.display=show?'block':'none';E.bm.parentNode.style.display=E.bl.style.display=show?'block':'none';
 const spread=1+DUEL.recoil*.35-DUEL.adsK*.18;E.x.style.transform='scale('+spread.toFixed(3)+')';E.x.classList.toggle('wp',!!Object.keys(DUEL.open||{}).length);E.x.classList.toggle('on',DUEL.charge>0);
 E.cf.style.strokeDashoffset=(182.2*(1-DUEL.charge)).toFixed(1);E.cf.style.stroke=DUEL.charge>=1?'#ffffff':'#ff5a7a';
 const hk=(t-DUEL.hitT)/.22;E.hm.style.opacity=hk>=0&&hk<1?(1-hk):0;E.hm.classList.toggle('wp',!!DUEL.hitWp);E.hm.style.transform='scale('+((DUEL.hitBig?1.4:1)*(1+Math.max(0,hk)*.3)).toFixed(3)+')';
 E.bm.style.width=(DUEL.meter*100).toFixed(1)+'%';stagBar();E.bl.classList.toggle('full',DUEL.meter>=1);{const h=DUEL.meter>=1?'BUSHIDO READY!<small>'+(isTouchDev()?'TAP BARRAGE':'PRESS E  ·  🎮 Y')+' — MELON BARRAGE</small>':'BUSHIDO<small style="color:#ffe9b0">'+Math.floor(DUEL.meter*100)+'%</small>';if(E.bl._h!==h){E.bl._h=h;E.bl.innerHTML=h}}
 E.fin.style.display=(B.st==='break'&&!FIN.busy&&!W3.cine)?'block':'none';
 if(B.st==='break'&&DUEL.shownBreak!==B.breaks){DUEL.shownBreak=B.breaks;rumble(.5,.5,300);try{sfxTone('sine',220,440,.5,.06,3000)}catch(e){}}}
// ---------------------------------------------------------------- the duel's camera: over his left shoulder (the blaster side), looking where you aim
// It orbits a point at his shoulders, so he stays in the frame however high you look (nearer as you look up, so you never lose him);
// the crosshair sits just above and beside him. The mouse, the right stick and a touch drag all turn it.
const PITCH_LO=-1.13,PITCH_HI=1.11;
const dirE=(y,e)=>new V3(-Math.sin(y)*Math.cos(e),Math.sin(e),-Math.cos(y)*Math.cos(e));
const CAMK={b0:.26,bk:.25,e0:.35,dmin:7,fk:8,sk:.9};
function duelFrameK(){return Math.max(DUEL.adsK||0,.9)}
function duelCamPose(){const K=CAMK,e=clampN(-camPitch*.9+.1,-.9,1.12),y=camYaw,f=dirE(y,e),r=new V3(Math.cos(y),0,-Math.sin(y)),up=Math.max(0,e-K.e0);
 // his shoulders sit a set angle below the middle of the screen (lower as you look up); looking up, the camera comes in low behind him and widens a little
 const fr=bossFrame(),near=fr?fr.near:0,beta=K.b0+up*K.bk,eg=e-beta,g=dirE(y,eg),piv=hero.position.clone();piv.y+=3.3*sizeMul();
 const bg=W3.bigK||0;piv.y+=2.4*sizeMul()*bg;let d=camDist*(1.05+.45*near)*(1-.4*duelFrameK())*(1+.38*bg);if(eg>0)d=Math.min(d,Math.max(K.dmin,(piv.y-1.2)/Math.sin(eg)));
 const side=-(1.6+d*.09)*(1+.25*duelFrameK())*(1+up*K.sk);const p=piv.addScaledVector(g,-d).addScaledVector(r,side);p.y=Math.max(p.y,1.2);
 return {p,l:p.clone().addScaledVector(f,60),fov:(W3.fovT?W3.fovT():55)+up*K.fk+7*bg,d}}
// when the camera comes in close behind him (looking up at the Tyrant), Bushido turns see-through, so his afro never hides the fight
function heroFade(k){const W=hero.userData.rc&&hero.userData.rc.wrap,sig=hero.children.length+'|'+(W?W.uuid:'');
 if(DUEL.fadeM&&DUEL.fadeSig!==sig){const kk=DUEL.fadeK;DUEL.fadeK=-1;fadeApply(0);DUEL.fadeM=null;DUEL.fadeK=kk}
 if(!DUEL.fadeM){DUEL.fadeSig=sig;DUEL.fadeM=[];hero.traverse(o=>{if(!o.isMesh||!o.material||o.userData.noFade)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.userData.noFade)return;if(!m.userData.fd){m.userData.fd={t:m.transparent,o:m.opacity,dw:m.depthWrite}}if(!DUEL.fadeM.includes(m))DUEL.fadeM.push(m)})});DUEL.fadeK=-1}
 if(Math.abs((DUEL.fadeK||0)-k)<.01)return;DUEL.fadeK=k;fadeApply(k)}
function fadeApply(k){const op=1-k;(DUEL.fadeM||[]).forEach(m=>{const f=m.userData.fd;if(!f)return;if(k<.01){if(m.transparent!==f.t){m.transparent=f.t;m.needsUpdate=true}m.opacity=f.o;m.depthWrite=f.dw}else{if(!m.transparent){m.transparent=true;m.needsUpdate=true}m.opacity=f.o*op;m.depthWrite=op>.97}})}
W3.camPost=function(){if(!DUEL.on||W3.cine||fpCam||bossCam){if(DUEL.fadeK)heroFade(0);return}const P=duelCamPose(),sk=SET.shake?shake*shake:0;heroFade(clampN((9.5-P.d)/3.5,0,1)*.65);
 cam.position.set(P.p.x+(Math.random()-.5)*sk*1.2,P.p.y+(Math.random()-.5)*sk*.9,P.p.z+(Math.random()-.5)*sk*1.2);cam.lookAt(P.l);DUEL.camFov=P.fov};
// ---------------------------------------------------------------- THE FINISHING STRIKE: he is on his knee; you leap to his face and break a giant melon over it
// The striker's screen plays it with the striker's own hero; everyone else sees the same film with the striker's figure flying in.
const FIN={busy:false,t0:0,actor:null,me:false,done:false,melon:null,face:null,front:null,land:null,kill:false};
function actorFor(peer){if(!peer||peer===MP.me)return {o:hero,cg:heroCG,api:charApi,redCap:P2ME(),me:true};const P=MP.players&&MP.players[peer];if(P&&P.g)return {o:P.g,cg:P.cg,api:P.api,redCap:peerZ(P),me:false};return null}
function finisherStart(fromNet,peer){if(FIN.busy||B.st!=='break'||!B.ty||!DUEL.on)return;const A=fromNet?actorFor(peer):actorFor(null);FIN.busy=true;FIN.kill=false;
 if(MP.on&&!fromNet)mpQueue({k:'w3fin',p:MP.me});
 // the host keeps him down until the blow lands
 if(!MP.client&&B.brk)B.brk.t0=Math.max(B.brk.t0,now()-8+5.5);
 const t=now();FIN.t0=t;FIN.actor=A;FIN.me=!!(A&&A.me);FIN.done=false;FIN.landed=false;FIN.jumped=false;FIN.killed=false;FIN.killAt=1e9;DUEL.lock=false;DUEL.charge=0;DUEL.chargeOn=false;chargeSnd(false);if(pLocked())try{document.exitPointerLock()}catch(e){}
 bodyTick();const face=(DUEL.wp.head?DUEL.wp.head.p.clone():tyHead(0)());const front=new V3(Math.sin(B.a),0,Math.cos(B.a));FIN.face=face;FIN.front=front;FIN.fdir=HD.face.clone();FIN.fup=HD.up.clone();
 ENV.brkT=0;if(A&&A.me&&charApi)try{charApi.equip('fists')}catch(e){}
 if(A&&A.me){W3.gl=false;try{setGogoLook(false)}catch(e){}try{if(gogo)setGogo(false)}catch(e){}}   // the finishing strike in your own form (the owner)
 finHelmetOff();
 const from=A?A.o.position.clone():new V3(B.px,0,B.pz).addScaledVector(front,40);from.y=Math.max(0,from.y);FIN.from=from;
 // the strike point in front of his face, a high waypoint (round his shoulder if you were behind him), and where you land
 const hit=face.clone().addScaledVector(FIN.fup,6.5).addScaledVector(FIN.fdir,3);
 const side=new V3(front.z,0,-front.x);const toS=from.clone().sub(face);toS.y=0;const behind=toS.dot(front)<0;const sgn=toS.dot(side)>=0?1:-1;
 const mid=from.clone().lerp(hit,.5);mid.y=Math.max(from.y,hit.y)+14;if(behind)mid.addScaledVector(side,sgn*34).addScaledVector(front,18);
 FIN.path=new THREE.CatmullRomCurve3([from.clone(),mid,hit.clone()],false,'centripetal');FIN.hit=hit;FIN.side=side.multiplyScalar(sgn);
 FIN.land=new V3(B.px,0,B.pz).addScaledVector(front,30).addScaledVector(FIN.side,6);
 const SP=()=>FIN.actor?FIN.actor.o.position.clone():FIN.hit.clone();
 const toFace=()=>{const v=FIN.face.clone().sub(SP());v.y=0;return v.lengthSq()>1e-6?v.normalize():FIN.front.clone().negate()};
 const midP=()=>SP().lerp(FIN.face,.5);
 filmPlay([
  // the wind-up: low behind the striker, looking up past him at the kneeling Tyrant; a giant melon forms over his head
  {d:FT.wind,ease:'o',fov:[52,46],blend:.35,p:[()=>SP().addScaledVector(toFace(),-12).addScaledVector(FIN.side,3.2).add(new V3(0,1.6,0)),()=>SP().addScaledVector(toFace(),-9.5).addScaledVector(FIN.side,2.6).add(new V3(0,1.2,0))],
   l:[()=>FIN.face.clone().lerp(SP(),.35),()=>FIN.face.clone().lerp(SP(),.25)]},
  // the leap: tracking alongside as he flies up at the Tyrant's face (both in the frame)
  {d:FT.leap,ease:'s',fov:[50,44],p:[()=>SP().addScaledVector(FIN.side,15).addScaledVector(toFace(),-7).add(new V3(0,-1,0)),()=>SP().addScaledVector(FIN.side,12).addScaledVector(toFace(),-5).add(new V3(0,1.5,0))],
   l:[()=>SP().lerp(FIN.face,.4),()=>SP().lerp(FIN.face,.5)]},
  // the apex, slowed: alongside him at the top of his leap, his whole body in profile, the giant melon raised high, the Tyrant's bowed face below
  {d:FT.apex,ease:'l',fov:[40,35],p:[()=>SP().addScaledVector(FIN.side,15).addScaledVector(FIN.fdir,1.5).add(new V3(0,1.2,0)),()=>SP().addScaledVector(FIN.side,13).addScaledVector(FIN.fdir,1).add(new V3(0,2.2,0))],l:[()=>SP().lerp(FIN.face,.32).add(new V3(0,2.2,0)),()=>SP().lerp(FIN.face,.36).add(new V3(0,1.6,0))]},
  // the blow: from in front of his face as it lands, pulling back while his head snaps (the fall film follows)
  {d:1.5,ease:'o',fov:[42,56],until:()=>B.st==='dead',p:[()=>FIN.face.clone().addScaledVector(FIN.fdir,14).addScaledVector(FIN.side,4.5).addScaledVector(FIN.fup,-1.5),()=>FIN.face.clone().addScaledVector(FIN.fdir,38).addScaledVector(FIN.side,13).add(new V3(0,-4,0))],
   l:[()=>FIN.face.clone(),()=>FIN.face.clone().add(new V3(0,-5,0))],shake:k=>k<.3?2.6*(1-k/.3):0}
 ],{toGame:1.2,ph:'fight',onEnd:()=>{finRelease()}});
 duelHint('',10);try{sfxTone('sine',180,360,.6,.06,2000)}catch(e){}}
function finRelease(){if(!FIN.busy)return;FIN.busy=false;if(FIN.melon){world.remove(FIN.melon);FIN.melon=null}const A=FIN.actor;if(A&&A.me){heroPos.set(FIN.land.x,0,FIN.land.z);hero.position.set(FIN.land.x,0,FIN.land.z);flyY=0}if(A&&A.cg){A.cg.rotation.x=0;A.cg.position.set(0,0,0)}FIN.actor=null}
// the striker's flight, the melon, the blow (runs inside the films)
const FT={wind:.7,leap:1.15,apex:.62};
function finTick(t,dt){if(!FIN.busy||!FIN.t0)return;const k=t-FIN.t0,A=FIN.actor,o=A&&A.o;const T1=FT.wind,T2=T1+FT.leap,T3=T2+FT.apex;
 if(!FIN.melon&&!FIN.done){const m=shotMesh(true,1);m.scale.setScalar(.01);world.add(m);FIN.melon=m}
 let pos=null,air=0,flip=0,melonAt=null,ms=0;
 if(k<T1){pos=FIN.from.clone();const c=clampN((k-.35)/.35,0,1);if(A&&A.cg)A.cg.scale.y=A.cg.scale.x*(1-.18*Math.sin(c*Math.PI*.5));ms=EZ.o(clampN(k/.5,0,1))*1.15;melonAt=pos.clone().add(new V3(0,5.6+ms,0));
  if(frame%2===0)fxP({x:melonAt.x+rnd(-3,3),y:melonAt.y+rnd(-3,3),z:melonAt.z+rnd(-3,3),vx:0,vy:0,vz:0,life:.35,s0:.35,s1:.05,c0:[1,.7,.8,1],c1:[1,.3,.5,0],kind:0})}
 else if(k<T2){const e=EZ.io(clampN((k-T1)/FT.leap,0,1))*.96;pos=FIN.path.getPoint(e);air=1;flip=clampN((k-T1-.1)/.55,0,1);ms=1.15;melonAt=pos.clone().add(new V3(0,6.6,0));
  if(!FIN.jumped){FIN.jumped=true;FXK.dust(FIN.from.x,0,FIN.from.z,18,10);fxRing(FIN.from.x,FIN.from.z,9,0xffe0c0,.4);try{sfxRush(.5,.08,600,2600)}catch(e){}if(A&&A.me)rumble(.4,.6,180)}
  if(frame%2===0)fxP({x:pos.x,y:pos.y+2,z:pos.z,life:.5,s0:3,s1:1,c0:[1,.6,.7,.35],c1:[1,.3,.4,0],kind:0})}
 else if(k<T3){const e=.96+.04*clampN((k-T2)/FT.apex,0,1);pos=FIN.path.getPoint(e);air=1;const sw=clampN((k-T3+.16)/.16,0,1);ms=1.15+sw*.25;
  {const top=finTop(),st=pos.clone().add(new V3(0,6.6+(1-sw)*1.2,0));melonAt=st.lerp(top,sw*sw);melonAt.y+=Math.sin(sw*Math.PI)*1.6}}   // overhead, then straight down onto the top of his head
 else{if(!FIN.done){FIN.done=true;finBlow(t)}if(t>=FIN.killAt)finKill(t);const e=clampN((k-T3)/1.2,0,1);pos=FIN.hit.clone().lerp(FIN.land,EZ.s(e));pos.y=FIN.hit.y*(1-e)+Math.sin(e*Math.PI)*8;air=e<1?1:0;flip=-clampN(e/.7,0,1);
  if(e>=1&&!FIN.landed){FIN.landed=true;FXK.dust(FIN.land.x,0,FIN.land.z,14,8);abyssSfx('boom',.25,0)}}
 if((FIN.landed&&FIN.killed)||k>8){if(!FIN.killed)finKill(t);if(o&&pos){o.position.copy(pos)}finRelease();return}
 if(o&&pos){o.position.copy(pos);if(A.me){heroPos.set(pos.x,0,pos.z);flyY=pos.y}const f=FIN.face.clone().sub(pos);o.rotation.y=Math.atan2(f.x,f.z);if(A.me)heroYaw=o.rotation.y;
  try{if(A.api&&A.api.anim)A.api.anim(t,false,false,air,false)}catch(e){}try{if(typeof MSC!=='undefined')MSC.tick(o,A.cg,A.redCap,air?4:0,t,dt,false,null)}catch(e){}
  if(A.cg){const hc=2.6*A.cg.scale.x;if(flip!==0){const a=Math.PI*2*EZ.io(Math.abs(flip))*Math.sign(flip);A.cg.rotation.x=a;A.cg.position.set(0,hc-hc*Math.cos(a),-hc*Math.sin(a))}else{A.cg.rotation.x=0;A.cg.position.set(0,0,0)}if(k>=T1)A.cg.scale.y=A.cg.scale.x}}
 if(FIN.melon&&melonAt&&air&&A&&A.cg&&!A.redCap&&k<T3-.16){A.cg.updateMatrixWorld(true);const hnd=A.cg.localToWorld(new V3(1.7,4.4,.6));melonAt.copy(hnd).add(new V3(0,1.75*ms/1.15*.85,0))}
 if(FIN.melon&&FIN.done){const q=t-FIN.squashT;if(q>.16){world.remove(FIN.melon);FIN.melon=null}else{const top=finTop(),f=1+q/.16*.6;FIN.melon.visible=true;FIN.melon.position.copy(top).addScaledVector(HD.up,.8*(1-q/.16));FIN.melon.scale.set(FIN.squashS*1.5*f,FIN.squashS*Math.max(.12,.45-q*1.8),FIN.squashS*1.5*f)}}   // it squashes on his skull, then bursts
 else if(FIN.melon){if(melonAt&&!FIN.done){FIN.melon.visible=true;FIN.melon.position.copy(melonAt);FIN.melon.scale.setScalar(Math.max(.01,ms));FIN.melon.children[0].rotation.y+=dt*4;FIN.melon.children[0].material.emissiveIntensity=2+Math.sin(t*20)*.8}else FIN.melon.visible=false}}
function finBlow(t){const f=finTop();FIN.blowK=t-FIN.t0;FIN.killAt=t+.75;FIN.squashT=t;FIN.squashS=FIN.melon?FIN.melon.scale.x:1.4;
 for(let i=0;i<46;i++){const a=Math.random()*6.283,r=rnd(.5,3.2);fxP({x:f.x+Math.cos(a)*r,y:f.y-rnd(0,1),z:f.z+Math.sin(a)*r,vx:Math.cos(a)*rnd(2,7),vy:rnd(-4,3),vz:Math.sin(a)*rnd(2,7),life:rnd(.9,1.8),s0:rnd(.5,1.1),s1:.15,c0:i%6===0?[.3,.8,.32,1]:[1,.18,.28,1],c1:[.6,.05,.1,0],kind:0,grav:38,drag:.3})}   // juice pours down over his face
 setTimeout(()=>finHelmetOn(),150);
 fxImpact(f.x,f.z,2,0xff5a7a);FXK.glow(f.x,f.y,f.z,18,[1,.45,.55,1],.35);fxLight(f.x,f.y+2,f.z,0xff6a8a,3,120,.5);
 for(let i=0;i<90;i++){const a=Math.random()*6.283,e=rnd(-.6,1),s=rnd(20,70);fxP({x:f.x,y:f.y,z:f.z,vx:Math.cos(a)*Math.cos(e)*s+FIN.front.x*20,vy:Math.sin(e)*s,vz:Math.sin(a)*Math.cos(e)*s+FIN.front.z*20,life:rnd(.6,1.4),s0:rnd(.8,1.8),s1:.2,c0:i%5===0?[.3,.8,.32,1]:i%9===0?[.06,.04,.03,1]:[1,.16,.24,1],c1:[.55,.04,.08,0],kind:i%3?0:2,grav:46,drag:.4,stretch:1})}
 shardBurst(f,16,1.6);FXK.smoke(f.x,f.y,f.z,6,12,[.5,.18,.2,.35]);fxRing(f.x,f.z,40,0xff7a9a,.7);
 fade(.75,.04,'#ffd6de');setTimeout(()=>fade(0,.7),90);abyssSfx('boom',1,0);abyssSfx('thunder',.6,.15);try{sfxRush(.6,.12,3000,200);sfxTone('sine',90,30,.8,.18,500)}catch(e){}roar(1.2,2.4);shake=3.4;
 if(FIN.me)rumble(1,1,600);
 floatText(f.x,f.y+8,f.z,'FINISHED!','#8affc8',7)}
// the top of his skull (from the head bone to the skull's top), where the melon comes down
function finTop(){const hc=DUEL.body&&DUEL.body.find(q=>q.n==='Head');if(hc&&hc.B)return hc.b.clone().addScaledVector(HD.up,hc.R*.2);return (FIN.face||new V3(B.px,30,B.pz)).clone().addScaledVector(FIN.fup||HD.up,4)}
// what is left of the melon stays on his head like a helmet, through his fall
function finHelmetOn(){try{if(FIN.helmet)return;const hc=DUEL.body&&DUEL.body.find(q=>q.n==='Head');if(!hc||!hc.A)return;const r=Math.max(1.6,hc.R*1.15);const g=new THREE.Group();
 const out=new THREE.Mesh(new THREE.SphereGeometry(r,20,10,0,Math.PI*2,0,Math.PI*.42),new THREE.MeshStandardMaterial({color:0x2f7a2a,roughness:.55,side:THREE.FrontSide}));
 const inn=new THREE.Mesh(new THREE.SphereGeometry(r*.9,20,10,0,Math.PI*2,0,Math.PI*.42),new THREE.MeshStandardMaterial({color:0xff3a55,roughness:.4,emissive:0x5a0010,emissiveIntensity:.4,side:THREE.BackSide}));
 const rim=new THREE.Mesh(new THREE.TorusGeometry(r*Math.sin(Math.PI*.42)*.95,r*.07,6,24),new THREE.MeshStandardMaterial({color:0xeaf5c0,roughness:.6}));rim.rotation.x=Math.PI/2;rim.position.y=r*Math.cos(Math.PI*.42);
 g.add(out,inn,rim);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.layers.mask=(TY.g&&TY.g.children[0]?TY.g.children[0].layers.mask:1)|1}});
 const top=hc.b.clone(),c=top.clone().addScaledVector(HD.up,-r*.55);g.position.copy(c);g.quaternion.setFromUnitVectors(new V3(0,1,0),HD.up.clone().normalize());g.rotateZ(.25);world.add(g);g.updateMatrixWorld(true);hc.A.attach(g);FIN.helmet=g}catch(e){console.warn('melon helmet',e)}}
function finHelmetOff(){if(FIN.helmet){if(FIN.helmet.parent)FIN.helmet.parent.remove(FIN.helmet);FIN.helmet=null}}
// the kill: the striker's blow (and the host, who keeps the Tyrant's health) ends him, a breath after it lands
function finKill(t){if(FIN.killed)return;FIN.killed=true;if(FIN.me||!MP.client){FIN.kill=true;DUEL.quiet=true;try{if(!MP.client)B.hp=Math.min(B.hp,1);damageBoss(999999,t)}finally{DUEL.quiet=false;FIN.kill=false}}}
// inside every film: shots in the air keep flying, the striker flies, his weak points fade
function duelFilmTick(t,dt){if(!DUEL.on)return;if(DUEL.fadeK)heroFade(0);gunVis(P2S.g,false);for(const id in (MP.players||{})){const N=MP.players[id]&&MP.players[id].dn;if(N&&N.gun)gunVis(N.gun,false)}bodyTick();projTick(t,dt);debrisTick(t,dt);finTick(t,dt);if(DUEL.wpFx)for(const k in DUEL.wpFx){const sp=DUEL.wpFx[k];sp.material.opacity*=.85;sp.visible=sp.material.opacity>.02}}
// ---------------------------------------------------------------- hooks: the duel owns the attack button, the roll owns your hits, the other weapons and modes rest in the realm
(function(){const inDuel=()=>window.W3&&W3.on&&DUEL.on;
 const pa=playerAttack;playerAttack=function(t){if(inDuel())return;return pa(t)};
 const da=doAction;doAction=function(a){if(inDuel()&&['wheel','gogo','firstPerson','flyUp','flyDown','bossCam','faceBoss','cast'].includes(a))return;return da(a)};
 const hp=hurtPlayer;hurtPlayer=function(d){if(window.W3&&W3.on&&!duelHurtGate(d))return;return hp(d)};
 const at=actionsTick;actionsTick=function(dt){if(inDuel()){if(uiBlock())return;const z=(held('zoomIn')?-1:0)+(held('zoomOut')?1:0);if(z)camDist=clampN(camDist+z*22*dt,6,60);return}return at(dt)};
 const ak=akTick;akTick=function(t,dt){if(inDuel())return;return ak(t,dt)};
 const pg=petGunsTick;petGunsTick=function(t,dt){if(inDuel())return;return pg(t,dt)};
 const me=mechEnter;mechEnter=function(t){if(window.W3&&W3.on)return;return me(t)};
 const sr=startRage;startRage=function(t){if(window.W3&&W3.on)return;return sr(t)};
 const sw=setWizard;setWizard=function(on){if(on&&window.W3&&W3.on)return;return sw(on)};
 const su=l2ShowUpgrades;l2ShowUpgrades=function(){if(window.W3&&W3.on){L2.pendingUps=0;return}return su()};
 // while he is on his knee only the finishing strike ends him (the host keeps his health)
 // and the damage table counts only the health he really lost (not what a phase line or his knee soaked up, nor the overkill)
 const od=W3.onDamage;W3.onDamage=function(dmg){const who=MP.hitBy||'me',th0=(B.threat&&B.threat[who])||0,hp0=B.hp+dmg;od(dmg);if(DUEL.on&&B.st==='break'&&!FIN.kill&&B.hp<1)B.hp=1;
  if(B.threat)B.threat[who]=th0+Math.max(0,hp0-Math.max(0,B.hp));B._hpLast=B.hp;B._lastWho=who};
 // dropping to his knee lifts his health back to the knee line: that part of the last blow never landed
 const sb=startBreak;startBreak=function(t){const r=B._hpLast===undefined?0:B.hp-B._hpLast;if(r>0&&B.threat&&B._lastWho&&B.threat[B._lastWho])B.threat[B._lastWho]=Math.max(0,B.threat[B._lastWho]-r);return sb(t)};
 // his knee in the duel: no banner over the call to finish him
 const bf=W3.breakFx;W3.breakFx=function(on){if(on&&DUEL.on){roar(.7,1.6);ENV.brkT=now();duelHint('He is on his knee — the finishing strike is yours',2600);return}return bf(on)};
 const ft=floatText;floatText=function(x,y,z,txt,col,size){if(DUEL.quiet&&typeof txt==='string'&&/^-\d/.test(txt))return;return ft(x,y,z,txt,col,size)};
 // aim friction on a controller: the right stick slows over his open weak points and while you aim
 const pt=padTick;padTick=function(dt){const y0=camYaw,p0=camPitch;const r=pt(dt);if(inDuel()&&!W3.cine&&gpIdx>=0&&now()-DUEL.mouseT>.3){const k=(Object.keys(DUEL.open||{}).length?.65:1)*(DUEL.adsK>.5?.6:1);if(k<1){camYaw=y0+(camYaw-y0)*k;camPitch=p0+(camPitch-p0)*k}}return r}})();
// ---------------------------------------------------------------- HIS LEGS: real knees, planted feet
// The rig's walk barely folds its knees and lets a planted foot slide a little. On top of the clip, every frame while he walks: a foot on the
// floor stays exactly where it landed (a two-bone pull of hip, knee and ankle, the foot keeping the clip's own angle so it lies flat), and a
// swinging leg folds at the knee and lifts its thigh, so every step reads as a heavy creature striding on real joints. It runs on every screen.
const LEG={on:true,L:null,R:null,k:0};
const _lv=[];for(let i=0;i<12;i++)_lv.push(new V3());const _lq=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()];
function legInit(){if(LEG.L||!TY.root)return;const f=n=>{let r=null;TY.root.traverse(o=>{if(!r&&o.isBone&&o.name.replace(/_\d+$/,'').replace(/^mixamorig:?/,'')===n)r=o});return r};
 const mk=sd=>{const up=f(sd+'UpLeg'),leg=f(sd+'Leg'),foot=f(sd+'Foot');if(!up||!leg||!foot||!up.parent)return null;return {up,leg,foot,lock:new V3(),locked:false,w:0,hMin:null,fq:new THREE.Quaternion()}};
 LEG.L=mk('Left');LEG.R=mk('Right')}
// turn a bone (in world space) so the direction `from` swings toward `to`, by weight w
function boneSwing(bone,from,to,w){const q=_lq[0].setFromUnitVectors(from,to);if(w<1)q.copy(_lq[3].identity().slerp(q,Math.max(0,w)));
 const pw=bone.parent.getWorldQuaternion(_lq[1]),bw=bone.getWorldQuaternion(_lq[2]);bw.premultiply(q);bone.quaternion.copy(pw.invert().multiply(bw));bone.updateMatrixWorld(true)}
function boneTurn(bone,axis,ang){const q=_lq[0].setFromAxisAngle(axis,ang),pw=bone.parent.getWorldQuaternion(_lq[1]),bw=bone.getWorldQuaternion(_lq[2]);bw.premultiply(q);bone.quaternion.copy(pw.invert().multiply(bw));bone.updateMatrixWorld(true)}
function legPos(L){L.up.updateWorldMatrix(true,true);return [_lv[0].setFromMatrixPosition(L.up.matrixWorld),_lv[1].setFromMatrixPosition(L.leg.matrixWorld),_lv[2].setFromMatrixPosition(L.foot.matrixWorld)]}
function tyLegs(dt){if(!LEG.on||!TY.root||!TY.g||!dt)return;const st=B.st;if(st==='dead'||st==='fall'||st==='land'||st==='break'){LEG.k=0;return}legInit();if(!LEG.L||!LEG.R)return;
 const walking=TY.curName==='Walk';LEG.k+=((walking?1:0)-LEG.k)*Math.min(1,dt*6);if(LEG.k<.01){LEG.L.locked=LEG.R.locked=false;LEG.L.w=LEG.R.w=0;return}
 const fw=_lv[9].set(Math.sin(B.a),0,Math.cos(B.a));
 for(const L of [LEG.L,LEG.R]){let [H,K,A]=legPos(L);const a=K.distanceTo(H),b=A.distanceTo(K),len=a+b;const h=A.y;
  if(L.hMin===null)L.hMin=h;L.hMin=Math.min(h,L.hMin+dt*len*.06);   // the lowest the ankle has been lately: the floor, as this clip sees it
  const lift=(h-L.hMin)/len,stance=lift<.045;
  // the swing: fold the knee and lift the thigh with the foot's rise
  const sw=sstep(.05,.22,lift)*LEG.k;
  if(sw>.002){const u=_lv[3].copy(K).sub(H).normalize(),v=_lv[4].copy(A).sub(K).normalize(),n=_lv[5].crossVectors(u,v);
   if(n.lengthSq()<1e-4)n.crossVectors(u,_lv[6].copy(fw).negate());n.normalize();boneTurn(L.leg,n,.42*sw);boneTurn(L.up,n,-.16*sw);[H,K,A]=legPos(L)}
  // the stance: the foot stays where it landed
  if(stance&&!L.locked){L.locked=true;L.lock.copy(A)}else if(!stance&&L.locked&&lift>.08)L.locked=false;
  if(L.locked&&L.lock.distanceTo(A)>len*.22)L.locked=false;   // never stretch the leg: let a long stride go
  L.w+=((L.locked?1:0)-L.w)*Math.min(1,dt*(L.locked?14:9));
  if(L.w>.01){L.fq.copy(L.foot.getWorldQuaternion(_lq[3]));const T=_lv[7].copy(A).lerp(L.lock,L.w*LEG.k);
   const d=Math.min(a+b-1e-3,Math.max(Math.abs(a-b)+1e-3,T.distanceTo(H))),dir=_lv[8].copy(T).sub(H).normalize();
   const pole=_lv[3].copy(K).sub(H);pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<1e-6)pole.copy(fw);pole.normalize();
   const ca=Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))),sa=Math.sqrt(1-ca*ca),Kn=_lv[10].copy(H).addScaledVector(dir,a*ca).addScaledVector(pole,a*sa);
   boneSwing(L.up,_lv[4].copy(K).sub(H).normalize(),_lv[5].copy(Kn).sub(H).normalize(),1);[H,K,A]=legPos(L);
   boneSwing(L.leg,_lv[4].copy(A).sub(K).normalize(),_lv[5].copy(T).sub(K).normalize(),1);
   // the foot keeps the angle the clip gave it, so it lies flat on the floor
   const pw=L.foot.parent.getWorldQuaternion(_lq[1]);L.foot.quaternion.copy(pw.invert().multiply(L.fq));L.foot.updateMatrixWorld(true)}}}

// ---------------------------------------------------------------- THE GIANT: DA NAG DABLOON (the owner, Oct 20 21:04 and 21:06)
// "after you kill the last boss ... make an option where you can fight a giant model of this model ... you stay in world 3, but just the dead
// boss despawns, and then this massive version of this guy spawns. It's twice as big as ... Nagrok." His own moves: a Special Beam Cannon, a
// devastating Kamehameha, a Spirit Bomb that grows to four times his size before he throws it at you, a rain of coins, an afro shockwave, a
// coin the size of a house rolled at you, his leap, his punch, and two of Nagrock's powers (the meteors and the gravity well). All nine of the
// model's moves play in the fight. He takes the Tyrant's place in the fight (B): the blaster, its aim, the weak points, the stagger bar, the
// camera and the host's snapshot all follow him, and his powers ride the same broadcast as Nagrock's (MX), so every screen sees and hears the
// same thing at the same moment. Each player is hurt by what their own screen shows (the rule of the whole realm).
const DG={on:false,seq:0,root:null,mesh:null,mx:null,act:{},cur:null,curName:'',bones:{},rest:{},restP:{},s:1,H:88,hN:44,P:null,saved:null,t0:0,ep:[0,0],
 next:0,cds:{},last:'',tgtId:null,tgtT:0,att:{},spd:0,deadT:-9,coinDone:false,panelDone:false,transT:-9,transTo:0,hurtT:-9,vicT:-9,openT:-9,wasFl:false,used:{},tpx:0,tpz:0,fy:[0,0],seenSt:'',stagT:-9,phSaid:1};
W3.DG=DG;
const DCLIP=['Idle','IdleBase','Walk','Run','Jump','Attack','Damage','Victory','Death'];
const DSTN=['enter','idle','mech','hurt','dead','victory','trans'];
// his three stages: health where each begins, what he may use, how long he breathes between moves
const DGP={1:{name:'DA NAG DABLOON',moves:['dgpunch','dgleap','dgcannon','dgrain','dgwave','meteors'],gap:[1.5,2.5]},
 2:{from:.6,name:'PAID IN FULL',sub:'Now he is mad about his money.',moves:['dgpunch','dgleap','dgcannon','dgrain','dgwave','dgkame','dgroll','gravity','meteors'],gap:[1.1,1.9]},
 3:{from:.3,name:'BANKRUPTCY MODE',sub:'He has nothing left to lose. Neither do you.',moves:['dgpunch','dgleap','dgcannon','dgrain','dgwave','dgkame','dgroll','dgbomb','gravity','meteors','summon'],gap:[.7,1.4]}};
const DGCD={dgpunch:3,dgleap:9,dgcannon:10,dgrain:18,dgwave:8,dgkame:20,dgroll:12,dgbomb:42,meteors:26,gravity:22,summon:30};
const DG_KINDS=['dgpunch','dgleap','dgcannon','dgrain','dgwave','dgkame','dgroll','dgbomb'];
DG_KINDS.forEach(k=>{if(MXK.indexOf(k)<0)MXK.push(k)});
// ---- his body: a copy of the Doubloon with its own bones, twice Nagrock's height
function dgNagH(){try{if(!TY.g)return 44;const g=TY.g,s0=g.scale.x;g.scale.setScalar(TY.SC);g.updateMatrixWorld(true);const b=new THREE.Box3();let any=false;
  (TY.meshes||[]).forEach(m=>{if(m.isSkinnedMesh){b.expandByObject(m);any=true}});if(!any)b.setFromObject(g);g.scale.setScalar(s0);g.updateMatrixWorld(true);const h=b.max.y-b.min.y;return h>10&&h<300?h:44}catch(e){return 44}}
// his own copy of the loaded model, with its own bones (the same steps as the page's clone)
function dgClone(P){if(!P||!P.root)return null;const c=P.root.clone(true);const bn={};c.traverse(o=>{if(o.isBone)bn[o.name]=o});let mesh=null;
 c.traverse(o=>{if(o.isSkinnedMesh){const sk=o.skeleton;o.bind(new THREE.Skeleton(sk.bones.map(b=>bn[b.name]),sk.boneInverses),o.bindMatrix);mesh=o}});return {root:c,mesh}}
function dgBuild(P){const C=dgClone(P);if(!C||!C.mesh)return false;const root=C.root,mesh=C.mesh;
 DG.s=DG.H/P.h;root.scale.setScalar(DG.s);
 mesh.material=mesh.material.clone();mesh.material.emissive=new THREE.Color(0x1a1206);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 rimGlow(mesh.material,0xffaa34,3.6,.39);
 DG.bones={};DG.rest={};DG.restP={};root.traverse(o=>{o.layers.set(1);if(o.isBone){DG.bones[o.name]=o;DG.rest[o.name]=o.quaternion.clone();DG.restP[o.name]=o.position.clone()}});
 const g=new THREE.Group();g.add(root);world.add(g);DG.root=g;DG.mesh=mesh;DG.P=P;
 DG.mx=new THREE.AnimationMixer(root);DG.act={};for(const n in P.clips)DG.act[n]=DG.mx.clipAction(P.clips[n]);DG.cur=null;DG.curName='';return true}
// one of his nine moves: from a set point in it (the powers drive their own timing, the same on every screen) or playing freely
function dgClip(n,at,ts,fade){const A=DG.act[n];if(!A)return;const dur=A.getClip().duration;
 if(DG.cur!==A){const prev=DG.cur;A.reset();A.setLoop(at===undefined&&n!=='Death'&&n!=='Victory'?THREE.LoopRepeat:THREE.LoopOnce,Infinity);A.clampWhenFinished=true;A.setEffectiveWeight(1);A.play();
  if(prev)A.crossFadeFrom(prev,fade===undefined?.25:fade,false);DG.cur=A;DG.curName=n;DG.used[n]=1}
 if(at!==undefined){A.timeScale=0;A.time=clampN(at,0,dur-.001)}else A.timeScale=ts||1}
// a pose on top of the move (both arms up for the Spirit Bomb, two fingers on the forehead...): rest pose turned by x/y/z, blended in by w
const DQ=new THREE.Quaternion(),DE=new THREE.Euler();
function dgBend(n,x,y,z,w){const b=DG.bones[n],r=DG.rest[n];if(!b||!r||!(w>0))return;DE.set(x,y,z);DQ.setFromEuler(DE).premultiply(r);b.quaternion.slerp(DQ,Math.min(1,w))}
function dgBoneW(n,out){const b=DG.bones[n];if(!b)return out.set(B.px,DG.H*.5,B.pz);return b.getWorldPosition(out)}
// ---- start (the host's button on Nagrock's end screen, or the same fight again): everyone runs this from the same values
W3.dblStart=function(fromNet,ev){if(MP.on&&!fromNet&&MP.client)return;if(!W3.on)return;
 const go=P=>{if(!W3.on)return;let seq,ep;if(fromNet&&ev&&ev.seq){seq=+ev.seq;ep=[+ev.x||0,+ev.z||0];if(DG.on&&DG.seq===seq)return}else{seq=(DG.seq|0)+1+((Math.random()*1000)|0)*100;ep=dgLandSpot();if(MP.on)mpQueue({k:'w3again',dbl:1,seq,x:ep[0],z:ep[1]})}
  dgStartLocal(seq,now(),ep,P)};
 if(typeof window.dblLoad!=='function'){toast('Da Nag Dabloon is not in this version');return}
 toast('Da Nag Dabloon is coming…');window.dblLoad().then(go).catch(e=>{console.warn('giant doubloon',e);toast('Da Nag Dabloon could not load')})};
// where he lands: the middle, unless someone is standing there (then the far side of the arena from them)
function dgLandSpot(){const L=players();let cx=0,cz=0;L.forEach(p=>{cx+=p.x;cz+=p.z});if(L.length){cx/=L.length;cz/=L.length}
 if(!L.some(p=>Math.hypot(p.x,p.z)<60))return [0,0];const a=Math.atan2(-cx,-cz);return [r1(Math.sin(a)*55),r1(Math.cos(a)*55)]}
function dgStartLocal(seq,t0,ep,P){P=P||DG.P;if(!P){if(typeof window.dblLoad==='function')window.dblLoad().then(Q=>{if(!DG.on||DG.seq!==seq)dgStartLocal(seq,t0,ep,Q)}).catch(()=>{});return false}
 dgEnd(true);
 // Nagrock is gone (he stays in the abyss), his reward chest and its light too; his powers stop
 try{mxClear();if(TY.g&&TY.g.parent)TY.g.parent.remove(TY.g)}catch(e){}
 try{if(typeof rewardHide==='function')rewardHide();if(RW.chest){world.remove(RW.chest);RW.chest=null}RW.rays.forEach(r=>world.remove(r));RW.rays=[];FIN.busy=false}catch(e){}
 DG.hN=dgNagH();DG.H=2*DG.hN;if(!dgBuild(P)){toast('Da Nag Dabloon could not load');return false}
 DG.on=true;DG.seq=seq;DG.t0=t0;DG.ep=ep;DG.next=t0+9;DG.cds={};DG.last='';DG.att={};DG.tgtId=null;DG.tgtT=0;DG.spd=0;DG.deadT=-9;DG.coinDone=false;DG.panelDone=false;DG.transT=-9;DG.hurtT=-9;DG.vicT=-9;DG.openT=-9;DG.used={};DG.phSaid=1;DG.stagT=t0;
 DG.saved=DG.saved||{body:DUEL.body,wp:DUEL.wp};
 const hp=Math.round(tyHPmax()*1.25);
 Object.assign(B,{ty:true,lava:false,g:DG.root,px:ep[0],pz:ep[1],x:ep[0],z:ep[1],a:Math.atan2(-ep[0],-ep[1]||1),y:600,hp,maxHp:hp,R:30,AY:50,HY:44,HH:46,CY:44,st:'enter',stT:t0,atk:null,phase:1,stag:0,stagK:0,stagT:t0,openT:-9,coreT:-9,
  tgt:null,tgtT:0,threat:{},cds:{},nextAtk:t0+9,tauntT:t0+30,dead:-9,flash:-9,waves:[],trans:null,inv:false,breaks:2,brk:null,mxNext:t0+9,lastMx:'',won:false,sunk:false,an:0,wrathN:0,comboAt:0,fightSeen:true,wpL:{},mxArms:0});
 DG.tpx=B.px;DG.tpz=B.pz;boss=B;RW.fightT0=t0;RW.deaths=0;MX.stats.dodges=0;MX.stats.hits=0;RW.shown=true;
 Object.assign(DUEL,{meter:0,perfects:0,wpHits:0,shots:0,hits:0,dmg:0,barrage:null,lock:false,shownBreak:-1});
 dgBody();{const w0=now();dgWarm();const w=now()-w0;if(w>.05&&!MP.client){DG.t0+=w;DG.next+=w;B.stT+=w}}   // (the host's arrival starts after the compile, so none of it is skipped)
 const bar=$('bossbar');if(bar){bar.style.display='block';const n=$('bossn');if(n)n.textContent='DA NAG DABLOON · THE GIANT';const f=$('bossf');if(f)f.style.width='100%';
  const bg=$('bossbg');if(bg){bg.querySelectorAll('.w3n').forEach(e=>e.remove());bg.style.position='relative';[DGP[2].from,DGP[3].from].forEach(v=>{const nn=document.createElement('div');nn.className='w3n';nn.style.cssText='position:absolute;top:-2px;bottom:-2px;width:2px;background:#ffd27a;box-shadow:0 0 6px #ffb020;left:'+(v*100)+'%';bg.appendChild(nn)})}}
 if(W3.envReset)try{W3.envReset()}catch(e){}
 try{musicW2(null)}catch(e){}
 // everyone starts his fight fresh: full health, lives back (like Nagrock's rematch)
 try{livesReset();deadT=0;if(hero){hero.visible=true;hero.rotation.x=0}playerHP=maxHP();updateHUD()}catch(e){}
 DG.entFx={};return true}
// his body for the blaster: capsules between his bones (the coin, the afro, arms, legs), and his weak points (the face of the coin, the top of
// the afro, his hands and his knees), kept in world units every frame
function dgBody(){const S=DG.s,cap=(a,b,r,n)=>({A:DG.bones[a],B:b?DG.bones[b]:null,r:r*S,n,a:new V3(),b:new V3(),R:r*S});
 DG.body=[cap('Spine','AfroBase',.62,'coin'),cap('AfroBase','AfroTop',.62,'afro'),cap('UpperArm_L','LowerArm_L',.1,'armL'),cap('UpperArm_R','LowerArm_R',.1,'armR'),cap('LowerArm_L','Hand_L',.09,'foreL'),cap('LowerArm_R','Hand_R',.09,'foreR'),
  cap('UpperLeg_L','LowerLeg_L',.12,'thighL'),cap('UpperLeg_R','LowerLeg_R',.12,'thighR'),cap('LowerLeg_L','Foot_L',.1,'shinL'),cap('LowerLeg_R','Foot_R',.1,'shinR'),cap('Foot_L','Toes_L',.09,'footL'),cap('Foot_R','Toes_R',.09,'footR')].filter(q=>q.A);
 const wp=(bn,f,u,r,k)=>({bn:DG.bones[bn],f:f*S,u:u*S,r:r*S,R:r*S,p:new V3(),k});
 DG.wp={core:wp('Spine',.32,.5,.17,'core'),head:wp('AfroTop',.05,0,.2,'head'),handR:wp('Hand_R',0,0,.12,'handR'),handL:wp('Hand_L',0,0,.12,'handL'),kneeR:wp('LowerLeg_R',.1,0,.12,'kneeR'),kneeL:wp('LowerLeg_L',.1,0,.12,'kneeL')};
 for(const k in DG.wp)if(!DG.wp[k].bn)delete DG.wp[k];
 DUEL.body=DG.body;DUEL.wp=DG.wp;
 if(!DUEL.wpFx)try{const T=dTex();DUEL.wpFx={};for(const k in DG.wp){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.ret,color:0x9affd0,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.renderOrder=20;sp.visible=false;world.add(sp);DUEL.wpFx[k]=sp}}catch(e){}}
function dgBodyTick(){if(!DG.root)return;DG.root.updateMatrixWorld(true);const f=new V3(Math.sin(B.a),0,Math.cos(B.a));
 DG.body.forEach(q=>{q.A.getWorldPosition(q.a);if(q.B)q.B.getWorldPosition(q.b);else q.b.copy(q.a)});
 for(const k in DG.wp){const w=DG.wp[k];w.bn.getWorldPosition(w.p);w.p.addScaledVector(f,w.f);w.p.y+=w.u}}
// which weak points are open: what his move leaves exposed, plus two seconds after (the same rule as Nagrock)
function dgWpOpen(){const t=now(),o={};if(!DG.on||B.st==='dead'||B.st==='enter'||B.st==='trans')return o;
 if(B.st==='hurt'){o.core=1;o.head=1}if(DG.openT>t){o.kneeR=1;o.kneeL=1}
 MX.list.forEach(m=>{if(m.done)return;const k=t-m.t0;
  if(m.kind==='dgcannon'&&k<2.4)o.head=1;if(m.kind==='dgkame'&&k>1&&k<3.9){o.handR=1;o.handL=1;o.core=1}if(m.kind==='dgbomb'&&k>1&&k<8)o.core=1;
  if(m.kind==='dgpunch'&&k>.3&&k<1.4)o.handR=1;if(m.kind==='dgroll'&&k<1.4){o.handR=1;o.handL=1}if(m.kind==='dgwave'&&k<1)o.head=1;if((m.kind==='meteors'||m.kind==='gravity')&&k<1.5)o.core=1});
 const L=B.wpL||(B.wpL={});for(const k in o)L[k]=t+3.5;for(const k in L)if(L[k]>t)o[k]=1;return o}
// ---- every material his powers use, built once and compiled while he arrives (so the first Kamehameha or Spirit Bomb never hitches)
function dgWarm(){if(DG.warmed)return;DG.warmed=true;try{const g=new THREE.Group(),m={fx:[]};const add=o=>{o.layers.set(1);o.frustumCulled=false;g.add(o);return o};
  add(dgCoinMesh(3,1));const b=dgBall(m,2,0x2a6aff,0xd8f2ff);m.fx.forEach(o=>{if(o.parent)o.parent.remove(o)});add(b);
  add(new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,8,1,true),glowMat(0xffffff,.8)));add(new THREE.Mesh(dgHelix(1,1,2),glowMat(0xffe070,.9)));
  add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),dgFloorMat()));const sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sheetMat(0x7ac0ff,.6,2));sh.material.side=THREE.DoubleSide;add(sh);
  const te=new THREE.Mesh(new THREE.CircleGeometry(2,16),teleMat());add(te);const tr=new THREE.Mesh(new THREE.PlaneGeometry(2,2),teleMat(1));add(tr);
  add(new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})));
  add(new THREE.Mesh(new THREE.TorusGeometry(2,.3,8,24),glowMat(0xffc040,.95)));
  const c=cam;g.position.copy(c.position).addScaledVector(c.getWorldDirection(new V3()),30);world.add(g);g.updateMatrixWorld(true);try{R.compile(S,c)}finally{world.remove(g)}}catch(e){console.warn('giant warm-up',e)}}
// ---- the end of the giant (a new fight, Nagrock again, or leaving): his body goes, the blaster gets Nagrock's body back
function dgEnd(quiet){if(DG.dbg)DG.dbg.push(['CALL','dgEnd',(new Error().stack||'').split('\n').slice(2,5).join(' | ')]);if(DG.root&&DG.root.parent)DG.root.parent.remove(DG.root);if(DG.mx)try{DG.mx.stopAllAction()}catch(e){}
 if(DG.mesh&&DG.mesh.material)try{DG.mesh.material.dispose()}catch(e){}DG.root=null;DG.mesh=null;DG.mx=null;DG.cur=null;DG.curName='';
 if(DG.on&&DG.saved){DUEL.body=DG.saved.body;DUEL.wp=DG.saved.wp}DG.saved=null;DG.on=false;dgPanelHide();if(!quiet)mxClear()}
// ---- the host's mind
function dgPick(t){const L=players();if(!L.length)return null;const dt=Math.min(.1,Math.max(0,t-(DG.attT===undefined?t:DG.attT)));DG.attT=t;
 const idOf=p=>p===MP_LOCAL?'me':p.peer;const cur=L.find(p=>idOf(p)===DG.tgtId);if(cur)DG.att[DG.tgtId]=(DG.att[DG.tgtId]||0)+dt;if(cur&&t<DG.tgtT)return cur;
 let best=null,ba=1e18,bd=1e9;for(const p of L){const a=DG.att[idOf(p)]||0,d=Math.hypot(p.x-B.px,p.z-B.pz);if(a<ba-.5||(Math.abs(a-ba)<=.5&&d<bd)){ba=a;bd=d;best=p}}
 DG.tgtId=idOf(best);DG.tgtT=t+rand(7,10);return best}
function dgChoose(d,t){const P=DGP[B.phase];const ok=P.moves.filter(k=>MXD[k]&&t>=(DG.cds[k]||0)&&k!==DG.last&&!(k==='dgpunch'&&d>70)&&!(k==='dgwave'&&d>95)&&!(k==='dgleap'&&d<40)&&!(k==='dgroll'&&d<36)&&!(k==='summon'&&enemies.filter(e=>e.kind&&e.hp>0).length>=4));
 if(!ok.length)return null;const w=ok.map(k=>k==='dgpunch'?(d<55?3:1):k==='dgbomb'?3:k==='dgkame'?2:k==='dgleap'&&d>90?2:1);let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<ok.length;i++){r-=w[i];if(r<=0)return ok[i]}return ok[ok.length-1]}
function dgStartMove(k,t){const D=MXD[k];const P=D.start();mxStart(k,P);DG.last=k;DG.cds[k]=t+(DGCD[k]||12)/(B.phase===3?1.3:1);const g=DGP[B.phase].gap;DG.next=t+D.dur*(D.blocking===false?.35:1)+rand(g[0],g[1]);if(D.blocking!==false&&!MP.client)B.st='mech'}
function dgBrain(t,dt){if(B.st==='dead')return;
 if(B.st==='trans'){if(t-DG.transT>=3.6){B.phase=DG.transTo;B.inv=false;B.st='idle';DG.next=t+.6;if(B.phase===3){DG.last='';dgStartMove('dgbomb',t)}}return}
 if(B.st==='hurt'){if(t-DG.hurtT>=.95){B.st='idle';B.coreT=t+2}return}
 // a stage line crossed: he powers up (untouchable while he does)
 if(B.phase<3&&B.hp<=Math.ceil(B.maxHp*DGP[B.phase+1].from)&&!mxBusy()){dgTransStart(B.phase+1,t);return}   // (the same rounding as the line his health is held at)
 if(B.st==='mech'){if(!mxBusy())B.st='idle';else return}
 const tp=dgPick(t);
 if(!tp){DG.spd=0;if(B.st!=='victory'){B.st='victory';DG.vicT=t}return}
 if(B.st==='victory')B.st='idle';
 // the stagger: enough damage in a short time knocks him off balance (between his moves)
 B.stag=Math.max(0,B.stag-B.maxHp*.0022*dt);B.stagK=Math.min(1,B.stag/(B.maxHp*.045));
 if(B.stag>B.maxHp*.045&&t-DG.stagT>7){B.stag=0;DG.stagT=t;B.st='hurt';DG.hurtT=t;DG.spd=0;return}
 const dx=tp.x-B.px,dz=tp.z-B.pz,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz),off=angN(want-B.a);
 if(t>=DG.next&&!mxBusy()&&Math.abs(off)<.9){const k=dgChoose(d,t);if(k){B.a+=off*.85;DG.spd=0;dgStartMove(k,t);return}}
 // closing in: a heavy walk, a slow-motion run from far away (his feet set the pace, so he never slides)
 B.a+=clampN(off,-1,1)*Math.min(1,dt*1.5);
 const stop=d<62;if(stop){DG.spd=0;return}
 const sp=d>130?34:20;DG.spd=sp;B.px+=Math.sin(B.a)*sp*dt;B.pz+=Math.cos(B.a)*sp*dt;const rr=Math.hypot(B.px,B.pz),M=AB.R-34;if(rr>M){B.px*=M/rr;B.pz*=M/rr}}
function dgTransStart(to,t){if(DG.dbg)DG.dbg.push(['CALL','dgTransStart',(new Error().stack||'').split('\n').slice(2,5).join(' | ')]);mxClear();B.st='trans';B.inv=true;DG.transT=t;DG.transTo=to;DG.spd=0;dgTransFx(to)}
function dgTransFx(to){const P=DGP[to];try{bigBanner(P.name,P.sub,'#ffd27a',2600)}catch(e){bossYell(P.name,P.sub)}abyssSfx('roar',.6,0);abyssSfx('thunder',.6,.2);shake=Math.max(shake,1.6);AB.flash=.5;
 FXK.glow(B.x,40,B.z,120,[1,.85,.4,1],.7);fxLight(B.x,60,B.z,0xffc040,8,260,1.2);fxRing(B.px,B.pz,150,0xffc040,1);if(typeof dblChing==='function')try{dblChing(heroPos.x,heroPos.z,.6,.8,6)}catch(e){}}
// ---- the host's snapshot of him (what every other screen needs to show the same giant)
function dgSnap(){const t=now();const s={dg:DG.seq,ep:DG.ep,et:r2(t-DG.t0),p:[r1(B.px),r1(B.pz),r2(B.a),r1(B.y)],hp:B.hp|0,mh:B.maxHp|0,st:DSTN.indexOf(B.st),ph:B.phase,sp:r1(DG.spd||0),sg:r2(B.stagK||0)};
 if(B.st==='trans')s.tr=[DG.transTo,r2(t-DG.transT)];if(B.st==='hurt')s.hu=r2(t-DG.hurtT);if(B.st==='victory')s.vi=r2(t-DG.vicT);if(DG.openT>t)s.op=r2(DG.openT-t);if(B.st==='dead')s.dm=B.threat;
 const mx=mxSnap();if(mx.length)s.mx=mx;return s}
function dgApply(s){if(!W3.on)return;const t=now();
 if(!DG.on||DG.seq!==s.dg){if(!dgStartLocal(s.dg,t-(+s.et||0),Array.isArray(s.ep)?s.ep:[0,0]))return}
 else if(B.st==='enter'&&s.et!==undefined){const t0=t-(+s.et||0);if(Math.abs(t0-DG.t0)>.25)DG.t0=t0}   // the arrival keeps the host's clock
 DG.tpx=+s.p[0]||0;DG.tpz=+s.p[1]||0;B.a=+s.p[2]||0;B.y=+s.p[3]||0;if(s.mh)B.maxHp=s.mh;DG.spd=+s.sp||0;B.stagK=+s.sg||0;if(s.op)DG.openT=t+(+s.op);
 if(B.st==='enter'&&Math.abs(DG.tpx-B.px)+Math.abs(DG.tpz-B.pz)>40){B.px=DG.tpx;B.pz=DG.tpz}
 const st=DSTN[s.st|0]||'idle';
 if(st!=='dead')B.hp=Math.max(1,s.hp|0);
 if(s.ph&&s.ph!==B.phase&&st!=='trans')B.phase=s.ph;
 if(st==='dead'&&B.st!=='dead'){B.hp=0;W3.bossDied(t)}
 else if(st!=='dead'){
  if(st==='trans'&&B.st!=='trans'&&Array.isArray(s.tr)){DG.transT=t-(+s.tr[1]||0);DG.transTo=s.tr[0]|0;mxClear();dgTransFx(DG.transTo)}
  if(st==='hurt'&&B.st!=='hurt'){DG.hurtT=t-(+s.hu||0);abyssSfx('grunt',.7,0);floatText(B.x,DG.H*.75,B.z,'STAGGERED!','#ffd23a',6)}
  if(st==='victory'&&B.st!=='victory')DG.vicT=t-(+s.vi||0);
  B.st=st}
 if(s.dm)B.threat=s.dm;
 mxApply(s.mx)}
// ---- every frame, every screen
function dgRec(){if(!DG.dbg)return;const t=now();const k=MX.list.filter(m=>!m.done).map(m=>m.kind+'@'+(t-m.t0).toFixed(1)).join(',');const key=B.st+'|'+k.replace(/@[0-9.]+/g,'');if(DG.dbgT!==undefined&&t-DG.dbgT>.5)DG.dbg.push(['GAP',+(t-DG.dbgT).toFixed(2)]);DG.dbgT=t;if(key!==DG.dbgK){DG.dbgK=key;DG.dbg.push([+t.toFixed(2),B.st,k,frame])}}
function dgFrame(t,dt){if(!DG.on||!DG.root)return;dgRec();
 if(!MP.client){if(B.st==='enter')dgEnterHost(t);else if(B.st!=='dead')dgBrain(t,dt)}
 else{const k=Math.min(1,dt*6);B.px+=(DG.tpx-B.px)*k;B.pz+=(DG.tpz-B.pz)*k}
 dgEnter(t,dt);mxTick(t,dt);dgWavesTick(t);if(W3.envTick)try{W3.envTick(t,dt)}catch(e){}
 dgAnimate(t,dt);
 const g=DG.root;g.position.set(B.px,B.y,B.pz);g.rotation.y=B.a;g.visible=!(B.st==='enter'&&t-DG.t0<1.6);g.updateMatrixWorld(true);
 dgPose(t,dt);g.updateMatrixWorld(true);
 // hit tests follow his body, not his feet
 {const h=dgBoneW('Hips',new V3());B.x=h.x;B.z=h.z}
 // his footsteps shake the ground near you
 ['Foot_L','Foot_R'].forEach((n,i)=>{const p=dgBoneW(n,new V3()),up=DG.s*.2,dn=DG.s*.12;if(p.y>up+B.y)DG.fy[i]=1;else if(DG.fy[i]&&p.y<dn+B.y){DG.fy[i]=0;if(B.st!=='dead'&&B.st!=='enter'&&B.y<1){const d=Math.hypot(p.x-heroPos.x,p.z-heroPos.z);shake=Math.max(shake,clampN(1.3-d/120,0,1));if(d<220)abyssSfx('step',clampN(.7-d/320,.08,.6),0);FXK.dust(p.x,0,p.z,6,12)}}});
 // nobody walks through him
 {const dx=heroPos.x-B.x,dz=heroPos.z-B.z,d=Math.hypot(dx,dz),rr=24;if(d<rr&&d>.01&&B.st!=='dead'&&hero.position.y<DG.H*.6&&B.y<10){heroPos.x=B.x+dx/d*rr;heroPos.z=B.z+dz/d*rr}}
 // the hit flash and the bar
 const fl=t-B.flash<.12;if(fl!==DG.wasFl&&DG.mesh){DG.wasFl=fl;DG.mesh.material.emissive.setHex(fl?0x6a1a0a:0x1a1206)}
 const f=$('bossf');if(f)f.style.width=Math.max(0,B.hp/B.maxHp*100)+'%';
 if(B.st==='dead')dgDeadTick(t)}
// his rings of force (the landing, the leap, the punch from stage two, the afro shockwave, the bomb): Nagrock's rings, but a ring hurts you if
// it crossed where you stand at any moment since the last frame, so a slow frame can never let one slip past you unnoticed
function dgWavesTick(t){const RM=6+2.8*40;B.waves=B.waves.filter(w=>{const k=t-w.t,r=6+k*40;w.m.scale.set(r,r,Math.max(1,3-k));w.m.material.opacity=Math.max(0,1-k/2.8);
  const r1_=Math.min(r,RM),r0=w.rp===undefined?6:w.rp;w.rp=r1_;
  if(!w.hit&&deadT<=0&&k>=0){const d=Math.hypot(heroPos.x-w.x,heroPos.z-w.z);if(d>r0-3.2&&d<r1_+3.2&&!heroAir()){w.hit=true;MX.stats.hits++;hurtPlayer(Math.round(12*dmgMul()))}}
  if(k>2.8){world.remove(w.m);w.m.geometry.dispose();return false}return true})}
// ---- which of his nine moves plays now
function dgActive(){const t=now();for(let i=MX.list.length-1;i>=0;i--){const m=MX.list[i];if(m.done)continue;const D=MXD[m.kind];if(!D||t-m.t0>D.dur)continue;if(D.dg||m.kind==='meteors'||m.kind==='gravity'||m.kind==='summon')return m}return null}
function dgAnimate(t,dt){const st=B.st,m=dgActive();let c=null;
 if(st==='dead')c=['Death',undefined,1,.15];
 else if(st==='enter')c=dgEnterClip(t-DG.t0);
 else if(st==='trans')c=['Victory',Math.min(2.59,(t-DG.transT)*.85),0,.2];
 else if(st==='hurt')c=['Damage',Math.min(.866,t-DG.hurtT),0,.1];
 else if(m){const D=MXD[m.kind],k=t-m.t0;c=D.clip?D.clip(m,k):(k<2.6?['Victory',Math.min(2.59,k),0,.25]:null)}
 if(!c){if(st==='victory')c=['Victory',undefined,1,.3];
  else if(DG.spd>2){const run=DG.spd>26;c=run?['Run',undefined,DG.spd/(2.2*DG.s),.35]:['Walk',undefined,DG.spd/(1.05*DG.s),.35]}
  else c=['Idle',undefined,1,.4]}
 dgClip(c[0],c[1],c[2],c[3]);DG.mx.update(dt)}
// the poses on top: each power shapes his arms its own way (computed from its own clock, the same on every screen)
function dgPose(t,dt){const m=dgActive();if(m&&B.st!=='dead'){const D=MXD[m.kind];if(D.pose)D.pose(m,t-m.t0)}
 // his mouth: open wide on the big shouts
 const J=DG.bones.Jaw,jr=DG.restP.Jaw;if(J&&jr){let o=0;if(m&&MXD[m.kind].jaw)o=MXD[m.kind].jaw(m,t-m.t0);if(B.st==='trans')o=Math.max(o,.6);J.position.copy(jr);J.position.y-=.05*o}}
// ---- the arrival: a golden rift in the sky, he drops through it, lands like an earthquake, then shows off
function dgEnterClip(k){if(k<1.6)return ['IdleBase',undefined,1,0];if(k<3.6)return ['Jump',.7,0,.1];if(k<4.1)return ['Jump',1.1+(k-3.6)*.33,0,.05];if(k<6.8)return ['Victory',Math.min(2.59,(k-4.1)*.96),0,.2];return ['IdleBase',undefined,1,.3]}
function dgEnterHost(t){const k=t-DG.t0;if(k>=6.9){B.st='idle';B.y=0;DG.next=t+1.2}}
function dgEnter(t,dt){if(B.st!=='enter'){if(DG.entFx&&DG.entFx.ring){world.remove(DG.entFx.ring);world.remove(DG.entFx.tl);DG.entFx.ring=null}return}const k=t-DG.t0,E=DG.entFx||(DG.entFx={}),x=DG.ep[0],z=DG.ep[1];
 if(!E.a){E.a=1;bossYell('WHO KILLED MY SECURITY GUARD?!','That was Nagrock. He was on the PAYROLL.');abyssSfx('thunder',.7,0);AB.flash=.8;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(70,5,10,90),glowMat(0xffc040,.95));ring.rotation.x=Math.PI/2;ring.position.set(x,420,z);ring.scale.setScalar(.01);ring.layers.set(1);world.add(ring);E.ring=ring;
  E.tl=new THREE.Mesh(new THREE.CircleGeometry(46,56),teleMat());onFloor(E.tl,.22);E.tl.position.x=x;E.tl.position.z=z;E.tl.layers.set(1);world.add(E.tl)}
 if(E.ring){E.ring.scale.setScalar(Math.max(.01,sstep(0,1.4,k)*(1-sstep(5,6,k))));E.ring.rotation.z=t*.6;if(frame%2===0)FXK.sparks(x+rnd(-60,60),420,z+rnd(-60,60),2,30,[1,.85,.4,1])}
 if(E.tl){teleSet(E.tl,(k-1.4)/2.2,t);E.tl.visible=k<3.65}
 // the drop: the same fall on every screen (its own clock, not the snapshot's)
 B.px=x;B.pz=z;DG.tpx=x;DG.tpz=z;B.y=k<1.6?600:k<3.6?Math.max(0,420*(1-Math.pow((k-1.6)/2,2))):0
 if(k>=1.6&&!E.b){E.b=1;abyssSfx('whistle',.7,0);abyssSfx('roar',.5,.6)}
 if(k>=3.6&&!E.c){E.c=1;try{musicW2('boss')}catch(e){}shake=Math.max(shake,3.2);AB.flash=1;abyssSfx('boom',1,0);abyssSfx('thunder',.6,.15);fxImpact(x,z,3,0xffc040);FXK.dust(x,0,z,40,60);W3.kick(4);
  B.waves.push(waveMake(x,z,t));if(!meDead()&&Math.hypot(heroPos.x-x,heroPos.z-z)<46){MX.stats.hits++;hurtPlayer(Math.round(18*dmgMul()))}try{W3.pillarHit&&W3.pillarHit(x,z,110,1.2)}catch(e){}}
 if(k>=4.1&&!E.d){E.d=1;try{bigBanner('DA NAG DABLOON','TWICE THE SIZE · ALL OF THE DRIP','#ffd27a',3200)}catch(e){bossYell('DA NAG DABLOON','Twice the size. All of the drip.')}}
 if(k>=5.85&&!E.e){E.e=1;dgCoinShower(B.x,DG.H*1.05,B.z,60);if(typeof dblChing==='function')try{dblChing(heroPos.x,heroPos.z,.5,1,6)}catch(e){}}}
// a fountain of coins (his Victory move's coin shower, the death, the stage changes)
function dgCoinShower(x,y,z,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=rnd(12,46);fxP({x,y,z,vx:Math.cos(a)*s,vy:rnd(14,48),vz:Math.sin(a)*s,life:rnd(1.2,2.4),s0:rnd(1.2,2.2),s1:.6,c0:[1,.82,.3,1],c1:[1,.6,.1,0],kind:2,grav:42,drag:.3,stretch:.6})}
 FXK.glow(x,y,z,60,[1,.85,.4,1],.4)}
// ---- he falls
function dgDied(t){if(DG.dbg)DG.dbg.push(['CALL','dgDied',(new Error().stack||'').split('\n').slice(2,5).join(' | ')]);if(B.st==='dead'&&DG.deadT>0)return;B.st='dead';B.dead=t;DG.deadT=t;DG.spd=0;mxClear();
 try{for(const e of enemies){if(e.kind&&e.hp>0){FXK.sparks(e.x,2,e.z,14,22,[1,.8,.4,1]);if(!MP.client)damageEnemy(e,e.hp+1,t)}}}catch(err){}
 B.inv=true;B.waves.forEach(w=>world.remove(w.m));B.waves=[];const bar=$('bossbar');if(bar)bar.style.display='none';shake=Math.max(shake,2.5);try{musicW2(null)}catch(e){}
 bossYell('NOOO… MY MONEY…','Da Nag Dabloon topples.');abyssSfx('roar',.6,0);
 const P=progLoad();P.w3=P.w3||{};P.w3.dbl=(P.w3.dbl|0)+1;const dur=Math.max(0,t-(RW.fightT0||t));if(dur>5&&(!P.w3.dblBest||dur<P.w3.dblBest))P.w3.dblBest=Math.round(dur);progSave(P);DG.dur=dur}
function dgDeadTick(t){const k=t-DG.deadT;
 if(k>2.05&&!DG.coinDone){DG.coinDone=true;const c=dgBoneW('Spine',new V3());shake=Math.max(shake,3.4);AB.flash=1;abyssSfx('boom',1,0);abyssSfx('thunder',.7,.1);fxImpact(c.x,c.z,3.2,0xffc040);
  for(let i=0;i<5;i++)dgCoinShower(c.x+rnd(-30,30),rnd(10,40),c.z+rnd(-30,30),70);fxLight(c.x,40,c.z,0xffc040,10,320,2);W3.kick(4);if(typeof dblChing==='function')try{dblChing(heroPos.x,heroPos.z,.7,1,8)}catch(e){}
  try{bigBanner('DA NAG DABLOON HAS FALLEN','The coin flipped. Heads: you win.','#ffd27a',4200)}catch(e){bossYell('DA NAG DABLOON HAS FALLEN','The coin flipped. Heads: you win.')}}
 if(k>2.2&&k<9&&frame%3===0){const c=dgBoneW('Spine',new V3());dgCoinShower(c.x+rnd(-25,25),rnd(4,20),c.z+rnd(-25,25),6)}
 if(k>3){ENV.win=sstep(3,8,k);const U=AB.sky&&AB.sky.material.uniforms;if(U&&U.uWin)U.uWin.value=ENV.win;skyDark(0)}
 if(k>5.5&&!DG.panelDone){DG.panelDone=true;dgPanel()}}
// The giant completes the campaign. Replay is host-only, leaving is local.
function dgPanel(){let el=$('w3dg');if(!el){el=document.createElement('div');el.id='w3dg';el.style.cssText='position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(30,20,4,.55),rgba(0,0,0,.82));opacity:0;transition:opacity .6s';document.body.appendChild(el)}
 const name=k=>{if(k==='me'){if(MP.client){const h=MP.players&&MP.hostPeer&&MP.players[MP.hostPeer];return (h&&h.name?h.name:'Host')+' (host)'}return (MP.name||'You')+(MP.on?' (host)':'')}const p=MP.players&&MP.players[k];return p?(p.name||'Player'):(k===MP.me?(MP.name||'You'):'Player')};
 const th=B.threat||{},tot=Object.values(th).reduce((a,b)=>a+(+b||0),0)||1;const rows=Object.keys(th).sort((a,b)=>th[b]-th[a]).map(k=>'<tr><td>'+String(name(k)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</td><td style="text-align:right">'+Math.round(th[k]).toLocaleString()+'</td><td style="text-align:right;color:#ffcf6a">'+Math.round(th[k]/tot*100)+'%</td></tr>').join('');
 const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');const P=progLoad().w3||{};const host=!MP.on||!MP.client;
 el.innerHTML='<div class="qbox w3laurel" role="dialog" aria-labelledby="w3finish">'+
  '<div class="w3chapter">CAMPAIGN COMPLETE &nbsp; · &nbsp; 3 / 3</div>'+
  '<h2 id="w3finish">THE ABYSS IS FREE</h2>'+
  '<div class="w3cleared">Nagrock &amp; Da Nag Dabloon defeated</div>'+
  '<div class="w3seal" aria-hidden="true">✦</div><div class="rwd">The coin flipped. Heads, you win.</div>'+
  '<div class="st"><div><b>'+mm(DG.dur||0)+'</b>fight time</div><div><b>'+(DUEL.wpHits|0)+'</b>weak-point hits</div><div><b>'+(DUEL.shots?Math.round(DUEL.hits/DUEL.shots*100):0)+'%</b>accuracy</div><div><b>'+(MX.stats.dodges|0)+'</b>dodges</div><div><b>'+(MX.stats.hits|0)+'</b>hits taken</div><div><b>'+(RW.deaths|0)+'</b>falls</div></div>'+
  '<table><thead><tr><th>Player</th><th>Damage</th><th>Share</th></tr></thead>'+rows+'</table>'+
  '<div class="rwd">Giants felled: '+(P.dbl|0)+(P.dblBest?' · best time '+mm(P.dblBest):'')+'</div>'+
  '<div class="w3actions">'+(host?'<button type="button" id="w3dgagain">Rematch Da Nag Dabloon</button>':'<p class="note">The host can start another fight.</p>')+'<button type="button" id="w3dghome">Back to the swamp</button><button type="button" id="w3dgstay">Stay in the Abyss</button></div></div>';
 requestAnimationFrame(()=>{el.style.opacity=1});el.style.pointerEvents='auto';
 const a=$('w3dgagain');if(a)a.onclick=()=>{dgPanelHide();W3.dblStart(false)};$('w3dghome').onclick=()=>location.reload();$('w3dgstay').onclick=()=>dgPanelHide();
}
function dgPanelHide(){const el=$('w3dg');if(el){el.style.opacity=0;el.style.pointerEvents='none';setTimeout(()=>{if(el.style.opacity==='0')el.remove()},700)}}
// ---------------------------------------------------------------- HIS POWERS (the same broadcast as Nagrock's: the host picks the numbers, every screen builds the same thing)
// the rocks a blow throws up (debris(m,...) from the powers): they fly, bounce and vanish
function dgDebTick(m,dt){if(!m.deb)return;const t=now();m.deb=m.deb.filter(d=>{d.vy-=38*dt;d.o.position.x+=d.vx*dt;d.o.position.y+=d.vy*dt;d.o.position.z+=d.vz*dt;d.o.rotation.x+=d.r*dt;d.o.rotation.y+=d.r*dt;
  if(d.o.position.y<.3&&d.vy<0){d.vy*=-.35;d.vx*=.6;d.vz*=.6;d.o.position.y=.3}if(t-d.t0>2.4){world.remove(d.o);return false}return true})}
// a gold coin the size of a house (the roll), a falling one (the rain): his own face stamped on it
const DGM={tex:null};
function dgCoinTex(){if(DGM.tex)return DGM.tex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const gr=g.createRadialGradient(118,112,10,128,128,128);gr.addColorStop(0,'#ffe9a0');gr.addColorStop(.6,'#e2a92e');gr.addColorStop(1,'#8a5a10');g.fillStyle=gr;g.fillRect(0,0,256,256);
 g.strokeStyle='#7a4a08';g.lineWidth=10;g.beginPath();g.arc(128,128,112,0,6.283);g.stroke();g.strokeStyle='#ffe08a';g.lineWidth=3;g.beginPath();g.arc(128,128,100,0,6.283);g.stroke();
 for(let i=0;i<36;i++){const a=i/36*6.283;g.fillStyle='#8a5a10';g.fillRect(128+Math.cos(a)*92-2,128+Math.sin(a)*92-2,4,4)}
 g.fillStyle='#3a2208';g.beginPath();g.arc(128,92,46,0,6.283);g.fill();for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;g.beginPath();g.arc(128+Math.cos(a)*44,92+Math.sin(a)*30,16,0,6.283);g.fill()}
 g.fillStyle='#f6d06a';g.beginPath();g.arc(128,138,36,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(114,132,8,0,6.283);g.arc(142,132,8,0,6.283);g.fill();g.fillStyle='#3a2208';g.beginPath();g.arc(116,133,4,0,6.283);g.arc(144,133,4,0,6.283);g.fill();
 g.strokeStyle='#5a3408';g.lineWidth=4;g.beginPath();g.arc(128,146,14,.2,Math.PI-.2);g.stroke();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;DGM.tex=t;return t}
function dgCoinMesh(r,th){const geo=new THREE.CylinderGeometry(r,r,th,48,1);const face=new THREE.MeshStandardMaterial({map:dgCoinTex(),metalness:.85,roughness:.3,envMapIntensity:1.2,emissive:0x2a1a04}),edge=new THREE.MeshStandardMaterial({color:0xc8901e,metalness:1,roughness:.35,emissive:0x1a1004});
 const m=new THREE.Mesh(geo,[edge,face,face]);m.castShadow=true;m.layers.set(1);return m}
// a glowing ball of energy (the Kamehameha's ball, the Spirit Bomb): bright core, swirling body, a rim that burns
function dgBallMat(c1,c2){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uA:{value:1},uC1:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(c2)}},
 vertexShader:'varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);vP=position;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform float uT;uniform float uA;uniform vec3 uC1;uniform vec3 uC2;varying vec3 vN;varying vec3 vV;varying vec3 vP;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
 `void main(){
   float fr=clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.);
   float sw=n(vP*3.+vec3(0.,uT*1.7,uT*.9))*.6+n(vP*7.-vec3(uT*2.3,0.,uT*1.1))*.4;
   float core=pow(1.-fr,2.2);
   float arc=exp(-abs(sw-.5)*45.);
   float charge=pow(max(0.,cos(vP.y*17.+sw*22.-uT*3.)),6.);
   vec3 c=mix(uC1,uC2,fr)*(.5+.76*sw)+vec3(1.)*core*.55+uC2*pow(fr,3.)*1.4;
   c+=mix(uC2,vec3(1.),.52)*(.6*charge+arc)*.7;
   float a=(.32+.57*fr)*(.65+.44*sw)*uA;
   gl_FragColor=vec4(c*a,a);
 }`})}
function dgBall(m,r,c1,c2){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),dgBallMat(c1,c2));g.add(o);const core=new THREE.Mesh(new THREE.SphereGeometry(.55,24,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));g.add(core);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:c2,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.scale.setScalar(4.2);g.add(sp);g.scale.setScalar(Math.max(.01,r));g.traverse(c=>c.layers.set(1));fx(m,g);g.userData.o=o;return g}
// motes of energy streaming into a point from all around
function dgMotes(x,y,z,n,R,col,spd){for(let i=0;i<n;i++){const a=Math.random()*6.283,e=rnd(-.3,1),d=rnd(R*.6,R),px=x+Math.cos(a)*Math.cos(e)*d,py=Math.max(2,y+Math.sin(e)*d),pz=z+Math.sin(a)*Math.cos(e)*d,T=d/(spd||90);
  fxP({x:px,y:py,z:pz,vx:(x-px)/T,vy:(y-py)/T,vz:(z-pz)/T,life:T,s0:rnd(.8,1.6),s1:.4,c0:col||[.6,.85,1,1],c1:[1,1,1,0],kind:2,stretch:1.4})}}
// the floor beam, blue and white (the Kamehameha), and the drilling beam's spiral
function dgFloorMat(){return beamFloorMat(true)}
function dgHelix(len,R,turns){const pts=[];const N=turns*24;for(let i=0;i<=N;i++){const f=i/N,a=f*turns*6.283;pts.push(new V3(Math.cos(a)*R,Math.sin(a)*R,f*len))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N,.32,6,false)}
// his punch: a fist the size of a car comes down in front of him
MXD.dgpunch={dg:1,dur:2.1,cd:3,blocking:true,
 start(){const tp=dgPick(now())||{x:B.px+Math.sin(B.a)*40,z:B.pz+Math.cos(B.a)*40};const a=Math.atan2(tp.x-B.px,tp.z-B.pz);B.a=a;return {x:r1(B.px),z:r1(B.pz),a:r2(a)}},
 build(m){const P=m.P,cx=P.x+Math.sin(P.a)*38,cz=P.z+Math.cos(P.a)*38;m.c=[cx,cz];m.tl=teleCircle(m,cx,cz,22);abyssSfx('whoosh',.6,.35)},
 tick(m,k,t){const P=m.P;teleSet(m.tl,k/.62,t);mxWarned(m,'p',Math.hypot(heroPos.x-m.c[0],heroPos.z-m.c[1])<22);
  if(k>=.62&&!m.hit){m.hit=1;m.tl.visible=false;shake=Math.max(shake,1.6);abyssSfx('boom',.7,0);fxImpact(m.c[0],m.c[1],1.3,0xffc040);if(B.phase>=2)B.waves.push(waveMake(m.c[0],m.c[1],t));
   if(Math.hypot(heroPos.x-m.c[0],heroPos.z-m.c[1])<22)mxHit(m,'p',24);else mxDodge(m,'p')}},
 clip(m,k){return ['Attack',Math.min(1.099,k*.71),0,.12]},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};
// his leap: he crouches, flies at you, lands like a falling building (his knees are open after the landing)
MXD.dgleap={dg:1,dur:3.2,cd:9,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};let x=p.x,z=p.z;const rr=Math.hypot(x,z),M=AB.R-34;if(rr>M){x*=M/rr;z*=M/rr}B.a=Math.atan2(x-B.px,z-B.pz);return {x0:r1(B.px),z0:r1(B.pz),x1:r1(x),z1:r1(z)}},
 build(m){const P=m.P;m.tl=teleCircle(m,P.x1,P.z1,36);bossYell('DABLOON DROP','Get out of the circle!');abyssSfx('roar',.4,0);abyssSfx('whoosh',.8,.5)},
 tick(m,k,t,dt){const P=m.P;teleSet(m.tl,(k-.2)/1.95,t);mxWarned(m,'l',Math.hypot(heroPos.x-P.x1,heroPos.z-P.z1)<36);
  {if(k<.55){B.y=0}else if(k<2.15){const f=(k-.55)/1.6,s=f*f*(3-2*f);B.px=P.x0+(P.x1-P.x0)*s;B.pz=P.z0+(P.z1-P.z0)*s;B.y=Math.sin(f*Math.PI)*90}else{B.px=P.x1;B.pz=P.z1;B.y=0}if(k<2.6){DG.tpx=B.px;DG.tpz=B.pz}}
  if(k>=2.15&&!m.hit){m.hit=1;m.tl.visible=false;shake=Math.max(shake,2.8);AB.flash=.5;abyssSfx('boom',1,0);abyssSfx('thunder',.4,.1);fxImpact(P.x1,P.z1,2.4,0xffc040);FXK.dust(P.x1,0,P.z1,30,40);W3.kick(3);debris(m,P.x1,P.z1,10,1);
   B.waves.push(waveMake(P.x1,P.z1,t));DG.openT=now()+2.5;if(Math.hypot(heroPos.x-P.x1,heroPos.z-P.z1)<36)mxHit(m,'l',32);else mxDodge(m,'l')}
  dgDebTick(m,dt||1/60)},
 clip(m,k){if(k<.55)return ['Jump',k/.55*.31,0,.1];if(k<2.15)return ['Jump',.31+(k-.55)/1.6*.79,0,.05];if(k<2.7)return ['Jump',Math.min(1.266,1.1+(k-2.15)*.3),0,.05];return ['IdleBase',undefined,1,.3]},
 end(m){if(!MP.client){B.y=0;if(B.st==='mech')B.st='idle'}}};
// SPECIAL BEAM CANNON: two fingers on his forehead, the charge crackling, then a thin drilling beam with a spiral wrapped around it
MXD.dgcannon={dg:1,dur:4.6,cd:10,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};const a=Math.atan2(p.x-B.px,p.z-B.pz);B.a=a;return {x:r1(B.px),z:r1(B.pz),a:r2(a),tx:r1(p.x),tz:r1(p.z)}},
 build(m){const P=m.P;const d=Math.hypot(P.tx-P.x,P.tz-P.z);m.tl=teleRect(m,P.x,P.z,P.a,8,d+12);m.tc=teleCircle(m,P.tx,P.tz,11);
  bossYell('SPECIAL BEAM CANNON','Two fingers. One forehead. Zero chill. Step aside!');abyssSfx('crackle',.6,0);abyssSfx('charge',.5,.3,2.2);
  m.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:0xfff2a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.glow.layers.set(1);fx(m,m.glow);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,1,10,1,true),glowMat(0xfff8d0,1));core.geometry.rotateX(Math.PI/2);core.geometry.translate(0,0,.5);core.visible=false;core.layers.set(1);fx(m,core);m.core=core;
  const hal=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,1,12,1,true),glowMat(0xffd84a,.45));hal.geometry.rotateX(Math.PI/2);hal.geometry.translate(0,0,.5);hal.visible=false;hal.layers.set(1);fx(m,hal);m.hal=hal;
  const hx=new THREE.Mesh(dgHelix(1,3.2,7),glowMat(0xffe070,.95));hx.visible=false;hx.layers.set(1);fx(m,hx);m.hx=hx},
 tick(m,k,t,dt){const P=m.P;flaresTick(m);dgDebTick(m,dt||1/60);const F=dgBoneW('Finger1_R',new V3());const T=new V3(P.tx,0,P.tz);
  teleSet(m.tl,k/2.4,t);teleSet(m.tc,k/2.4,t);const inLine=()=>{const dx=heroPos.x-P.tx,dz=heroPos.z-P.tz;if(Math.hypot(dx,dz)<11)return true;const fx_=Math.sin(P.a),fz=Math.cos(P.a),al=-(dx*fx_+dz*fz),sd=Math.abs(dx*fz-dz*fx_);return al>0&&al<40&&sd<5};
  if(k<2.4){mxWarned(m,'c',inLine());m.glow.position.copy(F);m.glow.scale.setScalar(3+sstep(0,2.4,k)*10+Math.sin(t*40)*1.2);if(frame%2===0)FXK.sparks(F.x,F.y,F.z,3,22,[1,.95,.5,1]);if(frame%5===0)dgMotes(F.x,F.y,F.z,3,30,[1,.9,.4,1],60)}
  else if(k<3.5||!m.fired){const L=F.distanceTo(T);[m.core,m.hal,m.hx].forEach(o=>{o.visible=true;o.position.copy(F);o.lookAt(T)});m.core.scale.set(1,1,L);m.hal.scale.set(1+Math.sin(t*50)*.15,1+Math.sin(t*50)*.15,L);m.hx.scale.set(1,1,L);m.hx.rotation.z=t*22;
   m.glow.position.copy(F);m.glow.scale.setScalar(10);if(!m.fired){m.fired=1;m.tl.visible=false;abyssSfx('boom',.5,0);sfxTone('sawtooth',1400,600,1,.06,6000);sfxRush(1,.08,5200,1800);shake=Math.max(shake,1)}
   if(frame%2===0){FXK.sparks(P.tx,1,P.tz,6,40,[1,.95,.5,1]);FXK.fire(P.tx,0,P.tz,2,14,6);if(frame%6===0){flare(m,P.tx,2,P.tz,0xffe080,4,20,.3);scorch(m,P.tx,P.tz,6)}}
   if(inLine())mxHit(m,'c',40);else if(k>3.3)mxDodge(m,'c')}
  else{[m.core,m.hal,m.hx].forEach(o=>o.visible=false);m.tc.visible=false;m.glow.scale.setScalar(Math.max(.01,10*(1-(k-3.5)/.6)))}},
 pose(m,k){const up=sstep(0,.5,k)*(1-sstep(2.25,2.45,k)),out=sstep(2.3,2.5,k)*(1-sstep(3.6,4.2,k));
  dgBend('UpperArm_R',2.35,0,-.95,up);dgBend('LowerArm_R',2.1,0,0,up);
  dgBend('UpperArm_R',1.55,0,-.12,out);dgBend('LowerArm_R',.05,0,0,out);
  ['Finger3_R','Thumb_R'].forEach(n=>dgBend(n,1.4,0,0,Math.max(up,out)))},
 jaw(m,k){return k>2.35&&k<2.9?.8:0},
 clip(m,k){return ['IdleBase',undefined,1,.3]},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};
// MAKE IT RAIN: he throws his hands up (his Victory move's coin shower) and coins as big as cars rain down on marked spots
MXD.dgrain={dg:1,dur:7.6,cd:18,blocking:true,
 start(){const R=mxRand(Math.random()*1e9),L=players(),T=[];const n=12+((R()*4)|0)+(B.phase>=3?6:0);
  for(let i=0;i<n;i++){const p=L.length?L[i%L.length]:{x:0,z:0};let x,z;if(i<L.length){x=p.x;z=p.z}else if(i%3!==2){const a=R()*6.283,d=4+R()*26;x=p.x+Math.cos(a)*d;z=p.z+Math.sin(a)*d}else{const a=R()*6.283,d=R()*(AB.R-30);x=Math.cos(a)*d;z=Math.sin(a)*d}
   const rr=Math.hypot(x,z),M=AB.R-14;if(rr>M){x*=M/rr;z*=M/rr}T.push([r1(x),r1(z),r2(2.2+i*(4.2/n)+R()*.25),r2(R()*6.283)])}return {T}},
 build(m){bossYell('MAKE IT RAIN','Duck! That is a LOT of change!');abyssSfx('roar',.35,0);m.c=m.P.T.map(()=>null)},
 tick(m,k,t,dt){const P=m.P;flaresTick(m);
  P.T.forEach((q,i)=>{const tk=q[2];let c=m.c[i];if(!c&&k>tk-1.5){const tl=teleCircle(m,q[0],q[1],9);const co=dgCoinMesh(8,2.2);fx(m,co);c=m.c[i]={tl,co,hit:0}}if(!c)return;
   if(!c.hit){teleSet(c.tl,(k-(tk-1.5))/1.5,t);const f=clampN((tk-k)/1.5,0,1);c.co.position.set(q[0],8+f*f*150,q[1]);c.co.rotation.set(Math.PI/2,q[3]+k*5,0);mxWarned(m,'c'+i,Math.hypot(heroPos.x-q[0],heroPos.z-q[1])<9);
    if(k>=tk){c.hit=1;c.tl.visible=false;c.co.position.y=1.2;c.co.rotation.set(0,q[3],0);shake=Math.max(shake,.8);abyssSfx('boom',.35,0);FXK.sparks(q[0],2,q[1],14,32,[1,.85,.4,1]);FXK.dust(q[0],0,q[1],8,12);
     if(typeof dblChing==='function')try{dblChing(q[0],q[1],.5,.9+Math.random()*.3,2)}catch(e){}if(Math.hypot(heroPos.x-q[0],heroPos.z-q[1])<9)mxHit(m,'c'+i,16);else mxDodge(m,'c'+i)}}
   else if(k>6.8)c.co.position.y=1.2-(k-6.8)*4})},
 clip(m,k){return k<2.6?['Victory',Math.min(2.59,k),0,.2]:['IdleBase',undefined,1,.3]},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};
// AFRO SHOCKWAVE: he fluffs the fro, whips round, and three rings of force roll out across the floor (jump them)
MXD.dgwave={dg:1,dur:4.0,cd:8,blocking:true,
 start(){return {x:r1(B.px),z:r1(B.pz)}},
 build(m){bossYell('AFRO SHOCKWAVE','Jump the rings! Do NOT touch the fro.');abyssSfx('whoosh',.7,.8);m.n=0},
 tick(m,k,t){const P=m.P;while(m.n<3&&k>=1.0+m.n*.55){const w=waveMake(P.x,P.z,m.t0+1.0+m.n*.55);try{w.m.material.color.setHex(0xffb030)}catch(e){}B.waves.push(w);m.n++;abyssSfx('boom',.45,0);shake=Math.max(shake,1.1);
   for(let i=0;i<24;i++){const a=i/24*6.283;fxP({x:P.x+Math.cos(a)*12,y:DG.H*.85,z:P.z+Math.sin(a)*12,vx:Math.cos(a)*60,vy:rnd(-6,10),vz:Math.sin(a)*60,life:.9,s0:2.4,s1:.6,c0:[.25,.16,.1,.9],c1:[.1,.06,.04,0],kind:0})}}},
 pose(m,k){const w=sstep(.2,.7,k)*(1-sstep(1.6,2.2,k));dgBend('AfroBase',.25*Math.sin(k*18),0,.3*Math.sin(k*12),w)},
 clip(m,k){if(k<.9)return ['Idle',4.15+k*.55,0,.2];if(k<1.8)return ['Damage',Math.min(.86,(k-.9)*.95),0,.1];return ['IdleBase',undefined,1,.3]},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};
// KAMEHAMEHA: "KA... ME... HA... ME..." cupped hands at his hip, a ball of blue light swelling between them, then "HAAAAA!": a beam the width
// of a road sweeps the arena. Golden coins rise out of the floor: get behind the gold.
MXD.dgkame={dg:1,dur:7.6,cd:20,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};const aim=Math.atan2(p.x-B.px,p.z-B.pz),dir=Math.random()<.5?-1:1,sw=1.15+Math.random()*.35;const a0=aim-dir*sw*.5,a1=aim+dir*sw*.5;B.a=a0;
  const cov=[];for(let i=0;i<4;i++){const a=lerpN(a0,a1,.12+i*.26)+(Math.random()-.5)*.12,d=58+Math.random()*50;let x=B.px+Math.sin(a)*d,z=B.pz+Math.cos(a)*d;const rr=Math.hypot(x,z),M=AB.R-30;if(rr>M){x*=M/rr;z*=M/rr}if(!inBraz(x,z,10))cov.push([r1(x),r1(z)])}
  return {x:r1(B.px),z:r1(B.pz),a0:r2(a0),a1:r2(a1),cov}},
 build(m){const P=m.P,len=170;const lo=Math.min(P.a0,P.a1),hi=Math.max(P.a0,P.a1);
  const wedge=new THREE.Mesh(new THREE.CircleGeometry(len,48,lo-Math.PI/2,hi-lo),teleMat());wedge.material.uniforms.uA0.value=lo-Math.PI/2;wedge.material.uniforms.uA1.value=hi-Math.PI/2;onFloor(wedge,.21);wedge.position.x=P.x;wedge.position.z=P.z;wedge.layers.set(1);fx(m,wedge);m.wedge=wedge;
  m.ball=dgBall(m,.01,0x2a7aff,0xbfe8ff);
  const bg=new THREE.CylinderGeometry(9,9,1,18,1,true);bg.rotateX(Math.PI/2);bg.translate(0,0,.5);const beam=new THREE.Mesh(bg,glowMat(0x4aa0ff,.85));beam.visible=false;beam.layers.set(1);fx(m,beam);m.beam=beam;
  const cg=new THREE.CylinderGeometry(3.6,3.6,1,14,1,true);cg.rotateX(Math.PI/2);cg.translate(0,0,.5);beam.add(new THREE.Mesh(cg,glowMat(0xffffff,1)));
  const fg=new THREE.PlaneGeometry(22,1);fg.rotateZ(Math.PI);fg.translate(0,-.5,0);const fl=new THREE.Mesh(fg,dgFloorMat());fl.rotation.order='YXZ';fl.rotation.x=-Math.PI/2;fl.visible=false;fl.layers.set(1);fl.renderOrder=6;fx(m,fl);m.floorB=fl;
  const wg=new THREE.PlaneGeometry(1,12);wg.translate(.5,6,0);const wl=new THREE.Mesh(wg,sheetMat(0x7ac0ff,.6,2));wl.material.side=THREE.DoubleSide;wl.visible=false;wl.layers.set(1);fx(m,wl);m.wallB=wl;
  m.cov=(P.cov||[]).map(q=>{const g=new THREE.Group();g.position.set(q[0],-20,q[1]);g.rotation.y=Math.atan2(P.x-q[0],P.z-q[1]);const co=dgCoinMesh(8.5,3);co.rotation.x=Math.PI/2;co.position.y=8.5;g.add(co);g.traverse(o=>o.layers.set(1));fx(m,g);return {g,x:q[0],z:q[1]}});
  bossYell('KA…','He is charging something HUGE.');m.said=0;abyssSfx('charge',.6,.2,3.6);m.snd0=sfxTone('sine',90,520,3.8,.07,2400)},
 tick(m,k,t,dt){const P=m.P;flaresTick(m);
  const L=['KA… ME…','KA… ME… HA…','KA… ME… HA… ME…'];while(m.said<3&&k>=.95*(m.said+1)){bossYell(L[m.said],m.said===2?'Get behind the gold!':'He is charging something HUGE.');m.said++}
  if(m.cov)m.cov.forEach(c=>{c.g.position.y=-20+20*sstep(.3,1.4,k)*(1-sstep(6.8,7.5,k));if(c.g.position.y>-8){const dx=heroPos.x-c.x,dz=heroPos.z-c.z,d=Math.hypot(dx,dz);if(d<5.5&&d>.01){heroPos.x=c.x+dx/d*5.5;heroPos.z=c.z+dz/d*5.5}}});
  const hR=dgBoneW('Hand_R',new V3()),hL=dgBoneW('Hand_L',new V3()),src=hR.add(hL).multiplyScalar(.5);
  if(k<3.9){m.ball.position.copy(src);m.ball.scale.setScalar(Math.max(.01,sstep(.3,3.9,k)*9+Math.sin(t*30)*.3));m.ball.userData.o.material.uniforms.uT.value=t;if(frame%2===0)dgMotes(src.x,src.y,src.z,4,60,[.5,.8,1,1],80);
   if(!MP.client)B.a+=angN(P.a0-B.a)*Math.min(1,dt*3);teleSet(m.wedge,k/3.9,t);const a=Math.atan2(heroPos.x-P.x,heroPos.z-P.z),lo=Math.min(P.a0,P.a1),hi=Math.max(P.a0,P.a1),aa=lo+angN(a-lo);mxWarned(m,'k',aa>=lo&&aa<=hi&&Math.hypot(heroPos.x-P.x,heroPos.z-P.z)<170)}
  else if(k<6.4||!m.fire){if(!m.fire){m.fire=1;bossYell('HAAAAAAAAA!','KAMEHAMEHA!');abyssSfx('roar',.7,0);abyssSfx('boom',.8,0);if(m.snd0)m.snd0.stop();m.snd=sfxTone('sawtooth',62,44,2.5,.1,900);sfxRush(2.5,.12,900,300);shake=Math.max(shake,1.8);AB.flash=.6}
   const kk=clampN((k-3.9)/2.5,0,1),a=lerpN(P.a0,P.a1,sstep(0,1,kk));if(!MP.client)B.a=a;const len=beamLen(P.x,P.z,a,P.cov);const dir=new V3(Math.sin(a),0,Math.cos(a));const end=new V3(P.x,0,P.z).addScaledVector(dir,len);const g0=new V3(P.x,1.5,P.z).addScaledVector(dir,Math.min(36,len));
   m.wedge.visible=false;m.ball.position.copy(src);m.ball.scale.setScalar(9+Math.sin(t*25)*.6);m.beam.visible=true;m.beam.position.copy(src);m.beam.lookAt(g0);const pul=1+Math.sin(t*40)*.1;m.beam.scale.set(pul,pul,src.distanceTo(g0));
   const fl=m.floorB,fk=Math.max(1,len-Math.min(36,len));fl.visible=true;fl.position.copy(g0);fl.position.y=1.3;fl.rotation.y=a;fl.scale.set(pul,fk,1);fl.material.uniforms.uT.value=t;fl.material.uniforms.uL.value=fk;
   const wl=m.wallB;wl.visible=true;wl.position.set(g0.x,0,g0.z);wl.rotation.y=a-Math.PI/2;wl.scale.set(fk,1+Math.sin(t*30)*.15,1);wl.material.uniforms.uT.value=t;
   if(frame%2===0){FXK.sparks(end.x,1,end.z,4,40,[.7,.9,1,1]);FXK.fire(end.x,0,end.z,2,20,8);if(frame%6===0){FXK.smoke(end.x,1,end.z,1,12);fxLight(end.x,8,end.z,0x6ab0ff,4,120,.25)}if(frame%8===0){flare(m,end.x,3,end.z,0xa0d0ff,5,22,.35);if(len<160)scorch(m,end.x,end.z,7)}}shake=Math.max(shake,.45);
   // (you are in it if the beam, 22 wide, passed over where you stand since the last frame, and no gold stands between him and you)
   const dx=heroPos.x-P.x,dz=heroPos.z-P.z,dh=Math.hypot(dx,dz),aP=m.aP===undefined?P.a0:m.aP;m.aP=a;
   if(dh>.01&&!meDead()){const ah=Math.atan2(dx,dz),w=Math.atan2(11,dh),rel=angN(ah-aP),sw=angN(a-aP);
    if(rel>=Math.min(0,sw)-w&&rel<=Math.max(0,sw)+w&&dh<beamLen(P.x,P.z,ah,P.cov)){const key='k'+Math.floor(k*4);if(!m.hits[key]){m.hits[key]=1;m.hitAny=1;MX.stats.hits++;hurtPlayer(Math.round(12*dmgMul()))}}}}
  else{m.beam.visible=false;m.floorB.visible=false;m.wallB.visible=false;m.ball.scale.setScalar(Math.max(.01,9*(1-(k-6.4)/.5)));if(!m.dodgeDone){m.dodgeDone=1;if(!m.hitAny&&m.w_k)MX.stats.dodges++}}},
 pose(m,k){const ch=sstep(.1,.6,k)*(1-sstep(3.8,4.0,k)),th=sstep(3.85,4.05,k)*(1-sstep(6.3,6.9,k));
  dgBend('Spine',0,-.3,0,ch);dgBend('UpperArm_L',.7,0,-.5,ch);dgBend('LowerArm_L',1.3,0,0,ch);dgBend('UpperArm_R',.7,0,-.5,ch);dgBend('LowerArm_R',1.3,0,0,ch);
  dgBend('Spine',.12,0,0,th);dgBend('UpperArm_R',1.5,0,.3,th);dgBend('LowerArm_R',.15,0,0,th);dgBend('UpperArm_L',1.5,0,-.3,th);dgBend('LowerArm_L',.15,0,0,th)},
 jaw(m,k){return k>3.9&&k<6.4?1:k<3.9?.25*Math.max(0,Math.sin(k*3.3)):0},
 clip(m,k){return ['IdleBase',undefined,1,.3]},
 end(m){if(m.snd)m.snd.stop();if(m.snd0)m.snd0.stop();if(!MP.client&&B.st==='mech')B.st='idle'}};
// beamLen (Nagrock's, from the beam power) stops at the arena's pillars and at the coins standing in the way
// ROLLIN' DEEP: he bowls a coin the size of a house at you; it rolls to the wall and topples with a clang
MXD.dgroll={dg:1,dur:6.6,cd:12,blocking:true,
 start(){const L=players(),p=L.length?L[(Math.random()*L.length)|0]:{x:0,z:0};const a=Math.atan2(p.x-B.px,p.z-B.pz);B.a=a;
  const ax=Math.sin(a),az=Math.cos(a),M=AB.R-20,b=B.px*ax+B.pz*az,c=B.px*B.px+B.pz*B.pz-M*M,sw=c<0?-b+Math.sqrt(b*b-c):2,s0=clampN(sw,2,26);   // (how far ahead of him the coin can start and still be inside the arena)
  return {x:r1(B.px+ax*s0),z:r1(B.pz+az*s0),a:r2(a)}},
 build(m){const P=m.P;let L=0;for(;L<420;L+=4){const x=P.x+Math.sin(P.a)*L,z=P.z+Math.cos(P.a)*L;if(Math.hypot(x,z)>AB.R-12)break}m.L=L;m.tl=teleRect(m,P.x,P.z,P.a,34,L);
  const g=new THREE.Group();const co=dgCoinMesh(17,4.4);co.rotation.z=Math.PI/2;g.add(co);g.position.set(P.x,17,P.z);g.rotation.y=P.a;g.traverse(o=>o.layers.set(1));fx(m,g);m.coin=g;m.co=co;g.visible=false;
  bossYell("ROLLIN' DEEP",'A coin the size of a house. Move sideways!');abyssSfx('whoosh',.7,1.0)},
 tick(m,k,t){const P=m.P,fx_=Math.sin(P.a),fz=Math.cos(P.a);teleSet(m.tl,k/1.3,t);
  const s=k<1.2?0:Math.min(m.L,(k-1.2)*62);const x=P.x+fx_*s,z=P.z+fz*s;m.coin.visible=k>=1.0;
  if(k>=1.2&&!(m.sPrev>=m.L)){const hx=heroPos.x-P.x,hz=heroPos.z-P.z,al=hx*fx_+hz*fz,lat=Math.abs(hx*fz-hz*fx_),s0=m.sPrev===undefined?-30:m.sPrev;m.sPrev=s;
   if(lat<16&&al>s0-5&&al<s+5&&!meDead())mxHit(m,'r',26);mxWarned(m,'r',lat<17&&al>s-5)}
  if(k<1.2){const h=dgBoneW('Hand_R',new V3());m.coin.position.set(h.x,Math.max(17,h.y),h.z)}
  else if(s<m.L){m.coin.position.set(x,17,z);m.co.rotation.x=-s/17;if(frame%2===0){FXK.dust(x,0,z,3,10);FXK.sparks(x,1,z,2,20,[1,.85,.4,1])}if(!m.rollSnd){m.rollSnd=1;sfxRush(Math.min(4,m.L/62),.1,300,120)}
}
  else{if(!m.top){m.top=t;m.tl.visible=false;abyssSfx('boom',.6,0);shake=Math.max(shake,1);if(typeof dblChing==='function')try{dblChing(x,z,.6,.7,4)}catch(e){}}const f=clampN((t-m.top)/.6,0,1);m.coin.position.set(x,17*(1-f)+2.2*f,z);m.coin.rotation.z=f*Math.PI/2;if(k>6)m.coin.position.y-=(k-6)*6;if(!m.dd){m.dd=1;mxDodge(m,'r')}}},
 clip(m,k){return k<2.4?['Attack',Math.min(1.099,k*.37),0,.15]:['IdleBase',undefined,1,.3]},
 end(m){if(!MP.client&&B.st==='mech')B.st='idle'}};
// SPIRIT BOMB: both arms to the sky; energy streams in from everywhere and the ball grows, and grows, and grows, until it is four times his
// size; then he throws it at you. It packs itself down as it falls and blows a crater the size of a stadium: get out of the circle.
MXD.dgbomb={dg:1,dur:13.6,cd:42,blocking:true,
 start(){const L=players();let cx=0,cz=0;L.forEach(p=>{cx+=p.x;cz+=p.z});if(L.length){cx/=L.length;cz/=L.length}const rr=Math.hypot(cx,cz),M=AB.R-40;if(rr>M){cx*=M/rr;cz*=M/rr}B.a=Math.atan2(cx-B.px,cz-B.pz);return {x:r1(B.px),z:r1(B.pz),tx:r1(cx),tz:r1(cz),R:95}},
 build(m){const P=m.P;m.R0=2*DG.H;m.ball=dgBall(m,.01,0x2a6aff,0xd8f2ff);m.tl=teleCircle(m,P.tx,P.tz,P.R);m.tl.visible=false;
  bossYell('SPIRIT BOMB','Everybody lend me your energy… and your lunch money!');abyssSfx('drone',.9,0);abyssSfx('shimmer',.7,.4);m.snd=sfxTone('sine',70,420,7.2,.08,1800)},
 tick(m,k,t,dt){const P=m.P;flaresTick(m);dgDebTick(m,dt);const H=DG.H,R0=m.R0;const top=new V3(B.px,H*1.08+R0*.04,B.pz);
  m.ball.userData.o.material.uniforms.uT.value=t;skyDark(sstep(.5,2,k)*(1-sstep(11.5,13,k))*.85);
  if(k<8){const f=Math.pow(sstep(1,7.5,k),1.35),r=Math.max(.5,f*R0);m.ball.scale.setScalar(r);m.ball.position.set(top.x,top.y+r*1.02,top.z);if(frame%12===0)fxLight(m.ball.position.x,m.ball.position.y,m.ball.position.z,0x9ad0ff,1.5+f*5,Math.max(300,r*4),.5);
   if(k>1&&frame%1===0)dgMotes(m.ball.position.x,m.ball.position.y,m.ball.position.z,5,Math.max(140,r*2.4),[.55,.82,1,1],Math.max(120,r*1.6));
   if(k>1&&frame%10===0)abyssSfx('crackle',.15,0);if(k>5.5){m.tl.visible=true;teleSet(m.tl,(k-5.5)/5.5,t);mxWarned(m,'b',Math.hypot(heroPos.x-P.tx,heroPos.z-P.tz)<P.R)}
   if(k>7.5&&!m.said){m.said=1;bossYell('RUN!','Get out of the circle — NOW!')}}
  else if(k<11){if(!m.thrown){m.thrown=1;abyssSfx('roar',.8,0);abyssSfx('whoosh',1,.1);if(m.snd)m.snd.stop();m.s0=m.ball.position.clone();m.r0=m.ball.scale.x}
   const f=(k-8)/3,s=f*f*(3-2*f),rEnd=60,r=lerpN(m.r0,rEnd,sstep(0,.3,f));const end=new V3(P.tx,rEnd*.6,P.tz);m.ball.position.lerpVectors(m.s0,end,s);m.ball.position.y+=Math.sin(f*Math.PI)*60;m.ball.scale.setScalar(r);if(frame%10===0)fxLight(m.ball.position.x,m.ball.position.y,m.ball.position.z,0x9ad0ff,6,500,.4);
   teleSet(m.tl,(k-5.5)/5.5,t);mxWarned(m,'b',Math.hypot(heroPos.x-P.tx,heroPos.z-P.tz)<P.R);if(f<.3&&frame%2===0)fxRing(m.ball.position.x,m.ball.position.z,r*1.3,0xbfe6ff,.5);shake=Math.max(shake,.4+f*.8)}
  else{if(!m.boom){m.boom=1;m.tl.visible=false;AB.flash=1;shake=Math.max(shake,4);abyssSfx('boom',1,0);abyssSfx('thunder',.9,.1);abyssSfx('boom',.8,.25);W3.kick(5);fxImpact(P.tx,P.tz,4,0xbfe6ff);FXK.dust(P.tx,0,P.tz,60,90);debris(m,P.tx,P.tz,16,1.6);
    for(let i=0;i<3;i++)setTimeout(()=>{if(B.waves)B.waves.push(waveMake(P.tx,P.tz,now()))},i*250);try{W3.pillarHit&&W3.pillarHit(P.tx,P.tz,P.R+20,1.6)}catch(e){}
    if(Math.hypot(heroPos.x-P.tx,heroPos.z-P.tz)<P.R)mxHit(m,'b',70);else mxDodge(m,'b');scorch(m,P.tx,P.tz,P.R*.8)}
   const f=clampN((k-11)/1.4,0,1);m.ball.position.set(P.tx,40,P.tz);m.ball.scale.setScalar(Math.max(.01,lerpN(60,P.R*1.35,Math.sqrt(f))));m.ball.userData.o.material.uniforms.uA.value=1-f}},
 pose(m,k){const up=sstep(.1,1,k)*(1-sstep(8,8.35,k)),th=sstep(8,8.3,k)*(1-sstep(9.5,10.5,k));
  dgBend('UpperArm_L',.25,0,2.45,up);dgBend('UpperArm_R',.25,0,-2.45,up);dgBend('LowerArm_L',.1,0,0,up);dgBend('LowerArm_R',.1,0,0,up);
  dgBend('UpperArm_L',1.4,0,.5,th);dgBend('UpperArm_R',1.4,0,-.5,th);dgBend('Spine',.25,0,0,th)},
 jaw(m,k){return k>7.9&&k<8.6?1:0},
 clip(m,k){return ['IdleBase',undefined,1,.3]},
 end(m){skyDark(0);if(m.snd)m.snd.stop();if(!MP.client&&B.st==='mech')B.st='idle'}};
// ---------------------------------------------------------------- hooks into the realm (Nagrock's place in the fight is his while he is here)
{const base=W3.onDamage;W3.onDamage=function(dmg){if(!DG.on)return base(dmg);
  if(B.inv||B.st==='dead'||B.st==='enter'||B.st==='trans'){B.hp+=dmg;return}const who=MP.hitBy||'me',hp0=B.hp+dmg;B.stag+=dmg;const t=now();
  if(B.st==='hurt'||B.coreT>t||DG.openT>t){const extra=Math.round(dmg*.5);B.hp-=extra;if(extra>0&&frame%3===0)ftw(B.x,DG.H*.7,B.z,'+'+extra+' CRIT','#7affc0',3)}
  if(B.phase<3){const line=Math.ceil(B.maxHp*DGP[B.phase+1].from);if(B.hp<line)B.hp=line}if(B.hp<=0&&B.phase<3)B.hp=1;
  B.threat[who]=(B.threat[who]||0)+Math.max(0,hp0-Math.max(0,B.hp))}}   // (his damage table counts the health each player really took off him)
{const base=W3.bossDied;W3.bossDied=function(t){if(DG.on)return dgDied(t);return base(t)}}
{const base=W3.replay;W3.replay=function(fromNet){if(DG.on||DG.root){if(MP.on&&!fromNet&&MP.client)return;dgEnd(false);RW.shown=false}return base(fromNet)}}
{const base=tyFrame;tyFrame=function(t,dt){if(DG.on)return dgFrame(t,dt);return base(t,dt)}}
{const base=bodyTick;bodyTick=function(){if(DG.on)return dgBodyTick();return base()}}
{const base=wpOpen;wpOpen=function(){if(DG.on)return dgWpOpen();return base()}}
// (after the realm's last file has set up its own hooks)
setTimeout(()=>{
 {const base=W3.snap;W3.snap=function(){if(DG.on&&!MP.client)return dgSnap();return base()}}
 // (a snapshot of Nagrock still in flight when the giant arrives says he is dead: only a living Nagrock ends the giant's fight)
 {const base=W3.applySnap;W3.applySnap=function(s){if(s&&s.dg)return dgApply(s);if(DG.on){if(s&&Array.isArray(s.p)&&STN[s.st|0]!=='dead'){dgEnd(false);RW.shown=false}else return}return base(s)}}
 {const base=W3.ev;W3.ev=function(ev){if(ev&&ev.k==='w3again'&&ev.dbl){if(W3.on&&MP.client)W3.dblStart(true,ev);return}return base(ev)}}
 {const f=()=>{if(!DG.on||B.st==='dead'||!DG.root)return null;const dx=B.x-heroPos.x,dz=B.z-heroPos.z,d=Math.hypot(dx,dz)||1;return {d,near:clampN(1-(d-20)/230,0,1),front:sstep(.15,.8,(-Math.sin(camYaw)*dx-Math.cos(camYaw)*dz)/d)}};
  const cm=W3.camMul,lu=W3.lookUp,fv=W3.fovT;
  W3.camMul=function(){const q=f();if(!q||W3.cine)return cm();return (1.5+1.5*q.near)*(1-.42*(DUEL.adsK||0))};
  W3.lookUp=function(){const q=f();if(!q)return lu();return 18*q.near*q.front};
  W3.fovT=function(){const q=f();if(!q)return fv();return 55+14*q.near*q.front-14*(DUEL.on?Math.max(DUEL.adsK||0,.9):0)}}
},0);
W3._dg={DG,DGP,dgStartLocal,dgEnd,dgFrame,dgSnap,dgApply,dgDied,dgPanel,dgBend,dgBoneW,dgWpOpen};

// ---------------------------------------------------------------- every frame of play in the realm (the cinematics run instead of the normal frame)
W3.tick=function(t,dt){
 emberTick(t);
 if(!W3.on){if(DUEL.on)duelOff();if(W3.portal)rainbowTick(t,dt);if(cam.fov!==55){cam.fov=55;cam.updateProjectionMatrix()}return}
 if(W3.cine)return;
 {const tf=(DUEL.on&&DUEL.camFov?DUEL.camFov:W3.fovT())+W3.fovKick;if(Math.abs(cam.fov-tf)>.02){cam.fov+=(tf-cam.fov)*Math.min(1,dt*2.5);cam.updateProjectionMatrix()}}
 if(W3.portal){if(W3.portal.parent)W3.portal.parent.remove(W3.portal);W3.portal=null}
 if(!AB.fort&&TY.fort)try{abyssAttachFort()}catch(e){}abyssTick(t,dt);fxTick(t,dt);
 // the duel: the new Watermelon Shooter, the roll, weak points, the Bushido meter (before the pillars, so a roll still collides)
 if(!DUEL.on)duelOn();try{duelTick(t,dt)}catch(e){if(!W3._duelErr){W3._duelErr=1;console.error('duel',e)}}
 pillarsTick(t,dt);W3.fovKick=Math.max(0,W3.fovKick-dt*7);
 riftTick(t);if(B.ty)tyFrame(t,dt);rewardTick(t,dt);ambTick(t,dt);
 if(AB.glowBoost){AB.glowBoost=Math.max(0,AB.glowBoost-dt*1.4);AB.glowM.opacity=Math.min(1,AB.glowM.opacity+AB.glowBoost*.2)}
 // the rift and the arrival on clients follow the host's presence
 if(MP.client&&W3.hostHph==='entrance'&&!W3.entSeen&&W3.ph!=='fight'){W3.entSeen=true;entranceVisual()}};
// World 2's loop while the realm is on: the gun keeps firing, power-ups and pickups keep working, the World 2 clock and lava stay off
W3.l2Tick=function(t,dt){const hud=$('l2hud');if(hud&&hud.style.display!=='none')hud.style.display='none';{const cd=$('cdown');if(cd&&cd.style.display!=='none')cd.style.display='none'}if(W3.cine)return;akTick(t,dt);bulletsTick(t,dt);chickenTick(t,dt);powerTick(t,dt)};
// the camera pulls back while the Tyrant is near, so you can see all of him and still see yourself
// framing him: how near he is (0 far .. 1 at his feet) and how much he is in front of the camera (0 behind you .. 1 dead ahead)
function bossFrame(){if(!W3.on||W3.cine||!B.ty||B.st==='dead'||!TY.g)return null;const dx=B.x-heroPos.x,dz=B.z-heroPos.z,d=Math.hypot(dx,dz)||1;
 const near=clampN(1-(d-14)/110,0,1),front=sstep(.15,.8,(-Math.sin(camYaw)*dx-Math.cos(camYaw)*dz)/d);return {d,near,front}}
// the camera pulls back, tilts up and widens while he is near and ahead, so all of him fits above you
W3.camMul=function(){if(!W3.on||W3.cine)return 1;const f=bossFrame();return (f?1.3+1.1*f.near:1.25)*(1-.42*(DUEL.adsK||0))};
W3.lookUp=function(){const f=bossFrame();return f?10*f.near*f.front:0};
W3.fovT=function(){const f=bossFrame();return (f?55+11*f.near*f.front:55)-14*(DUEL.on?Math.max(DUEL.adsK||0,.9):0)};
// back from the dead somewhere else in the arena (the owner): the spot farthest from his minions and from the Tyrant, well away from where you fell
W3.respawn=function(){const dx=heroPos.x,dz=heroPos.z,bx=(B&&B.ty)?B.px:0,bz=(B&&B.ty)?B.pz:0,M=AB.R-30;
 const foes=enemies.filter(e=>e.kind&&e.hp>0);let best=null,bs=-1e9;
 for(let i=0;i<36;i++)for(const f of [.4,.6,.78,.9]){const a=i/36*6.2832+.1,x=Math.cos(a)*M*f,z=Math.sin(a)*M*f;
  if(typeof inBraz==='function'&&inBraz(x,z,10))continue;let near=1e9;for(const e of foes)near=Math.min(near,Math.hypot(e.x-x,e.z-z));
  const sc=Math.min(near,140)+Math.min(Math.hypot(x-bx,z-bz),120)*.8+Math.min(Math.hypot(x-dx,z-dz),90)*.6;if(sc>bs){bs=sc;best=[x,z]}}
 if(!best)best=[(Math.random()-.5)*16,AB.R-24];heroPos.set(best[0],0,best[1]);hero.position.set(best[0],0,best[1]);
 camYaw=Math.atan2(best[0]-bx,best[1]-bz);heroYaw=camYaw+Math.PI;hero.rotation.y=heroYaw;camPitch=.3;   // looking toward him
RW.deaths=(RW.deaths|0)+1;toast('The abyss spits you back out.')};
// ---------------------------------------------------------------- multiplayer
// presence: which phase I am in (late joiners follow the host in)
W3.pres=function(){return {s:W3.seq,ph:W3.ph,h:W3.hph||'',d:W3.duelPres?W3.duelPres():null}};
W3.peers=function(host){const w=host&&host.presence&&host.presence.w3;if(!w||!MP.client)return;W3.hostHph=w.h||'';
 if(!W3.on&&L2.on&&!W3.cine){W3.enter(true)}};   // never back into the realm once the tower is on (a slow guest saw the host's last realm presence after the tower took him)
// the host's snapshot of the Tyrant
const STN=['fall','land','idle','attack','turn','hurt','dead','mech','trans','break'];
W3.snap=function(){if(!B.ty||!TY.g)return null;const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
 const s={p:[r1(B.px),r1(B.pz),r2(B.a),r1(B.y)],hp:B.hp|0,mh:B.maxHp|0,c:CLIPN.indexOf(TY.curName),ct:r2(tyClipT()),ts:r2(TY.ts||1),st:STN.indexOf(B.st),ph:B.phase,an:B.an|0};
 if(B.atk){const a=B.atk;s.at=[ATKN.indexOf(a.n),r1(a.ox),r1(a.oz),r2(a.a),r1(a.sx||0),r1(a.sz||0),r2(a.k||1),r2(a.ts||1)]}
 if(B.openT>now())s.op=r1(B.openT-now());if(B.stagK)s.sg=r2(B.stagK);if(B.yN)s.y=[B.yN,B.yK,B.yR|0];
 const mx=mxSnap();if(mx.length)s.mx=mx;if(B.trans)s.tr=[B.trans.to,r2(now()-B.trans.t0)];if(B.brk)s.bk=r2(now()-B.brk.t0);if(B.st==='dead')s.dm=B.threat;
 return s};
W3.applySnap=function(s){if(!s||!Array.isArray(s.p)||!W3.on)return;const t=now();
 if(!B.ty){if(!W3.ready||!TY.g)return;tySpawn();B.st='fall';B.mtSeen=new Set()}
 B.px=+s.p[0]||0;B.pz=+s.p[1]||0;B.a=+s.p[2]||0;B.y=+s.p[3]||0;if(s.mh)B.maxHp=s.mh;
 const st=STN[s.st|0]||'idle';
 if(st!=='dead')B.hp=Math.max(1,s.hp|0);
 if(st==='land'&&B.st==='fall')landFx(t);
 if(st==='dead'&&B.st!=='dead'){B.hp=0;W3.bossDied(t)}
 else if(st!=='dead'){if(B.st==='hurt'&&st!=='hurt')B.coreT=t+2;if(st==='hurt'&&B.st!=='hurt'&&B.st!=='fall'){abyssSfx('grunt',.7,0);floatText(B.x,40,B.z,'STAGGERED!','#ffd23a',6)}B.st=st}
 if(Array.isArray(s.tr)&&(!B.trans||B.trans.to!==s.tr[0])){B.trans={to:s.tr[0]|0,t0:t-(+s.tr[1]||0)};mxClear();W3.transFx(B.trans.to,+s.tr[1]||0)}else if(!s.tr&&B.trans)B.trans=null;
 if(s.ph&&s.ph!==B.phase)B.phase=s.ph;B.stagK=+s.sg||0;try{yellApply(s.y)}catch(e){}
 if(s.bk!==undefined&&!B.brk){B.brk={t0:t-(+s.bk||0)};mxClear();W3.breakFx(true)}else if(s.bk===undefined&&B.brk){B.brk=null;W3.breakFx(false)}
 if(s.dm)B.threat=s.dm;
 mxApply(s.mx);
 // the clip he is playing, at the host's time
 if(B.st!=='dead'){const cn=CLIPN[s.c|0];if(cn&&TY.acts[cn]){const ct=+s.ct||0;if(TY.curName!==cn)tyPlay(cn,.15,+s.ts||1,ct);else if(Math.abs(tyClipT()-ct)>.3&&TY.cur){TY.cur.time=ct}}}
 // a new attack: the same telegraph on my floor, and the blow lands on my screen when it lands on his
 if((s.an|0)>(B.an|0)&&Array.isArray(s.at)){B.an=s.an|0;const a=s.at,n=ATKN[a[0]|0];if(n){const A=ATK[n];if(B.atk&&B.atk.tl)world.remove(B.atk.tl);
   B.atk={n,t0:t,ts:+a[7]||1,done:false,ox:+a[1],oz:+a[2],a:+a[3],sx:+a[4],sz:+a[5],k:+a[6]||1};B.atk.tl=n==='leap'?teleMake(A,B.atk.sx,B.atk.sz,0):teleMake(A,B.px,B.pz,B.atk.a);
   /* the host's roar and the whoosh just before the blade lands, on this screen too */if(n==='leap'||n==='exec')abyssSfx('roar',n==='leap'?.5:.35,0);{const ts=+a[7]||1,ag=TY.curName===A.clip?tyClipT():0;abyssSfx('whoosh',n==='spin'?.7:.5,Math.max(0,(A.hit-ag)/ts-.32))}}}
 else if(s.an!==undefined)B.an=Math.max(B.an|0,s.an|0);
 if(s.op)B.openT=t+(+s.op);
};
// clients play the attack effects (telegraph fill, the blow, the shockwave) without dealing damage: the host does that
function clientAttackTick(t){const at=B.atk;if(!at)return;const A=ATK[at.n],ct=tyClipT();
 if(at.tl){AB.teleT=t;at.tl.material.uniforms.uP.value=Math.min(1,ct/A.hit);at.tl.material.uniforms.uT.value=t;if(at.n!=='leap')at.tl.position.set(B.px,.2,B.pz)}
 if(!at.done&&(ct>=A.hit||TY.curName!==A.clip)){at.done=true;if(at.tl){world.remove(at.tl);at.tl=null}if(TY.curName!==A.clip){B.atk=null;return}
  const ox=at.n==='leap'?at.sx:B.px,oz=at.n==='leap'?at.sz:B.pz;shake=Math.max(shake,at.n==='leap'?2.6:at.n==='exec'?1.8:1.1);abyssSfx('boom',at.n==='leap'?.8:.5,0);
  const C=at.n==='leap'?[ox,oz]:atkCenter(A,ox,oz,at.a);fxImpact(C[0],C[1],at.n==='leap'?2:at.n==='exec'?1.5:1);
  selfShape(A,ox,oz,at.n==='leap'?0:at.a,A.dmg*dmgMul());
  if(A.wave||(at.n==='cleave'&&B.phase>=2))B.waves.push(waveMake(C[0],C[1],t))}
 if(at.done&&TY.curName!==A.clip)B.atk=null}
function landFx(t){B.st='land';B.stT=t;landHurt();if(W3.landFx2)W3.landFx2(t);shake=3;AB.flash=.8;abyssSfx('boom',1,0);abyssSfx('thunder',.5,.2);fxImpact(B.px,B.pz,2.6);FXK.dust(B.px,0,B.pz,30,46);B.waves.push(waveMake(B.px,B.pz,t));AB.glowBoost=2.5}
// the rift tearing open, on a client (the host's entranceStart does the same and then spawns him)
function entranceVisual(){if(W3.bigRift)return;filmEntrance();const m=new THREE.Mesh(new THREE.PlaneGeometry(60,380),riftMat());m.position.set(0,300,-10);m.scale.set(.01,1,1);m.layers.set(1);world.add(m);W3.bigRift=m;W3.bigRiftT=now();AB.flash=1;abyssSfx('thunder',.7,0);bossYell('THE SKY SPLITS OPEN','Something enormous is coming through.')}
// testing shortcut: straight to the realm (through World 2's start, which sets up the HUD, the pets and the gear the realm builds on)
W3.skipTo=function(){if(W3.on){toast('You are already in the realm');return}if(MP.on&&MP.client){toast('The host takes everyone to the realm');return}
 const go=()=>{if(W3.on)return;if(!L2.on||L2.phase!=='run'){if(L2.on&&L2.phase==='countdown')L2.cd=Math.min(L2.cd,0);setTimeout(go,250);return}W3.preload();L2.ended=true;L2.phase='end';W3.enter(false)};
 if(!L2.on){try{toggleSettings(false)}catch(e){}L2.phase='choose';startL2('hard')}toast('To the Abyssal Realm…');go()};
{const b=$('skip3btn');if(b){b.onpointerdown=e=>e.stopPropagation();b.onclick=()=>W3.skipTo()}}
// queue events
W3.ev=function(ev){if(ev.k==='w3go'){if(!W3.on&&L2.on)W3.enter(true)}else if(ev.k==='w3end'){if(L2.on&&!L2.ended&&!W3.on&&typeof l2End==='function')l2End(true)}else if(ev.k==='w3again'){if(W3.on)W3.replay(true)}else if(ev.k==='w3fin'){if(W3.on)finisherStart(true,ev.p)}};
// attack counters are logged on the host so clients can follow
const _startAttack=startAttack;
startAttack=function(n,t,tp){B.an=(B.an|0)+1;return _startAttack(n,t,tp)};
// clients run their attack effects every frame
const _tyFrame=tyFrame;
tyFrame=function(t,dt){if(MP.client&&B.ty&&B.st!=='dead')clientAttackTick(t);return _tyFrame(t,dt)};
// the rift on the host also marks the phase for clients
const _entranceStart=entranceStart;
entranceStart=function(){W3.hph='entrance';return _entranceStart()};
// a friend's weak-point hit staggers him as much as the host's own (the host runs the stagger)
W3.wpStag=function(dmg){if(B.ty&&B.st!=='dead')B.stag+=dmg*1.8};
// the crown and the Void Ember: what I wear, and what the others wear, on every screen
W3.wearing=function(){return ((RW.crown&&RW.crown.parent)?1:0)|((RW.ember&&RW.ember.parent)?2:0)};
W3.peerWear=function(P,st){const w=st.cw|0;if(!w&&!P.wr)return;const R=P.wr||(P.wr={});
 if((w&1)&&!R.crown)R.crown=crownModel();
 if(R.crown){let par=null;if((w&1)&&!st.out){try{const M=P.g.userData&&P.g.userData.rc;if(M&&M.kind==='p2'&&M.C&&M.C.mesh&&M.wrap&&M.wrap.visible){const hb=M.C.mesh.skeleton.getBoneByName('head');if(hb){par=hb;R.crown.position.set(0,.2,0);R.crown.scale.setScalar(.07);R.crown.rotation.set(0,0,0)}}}catch(e){}
   if(!par&&P.cg){par=P.cg;R.crown.position.set(.15,4.17+2.75,-.25);R.crown.scale.setScalar(.9);R.crown.rotation.set(-.08,0,.06)}}
  if(R.crown.parent!==par){if(R.crown.parent)R.crown.parent.remove(R.crown);if(par)par.add(R.crown)}}
 if((w&2)&&!R.ember){const g=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glare,color:i?0xff5a1a:0xb070ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));s.scale.setScalar(i?.9:1.5);g.add(s)}R.ember=g}
 if(R.ember){const on=!!(w&2)&&!st.out;if(on&&R.ember.parent!==P.g)P.g.add(R.ember);else if(!on&&R.ember.parent)R.ember.parent.remove(R.ember);
  if(on){const t=now();R.ember.children.forEach((s,i)=>{const a=t*(1.6+i*.4)+i*2.1;s.position.set(Math.cos(a)*2.2,3+Math.sin(t*2+i)*.6+i*.4,Math.sin(a)*2.2)})}}};
W3.version='3';W3._dbg={ATK,startAttack,tyClipT,inShape,RW,FILM,filmStop,abyssSky,tyPlay,AB,TY,B,CV,faceStink,faceZ,MX,MXD,ENV,PHASES,startMech,startTrans,startBreak,mxStart,mxClear,tySpawn,players,DUEL,FIN,FT,CAMK,duelCamPose,P2S,DNET,duelFire,duelDodge,duelBarrage,finisherStart,aimPoint,wpOpen,bodyTick,bodyInit,duelOn,duelOff,shooterModel,muzzlePos,P2GRIP,p2GunFor,p2GunShow,p2GripFrame,gunVis,rockTex,rockSkin,DUELHOLD,DUELGUN,duelRifleOn,armDuelGun,disarmDuelGun,LEG,legInit};   // for tests
})();
