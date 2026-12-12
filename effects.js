'use strict';
// Shared pool for short-lived impacts and persistent wreckage.
const scraps=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.72}),260);
const sparks=new T.InstancedMesh(cube,unlit(0xffb643),240);
const temp=new T.Object3D(),bits=[],puffs=[],breakables=[];
for(const o of [scraps,sparks]){
 o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(o)
}
const vapor=texture(128,(c,n)=>{
 for(let i=0;i<96;i++){
  const a=rnd()*6.28,r=rnd()*32,x=n/2+Math.cos(a)*r,y=n/2+Math.sin(a)*r;
  const grad=c.createRadialGradient(x,y,0,x,y,14+rnd()*16);
  grad.addColorStop(0,'#ffffff36');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,n,n)
 }
});
const impactLight=new T.PointLight(0xff721b,0,6);world.add(impactLight);
function smoke(p,size,duration,steam=false){
 if(puffs.length>=34)return;
 const m=new T.Sprite(new T.SpriteMaterial({map:vapor,color:steam?0xdceaff:0x494343,depthWrite:false,transparent:true,opacity:0,rotation:rnd()*6}));
 world.add(m);m.position.copy(p);puffs.push({m,size,duration,steam,age:0})
}
function burst(p,type){
 const wood=type==='wood',wreck=type==='drone',large=wood||wreck;
 if(!wood&&$('fx').checked){impactLight.position.copy(p);impactLight.intensity=wreck?24:2}
 if(large)smoke(p,3.8,2.5);
 for(let i=0;i<(large?38:7);i++){
  const hot=!wood&&i>=(wreck?15:1);
  const a=rnd()*6.28,speed=.35+rnd()*(large?4.6:2.8),size=wood?.095:wreck?.081:.026;
  const start=p.clone();if(wood)start.add(V(rnd()-.5,rnd()-.5,rnd()-.5));
  const scale=hot?V(.018,.018,.16):V(size*(1+rnd()*3),size*.59,size*(.46+rnd()));
  const col=new T.Color(wood?(i%2?0xc59050:0x775135):i%4?iron:0xc58449);
  bits.push({p:start,v:V(Math.cos(a)*speed,1+rnd()*4.5,Math.sin(a)*speed),scale,hot,col,life:hot?.12+rnd()*.42:large?12:1.6,rot:a,spin:rnd()*14-7})
 }
 if(bits.length>440)bits.splice(0,bits.length-440)
}
let steamTimer=0;
function advanceEffects(dt){
 steamTimer-=dt;
 if(steamTimer<0&&$('fx').checked){
  steamTimer=.37;
  for(const p of [[-3.65,5,-23],[8,1.14,-6],[-8,1,-42],[9,7,-70]])if(cam.position.distanceTo(V(...p))<36)smoke(V(...p),3.9,3.25,true)
 }
 impactLight.intensity*=Math.exp(-dt*16);
 for(let i=puffs.length-1;i>=0;i--){
  const q=puffs[i],m=q.m,t=(q.age+=dt)/q.duration;
  if(t>=1){world.remove(m);m.material.dispose();puffs.splice(i,1);continue}
  m.position.y+=dt*(q.steam?.64:1.35);m.position.x-=dt*(q.steam?.91:.42);m.scale.setScalar(q.size*(.18+t));m.material.rotation+=dt*.28;
  m.material.opacity=(q.steam?.21:.75)*Math.sin(Math.PI*Math.sqrt(t))
 }
 scraps.count=sparks.count=0;
 for(let i=bits.length-1;i>=0;i--){
  const q=bits[i],pool=q.hot?sparks:scraps;
  if((q.life-=dt)<=0||pool.count>=pool.instanceMatrix.count){bits.splice(i,1);continue}
  q.v.y-=dt*12;q.p.addScaledVector(q.v,dt);q.rot+=dt*q.spin;
  const floor=q.scale.y*.5;
  if(q.p.y<floor){
   q.p.y=floor;q.v.y=Math.max(0,-q.v.y*.29);q.v.x*=.64;q.v.z*=.64;q.spin*=.68;
   if(q.v.y<.3){q.v.set(0,0,0);q.spin=0}
  }
  temp.position.copy(q.p);temp.scale.copy(q.scale).multiplyScalar(Math.min(1,q.life*5));
  temp.rotation.set(q.spin?q.rot:0,q.rot*.8,q.spin?q.rot*.38:0);
  if(q.hot)temp.quaternion.setFromUnitVectors(V(0,0,1),q.v.clone().normalize());
  temp.updateMatrix();pool.setMatrixAt(pool.count,temp.matrix);if(!q.hot)pool.setColorAt(pool.count,q.col);pool.count++
 }
 scraps.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true;
 if(scraps.instanceColor)scraps.instanceColor.needsUpdate=true
}
function clearEffects(){
 bits.length=0;sparks.count=scraps.count=impactLight.intensity=0;
 for(const q of puffs){world.remove(q.m);q.m.material.dispose()}puffs.length=0
}
function addCrates(){
 for(const [x,z] of [[-2.9,-4],[3.95,-9.5],[-4,-25],[2.6,-28],[5.2,-40],[-2.6,-49],[1.45,-56]]){
  const g=group(world,x,.62,z);
  part(g,0x825332,0,0,0,1.16,1.19,1.16);
  for(let i=-2;i<=2;i++)part(g,i%2?0xba8954:0xa97a48,i*.222,0,.59,.214,1.12,.05);
  for(let s of [-1,1]){
   for(let j of [-1,1])part(g,0xc09664,s*.56,0,j*.56,.11,1.24,.12);
   part(g,0xbb8859,0,s*.55,0,1.24,.13,1.26);
   part(g,iron,s*.41,0,0,.052,1.253,1.272)
  }
  part(g,0xb68a54,0,0,.63,1.28,.117,.057,cube,0,0,.77);
  part(g,0xefddad,.188,.281,.627,.27,.19,.014);
  const wall={x,z,w:1.24,d:1.28,h:1.24};walls.push(wall);
  breakables.push({g,wall,life:3})
 }
}
addCrates();
