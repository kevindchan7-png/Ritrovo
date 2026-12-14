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
      if(o.isMesh&&o.material&&!o.userData.__olOf){o.userData.__ani=1;if(Array.isArray(o.material))o.material=o.material.map(toToon);else o.material=toToon(o.material);if(o.isSkinnedMesh)chars.push(o)}});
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
  let acc=9,last=null;
  window.RVA={tick(W,camera,renderer,dt){if(!on||!W||!W.scene)return;if(W.id==='piazza')clouds(W.scene,camera);else if(CL&&CL.parent)CL.parent.remove(CL);acc+=dt;if(W.scene!==last){last=W.scene;acc=9}if(acc<1.2){sync();return}acc=0;process(W.scene);sync()},
    set(v){on=!!v;try{LS.setItem('rv_anime',on?'1':'0')}catch(_){}location.reload()},get on(){return on}};
})();
