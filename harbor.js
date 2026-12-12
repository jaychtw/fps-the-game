'use strict';
// The dock is generated once. Repeated solids share instanced draw calls.
function buildHarbor(){
 const ochre=0xe09224,rust=0xb84d2b,white=0xb9bdaf,rubber=0x161d21,glass=0x174053;
 const shapes=new Map();
 function mesh(geo,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const m=mat(col);
  if(!shapes.has(geo))shapes.set(geo,new Map());
  const sets=shapes.get(geo);
  if(!sets.has(m))sets.set(m,[]);
  const a=new T.Object3D();a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);a.updateMatrix();sets.get(m).push(a.matrix)
 }
 function rod(c,a,b,r){
  const p=V(...a),q=V(...b),v=q.clone().sub(p),o=new T.Object3D();
  o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());
  mesh(tube,c,...p.lerp(q,.5).toArray(),r,v.length(),r,...o.rotation.toArray().slice(0,3))
 }
 function cable(a,b,sag){
  const point=t=>a.map((n,i)=>n+(b[i]-n)*t-(i===1?4*t*(1-t)*sag:0));
  for(let i=0;i<18;i++)rod(rubber,point(i/18),point((i+1)/18),.022)
 }
 function vehicle(x,z){
  solid(x,z,2.12,3.5,1.51);
  box(rubber,x,.53,z,1.97,.57,3.22);
  box(ochre,x,1,z,2.09,.68,3.28);
  box(ochre,x,1.44,z-.94,1.98,.34,1.18);
  box(rubber,x,1.35,z+.43,1.69,.18,1.85);
  box(iron,x,1.73,z+.12,.78,.56,.28);
  box(iron,x,2.87,z+.33,1.86,.16,2);
  box(ochre,x,2.97,z+.33,1.91,.075,2.05);
  box(rubber,x,3.08,z-.34,.3,.17,.3);mesh(tube,amber,x,3.24,z-.34,.115,.22,.115);
  glow(world,x,3.3,z-.34,0xff860d,1.6);
  for(let s of [-1,1]){
   for(let j of [-1,1]){
    const wx=x+s*.97,wz=z+j*1.07;
    mesh(tube,rubber,wx,.54,wz,.54,.42,.54,0,0,Math.PI/2);
    for(let k=0;k<22;k++){
     let a=k*Math.PI/11;
     mesh(cube,iron,wx,.54+.535*Math.cos(a),wz+.535*Math.sin(a),.44,.05,.088,a)
    }
    mesh(tube,ochre,wx+s*.217,.54,wz,.324,.065,.324,0,0,Math.PI/2);
    mesh(tube,iron,wx+s*.25,.54,wz,.163,.09,.163,0,0,Math.PI/2);
    rod(iron,[x+s*.8,1.4,z+.33+j*.86],[x+s*.8,2.88,z+.33+j*.86],.064)
   }
   box(iron,x+s*.6,1.8,z+1.57,.16,3.5,.23);
   box(steel,x+s*.58,1.77,z+1.71,.064,3.45,.07);
   box(rubber,x+s*.42,.61,z+1.83,.17,1.06,.16);
   box(iron,x+s*.42,.073,z+2.36,.155,.088,1.23);
   box(ice,x+s*.77,2.73,z+1.37,.28,.15,.14);
   glow(world,x+s*.77,2.73,z+1.49,0xffedbb,1.18)
  }
  box(iron,x,3.5,z+1.57,1.37,.17,.24);
  for(let i=0;i<3;i++)box(iron,x,.39+i*.28,z+1.77,1.58,.14,.09);
  for(let i=-4;i<=4;i++)box(iron,x+i*.16,1.41,z+1.75,.045,.96,.06);
  decal('09',x,3.25,z+1.68,.58,.42);
  solid(x,z+1.59,1.42,.28,3.58)
 }
 vehicle(-4.7,.28);vehicle(7.5,-20.75);
 function drum(x,z){
  mesh(tube,rust,x,.464,z,.326,.92,.326);
  for(const y of [.03,.31,.64,.91])mesh(tube,iron,x,y,z,.34,.035,.34);
  mesh(tube,white,x,.52,z,.328,.13,.328)
 }
 function pallet(x,z){
  for(let j=-1;j<=1;j++)box(0x835c3a,x+j*.55,.09,z,.1,.16,1.16);
  for(let i=-3;i<=3;i++)box(0xb79061,x,.18,z+i*.17,1.24,.047,.134)
 }
 for(const [x,z] of [[-8,-3],[9,-4],[-9,-21],[8,-32],[-9,-41],[5,-50],[-7,-61]]){
  drum(x,z);drum(x+.71,z-.18);drum(x+.39,z-.8);
  solid(x+.35,z-.38,1.39,1.49,.94);
  pallet(x,z+1.22)
 }
 for(let i=0;i<64;i++){
  let x=(rnd()<.5?-1:1)*(3.7+rnd()*6.4),z=5-rnd()*68;
  mesh(cube,i%3?white:0x966b45,x,.013,z,.08+rnd()*.21,.009,.11+rnd()*.22,0,rnd()*6)
 }
 // Floodlit service bridge, with independent pipe supports and overhead cables.
 for(let j=0;j<3;j++){
  let z=-23-j*.89,y=5.53+j*.13;
  rod([rust,steel,ochre][j],[-23,y,z],[21,y,z],.366);
  for(let x=-14;x<15;x+=3.1)rod(iron,[x,y,z],[x+.14,y,z],.404)
 }
 for(const x of [-9.45,9.45]){
  box(iron,x,3,-24,.54,6,3.2);solid(x,-24,.54,3.2,6);
  for(let j=0;j<9;j++)box(ochre,x,j*.4,-22.38,.53,.19,.06)
 }
 box(iron,0,6.1,-24,30,.3,3.5);
 for(let y of [6.8,7.35])box(ochre,0,y,-22.3,30,.058,.056);
 for(let i=-14;i<=14;i++)box(ochre,i,6.76,-22.3,.055,1.23,.055);
 box(0x245057,0,5.58,-22.34,6.2,1.39,.14);
 decal('02    /    REFINERY',0,5.6,-22.25,5.55,.84);
 for(let x of [-2,2]){
  box(ice,x,6.39,-22.12,.96,.064,.19);glow(world,x,6.42,-22,0xa7efff,2.1)
 }
 for(let x of [-16,16])for(let j=0;j<3;j++){
  const z=-19-j*8,h=11+j*2;
  mesh(tube,white,x,h/2,z,3.91,h,3.91);
  for(let k=1;k<h;k+=2)mesh(tube,steel,x,k,z,3.95,.09,3.95);
  mesh(tube,rust,x,h-1,z,3.94,1.2,3.94);
  for(let k=0;k<10;k++)mesh(tube,k%2?white:rust,x+1,h+1+k*1.7,z,.86,1.7,.86);
  glow(world,x+1,h+17.3,z,0xff240e,2.5)
 }
 for(let s of [-1,1])for(let k=0;k<3;k++){
  cable([s*9,11+k*.29,-16],[s*8,8+k*.35,-36],2.4+k*.57);
  cable([s*8,8+k*.35,-36],[s*9,13,-57],1.8+k*.6)
 }
 for(const [z,x] of [[-16,-4],[-36,2],[-57,-2]]){
  for(let j=0;j<4;j++)cable([-9,13.6,-16===z?z:z+.45],[9,13.65,z],1.9+j*.34);
  box(iron,x,14.48,z+1,3,.25,2.1);
  box(ochre,x,13.39,z+1,2.35,2.08,1.93);
  box(glass,x,13.55,z+1.98,2.26,1.39,.069);
  for(let i=-1;i<=1;i++)box(iron,x+.64*i,13.55,z+2.03,.062,1.4,.062);
  for(let s of [-1,1]){
   box(ochre,s*9,4,z+.51,.82,1.66,.08);decal(String([-16,-36,-57].indexOf(z)+1),s*9,4,z+.565,.67,1.34,'#141d20');
   box(iron,s*9,1,z,1.35,2,1.46);
   for(let i=0;i<4;i++)box(ochre,s*9,.31+i*.42,z+.74,1.26,.17,.04);
  }
 }
 // Open water at the end of the pier, with a moored roll-on/roll-off carrier.
 box(0x152832,0,-.48,-92,150,.21,52);
 box(iron,0,2.79,-77,54,6.25,12);
 box(rust,0,.24,-70.94,54,1.25,.19);box(white,0,5.99,-71,54,.16,.15);
 decal('PACIFIC   /   09',-2,3.55,-70.83,10,2.4);
 for(let k=-13;k<14;k++){
  box(steel,k*2,6.5,-71,.064,1.12,.09);
  mesh(tube,rubber,k*2,4.83,-70.96,.195,.22,.195,Math.PI/2)
 }
 box(steel,0,7,-71,54,.066,.075);
 for(let k=0;k<4;k++){
  box(white,4,7+k*2.33,-76,13-k,2.35,7);
  box(iron,4,8+k*2.33,-76,13.7-k,.18,7.5);
  for(let i=-4;i<=4;i++)box(i%3?glass:amber,4+i,7.26+k*2.33,-72.43,.77,.68,.14)
 }
 box(rust,10,10,-80,3,8,3);box(iron,10,14,-80,3.1,1.5,3.1);
 rod(white,[4,15,-75],[4,23,-75],.12);box(red,4,23,-75,.32,.31,.31);
 for(let j=0;j<4;j++)box(steel,4,16+j*1.4,-75,6-j,.14,.24);
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(colors[(j+k)%5],-6-j*5.4,7+k*2.2,-76,5.32,2.1,3.4);
 for(let x=-10;x<=10;x+=2){
  box(ochre,x,.41,-64.64,.22,.82,.22);box(iron,x,.58,-64.64,.23,.2,.23)
 }
 for(const [geo,sets] of shapes)for(const [m,arr] of sets){
  let o=new T.InstancedMesh(geo,m,arr.length);arr.forEach((a,i)=>o.setMatrixAt(i,a));world.add(o)
 }
}
