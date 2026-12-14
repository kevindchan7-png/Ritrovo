/* Ritrovo · Stile anime (livello 1)
   - cel-shading: i materiali diventano "toon" a 3 toni, colori pieni come nei giochi anime
   - contorno scuro sui personaggi (giocatori, abitanti, animali)
   Si spegne da ⚙️ con window.RVA.set(false). Non cambia giochi, skin o salvataggi: solo come si disegna. */
(function(){
  if(!window.THREE)return;
  const LS=window.localStorage;let on=true;try{on=LS.getItem('rv_anime')!=='0'}catch(_){}
  const T=THREE;const base=T.Material.prototype.onBeforeCompile;
  // rampa a 3 toni (ombra morbida, mezzatinta, luce)
  const ramp=(()=>{const d=new Uint8Array([100,100,108,255,178,178,182,255,236,236,236,255]);const t=new T.DataTexture(d,3,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
  const cache=new Map();
  function toToon(m){if(!m||m.isMeshToonMaterial||m.userData.__noToon)return m;
    if(!(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial))return m;
    if(m.onBeforeCompile!==base||m.envMap||m.transmission)return m; // materiali speciali (acqua, vento, vetro): li lascio
    let t=cache.get(m.uuid);if(t)return t;
    t=new T.MeshToonMaterial({color:m.color.clone(),map:m.map||null,gradientMap:ramp,transparent:m.transparent,opacity:m.opacity,side:m.side,alphaTest:m.alphaTest,
      vertexColors:m.vertexColors,skinning:!!m.skinning,morphTargets:!!m.morphTargets,emissive:m.emissive?m.emissive.clone():new T.Color(0),emissiveMap:m.emissiveMap||null,
      emissiveIntensity:m.emissiveIntensity==null?1:m.emissiveIntensity,depthWrite:m.depthWrite,depthTest:m.depthTest,fog:m.fog!==false,flatShading:false});
    t.name=m.name;t.userData.__src=m;cache.set(m.uuid,t);return t}
  // contorno "inverted hull": copia del personaggio un filo più grande, colore scuro, solo facce dietro
  const outMat=(skin,th)=>{const m=new T.MeshBasicMaterial({color:0x2a1830,side:T.BackSide,skinning:skin});m.userData.__noToon=1;
    m.onBeforeCompile=s=>{s.uniforms.uOut={value:th||.022};s.vertexShader='uniform float uOut;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = vec3(position) + normalize(normal) * uOut;')};return m};
  const OUT={s:outMat(true),n:outMat(false)};const OLS=[];
  function outline(mesh){if(mesh.userData.__ol||!mesh.geometry||!mesh.geometry.attributes.normal)return;mesh.userData.__ol=1;
    const g=mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const th=Math.max(.004,(g.boundingSphere?g.boundingSphere.radius:1)*.028);let o;if(mesh.isSkinnedMesh){o=new T.SkinnedMesh(mesh.geometry,outMat(true,th));o.bind(mesh.skeleton,mesh.bindMatrix)}else o=new T.Mesh(mesh.geometry,outMat(false,th));
    o.userData.__olOf=1;OLS.push(mesh);o.userData.__ani=1;o.castShadow=false;o.receiveShadow=false;o.frustumCulled=mesh.frustumCulled;o.renderOrder=mesh.renderOrder;
    o.position.copy(mesh.position);o.quaternion.copy(mesh.quaternion);o.scale.copy(mesh.scale);o.raycast=()=>{};
    if(mesh.parent)mesh.parent.add(o);mesh.userData.__olm=o}
  // un oggetto è un "personaggio" se ha uno scheletro (giocatori, abitanti, mostri, animali animati)
  function isChar(root){let sk=false;root.traverse(x=>{if(x.isSkinnedMesh)sk=true});return sk}
  function process(scene){const chars=[];scene.traverse(o=>{if(o.userData.__ani)return;
      if(o.isMesh&&o.material&&!o.userData.__olOf&&!o.material.userData.__noToon){o.userData.__ani=1;const src=Array.isArray(o.material)?null:o.material;const gp=o.geometry&&o.geometry.parameters||{},gt=o.geometry&&o.geometry.type;const flat=gt==='CircleGeometry'||gt==='RingGeometry'||gt==='PlaneGeometry'||(gt==='CylinderGeometry'&&gp.height<=.35);const wat=src&&flat&&isWater(src);if(Array.isArray(o.material))o.material=o.material.map(toToon);else o.material=toToon(o.material);const m=o.material;if(!Array.isArray(m)&&m.isMeshToonMaterial){if(wat)waterify(m);else if(o.isInstancedMesh&&window._gx&&(o===_gx.grass||(o.geometry&&o.geometry.type==='SphereGeometry'&&o.count>200)))windify(m,o===_gx.grass?.16:.08);else if(o.isSkinnedMesh)rimify(m)}if(o.isSkinnedMesh)chars.push(o)}});
    for(const m of chars){if(m.visible!==false)outline(m)}}
  // sincronizzo la visibilità del contorno con il personaggio
  function sync(){for(let i=OLS.length-1;i>=0;i--){const o=OLS[i],ol=o.userData.__olm;if(!ol){OLS.splice(i,1);continue}if(!o.parent){if(ol.parent)ol.parent.remove(ol);OLS.splice(i,1);o.userData.__ol=0;continue}ol.visible=o.visible;if(ol.parent!==o.parent)o.parent.add(ol)}}

  // nuvole "dipinte" nel cielo (solo nella piazza): grandi, morbide, che scorrono piano
  function cloudTex(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
    const puff=(x,y,r,col)=>{const gr=g.createRadialGradient(x,y-r*.3,r*.2,x,y,r);gr.addColorStop(0,col);gr.addColorStop(.75,col);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const P=[[70,80,40],[110,62,50],[160,70,44],[195,84,32],[130,88,40]];P.forEach(p=>puff(p[0],p[1]+6,p[2],'rgba(190,215,240,.9)'));P.forEach(p=>puff(p[0],p[1],p[2],'rgba(255,255,255,1)'));
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
  let CL=null;function clouds(scene,camera){if(!CL){CL=new T.Group();const tex=cloudTex();for(let i=0;i<14;i++){const m=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,opacity:.95});m.userData.__noToon=1;const s=new T.Sprite(m);const a=i/14*Math.PI*2+Math.random()*.3,r=230+Math.random()*120;s.userData.a=a;s.userData.r=r;s.position.set(Math.cos(a)*r,70+Math.random()*60,Math.sin(a)*r);const k=90+Math.random()*80;s.scale.set(k,k*.5,1);s.renderOrder=-9;CL.add(s)}CL.userData.__ani=1;CL.traverse(o=>o.userData.__ani=1)}
    if(CL.parent!==scene)scene.add(CL);CL.position.set(camera.position.x,0,camera.position.z);CL.rotation.y+=.00006}

  /* ===== LIVELLO 2: vento, acqua, petali ===== */
  const U={uT:{value:0}};
  function windify(mat,k){if(mat.userData.__wind)return;mat.userData.__wind=1;mat.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);\n#else\nvec4 ip=vec4(0.);\n#endif\nfloat hh=max(position.y,0.);float ww=sin(uT*1.7+ip.x*.33+ip.z*.27)+.45*sin(uT*3.3+ip.x*.9-ip.z*.6);transformed.x+=ww*hh*'+k.toFixed(3)+';transformed.z+=ww*hh*'+(k*.5).toFixed(3)+';')};mat.needsUpdate=true}
  function waterify(mat){if(mat.userData.__water)return;mat.userData.__water=1;mat.onBeforeCompile=s=>{s.uniforms.uT=U.uT;
    s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform float uT;varying vec3 vWp;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );',
     'vec4 diffuseColor = vec4( diffuse, opacity );float r1=sin(vWp.x*.55+uT*1.3)*sin(vWp.z*.47-uT*1.1)+sin((vWp.x+vWp.z)*.9-uT*2.1)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+vec3(.05,.12,.16),smoothstep(.6,1.2,r1));float sp=fract(sin(dot(floor(vWp.xz*1.7),vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb+=vec3(.9)*step(.985,sp)*max(0.,sin(uT*4.+sp*40.));')};mat.needsUpdate=true}
  const isWater=m=>{if(!m||!m.color)return false;const c=m.color;return c.b>.5&&c.b>c.r*1.6&&c.g>c.r*1.1&&c.b>c.g*1.05&&(!m.map)};
  let PET=null;function petals(scene,camera,dt,night){if(!PET){const n=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)?70:130;const g=new T.BufferGeometry();const pos=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*60;pos[i*3+1]=Math.random()*14;pos[i*3+2]=(Math.random()-.5)*60;ph[i]=Math.random()*9}g.setAttribute('position',new T.BufferAttribute(pos,3));
      const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#ffd0e6';x.beginPath();x.ellipse(16,16,12,7,.6,0,7);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(13,13,5,2.5,.6,0,7);x.fill();const t=new T.CanvasTexture(c);
      const m=new T.PointsMaterial({size:.32,map:t,transparent:true,depthWrite:false,alphaTest:.05,sizeAttenuation:true});m.userData.__noToon=1;PET=new T.Points(g,m);PET.frustumCulled=false;PET.userData.__ani=1;PET.userData.ph=ph}
    if(PET.parent!==scene)scene.add(PET);PET.visible=!night;if(night)return;const P=PET.geometry.attributes.position,ph=PET.userData.ph,cx=camera.position.x,cz=camera.position.z,t=U.uT.value;
    for(let i=0;i<ph.length;i++){let x=P.array[i*3],y=P.array[i*3+1],z=P.array[i*3+2];y-=dt*(.6+((ph[i]*7)%1)*.6);x+=dt*(1.2+Math.sin(t*.7+ph[i])*.8);z+=dt*Math.cos(t*.5+ph[i])*.6;
      if(y<0||Math.abs(x-cx)>32||Math.abs(z-cz)>32){x=cx+(Math.random()-.5)*60;z=cz+(Math.random()-.5)*60;y=8+Math.random()*7}P.array[i*3]=x;P.array[i*3+1]=y;P.array[i*3+2]=z}P.needsUpdate=true}
  /* ===== LIVELLO 3: montagne e colline all'orizzonte (seguono la camera come il cielo) ===== */
  let MT=null;function mountains(scene,camera){if(!MT){MT=new T.Group();MT.userData.__ani=1;const mk=(R,n,hMin,hMax,col,snow,seed)=>{let s=seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
        for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd()*.2,h=hMin+rnd()*(hMax-hMin),w=h*(1.3+rnd()*.9);const g=new T.ConeGeometry(w,h,6+Math.floor(rnd()*3),1);const m=new T.MeshBasicMaterial({color:col,fog:false});m.userData.__noToon=1;const o=new T.Mesh(g,m);o.position.set(Math.cos(a)*R,h/2-6,Math.sin(a)*R);o.rotation.y=rnd()*3;o.renderOrder=-8;o.userData.__ani=1;MT.add(o);
          if(snow&&h>hMin+(hMax-hMin)*.45){const cg=new T.ConeGeometry(w*.34,h*.34,6);const cm=new T.MeshBasicMaterial({color:0xf4f8ff,fog:false});cm.userData.__noToon=1;const c=new T.Mesh(cg,cm);c.position.set(o.position.x,h-6-h*.17+.3,o.position.z);c.rotation.y=o.rotation.y;c.renderOrder=-8;c.userData.__ani=1;MT.add(c)}}};
      mk(375,22,70,130,0x8fb0d8,true,7);mk(355,30,26,48,0x7fb08a,false,13);mk(340,26,10,20,0x6aa66a,false,29)}
    if(MT.parent!==scene)scene.add(MT);MT.position.set(camera.position.x,0,camera.position.z)}
  /* ===== LIVELLO 4: ali (si vedono anche sugli altri giocatori) ===== */
  const WINGS=[];const wingTexC={};
  function wingTex(base,col){const k=base+col;if(wingTexC[k])return wingTexC[k];const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');const C=new T.Color(col);const rgb=`${C.r*255|0},${C.g*255|0},${C.b*255|0}`;
    g.translate(8,128);
    if(base==='angelo'){for(let i=0;i<7;i++){g.fillStyle=`rgba(255,255,255,${.95-i*.06})`;g.beginPath();g.ellipse(18+i*13,-62+i*16,12,46-i*3,-.5+i*.08,0,7);g.fill();g.strokeStyle=`rgba(${rgb},.7)`;g.lineWidth=2;g.stroke()}}
    else if(base==='drago'){g.fillStyle=`rgba(${rgb},.92)`;g.beginPath();g.moveTo(0,0);g.lineTo(110,-110);g.quadraticCurveTo(95,-40,112,-10);g.quadraticCurveTo(80,0,104,40);g.quadraticCurveTo(60,30,70,80);g.quadraticCurveTo(30,40,0,30);g.closePath();g.fill();g.strokeStyle='rgba(40,10,20,.8)';g.lineWidth=4;g.stroke();for(const[x,y]of[[110,-110],[112,-10],[104,40],[70,80]]){g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.stroke()}}
    else{const gr=g.createLinearGradient(0,-120,110,100);gr.addColorStop(0,`rgba(255,255,255,.95)`);gr.addColorStop(.4,`rgba(${rgb},.85)`);gr.addColorStop(1,`rgba(${rgb},.35)`);g.fillStyle=gr;
      g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(30,-130,120,-120,104,-40);g.bezierCurveTo(96,-12,40,-6,0,-4);g.fill();g.beginPath();g.moveTo(0,6);g.bezierCurveTo(60,10,100,40,80,90);g.bezierCurveTo(60,120,14,70,0,6);g.fill();
      g.strokeStyle=base==='farfalla'?'rgba(40,20,60,.85)':'rgba(255,255,255,.9)';g.lineWidth=base==='farfalla'?4:2;g.stroke();if(base==='farfalla'){g.fillStyle='rgba(255,255,255,.8)';for(const[x,y,r]of[[70,-70,9],[50,40,7]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
      if(base==='cristallo'){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,0);g.lineTo(100*Math.cos(-1.2+i*.45),100*Math.sin(-1.2+i*.45));g.stroke()}}}
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return wingTexC[k]=t}
  function wings(actor,g){if(actor.wingM){if(actor.wingM.parent)actor.wingM.parent.remove(actor.wingM);const i=WINGS.indexOf(actor.wingM);if(i>=0)WINGS.splice(i,1);actor.wingM=null}if(!g)return;
    const tex=wingTex(g.base,g.col);const grp=new T.Group();grp.userData.__ani=1;const glow=g.base!=='drago';
    for(const side of[-1,1]){const piv=new T.Group();piv.userData.__ani=1;const m=new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.NormalBlending,opacity:.95});m.userData.__noToon=1;
      const pl=new T.Mesh(new T.PlaneGeometry(.9,1.8),m);pl.userData.__ani=1;pl.position.set(side*.47,.1,0);pl.scale.x=side;piv.add(pl);piv.userData.side=side;grp.add(piv)}
    let h=actor.__h;if(!h){try{const bb=new T.Box3().setFromObject(actor.holder.children[0]||actor.holder);h=(bb.max.y-bb.min.y)/Math.max(.001,actor.holder.scale.y);if(!(h>.5&&h<6))h=2}catch(_){h=2}actor.__h=h}
    grp.scale.setScalar(h*.62);grp.position.set(0,h*.6,-h*.11);actor.holder.add(grp);
    grp.userData.ph=Math.random()*6;grp.userData.actor=actor;actor.wingM=grp;WINGS.push(grp)}
  function flap(dt){const t=U.uT.value;for(let i=WINGS.length-1;i>=0;i--){const g=WINGS[i];if(!g.parent){WINGS.splice(i,1);continue}const a=g.userData.actor;const fast=a&&a.holder&&a.holder.position.y>.4;const sp=fast?11:3.2,amp=fast?.7:.28;
      for(const piv of g.children){piv.rotation.y=-piv.userData.side*(.35+Math.sin(t*sp+g.userData.ph)*amp)}}}
  /* ===== LIVELLO 5: personaggi più "anime": luce di contorno sui bordi (rim light) ===== */
  function rimify(mat){if(mat.userData.__rim||!mat.isMeshToonMaterial)return;mat.userData.__rim=1;const prev=mat.onBeforeCompile;mat.onBeforeCompile=s=>{if(prev&&prev!==base)prev(s);
      s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','float rimF=1.-max(dot(normalize(vViewPosition),normal),0.);outgoingLight+=vec3(1.,.96,.92)*smoothstep(.62,.92,rimF)*.32;\n#include <output_fragment>')};mat.needsUpdate=true}
  let acc=9,last=null;
  window.RVA={tick(W,camera,renderer,dt){if(!on||!W||!W.scene)return;U.uT.value+=dt;flap(dt);if(W.id==='piazza'){clouds(W.scene,camera);mountains(W.scene,camera);let night=false;try{const bg=W.scene.background;night=bg&&bg.isColor&&(bg.r+bg.g+bg.b)<.9}catch(_){}petals(W.scene,camera,dt,night)}else{[CL,MT,PET].forEach(o=>{if(o&&o.parent)o.parent.remove(o)})}acc+=dt;if(W.scene!==last){last=W.scene;acc=9}if(acc<1.2){sync();return}acc=0;process(W.scene);sync()},
    wings(a,g){try{wings(a,g)}catch(e){console.warn(e)}},set(v){on=!!v;try{LS.setItem('rv_anime',on?'1':'0')}catch(_){}location.reload()},get on(){return on}};
})();
