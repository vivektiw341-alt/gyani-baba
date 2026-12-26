// 3D stage for Streak Challenge: copper fire-kund, growing flame, spinning streak coin, winners' podium.
window.makeStage=function(canvas,opt={}){
  const T=THREE,still=opt.still||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  let pr=Math.min(devicePixelRatio||1,opt.pr||1.75);R.setPixelRatio(pr);
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
  const S=new T.Scene();S.background=new T.Color('#4d0f14');S.fog=new T.Fog('#4d0f14',11,24);
  const cam=new T.PerspectiveCamera(32,1,.1,60);
  // reflections for the metals: a small room of warm light panels
  {const e=new T.Scene();e.background=new T.Color('#3a0d0f');const box=(c,i,x,y,z,a,b,d)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};
   box('#ffd9a0',7,-6,5,4,1,5,5);box('#ff7a30',5,6,2,3,1,4,6);box('#ffffff',6,0,8,2,6,1,4);box('#ffb070',3,0,2,9,7,1.2,1);
   const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.03).texture;p.dispose()}
  const metal=(c,r=.28)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r});
  const copper=metal('#d8713c',.3),dark=metal('#8a3b20',.45),stone=new T.MeshStandardMaterial({color:'#8e2a24',roughness:.75}),stone2=new T.MeshStandardMaterial({color:'#b8432c',roughness:.7});
  S.add(new T.HemisphereLight('#ffc79a','#5a1010',1.1));
  const key=new T.DirectionalLight('#ffe2bd',1.7);key.position.set(-4,7,6);S.add(key);
  const fire=new T.PointLight('#ff7a1e',30,14,1.7);fire.position.set(0,2.3,.4);S.add(fire);
  const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const g=c.getContext('2d');t.paint=(...a)=>{g.clearRect(0,0,w,h);draw(g,...a);t.needsUpdate=true};return t};

  // floor with a rangoli ring
  const fl=tex(1024,1024,g=>{const r=g.createRadialGradient(512,512,40,512,512,512);r.addColorStop(0,'#d1461f');r.addColorStop(.45,'#8a1f1b');r.addColorStop(1,'#4d0f14');g.fillStyle=r;g.fillRect(0,0,1024,1024);g.translate(512,512);
    for(const[n,rad,l,w,c]of[[24,236,52,17,'#ffc24a'],[24,300,40,13,'#ffe9c4'],[48,352,22,8,'#ff8a3c']])for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2);g.fillStyle=c;g.beginPath();g.ellipse(0,-rad,w,l/2+4,0,0,7);g.fill();g.restore()}
    g.strokeStyle='#ffd58a';g.lineWidth=4;for(const r of[200,268,330,374]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.setTransform(1,0,0,1,0,0)});fl.paint();
  const ground=add(new T.CircleGeometry(5.6,64),new T.MeshStandardMaterial({map:fl,roughness:.85}));ground.rotation.x=-Math.PI/2;
  const far=add(new T.PlaneGeometry(70,50),new T.MeshStandardMaterial({color:'#4d0f14',roughness:1}),6,-.01);far.rotation.x=-Math.PI/2;

  // kund: square brick steps under a flared copper vessel
  const K=new T.Group();S.add(K);K.rotation.y=Math.PI/4*.0;
  add(new T.BoxGeometry(2.7,.2,2.7),stone,0,.1,0,K);add(new T.BoxGeometry(2.25,.2,2.25),stone2,0,.3,0,K);
  const sq=(a,b,h,y,m,open)=>{const o=add(new T.CylinderGeometry(a*Math.SQRT1_2*2,b*Math.SQRT1_2*2,h,4,1,!!open),m,0,y,0,K);o.rotation.y=Math.PI/4;return o};
  sq(.95,.55,.85,.82,copper);sq(1.08,1.02,.13,1.29,copper);sq(.7,.68,.07,.44,dark);sq(.8,.77,.06,.83,dark);sq(.93,.93,.02,1.36,new T.MeshStandardMaterial({color:'#2a0a06',emissive:'#ff4a0a',emissiveIntensity:.8}));
  const wood=new T.MeshStandardMaterial({color:'#5b2c17',roughness:.9,emissive:'#7a1c04',emissiveIntensity:.5});
  [[.3,.2],[1.3,-.15],[2.4,.1],[-.5,-.2]].forEach(([a,z],i)=>{const l=add(new T.CylinderGeometry(.09,.11,1.35,9),wood,0,1.44+i*.05,z,K);l.rotation.set(Math.PI/2,0,a)});
  // marigolds
  {const g=new T.IcosahedronGeometry(.13,1),N=36,m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.8,flatShading:true}),N),d=new T.Object3D(),c=new T.Color();
   for(let i=0;i<N;i++){const s=i%4,t=(Math.floor(i/4)/9-.5)*2.9+.16,e=1.52;d.position.set(s<2?t:(s==2?e:-e),.1,s<2?(s?e:-e):t);d.scale.setScalar(.85+(i*7%5)*.07);d.rotation.set(i,i*2,0);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(i%2?'#ffb01f':'#ff6a13'))}S.add(m)}

  // flame: nested shells, displaced by rising noise
  const noise=`float h(vec3 p){return fract(sin(dot(p,vec3(17.1,113.5,71.7)))*43758.5);}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const F=new T.Group();F.position.y=1.38;S.add(F);const U={t:{value:0}};
  const prof=[];for(let i=0;i<=40;i++){const t=i/40;prof.push(new T.Vector2(Math.max(.001,Math.pow(Math.sin(Math.PI*Math.pow(t,.52)),.85)*(1-t*.55)*.8),t*2.5))}
  const lathe=new T.LatheGeometry(prof,48);
  [['#c21406','#ff3d08',1,1,.95],['#ff5a08','#ff9d1c',.76,.84,.95],['#ffa51f','#ffdf6a',.52,.64,1],['#ffe48a','#fffbe6',.3,.42,1]].forEach(([a,b,w,hh,al],i)=>{
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,a:{value:new T.Color(a).convertLinearToSRGB()},b:{value:new T.Color(b).convertLinearToSRGB()},al:{value:al},s:{value:i*4.3}},
      vertexShader:noise+`uniform float t,s;varying float y,f;varying vec3 p0;void main(){vec3 p=position;y=p.y/2.5;float k=n(vec3(p.x*2.2,p.y*1.5-t*2.6+s,p.z*2.2))-.5;float k2=n(vec3(s,p.y*.9-t*1.5,3.))-.5;float k3=n(vec3(p.y*.9-t*1.4,s,9.))-.5;
      p.xz*=1.+k*1.15*smoothstep(.05,.6,y);p.y*=1.+k*.32*y;p.x+=k2*1.15*y*y;p.z+=k3*.9*y*y;p0=p;vec4 v=modelViewMatrix*vec4(p,1.);vec3 N=normalize(normalMatrix*normal);f=abs(dot(N,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}`,
      fragmentShader:noise+`uniform float t,al,s;uniform vec3 a,b;varying float y,f;varying vec3 p0;void main(){float k=n(vec3(p0.x*3.,p0.y*2.4-t*3.2+s,p0.z*3.));float e=smoothstep(.12,.62,f+k*.25-y*.12);vec3 c=mix(b,a,clamp(y*1.05+k*.35-.15,0.,1.));gl_FragColor=vec4(c,e*al*smoothstep(1.02,.7,y));}`});
    const o=new T.Mesh(lathe,m);o.scale.set(w,hh,w);o.renderOrder=2+i;F.add(o)});
  // glow behind the flame
  const gl=tex(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,120,30,.75)');r.addColorStop(.4,'rgba(255,80,20,.28)');r.addColorStop(1,'rgba(255,60,10,0)');g.fillStyle=r;g.fillRect(0,0,256,256)});gl.paint();
  const glow=new T.Sprite(new T.SpriteMaterial({map:gl,blending:T.AdditiveBlending,depthWrite:false,fog:false}));glow.position.set(0,2.3,-.6);S.add(glow);
  // embers and the burst on a correct answer
  const pts=(N,vs,extra)=>{const g=new T.BufferGeometry(),a=new Float32Array(N*3);for(let i=0;i<N*3;i++)a[i]=Math.random();g.setAttribute('position',new T.BufferAttribute(a,3));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,px:{value:pr},...extra},vertexShader:`uniform float t,px;${Object.keys(extra).map(k=>'uniform float '+k+';').join('')}varying float o;void main(){vec3 r=position,p;${vs}vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=(3.+r.y*4.)*px*8./-v.z;}`,fragmentShader:`varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.62,.2,smoothstep(.5,.1,d)*o);}`});const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=9;S.add(o);return m.uniforms};
  const E=pts(70,`float k=fract(r.x+t*(.12+r.y*.16));p=vec3((r.z-.5)*1.1+sin(t*1.3+r.x*30.)*.35*k,1.5+k*4.2,(r.y-.5)*1.1+cos(t+r.z*30.)*.3*k);o=(1.-k)*smoothstep(0.,.1,k)*amt;`,{amt:{value:1}});
  const B=pts(150,`float a=r.x*6.283,q=(.6+r.y)*1.9;p=vec3(cos(a)*q*age,1.7+(1.2+r.z*3.6)*age-2.6*age*age,sin(a)*q*age);o=max(0.,1.-age/1.5)*step(.001,age);`,{age:{value:0}});

  // coin
  const TI=[['Copper','#e08150','#6b2512'],['Silver','#dfe3e6','#3d4348'],['Gold','#ffc93c','#7a3d00']];
  const face=tex(512,512,(g,n,c,ink)=>{g.fillStyle=c;g.fillRect(0,0,512,512);g.translate(256,256);g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.arc(0,0,196,0,7);g.stroke();g.fillStyle=ink;for(let i=0;i<36;i++){g.save();g.rotate(i/36*Math.PI*2);g.beginPath();g.arc(0,-216,6,0,7);g.fill();g.restore()}
    const s=String(n),z=s.length>2?190:s.length>1?250:290;g.font=`800 ${z}px Mukta,Arial,sans-serif`;g.textAlign='center';const m=g.measureText(s),y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;g.fillStyle='rgba(255,255,255,.55)';g.fillText(s,-4,y+5);g.fillStyle=ink;g.fillText(s,0,y);g.setTransform(1,0,0,1,0,0)});
  const coinG=new T.CylinderGeometry(1,1,.2,72),rimG=new T.TorusGeometry(1,.09,14,72);
  const mkCoin=(map,c)=>{const g=new T.Group(),side=metal(c,.25),f=new T.MeshStandardMaterial({map,metalness:.55,roughness:.32}),b=new T.Mesh(coinG,[side,f,f]);b.rotation.set(Math.PI/2,Math.PI/2,0);g.add(b);for(const z of[.1,-.1]){const r=new T.Mesh(rimG,side);r.position.z=z;g.add(r)}g.side=side;return g};
  const coin=mkCoin(face,TI[0][1]);coin.scale.setScalar(.62);coin.position.set(0,.8,1.62);S.add(coin);

  // podium, off to the right
  const P=new T.Group();P.position.x=16;S.add(P);const pl=add(new T.CircleGeometry(4.2,56),new T.MeshStandardMaterial({color:'#8a1f1b',roughness:.85}),0,.005,0,P);pl.rotation.x=-Math.PI/2;
  const pk=new T.PointLight('#ff9a4a',26,12,1.7);pk.position.set(0,4,3.2);P.add(pk);
  const pod=[[0,1.75,2,'1'],[-1.62,1.25,1,'2'],[1.62,.9,0,'3']].map(([x,h,ti,pos])=>{add(new T.BoxGeometry(1.5,h,1.3),stone2,x,h/2,0,P);add(new T.BoxGeometry(1.6,.1,1.4),metal(TI[ti][1],.3),x,h+.03,0,P);
    const lt=tex(384,192,(g,n,s)=>{g.textAlign='center';g.fillStyle='#fff3e2';let z=62;do g.font=`800 ${z}px Mukta,Arial,sans-serif`;while(g.measureText(n).width>364&&--z>26);g.fillText(n,192,84);g.font='600 50px Mukta,Arial,sans-serif';g.fillStyle='#ffd08a';g.fillText(s===''?'':'Streak '+s,192,152)});
    const lb=add(new T.PlaneGeometry(1.42,.71),new T.MeshBasicMaterial({map:lt,transparent:true}),x,h-.45,.66,P);
    const cf=tex(512,512,g=>0),im=TI[ti];const c2=document.createElement('canvas');const f=face.image;face.paint(pos,im[1],im[2]);c2.width=c2.height=512;c2.getContext('2d').drawImage(f,0,0);const ct=new T.CanvasTexture(c2);ct.colorSpace=T.SRGBColorSpace;
    const c=mkCoin(ct,im[1]);c.scale.setScalar(.46);c.position.set(x,h+.68,0);P.add(c);return{lt,c}});

  // framing: centre x, centre y, visible height, least visible width, eye height
  const V={start:[0,1.95,5.7,3.6,1.5],run:[0,1.75,4.1,3,1],board:[16,1.55,4,5.3,1.3]};
  let v='start',vw=[...V.start],W=0,H=0,shift=0,sh=0,spin=0,hF=.55,hT=.55,age=0,tilt=0,tT=0,last=0,on=true,raf=0,slow=0,n0=-1,coinT=0;
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h&&(w!==W||h!==H)){W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h}}
  function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;size();if(!W)return go();
    const e=still?1:1-Math.exp(-dt*4);V[v].forEach((q,i)=>vw[i]+=(q-vw[i])*(v!=='board'&&vw[0]>8||v==='board'&&vw[0]<8?1:e));
    sh+=(shift-sh)*e;hF+=(hT-hF)*(1-Math.exp(-dt*3));tilt+=(tT-tilt)*e;U.t.value+=dt;const t=U.t.value;
    if(age){age+=dt;if(age>1.5)age=0}B.age.value=age;
    F.scale.set(.62+hF*.42,hF*(1+(age?Math.sin(Math.min(1,age)*Math.PI)*.3:0)),.62+hF*.42);
    fire.intensity=(14+22*hF)*(.88+.12*Math.sin(t*13)*Math.sin(t*7.3));glow.scale.setScalar(3.4+hF*3.4);glow.position.y=1.5+hF;
    coinT+=(spin-coinT)*(1-Math.exp(-dt*3.5));coin.rotation.y=coinT+Math.sin(t*.9)*.22;coin.position.y=.82+Math.sin(t*1.4)*.035;pod.forEach((p,i)=>p.c.rotation.y=Math.sin(t*.8+i)*.5);
    const as=W/H,hh=Math.max(vw[2],vw[3]/as),d=hh/2/Math.tan(cam.fov*Math.PI/360),an=(still?.12:Math.sin(t*.28)*.16)+tilt;
    cam.position.set(vw[0]+Math.sin(an)*d,vw[1]+vw[4],Math.cos(an)*d);cam.lookAt(vw[0],vw[1],0);
    const up=opt.up??(v==='start'&&as<1.25?-.05:0);cam.setViewOffset(W,H,-sh*W,up*H,W,H);cam.updateProjectionMatrix();R.render(S,cam);
    if(!still){slow=dt>.04?slow+1:Math.max(0,slow-1);if(slow>40&&pr>.8){pr*=.75;slow=0;R.setPixelRatio(pr);W=0;E.px.value=B.px.value=pr}go()}else if(hh&&Math.abs(hT-hF)+Math.abs(spin-coinT)>.01||age)go()}
  const go=()=>{if(!raf&&on&&!document.hidden)raf=requestAnimationFrame(frame)};
  document.addEventListener('visibilitychange',go);new IntersectionObserver(q=>{on=q[0].isIntersecting;go()}).observe(canvas);new ResizeObserver(go).observe(canvas);
  let x0=null;canvas.addEventListener('pointerdown',e=>{x0=e.clientX-tT*160});addEventListener('pointermove',e=>{if(x0!==null){tT=Math.max(-1,Math.min(1,(x0-e.clientX)/-160*-1));go()}});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{x0=null;tT=0;go()});
  const api={tier:n=>n<5?0:n<12?1:2,view(k,s=0){v=k;shift=s;go()},
    streak(n){if(n===n0)return;const q=TI[api.tier(n)];face.paint(n,q[1],q[2]);coin.side.color.set(q[1]);if(n0>=0)spin+=Math.PI*2;n0=n;hT=.5+.62*(1-Math.exp(-n/9));E.amt.value=1;go()},
    win(){age=.001;go()},lose(){hT=.1;E.amt.value=0;go()},relight(){hT=.5+.62*(1-Math.exp(-Math.max(0,n0)/9));E.amt.value=1;go()},
    podium(l){pod.forEach((p,i)=>p.lt.paint(l[i]?l[i].n:'',l[i]?l[i].s:''));go()},repaint(){const n=n0;n0=-1;api.streak(n)}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();opt.lost&&opt.lost()});
  api.streak(0);return api};
