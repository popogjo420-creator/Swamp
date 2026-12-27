// Misty Swamp • landscape renderer. The playfield, physics, seed stream and network
// snapshots remain owned by the game. All weather is derived from absolute time.
window.LandscapeHD = (() => {
  'use strict';
  const T = THREE, tau = Math.PI * 2;
  const time = {value:0}, door = {value:0};
  const patched = new WeakSet();
  let backdrop = null, ground = null, sceneID = 0, keepModel = null;

  // Never consume the level generator's next number to place detail.
  function series(n) {
    return () => {
      n = (Math.imul(n,1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }

  // Seamless, octave-separated noise. Shared between the sky, plumes and fog.
  function weatherMap() {
    const n=256, pixels=new Uint8Array(n*n*4), rnd=series(219013);
    const ease = x => x*x*(3-2*x);
    for (let j=0;j<4;j++) {
      const w=8<<j, lattice=Float32Array.from({length:w*w},rnd);
      for (let y=0;y<n;y++) {
        const v=y*w/n, a=(v|0)*w, b=(a+w)%(w*w), fy=ease(v%1);
        for (let x=0;x<n;x++) {
          const u=x*w/n, c=u|0, d=(c+1)%w, fx=ease(u%1);
          const s=lattice[a+c]*(1-fx)+lattice[a+d]*fx;
          const e=lattice[b+c]*(1-fx)+lattice[b+d]*fx;
          pixels[(y*n+x)*4+j]=255*(s+(e-s)*fy);
        }
      }
    }
    const m=new T.DataTexture(pixels,n,n,T.RGBAFormat);
    m.wrapS=m.wrapT=T.RepeatWrapping;
    m.generateMipmaps=true;
    m.magFilter=T.LinearFilter;
    m.minFilter=T.LinearMipmapLinearFilter;
    m.needsUpdate=true;
    return m;
  }
  const weather={value:null};
  const field=`
    uniform float hdTime;
    uniform sampler2D hdCloud;
    float billow(vec2 p) {
      return dot(texture2D(hdCloud,p), vec4(.52,.28,.14,.06));
    }`;

  // Patch the existing sky, retaining its camera, depth, sun and output encoding.
  function enhanceSky(dome,lava) {
    const m=dome && dome.material;
    if (!m || patched.has(m)) return;
    patched.add(m);
    const original=m.onBeforeCompile;
    const key=m.customProgramCacheKey()+'-clouds-'+Number(lava);
    m.customProgramCacheKey=()=>key;
    m.onBeforeCompile=(shader,r)=>{
      original.call(m,shader,r);
      shader.uniforms.hdTime=time;
      shader.uniforms.hdCloud=weather;
      let src=shader.fragmentShader;
      if(lava) {
        // A scarred gas giant. Tilted rings cross in front on their nearer half.
        src=src.replace('gl_FragColor=vec4(c,1.0);',`
          vec3 pole=normalize(vec3(-.28,.31,-1.));
          vec3 east=normalize(cross(pole,vec3(0.,1.,0.)));
          vec2 uvMoon=vec2(dot(d,east),dot(d,cross(east,pole)))/.185;
          uvMoon=mat2(.956,-.292,.292,.956)*uvMoon;
          float r=length(uvMoon), rr=length(uvMoon*vec2(1.,4.6));
          if(dot(d,pole)>.80){
            float edge=1.-smoothstep(.988,1.01,r);
            float z=sqrt(max(0.,1.-r*r));
            float limb=pow(1.-z,3.);
            float band=uvMoon.y+.035*sin(12.*uvMoon.x+hdTime*.04)
              +.07*billow(uvMoon*.45+hdTime*.001);
            float swirl=billow(vec2(uvMoon.x*.15-hdTime*.002,band*.75));
            vec3 gases=mix(vec3(.15,.038,.074),vec3(.9,.38,.14),smoothstep(.21,.86,swirl));
            float sunlight=clamp(dot(vec3(uvMoon,z),normalize(vec3(.84,.43,-.22))),0.,1.);
            vec3 nightside=vec3(.036,.017,.074)+.05*gases;
            vec3 planet=nightside+sunlight*(gases+limb*vec3(2.,.85,.46));
            c=mix(c,planet,.96*edge);
            c+=vec3(.88,.33,.19)*exp(-abs(r-1.)*38.)*(.25+sunlight);
            float disk=smoothstep(1.24,1.34,rr)*(1.-smoothstep(2.18,2.24,rr));
            float gap=smoothstep(.025,.055,abs(rr-1.78));
            float stripes=.68+.18*cos(rr*59.)+.11*sin(rr*33.);
            float rings=disk*stripes*gap+(.42*exp(-abs(rr-2.36)*70.));
            c=mix(c,vec3(1.4,.63,.23),.56*rings*(uvMoon.y<0.?1.:1.-edge));
          }
          // Smoke drifts in front of the planet, leaving the sun's disc visible.
          vec2 uvFog=d.xz/(max(d.y,0.)+.14)*.16+vec2(hdTime*.002,0.);
          float ash=billow(uvFog);
          float deck=smoothstep(.42,.76,ash)*smoothstep(.025,.24,d.y);
          c=mix(c,mix(vec3(.092,.045,.13),vec3(1.,.38,.12),pow(s,4.)),deck*.46);
          gl_FragColor=vec4(c,1.0);`);
      } else {
        src=src.replace('gl_FragColor = vec4( retColor, 1.0 );',`
          vec2 ca=direction.xz/(max(.0,direction.y)+.18)*.26+vec2(hdTime*.0013,0.);
          float low=billow(ca), wisps=billow(ca*1.7-vec2(hdTime*.002,0.));
          float deck=smoothstep(.46,.78,low*.72+wisps*.28)*smoothstep(.0,.22,direction.y);
          vec3 cloud=mix(vec3(.27,.45,.59),vec3(1.32,1.19,.96),wisps);
          cloud+=vec3(1.4,.82,.28)*pow(max(0.,cosTheta),9.);
          retColor=mix(retColor,cloud,.63*deck*(1.-sundisk));
          gl_FragColor = vec4( retColor, 1.0 );`);
      }
      shader.fragmentShader=field+src;
    };
    m.needsUpdate=true;
  }

  // Use the keep's existing geometry as a projection surface. The door and floor
  // share a coordinate system even while the door swings on its hinge.
  function lightHall(root) {
    root.traverse(o=>{
      const m=o.material;
      if(!m || patched.has(m) || !m.isMeshStandardMaterial) return;
      const floor=/^(FloorStone|Carpet)$/.test(m.name);
      if(!floor && !/^(Stone|StoneDark|DoorWood|DoorIron|DarkWood|Banner|Wood|Velvet)$/.test(m.name)) return;
      patched.add(m);
      const previous=m.onBeforeCompile, key=m.customProgramCacheKey()+'-window-'+Number(floor);
      m.customProgramCacheKey=()=>key;
      m.onBeforeCompile=(shader,r)=>{
        previous.call(m,shader,r);
        shader.uniforms.hdTime=time;
        shader.uniforms.hdDoor=door;
        shader.vertexShader='varying vec3 hdP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec3 hw=(modelMatrix*vec4(transformed,1.)).xyz;
          hdP=vec3(.8253356*hw.x-.5646425*hw.z,hw.y-2.,.5646425*hw.x+.8253356*hw.z)/1.5;
          hdP.z+=.5;`);
        const pools=floor?`
          vec2 q=(vec2(abs(hdP.x)-3.46,hdP.z-.95)-vec2(.12,.03)*hdDoor)/vec2(1.5,2.68);
          float d=length(q);
          float st=cos(8.*atan(q.y,q.x));
          float tracery=smoothstep(-.88,-.48,st)*smoothstep(.04,.12,abs(d-.68));
          float glass=(1.-smoothstep(.91,1.,d))*mix(.22,1.,tracery);
          vec3 pool=mix(vec3(.035,.47,.68),vec3(.46,.12,.58),smoothstep(.28,.69,d));
          pool=mix(pool,vec3(1.2,.63,.19),1.-smoothstep(.12,.3,d));
          outgoingLight+=.55*pool*glass;
          float path=(1.-smoothstep(1.2,2.4,abs(hdP.x+.12*(5.-hdP.z))))*smoothstep(-.5,4.,hdP.z);
          outgoingLight+=vec3(.65,.48,.25)*path*hdDoor;`:'';
        const output='gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
        shader.fragmentShader='uniform float hdTime,hdDoor;varying vec3 hdP;\n'+shader.fragmentShader.replace(output,`
          if(abs(hdP.x)<6.68 && hdP.z<5.8 && hdP.z>-9.6 && hdP.y<7.5){
            vec3 wall=vec3(abs(hdP.x),hdP.y,hdP.z);
            vec3 torch=wall-vec3(3.,3.035,4.45), brazier=wall-vec3(2.15,2.51,-7.95);
            float falloff=1./(1.+dot(torch,torch)*.83)+1./(1.+dot(brazier,brazier));
            float flicker=.95+.07*sin(hdTime*13.+hdP.x)+.04*sin(hdTime*29.);
            outgoingLight*=vec3(.51,.61,.82)+vec3(1.53,.63,.19)*falloff*flicker;
            outgoingLight+=vec3(.33,.095,.018)*falloff*flicker;
            ${pools}
          }
          ${output}`);
      };
      m.needsUpdate=true;
    });
  }

  // Submerged samples are drawn from the *rendered* grid, not heightAt(), so
  // animated pads actually sit on the water. Stagger samples to avoid grid rows.
  function sites(land,sea,rnd) {
    const p=land.geometry.attributes.position;
    const list=[];
    for(let k=0;k<p.count;k++) {
      if(p.getY(k)>sea-.32) continue;
      const x=p.getX(k),z=p.getZ(k);
      if(x*x+z*z<26*26) continue;
      list.push([x+rnd()*.6-.3,sea,z+rnd()*.6-.3]);
    }
    for(let i=list.length-1;i>0;i--){
      const k=(rnd()*(i+1))|0;
      const t=list[i];list[i]=list[k];list[k]=t;
    }
    return list;
  }

  function mesh(name,geo,mat) {
    const o=new T.Mesh(geo,mat);
    o.name=name;
    o.layers.set(1); // No extra draw calls in the water reflection.
    o.frustumCulled=false;
    backdrop.add(o);
    return o;
  }

  function attributes(data) {
    const g=new T.BufferGeometry();
    for(const [k,[array,n]] of Object.entries(data))g.setAttribute(k,new T.Float32BufferAttribute(array,n));
    return g;
  }

  // Sculpted water lilies. Each flower has a notched leaf, a pad vein, two
  // opposing whorls of pointed petals and bright amber stamens in one mesh.
  function lilies(spots,rnd,low) {
    const positions=[],colors=[],phase=[],triangles=[];
    const count=Math.min(low?66:166,spots.length);
    for(let n=0;n<count;n++) {
      const [x,y,z]=spots[n], scale=.56+rnd()*.55, yaw=rnd()*tau;
      const tone=rnd()>.65?[.22,.79,.91]:[.92,.24,.51];
      function point(dx,h,dz,color) {
        const index=positions.length/3;
        positions.push(x+dx*scale,y+.072+h*scale,z+dz*scale);
        colors.push(...color);
        phase.push(yaw);
        return index;
      }
      const center=point(0,.015,0,[.025,.095,.08]);
      let prev;
      for(let j=0;j<=18;j++){
        const a=yaw+j*(tau-.42)/18, r=.61+.016*Math.sin(j*4);
        const k=point(Math.sin(a)*r,.034+.015*Math.sin(a*3),Math.cos(a)*r,
          j%3?[.052,.32,.17]:[.10,.37,.21]);
        if(j>0)triangles.push(center,prev,k);
        prev=k;
      }
      for(let j=0;j<16;j++){
        const a=yaw+j*tau/8+(j>=8?.39:0),c=Math.cos(a),s=Math.sin(a);
        const r=j<8?.38:.205, h=j<8?.22:.39,w=j<8?.095:.066;
        const tip=point(c*r,h,s*r,[1.21,1.04,.89]);
        const left=point(c*r*.64-s*w,h*.52,s*r*.64+c*w,tone);
        const right=point(c*r*.64+s*w,h*.52,s*r*.64-c*w,tone);
        const fold=point(c*r*.48,h*.44+.065,s*r*.48,[1.1,.66,.46]);
        triangles.push(center,left,fold,center,fold,right,fold,left,tip,fold,tip,right);
      }
      const core=point(0,.39,0,[1.9,.89,.16]);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        const k=point(Math.cos(a)*.088,.24,Math.sin(a)*.088,[1.5,.52,.05]);
        const l=point(Math.cos(a+tau/6)*.088,.24,Math.sin(a+tau/6)*.088,[1.5,.52,.05]);
        triangles.push(core,k,l);
      }
    }
    const geo=attributes({position:[positions,3],petal:[colors,3],wave:[phase,1]});
    geo.setIndex(triangles);
    mesh('Marsh • lotus beds',geo,new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{hdTime:time},
      vertexShader:`attribute vec3 petal;attribute float wave;
        uniform float hdTime;varying vec3 shade;
        void main(){
          vec3 p=position;
          p.y+=.026*sin(wave+hdTime*1.32+position.x*.8);
          float d=length(cameraPosition-p);
          shade=mix(petal,vec3(.35,.59,.59),smoothstep(25.,144.,d));
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying vec3 shade;
        void main(){
          gl_FragColor=vec4(shade,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    }));
  }

  // A single billboard batch for low bands of river mist or tall convection
  // plumes. Rising ash cools as it broadens and drifts away from each vent.
  function vapour(spots,lava,low,rnd) {
    const positions=[],corners=[],params=[];
    const quad=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1];
    const count=Math.min(lava?spots.length:(low?48:108),spots.length);
    const slices=lava?(low?7:13):1;
    for(let k=0;k<count;k++)for(let j=0;j<slices;j++){
      const [x,y,z]=spots[k], off=(j+rnd()*.3)/slices;
      const seed=rnd(), size=.72+rnd()*.65;
      for(let h=0;h<quad.length;h+=2){
        positions.push(x,y,z);
        corners.push(quad[h],quad[h+1]);
        params.push(off,seed,size);
      }
    }
    const g=attributes({position:[positions,3],corner:[corners,2],params:[params,3]});
    const m=new T.ShaderMaterial({
      uniforms:{hdTime:time,hdCloud:weather},
      defines:lava?{VENT:1}:{},
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        attribute vec2 corner; attribute vec3 params;
        varying vec2 p,uvP; varying float alpha,age;
        uniform float hdTime;
        void main(){
          p=corner;
          vec3 base=position;
          float seed=params.y;
          age=fract(params.x+hdTime*.042);
          vec2 scale;
          #ifdef VENT
            float rise=age*104.;
            base.y+=rise;
            base.x+=age*(16.*seed+age*54.)+sin(seed*17.+hdTime*.74)*4.;
            base.z+=age*(seed-.5)*32.;
            scale=vec2(1.1,1.)*(10.+age*32.)*params.z;
            alpha=smoothstep(0.,.12,age)*(1.-smoothstep(.5,1.,age))*.61;
          #else
            base.y+=.5+seed*.78;
            base.x+=sin(hdTime*.12+seed*24.)*3.5;
            scale=vec2(8.7,1.13)*params.z;
            alpha=.235;
          #endif
          vec4 v=viewMatrix*vec4(base,1.);
          alpha*=smoothstep(4.,19.,-v.z);
          v.xy+=p*scale;
          uvP=vec2(seed+hdTime*.004,params.x+hdTime*.006)+p*.16;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:field+`
        varying vec2 p,uvP; varying float alpha,age;
        void main(){
          float f=billow(uvP);
          float k=1.-smoothstep(.03,1.,dot(p,p));
          vec3 tint;
          #ifdef VENT
            tint=mix(vec3(.048,.024,.07),vec3(.26,.125,.145),f);
            tint+=vec3(1.,.21,.022)*pow(max(0.,1.-age),7.)*(.68+.33*f);
            k*=smoothstep(.13,.72,f)*1.42;
          #else
            tint=vec3(.54,.84,.82);
            k*=smoothstep(.19,.79,f);
          #endif
          gl_FragColor=vec4(tint,k*alpha);
          #include <encodings_fragment>
        }`
    });
    mesh(lava?'Caldera • ash plumes':'Marsh • river fog',g,m).renderOrder=3;
  }

  function ejecta(spots,low,rnd) {
    const positions=[],data=[];
    for(const [x,y,z] of spots)for(let i=0;i<(low?32:75);i++){
      const a=rnd()*tau, v=6+rnd()*15;
      positions.push(x,y,z);
      data.push(Math.cos(a)*v,Math.sin(a)*v,rnd(),31+rnd()*48);
    }
    const geo=attributes({position:[positions,3],flight:[data,4]});
    const m=new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      uniforms:{hdTime:time},
      vertexShader:`attribute vec4 flight;uniform float hdTime;varying float life;
        void main(){
          float phase=fract(hdTime*(.18+.13*flight.z)+flight.z*51.);
          life=1.-phase;
          vec3 p=position+vec3(flight.x*phase,4.*flight.w*life*phase,flight.y*phase);
          vec4 v=viewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp((340.+flight.z*480.)/max(-v.z,1.),1.,16.);
        }`,
      fragmentShader:`varying float life;
        void main(){
          vec2 q=gl_PointCoord-.5;
          float a=exp(-17.*dot(q,q));
          gl_FragColor=vec4(1.4,.23+.48*life,.035+.2*life,a*life);
          #include <encodings_fragment>
        }`
    });
    const points=new T.Points(geo,m);
    points.name='Caldera • molten ejecta';
    points.layers.set(1);
    points.frustumCulled=false;
    points.renderOrder=4;
    backdrop.add(points);
  }

  // Mix low-frequency colour variation with small deposits, reusing the sky's
  // tile so this needs neither another texture nor a second ground draw.
  function deposits(material,id){
    if(!material?.isMeshStandardMaterial || patched.has(material))return;
    patched.add(material);
    const prior=material.onBeforeCompile;
    const cache=material.customProgramCacheKey()+'-deposits'+id;
    material.customProgramCacheKey=()=>cache;
    material.onBeforeCompile=(sh,r)=>{
      prior.call(material,sh,r);
      if(!sh.fragmentShader.includes('varying vec3 aSurface;'))return;
      sh.uniforms.hdCloud=weather;
      const local=[
        '',
        `float damp=1.-smoothstep(-.8,4.5,aSurface.y);
         float moss=smoothstep(.45,.72,deposit.r*.51+fine.g*.29+deposit.b*.2);
         diffuseColor.rgb*=mix(vec3(1.06,.95,.84),vec3(.51,1.07,.83),moss);
         diffuseColor.rgb*=1.-.25*damp;
         diffuseColor.rgb*=.78+.31*smoothstep(.23,.78,texture2D(hdCloud,st*.003-vec2(.91,.41)*astraTime*.0018).r);`,
        `float basalt=smoothstep(.28,.74,deposit.g*.7+fine.b*.3);
         diffuseColor.rgb*=mix(vec3(.58,.58,.74),vec3(1.24,.99,.83),basalt);
         float ore=smoothstep(.67,.84,fine.a)*smoothstep(.59,.8,deposit.r);
         diffuseColor.rgb+=vec3(.29,.094,.021)*ore;`,
        `float patina=smoothstep(.36,.7,deposit.g*.61+fine.r*.39);
         diffuseColor.rgb*=mix(vec3(.7,.9,1.16),vec3(1.12,.84,.71),patina);
         diffuseColor.rgb+=vec3(.035,.084,.13)*smoothstep(.8,.96,fine.b)*patina;`
      ][id];
      sh.fragmentShader='uniform sampler2D hdCloud;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        {
          vec2 st=aSurface.xz+aSurface.y*vec2(.22,-.31);
          vec4 deposit=texture2D(hdCloud,st*.015);
          vec4 fine=texture2D(hdCloud,st*.43+deposit.rg*.032);
          diffuseColor.rgb*=.79+dot(fine.ba,vec2(.26,.16));
          ${local}
        }`);
    };
    material.needsUpdate=true;
  }

  function dispose() {
    if(!backdrop)return;
    if(backdrop.parent)backdrop.parent.remove(backdrop);
    for(const o of backdrop.children){o.geometry.dispose();o.material.dispose()}
    backdrop=null;
    ground=null;
  }

  function draw(scene,cam,id,t) {
    time.value=t;
    if(sceneID!==id || (ground&&!ground.parent))dispose();
    sceneID=id;
    if(id===3){
      const floor=window.W3?._dbg?.AB?.ground;
      if(floor&&weather.value)deposits(floor.material,3);
      return;
    }
    if(id!==1 && id!==2)return;
    if(id===1 && typeof KEEP!=='undefined' && KEEP.model) {
      door.value=KEEP.door.a/1.45;
      if(keepModel!==KEEP.model){keepModel=KEEP.model;lightHall(keepModel)}
    }
    if(backdrop)return;
    // During the load transition L2.on can already be true over W1's old mesh.
    const lava=id===2;
    const root=typeof world!=='undefined'?world:scene;
    const size=lava?720:360;
    ground=root.children.find(o=>o.geometry?.parameters?.width===size&&o.geometry.attributes.color);
    if(!ground)return;
    if(!weather.value)weather.value=weatherMap();
    const low=typeof GFX==='function' && GFX().q==='low';
    if(!low)deposits(ground.material,id);
    const rnd=series((typeof seed==='number'?seed:0)^0x94fd64);
    backdrop=new T.Group();
    backdrop.name='Astra • landscape';
    scene.add(backdrop);
    if(lava) {
      if(typeof L2==='undefined')return;
      enhanceSky(L2.dome,true);
      const vents=L2.volc.map(v=>[v.x,v.light?v.light.position.y-7:v.H*.57,v.z]);
      vapour(vents,true,low,rnd);
      ejecta(vents,low,rnd);
    } else {
      if(typeof sky!=='undefined')enhanceSky(sky,false);
      const spots=sites(ground,typeof WL==='number'?WL:-1,rnd);
      if(spots.length){lilies(spots,rnd,low);vapour(spots,false,low,rnd)}
    }
  }
  return {draw};
})();
