// Simulation uses production geometry and logic. No WebGL, DOM rendering or audio.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const THREE=require('./vendor/three.min.js');
const elements={},noop=()=>{};
const brush=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
class Renderer{
 domElement={}
 shadowMap={}
 setSize(){} setPixelRatio(){} getDrawingBufferSize(){} setRenderTarget(){} clearDepth(){}
 render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld()}
}
const document={documentElement:{},body:{prepend:noop},createElement:()=>({getContext:()=>brush}),addEventListener:noop,getElementById:id=>elements[id]??={style:{},checked:true}};
const context={THREE:{...THREE,WebGLRenderer:Renderer},assert,console,document,window:{},innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:noop};
vm.runInNewContext(['harbor.js','port.js','effects.js','mission.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+`
// Flood-fill the same horizontal clearance used by player movement.
const todo=[[0,10]],seen=new Set(['0,10']);
for(const [x,z] of todo)for(const [i,j] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
 const id=[i,j].join(',');
 if(Math.abs(i)>20||j>16||j< -128||seen.has(id)||blocked(i/2,j/2,0))continue;
 seen.add(id);todo.push([i,j])
}
for(const [x,z] of sites)assert.ok(seen.has([2*x,2*z+4].join(',')));
console.log('PASS: all three link points reachable from spawn');
loop(0);begin();loop(16);assert.equal(enemies.length,3);
const first=breakables[0],at=first.g.position;
assert.ok(blocked(at.x,at.z,0));
cam.lookAt(at);cam.updateMatrixWorld();
for(let i=0;i<3;i++)shoot();
assert.equal(first.g.visible,false);
assert.ok(!blocked(at.x,at.z,0));
advanceEffects(.016);assert.ok(scraps.count>0);
assert.ok(limit(new T.Ray(cam.position,cam.getWorldDirection(V())))>at.distanceTo(cam.position));
begin(true);assert.ok(first.g.visible&&blocked(at.x,at.z,0));assert.equal(scraps.count,0);
console.log('PASS: destructible cover, collision, debris, reset');
stop('pause');begin();assert.equal(state,'play');
for(let i=0;i<1800&&state==='play';i++)tick(1/60);
assert.equal(state,'dead');begin();assert.equal(hp,100);
assert.ok(blocked(2,-6,0));assert.ok(!blocked(0,3,0));
keys.add('KeyW');tick(.04);keys.clear();assert.ok(cam.position.z<5);begin(true);
for(let s=0;s<3;s++){
 assert.equal(s,stage);
 assert.ok(!blocked(cam.position.x,cam.position.z,0));
 assert.ok(seen.has([cam.position.x*2,cam.position.z*2].join(',')));
 assert.ok(limit(new T.Ray(cam.position,V(0,0,-1)))>4);
 assert.ok(world.children.filter(o=>o.isInstancedMesh).every(m=>m.instanceMatrix.array.every(Number.isFinite)));
 if(s===1){stop('dead');begin();assert.equal(kills,3)}
 for(let i=0;i<1500&&enemies.length;i++){
 const e=enemies[0],p=e.g.position;
 // Move the test pilot to a clear nearby viewpoint.
 for(let angle=0;angle<6.28;angle+=.4){
 const q=V(p.x+Math.sin(angle)*3,1.64,p.z+Math.cos(angle)*3);
 if(!blocked(q.x,q.z,0)&&limit(new T.Ray(q,p.clone().sub(q).normalize()))>q.distanceTo(p)){cam.position.copy(q);break}
 }
 cam.lookAt(p);fire=true;tick(.016);assert.equal(state,'play')
 }
 assert.equal(enemies.length,0);
 fire=false;cam.position.set(sites[s][0],1.64,sites[s][1]+2);keys.add('KeyE');
 for(let i=0;i<76&&stage===s;i++)tick(.016);
 keys.clear();
}
assert.equal(state,'win');assert.equal(kills,12);begin();assert.equal(stage,0);assert.equal(kills,0);
console.log('PASS: movement, collision, pause, defeat, retry, 12 drone kills, relays, extraction, replay')
`,context)
