// Wind currents for the caldera and the outer Abyss. One indexed mesh, no
// simulation state or additional textures. All motion is evaluated on the GPU.
window.RealmWind=(()=>{
  const T=THREE;
  const uniforms={clockTime:{value:0},abyss:{value:0},gilded:{value:0}};
  let ribbons,lastLava;

  // Reuse the lava's existing noise field, including its cooling crust. Moving
  // folds of incandescent rock follow the domain warp between the plates.
  function molten(material){
    if(!material || material===lastLava)return;
    lastLava=material;
    const src=material.fragmentShader,marker='gl_FragColor=vec4(col*1.15,1.);';
    if(!src || !src.includes(marker)||!src.includes('float c2=fbm'))return;
    material.fragmentShader=src.replace('smoothstep(.56,.5,c2)','(1.-smoothstep(.5,.56,c2))')
      .replace(marker,`
        float stream=p.x*.76-p.y*.41+q.x*2.2+q.y*.8;
        float fold=sin(13.*stream-T*1.6+c2*4.);
        float detail=sin(39.*stream-T*3.6+6.*n);
        float ripple=smoothstep(.42,1.,fold*.72+detail*.28);
        float crustEdge=smoothstep(.14,.58,heat)*(1.-smoothstep(.73,1.,heat));
        float local=1.-smoothstep(45.,180.,distance(vW,cameraPosition));
        col=mix(col,vec3(1.32,.73,.21),ripple*local*(.65*crustEdge+.22*heat));
        col+=vec3(.62,.065,.006)*crustEdge*(.64+.33*fold);
        col+=vec3(.8,.32,.06)*crack*ripple*local;
        `+marker);
    material.needsUpdate=true;
  }

  function create(){
    const geom=new T.BufferGeometry(),pos=[],idx=[],steps=56,count=24;
    for(let i=0;i<count;i++){
      for(let j=0;j<=steps;j++){
        const v=pos.length/3;
        pos.push(j/steps,-1,i,j/steps,1,i);
        if(j<steps)idx.push(v,v+1,v+2,v+1,v+3,v+2);
      }
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geom.setIndex(idx);
    const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
      toneMapped:false,blending:T.AdditiveBlending,
      vertexShader:`
      uniform float clockTime,abyss;
      varying vec3 field;
      varying float intensity;
      void main(){
        float i=position.z, u=position.x, v=position.y;
        float a=fract(i*.618034), b=fract(i*.414214+.47);
        float t=clockTime*(.5+.32*b)+31.*i;
        float f=u-.5;
        vec3 p;
        if(abyss>.5){
          // Bank around the outside of the courtyard. Winds fall away
          // below the distant islands and arc back up into the aurora.
          float theta=a*6.2831853+f*(.65+.52*b)+t*.026;
          float r=295.+b*215.+sin(u*6.+t*.26)*34.;
          float y=-22.+mod(i,5.)*32.+sin(7.*u+t*.38)*19.+sin(3.*u-t*.1)*28.;
          p=vec3(cos(theta)*r,y+v*(6.+b*10.),sin(theta)*r);
        }else{
          // Parallel to the wind across the caldera. The gap in each
          // ribbon hides its wrap point at either end of the landscape.
          float phase=fract(t*.032+a);
          float x=(phase-.5)*1080.+f*(125.+b*95.);
          float z=(a-.5)*768.+f*44.+sin(6.*u+t*.49)*9.;
          float y=13.+b*45.+sin(t*.64+u*6.)*4.+sin(u*11.-t*.36)*1.6;
          p=vec3(x,y+v*(1.6+3.6*b),z);
        }
        float dist=distance(cameraPosition,p);
        intensity=smoothstep(40.,105.,dist)*(1.-smoothstep(350.,760.,dist));
        intensity*=sin(u*3.1415926)*(.58+.35*sin(t*.67));
        field=vec3(u,v,t);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader:`
      uniform float abyss,gilded;
      varying vec3 field;
      varying float intensity;
      void main(){
        float u=field.x,v=field.y,t=field.z;
        float flow=sin(u*15.-t*1.13)+.4*sin(u*34.-t*.77);
        float w=v+.18*flow;
        float thread=exp(-abs(w)*34.)+.48*exp(-abs(w-.31+.11*sin(u*18.-t))*48.);
        float haze=exp(-w*w*3.1);
        float flare=pow(max(0.,cos(11.*u-t*1.7)),9.);
        float edge=1.-smoothstep(.56,1.,abs(v));
        vec3 spirit=mix(vec3(.24,.73,.94),vec3(.71,.36,1.),.5+.5*sin(6.*u+t*.26));
        vec3 color=mix(vec3(1.,.46,.18),mix(spirit,vec3(1.,.74,.38),gilded),abyss);
        float alpha=(haze*.108+thread*(.164+.23*flare))*intensity*edge;
        gl_FragColor=vec4(color,alpha);
      }`});
    const mesh=new T.Mesh(geom,mat);
    mesh.name='Realm wind';mesh.frustumCulled=false;mesh.renderOrder=1;
    return mesh;
  }

  function draw(scene,cam,id,t){
    if(id!==2&&id!==3){if(ribbons)ribbons.visible=false;return}
    if(id===2&&typeof L2!=='undefined')molten(L2.lava?.material);
    if(!ribbons)ribbons=create();
    if(ribbons.parent!==scene)scene.add(ribbons);
    ribbons.visible=true;
    uniforms.clockTime.value=t;
    uniforms.abyss.value=id===3?1:0;
    uniforms.gilded.value=id===3?(window.W3?._dbg?.AB?.sky?.material?.uniforms?.uGold?.value||0):0;
  }
  return {draw};
})();
