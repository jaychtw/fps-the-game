'use strict';
const T=THREE,V=(...p)=>new T.Vector3(...p),$=id=>document.getElementById(id);
window.onerror=()=>{$('brief').textContent='Unable to start. Check WebGL hardware acceleration and reload. / 請確認已啟用硬體加速，再重新載入。'};
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
document.body.prepend(renderer.domElement);
const world=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.024,230),mirror=cam.clone(),hands=new T.Scene();
cam.rotation.order=mirror.rotation.order='YXZ';
world.fog=new T.FogExp2(0x8395a0,.019);
world.background=new T.Color(0x708795);
const sun=new T.DirectionalLight(0xffd29a,3.65);
sun.position.set(27,35,-89);
sun.target.position.set(0,0,-29);
world.add(sun.target);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-36,right:36,top:37,bottom:-37,near:1,far:155});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.028;sun.shadow.bias=-.00024;
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
world.add(sun,new T.HemisphereLight(0xc3deff,0x776f66,1.95));
const edgeLight=new T.DirectionalLight(0x9cd6ff,2.4);edgeLight.position.set(-4,2,1);hands.add(edgeLight,new T.HemisphereLight(0xc7e3ff,0x827060,1.9),new T.DirectionalLight(0xffdfbd,1.7),cam);
const rnd=(()=>{let a=883;return ()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();
function texture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
const grain=texture(512,(c,n)=>{
 c.fillStyle='#d3d3d3';c.fillRect(0,0,n,n);
 for(let k=1;k<=128;k*=2)for(let i=0;i<55000/k;i++){
 c.fillStyle=rnd()>.48?'#ffffff24':'#24180912';c.fillRect(rnd()*n,rnd()*n,1+k*rnd()*.2,1+k*rnd())}
});
const noise=texture(256,(c,n)=>{
 for(let i=0;i<n*n;i++){let v=~~(rnd()*255);c.fillStyle='rgb('+[v,v,v]+')';c.fillRect(i%n,i>>8,1,1)}
});noise.generateMipmaps=false;noise.minFilter=T.LinearFilter;
// Pitted steel, bleached edges and oxide streaks in UV space.
const weathered=texture(512,(c,n)=>{
 c.drawImage(grain.image,0,0);
 for(let i=0;i<3700;i++){
  let x=rnd()*n,y=rnd()*n;
  c.fillStyle=i%3?'#36251828':'#ffeacb57';c.fillRect(x,y,rnd()*3+.3,.5+rnd()*1.4);
  if(i%13===0){c.fillStyle='#63210729';c.fillRect(x,y,rnd()*4,rnd()*90)}
 }
 for(let i=0;i<64;i++){
  c.fillStyle='#2519130a';c.fillRect(0,n-i,n,1+i*.21);
  c.fillStyle='#1b131109';c.fillRect(0,i,n,3)
 }
 c.strokeStyle='#f2ead2ac';c.lineWidth=3;c.strokeRect(0,0,n,n)
});
const sky=new T.Mesh(new T.SphereGeometry(170,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{n:{value:noise},clock:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D n; uniform float clock; varying vec3 p;
 void main(){
 vec3 d=normalize(p); vec2 uv=d.xz/(.125+abs(d.y))*.009+vec2(clock*.00017,0.);
 float f=0.;float a=.55;for(int i=0;i<7;i++){f+=texture2D(n,uv).r*a;uv=uv*2.12+.23;a*=.5;}
 float facing=max(dot(d,normalize(vec3(.45,.58,-1.))),0.);float l=pow(facing,12.);
 vec3 col=mix(vec3(.045,.084,.13),vec3(.48,.58,.65),smoothstep(.26,.85,f))*(1.-abs(d.y)*.8);
 col=mix(col*vec3(.47,.59,.68),vec3(.98,.54,.265),l*.83);
 col+=vec3(1.,.78,.48)*(pow(facing,115.)*.84+smoothstep(.9996,.9999,facing))*(1.38-f);
 col+=vec3(.52,.225,.065)*exp(-abs(d.y)*5.);
 gl_FragColor=vec4(mix(vec3(.17,.24,.3),col,smoothstep(0.,.19,d.y)),1.);
 #include <colorspace_fragment>
 }`}));
world.add(sky);
const rt=new T.WebGLRenderTarget(640,360);
const road=new T.Mesh(new T.PlaneGeometry(120,110),new T.ShaderMaterial({
 uniforms:{reflection:{value:rt.texture},n:{value:noise},resolution:{value:new T.Vector2()},time:{value:0}},
 vertexShader:'varying vec3 pos; void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 pos;uniform sampler2D reflection,n,occlusion;uniform vec2 resolution;uniform float time;
 float grain(vec2 p){return texture2D(n,p).r;}
 void main(){
 vec2 s=gl_FragCoord.xy/resolution;vec2 p=pos.xz;
 float grit=grain(p*.31),water=grain(p*.006)+.32*grain(p*.032)+.12*grit;
 float wet=smoothstep(.51,.84,water);
 vec2 grid=p*2.8;
 float seed=grain((floor(grid)+.5)/256.);
 float cycle=fract(time*1.95+seed*13.);
 float ring=length(fract(grid)-.5);
 float ripple=sin((ring-cycle*.43)*55.)*exp(-abs(ring-cycle*.43)*26.)*(1.-cycle)*step(.53,seed);
 vec2 uv=vec2(s.x,1.-s.y);
 uv.y+=ripple*.024*wet+(.006+.055*(1.-wet))*(grit-.5)+.009*(grain(p*vec2(.05,.27)+time*.023)-.5);
 vec3 refl=texture2D(reflection,uv).rgb;
 float lines=step(abs(abs(p.x)-3.4),.055)+step(abs(p.x),.06)*step(mod(p.y,4.),2.);
 float seam=step(min(mod(p.x,4.),mod(p.y,5.)),.018);
 vec3 c=(vec3(.042,.055,.068)+vec3(.47,.3,.075)*lines*step(.25,grit))*(.44+grit)*(1.-.58*seam);
 float tracks=step(abs(abs(p.x)-1.16),.155)*step(.12,grit);
 float hatch=step(abs(p.x),3.38)*step(abs(p.y+21.),.82)*step(.48,fract((p.x+p.y)*1.36));
 float grate=step(abs(abs(p.x)-4.06),.18);
 c=mix(c,vec3(.46,.29,.074),hatch*step(.23,grit))*(1.-.43*tracks);
 c=mix(c,vec3(.013+.055*step(.46,fract(p.y*8.))),grate);
 c+=vec3(.96,.33,.044)*.28*(exp(-length(p-vec2(-5.,-14.))*.89)+exp(-length(p-vec2(6.,-33.))*.89)+exp(-length(p-vec2(0.,-59.))*.89));
 float dist=length(cameraPosition-pos);
 c=mix(c,vec3(.17,.24,.30),1.-exp(-.00055*dist*dist));
 float ao=texture2D(occlusion,(p+vec2(20.,68.))/vec2(40.,80.)).r;
 gl_FragColor=vec4(mix(c,refl,(.08+.54*wet)*(1.-.76*grate)*smoothstep(0.,6.,dist))*(.28+.72*ao),1.);
 #include <colorspace_fragment>
 }`}));
road.rotation.x=-Math.PI/2;road.position.z=-11;world.add(road);
const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16),ball=new T.SphereGeometry(1,16,10);
const paints=new Map(),batches=new Map(),walls=[];
function mat(col){
 if(typeof col==='object')return col;
 if(!paints.has(col)){
  const paint=colors.includes(col)||col===0xe09224||col===0xb84d2b;
  const cement=col===0x838480;
  const map=paint?weathered:grain;
  paints.set(col,new T.MeshStandardMaterial({color:col,map,bumpMap:map,bumpScale:cement?.042:.013,roughnessMap:map,roughness:cement?.95:paint?.68:.55,metalness:cement?.02:.22}))
 }
 return paints.get(col);
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function part(parent,color,x,y,z,w,h,d,geo=cube,rx=0,ry=0,rz=0){
 const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);parent.add(m);return m
}
function box(col,x,y,z,w,h,d,angle=0){
 const m=mat(col);if(!batches.has(m))batches.set(m,[]);
 const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;o.updateMatrix();batches.get(m).push(o.matrix);
}
function solid(x,z,w,d,h){walls.push({x,z,w,d,h})}
const unlit=color=>new T.MeshBasicMaterial({color}),amber=unlit(0xffb44a),red=unlit(0xff3624),ice=unlit(0xdfffff),iron=0x27323b,steel=0x646d70;
const bloom=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [x,y] of [[0,1],[.09,.7],[.28,.23],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+y+')');
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
function glow(parent,x,y,z,col,size){
 const m=new T.Sprite(new T.SpriteMaterial({map:bloom,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 m.position.set(x,y,z);m.scale.setScalar(size);parent.add(m);return m
}
const signage=new Map();
function decal(str,x,y,z,w,h,col='#ede4c9',angle=0){
 const key=str+col;
 if(!signage.has(key)){
  const n=w<1?128:512;
  const map=texture(n,c=>{c.scale(n/512,n/512);c.fillStyle=col;c.font='900 395px Arial';c.textAlign='center';c.fillText(str,256,405,490)});
  signage.set(key,new T.MeshBasicMaterial({map,transparent:true,opacity:.78,depthWrite:false}))
 }
 const o=new T.Mesh(new T.PlaneGeometry(w,h),signage.get(key));o.rotation.y=angle;o.position.set(x,y,z);world.add(o)
}
const colors=[0xb44929,0x246370,0x304561,0xc48530,0x697e76];
function cargo(x,z,y=0){
 const c=colors[~~(rnd()*5)];
 box(c,x,y+1.4,z,3,2.8,6);if(!y)solid(x,z,3,6,2.8);else walls.find(b=>b.x===x&&b.z===z).h=y+2.8;
 for(let s of [-1,1]){
 if(Math.abs(x)<10||s*x<0){
  const name=['ORBITAL','EASTLINE','TIDAL','ARC  /  09','PACIFIC'][colors.indexOf(c)];
  decal(name,x+s*1.561,y+1.61,z,4.8,1.16,'#ebdfc9',s*Math.PI/2);
  decal('INTERMODAL   •   FREIGHT',x+s*1.562,y+.94,z,3.5,.28,'#ebdfc9',s*Math.PI/2)
 }
 for(let i=0;i<24;i++)box(c,x+s*1.51,y+1.4,z-2.86+i*.25,.08,2.57,.13);
 for(let j of [.09,2.71]){box(iron,x,y+j,z+s*3,3,.12,.09);box(c,x+s*1.53,y+j,z,.09,.14,6)}
 for(let i of [.26,1.22]){
 box(steel,x+s*i,y+1.4,z+3.06,.048,2.52,.06);
 for(let j of [.51,1.07,2.33])box(iron,x+s*i,y+j,z+3.09,.16,.088,.08)
 }
 box(iron,x+s*1.44,y+1.4,z+3,.12,2.7,.13);
 }
 for(let i=-4;i<=4;i++)box(c,x+i*.294,y+1.42,z+3.008,.13,2.32,.024);
 for(let j of [.38,1.42,2.48])for(let s of [-1,1])box(steel,x+s*1.36,y+j,z+3.085,.24,.092,.081);
 decal('MAX GROSS',x+.74,y+1.48,z+3.046,.67,.127);
 decal('30 480 KG',x+.74,y+1.29,z+3.046,.65,.138);
 box(iron,x,y+1.4,z+3,.032,2.7,.035);
 decal('BT '+~~(1000+rnd()*9000),x+.72,y+2,z+3.04,.77,.25);
 box(0xefaa37,x-.74,y+.88,z+3.04,.33,.33,.02,Math.PI/4)
}
for(let s of [-1,1]){
 for(let j=0;j<13;j++){
 const z=7-j*6.15;cargo(s*12,z);if(rnd()>.32)cargo(s*12,z,2.84);
 if(j%3===1){
 let x=s*9.85;box(iron,x,5,z,.15,10,.15);box(steel,x,10,z,1.9,.15,.25);
 box(ice,x,9.87,z,1.8,.14,.23);glow(world,x,9.7,z,0x9fe5ff,5);
 }
 }
 for(let i=0;i<32;i++){
 const h=rnd()*32+4,x=s*(20+rnd()*39),z=rnd()*135-100;
 box(iron,x,h/2,z,7,h,7);
 for(let j=0;j<h;j+=2.6)box(rnd()<.45?amber:steel,x-s*3.51,j,z,.04,.35,4);
 }
}
for(let [x,z] of [[-6,-5],[7,-7],[-3,-19],[6,-26],[-7,-31],[2,-39],[-7,-46],[7,-53],[-4,-58]]){
 cargo(x,z);if(x===7||x===-3)cargo(x,z,2.84)
}
for(let [x,z] of [[2,-6],[-1,-12],[5,-18],[-6,-24],[0,-29],[-3,-36],[6,-43],[0,-49],[4,-58]]){
 solid(x,z,2.6,1.1,1.24);box(0x838480,x,.62,z,2.6,1.24,1.1);
 for(let i of [-1,1]){
  box(iron,x+i*.94,.21,z+.55,.34,.18,.035);box(steel,x+i*1.11,1.24,z,.15,.052,.17)
 }
 box(0x838480,x,.13,z,2.76,.26,1.23);
 for(let j=-3;j<=3;j++)box(j%2?iron:0xd09028,x+j*.32,.83,z+.557,.29,.46,.018,-.36)
}
for(let [z,num] of [[-16,'01'],[-36,'02'],[-57,'03']]){
 for(let s of [-1,1]){
 let x=s*9;box(0x823e2b,x,8,z,.78,16,.95);solid(x,z,.78,.95,16);
 box(0x823e2b,x-s*2,12,z,.42,8,.65,-s*.54);
 for(let i=0;i<31;i++)box(steel,x, i*.5,z+.5,.51,.052,.055)
 box(red,x,16.2,z,.17,.29,.17);glow(world,x,16.4,z,0xff3014,2)
 }
 box(0x823e2b,0,15,z,32,1.55,1.4);
 for(let i=-16;i<16;i++)box(iron,i,16.23,z,.045,1,.045);
 box(iron,0,16.7,z,32,.065,.065);box(iron,4,13.4,z,3.2,1.7,1.9);
 decal(num,4,13.4,z+1,2.05,1.6);box(ice,4,12.52,z,2.9,.08,.7);glow(world,4,12.42,z,0xc6f6ff,4);
 for(let x of [-4,-2])box(iron,x,10.5,z,.04,8,.04);
 box(0xe18926,-3,6.5,z,2.5,.54,.62)
}
for(let i=0;i<18;i++){
 let x=rnd()*100-50,h=6+rnd()*16;box(iron,x,h*.5,-83,6,h,9);box(red,x,h,-83,.2,.4,.2);
}
const sites=[[-5,-15],[6,-34],[0,-60]];
for(const [x,z] of sites){
 box(iron,x,1,z,1.35,2,1);solid(x,z,1.35,1,2);box(amber,x,1.43,z+.515,1,.48,.04);
 box(amber,x,2.1,z,1.43,.13,1.05);glow(world,x,2.3,z,0xff850b,3.2);
 for(let i=0;i<7;i++)box(steel,x,.25+i*.1,z+.51,.83,.04,.06);
 const light=new T.PointLight(0xff741e,15,7);light.position.set(x,2.45,z+1);world.add(light)
}
buildHarbor();
// Bake static contact shadows in world space once, shared by both viewing modes.
const occlusion=texture(1024,(c,n)=>{
 c.fillStyle='white';c.fillRect(0,0,n,n);
 c.scale(n/40,n/80);c.translate(20,68);
 // Long shadows on the custom reflective ground, aligned to the sun.
 c.fillStyle='#44382f40';
 for(const b of walls){
  const n=Math.min(42,Math.ceil(b.h*6));
  c.fillStyle='rgba(35,30,28,'+(1.2/n)+')';
  for(let i=1;i<=n;i++)c.fillRect(b.x-b.w/2-.77*i*b.h/n,b.z-b.d/2+1.71*i*b.h/n,b.w,b.d)
 }
 c.fillStyle='#10182089';c.fillRect(-12,-23,24,4);
 for(const b of walls){
 c.shadowColor='#000';c.shadowBlur=24;c.fillStyle='black';
 c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);
 c.shadowBlur=6;c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 }
});
occlusion.flipY=false;occlusion.wrapS=occlusion.wrapT=T.ClampToEdgeWrapping;
road.material.uniforms.occlusion={value:occlusion};
for(const [m,list] of batches){
 const mesh=new T.InstancedMesh(cube,m,list.length);list.forEach((a,i)=>mesh.setMatrixAt(i,a));world.add(mesh)
}
world.traverse(o=>{if(o.isInstancedMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}});
const drops=new Float32Array(6*1350);
for(let i=0;i<drops.length;i+=6){
 drops[i+3]=(drops[i]=rnd()*32-16)+.048;drops[i+4]=(drops[i+1]=rnd()*18)-.42;drops[i+5]=drops[i+2]=rnd()*44-22
}
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xbbd8ef,transparent:true,opacity:.18,depthWrite:false}));
world.add(rain);
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4,($("quality").checked?1900:1240)/innerWidth));renderer.setSize(innerWidth,innerHeight);
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.getDrawingBufferSize(road.material.uniforms.resolution.value);
 const fraction=$('quality').checked?.52:.28;
 rt.setSize(Math.ceil(innerWidth*fraction),Math.ceil(innerHeight*fraction))
}
$('quality').onchange=resize;addEventListener('resize',resize);resize();
let lastRender=0;
function render(t,playing){
 const fall=Math.min(.06,t-lastRender)*13;lastRender=t;
 cam.updateMatrixWorld();sky.position.copy(cam.position);sky.material.uniforms.clock.value=t;
 rain.position.set(cam.position.x,0,cam.position.z);
 for(let i=1;i<drops.length;i+=6){let y=(drops[i]+18-fall)%18;drops[i+3]=y-.42}
 // Keep the two endpoints together as the rain wraps.
 for(let i=1;i<drops.length;i+=6)drops[i]=drops[i+3]+.42;
 rainGeo.attributes.position.needsUpdate=true;
 road.material.uniforms.time.value=t;
 mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.rotation.set(-cam.rotation.x,cam.rotation.y,0,'YXZ');
 mirror.projectionMatrix.copy(cam.projectionMatrix);
 road.visible=rain.visible=false;renderer.autoClear=true;
 renderer.setRenderTarget(rt);renderer.render(world,mirror);
 road.visible=true;rain.visible=$('fx').checked;renderer.setRenderTarget(null);renderer.render(world,cam);
 if(playing){renderer.autoClear=false;renderer.clearDepth();renderer.render(hands,cam)}
}
