'use strict';
const gun=group(cam),black=0x151c24,bronze=0x85684b;
const shell=(...args)=>part(gun,...args);
shell(iron,0,0,-.36,.117,.15,.55);
shell(black,0,-.093,-.32,.095,.066,.45);
shell(bronze,0,.058,-.34,.124,.048,.49);
shell(black,0,.086,-.38,.078,.022,.57);
shell(steel,0,0,-.72,.044,.24,.044,tube,Math.PI/2);
for(let i=0;i<23;i++)shell(iron,0,.102,-.115-i*.024,.085,.016,.014);
for(let s of [-1,1]){
 shell(black,s*.06,0,-.51,.025,.072,.25);
 for(let i=0;i<10;i++)shell(steel,s*.073,0,-.402-i*.024,.009,.061,.011);
 for(let i=0;i<4;i++)shell(black,s*.063,.058,-.21-i*.067,.005,.012,.012,tube,0,0,Math.PI/2);
 shell(iron,s*.057,.166,-.27,.014,.114,.057);
 shell(steel,s*.046,.22,-.27,.014,.04,.057,cube,0,0,s*.62)
}
shell(black,0,.234,-.27,.082,.013,.057);
shell(black,0,.117,-.27,.143,.034,.083);
shell(amber,0,.119,-.226,.041,.005,.005);
shell(black,0,0,-.072,.131,.167,.075);
for(let i=0;i<6;i++)shell(steel,0,.061-i*.018,-.033,.094,.006,.005);
shell(0x353939,-.22,-.202,-.31,.079,.28,.081,tube,1.04,0,-.6);
shell(black,-.09,-.067,-.477,.069,.082,.117,ball);
for(let i=0;i<4;i++)shell(iron,-.073,-.015,-.41-i*.038,.031,.066,.022,ball);
const flare=glow(gun,0,.015,-.88,0xffb254,.64),flash=new T.PointLight(0xffaa54,0,2);
gun.add(flash);flash.position.set(-.1,.29,-.7);
const lens=new T.MeshPhysicalMaterial({color:0x60b6bf,transparent:true,opacity:.123,depthWrite:false,roughness:.17});
shell(lens,0,.182,-.273,.102,.095,.004);
for(let s of [-1,1]){
 shell(iron,s*.06,.15,-.27,.017,.034,.018,tube,0,0,Math.PI/2);
 shell(steel,s*.08,.15,-.27,.011,.012,.011,tube,0,0,Math.PI/2);
 shell(black,s*.046,.177,-.243,.004,.074,.004);
 shell(steel,s*.058,.064,-.153,.005,.005,.088)
}
shell(iron,0,.111,-.184,.114,.02,.044);
for(let i=0;i<5;i++)shell(amber,(i-2)*.013,.112,-.16,.009,.004,.002);
let zh=false,state='intro',stage=0,enemies=[],bolts=[],time=0,hp=100,ammo=30,reload=0,cool=0,damage=0,kick=0,confirmHit=0,progress=0,zoom=0,bob=0,kills=0,shots=0,landed=0,checkpoint,fire=false,ads=false,ctx,master;
const keys=new Set(),tr=(en,tw)=>zh?tw:en,clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
function noiseBurst(volume,length,freq,loop=false){
 if(!ctx)return;
 const n=Math.floor(ctx.sampleRate*length),buffer=ctx.createBuffer(1,n,ctx.sampleRate),a=buffer.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(loop?1:(1-i/n)**3);
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 src.buffer=buffer;src.loop=loop;f.frequency.value=freq;g.gain.value=volume;src.connect(f).connect(g).connect(master);src.start()
}
function ping(f,d=.11){
 if(!ctx)return;
 const a=ctx.createOscillator(),g=ctx.createGain();a.frequency.value=f;g.gain.value=.064;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);a.connect(g).connect(master);a.start();a.stop(ctx.currentTime+d)
}
function sound(){
 if(!window.AudioContext)return;
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);noiseBurst(.06,3,2600,true);noiseBurst(.28,4,140,true)}
 ctx.resume();master.gain.value=$('audio').checked?.72:0
}
$('audio').onchange=sound;
function labels(){
 document.documentElement.lang=zh?'zh-Hant':'en';
 $('lang').textContent=zh?'EN':'繁';
 $('title').textContent={intro:tr('OPERATION   /   BREAKWATER','防波堤行動'),pause:tr('MISSION PAUSED','任務暫停'),dead:tr('SIGNAL LOST','訊號中斷'),win:tr('EXTRACTED','撤離成功')}[state];
 $('brief').textContent=state==='intro'?tr('Pier 09  /  05:42    •    The port has gone dark. Clear the drones, restore two relays and reach the extraction beacon.','09 號碼頭  /  05:42　港區失聯。清除無人機、重啟兩座中繼站，前往撤離信標。'):tr('Sector ','區域 ')+Math.min(3,stage+1)+' / 3    •    '+kills+tr(' down',' 架擊落')+'    •    '+Math.round(100*landed/Math.max(1,shots))+tr('% accuracy','% 命中率')+'    •    '+Math.floor(time)+' s';
 $('start').textContent={intro:tr('DEPLOY','開始任務'),pause:tr('RESUME','繼續'),dead:tr('RETRY SECTOR','重試此區'),win:tr('PLAY AGAIN','再玩一次')}[state];
 $('reset').hidden=!['dead','pause'].includes(state);$('reset').textContent=tr('RESTART','重新開始');
 $('look').textContent=tr('LOOK','靈敏度');$('sound').textContent=tr('SOUND','音效');$('effects').textContent=tr('RAIN + SHAKE','雨景與震動');
 $('keys').innerHTML=tr('WASD Move &nbsp; SHIFT Run &nbsp; C Crouch &nbsp; E Hold to link<br>Mouse / Arrows Look &nbsp; LMB / Space Fire &nbsp; RMB Aim &nbsp; R Reload &nbsp; P Pause','WASD 移動　SHIFT 奔跑　C 蹲下　按住 E 連線<br>滑鼠 / 方向鍵 轉向　左鍵 / 空白鍵 射擊　右鍵 瞄準　R 裝填　P 暫停');
}
$('lang').onclick=()=>{zh=!zh;labels()};
function stop(s){
 state=s;fire=ads=false;keys.clear();$('menu').hidden=false;$('hud').hidden=true;
 if(document.pointerLockElement)document.exitPointerLock();if(master)master.gain.value=0;labels()
}
function drone(x,z,elite=false){
 const g=group(world,x,2,z);
 part(g,iron,0,0,0,.54,.3,.44,ball);part(g,elite?bronze:steel,0,.17,0,.83,.19,.59);
 for(let s of [-1,1]){
 part(g,black,.54*s,0,0,.77,.1,.17);
 part(g,iron,.85*s,0,0,.36,.18,.36,tube);part(g,black,.85*s,.1,0,.29,.04,.29,tube);
 part(g,red,.85*s,0,.35,.19,.04,.04)
 }
 part(g,red,0,0,.414,.32,.086,.091);
 for(let side of [-1,1]){
  part(g,steel,.85*side,.072,0,.378,.044,.378,tube);
  part(g,black,.85*side,.102,0,.302,.027,.302,tube);
  part(g,elite?amber:ice,side*.42,.16,.31,.117,.047,.028);
  part(g,black,side*.34,-.138,0,.092,.32,.17,cube,0,0,side*.58)
 }
 part(g,iron,0,0,.374,.177,.156,.17,ball);
 part(g,red,0,0,.525,.092,.09,.057,ball);
 const eye=glow(g,0,0,.55,0xff2309,1.7);
 if(elite)g.scale.setScalar(1.38);
 enemies.push({g,eye,life:elite?11:4,phase:rnd()*6,delay:2+rnd()*2,elite,x,z})
}
function sector(retry=true){
 clearEffects();
 if(!stage||retry)for(const c of breakables){if(!stage||c.wall.z<sites[stage-1][1]){c.wall.broken=false;c.life=3;c.g.visible=true}}
 for(const e of enemies)world.remove(e.g);
 enemies=[];clearBolts();
 const [x,z]=[[0,3],[.5,-16],[-1,-36]][stage];
 cam.position.set(x,1.64,z+2);cam.rotation.set(0,0,0,'YXZ');
 hp=100;ammo=30;reload=cool=damage=kick=confirmHit=progress=zoom=0;
 const spawn=[[[0,-9],[4,-14],[-5,-12]],[[-6,-21],[1,-24],[7,-30],[-2,-32]],[[4,-41],[-3,-44],[0,-52],[-6,-53],[3,-55,true]]];
 for(const p of spawn[stage])drone(...p);
}
function begin(reset=false){
 if(reset||state==='intro'||state==='win'){time=stage=kills=shots=landed=0;checkpoint={kills,shots,landed};sector()}
 else if(state==='dead'){({kills,shots,landed}=checkpoint);sector()}
 state='play';$('menu').hidden=true;$('hud').hidden=false;sound();
 try{renderer.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
$('start').onclick=()=>begin();$('reset').onclick=()=>begin(true);
function turn(dx,dy){
 cam.rotation.y-=dx;cam.rotation.x=clamp(cam.rotation.x-dy,-1.36,1.36)
}
addEventListener('mousemove',e=>{
 if(state!=='play'||(!document.pointerLockElement&&!e.buttons))return;
 const v=Number($('sense').value)*.00019*(1-zoom*.48);
 turn(e.movementX*v,e.movementY*v)
});
addEventListener('mousedown',e=>{if(state==='play'){if(e.button===0)fire=true;if(e.button===2)ads=true}});
addEventListener('mouseup',e=>{if(!e.button)fire=false;if(e.button===2)ads=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
 if(state!=='play')return;
 if(['KeyP','Escape'].includes(e.code)){stop('pause');return}
 e.preventDefault();keys.add(e.code);
 if(e.code==='KeyR'&&ammo<30&&!reload){reload=1.38;ping(260)}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{if(state==='play')stop('pause')});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play')stop('pause')});
function blocked(x,z,y){
 return walls.some(b=>!b.broken&&b.h>y&&Math.abs(x-b.x)<b.w/2+.32&&Math.abs(z-b.z)<b.d/2+.32)
}
const boxes=walls.map(b=>new T.Box3(V(b.x-b.w/2,0,b.z-b.d/2),V(b.x+b.w/2,b.h,b.z+b.d/2)));
function limit(ray,max=110){
 const v=V();
 for(let i=0;i<boxes.length;i++)if(!walls[i].broken&&ray.intersectBox(boxes[i],v))max=Math.min(max,v.distanceTo(ray.origin));
 return max
}
const boltMaterial=new T.SpriteMaterial({map:bloom,color:0xff4815,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
function clearBolts(){for(const b of bolts)world.remove(b.m);bolts=[]}
function shoot(){
 ammo--;shots++;cool=.095;kick=1;noiseBurst(.74,.19,2900);noiseBurst(1.8,.41,240);
 const ray=new T.Ray(cam.position,cam.getWorldDirection(V()));
 let dist=limit(ray),target;
 for(const e of enemies){
 const local=ray.clone().applyMatrix4(e.g.matrixWorld.clone().invert());
 const pts=[local.intersectBox(new T.Box3(V(-.53,-.29,-.46),V(.53,.3,.46)),V())];
 for(let s of [-1,1])pts.push(local.intersectSphere(new T.Sphere(V(.85*s,0,0),.335),V()));
 for(const p of pts)if(p){
 const d=p.applyMatrix4(e.g.matrixWorld).distanceTo(cam.position);
 if(d<dist){dist=d;target=e}
 }
 }
 const floor=ray.direction.y<0?-cam.position.y/ray.direction.y:Infinity;
 if(floor<dist){dist=floor;target=null}
 if(dist<95){
  const point=ray.at(Math.max(.01,dist-.025),V());
  const crate=!target&&breakables.find(c=>!c.wall.broken&&Math.abs(point.x-c.wall.x)<.67&&Math.abs(point.z-c.wall.z)<.68&&point.y<1.29);
  if(crate&&--crate.life===0){
   crate.wall.broken=true;crate.g.visible=false;burst(crate.g.position,'wood');noiseBurst(.8,.38,960)
  }else burst(point,target&&target.life===1?'drone':'spark')
 }
 if(target){
 landed++;confirmHit=.13;ping(710);
 if(--target.life<=0){kills++;world.remove(target.g);enemies.splice(enemies.indexOf(target),1);noiseBurst(1.2,.64,620);ping(1180);if(!enemies.length)clearBolts()}
 }
 if(!ammo)reload=1.38;
}
function combat(dt){
 for(const e of enemies){
 const p=e.g.position,t=time+e.phase;
 p.x=e.x+Math.sin(t*.97)*1.62;p.y=(e.elite?3.5:2.42)+.56*Math.sin(t*1.8);p.z=e.z+Math.cos(t*.71)*.89;
 if(blocked(p.x,p.z,p.y-.32))p.y=3.32;
 e.g.lookAt(cam.position);e.g.rotateZ(Math.cos(t)*.145);e.g.updateMatrixWorld();
 const dir=cam.position.clone().sub(p),d=dir.length();dir.normalize();
 if(d>26||limit(new T.Ray(p,dir))<d){e.delay=Math.max(.85,e.delay);e.eye.scale.setScalar(1.5);continue}
 e.delay-=dt;e.eye.scale.setScalar(e.delay<.65?3.6:1.6);
 if(e.delay<=0){
 e.delay=(e.elite?1.32:2.75)+rnd()*.75;
 const m=new T.Sprite(boltMaterial);world.add(m);m.scale.setScalar(1.18);m.position.copy(p);
 bolts.push({m,dir,life:3});ping(158,.29)
 }
 }
 for(let i=bolts.length-1;i>=0;i--){
 const b=bolts[i],p=b.m.position,step=dt*10;
 const wall=limit(new T.Ray(p,b.dir),step);
 p.addScaledVector(b.dir,step);b.life-=dt;
 const touch=p.distanceTo(cam.position)<.56;
 if(wall<step||touch||b.life<0){
 if(wall<step)burst(p,"spark");world.remove(b.m);bolts.splice(i,1);
 if(touch&&wall>=step){hp-=17;damage=3.6;noiseBurst(.86,.3,380);if(hp<=0){stop('dead');return}}
 }
 }
}
function tick(dt){
 time+=dt;advanceEffects(dt);const key=k=>Number(keys.has(k)),p=cam.position;
 const forward=key('KeyW')-key('KeyS'),side=key('KeyD')-key('KeyA'),c=key('KeyC');
 const speed=(c?2:ads?2.6:key('ShiftLeft')?7:4.5)*dt/Math.max(1,Math.hypot(forward,side));
 turn((key('ArrowRight')-key('ArrowLeft'))*dt*(ads?.65:1.85),(key('ArrowDown')-key('ArrowUp'))*dt*1.35);
 const a=cam.rotation.y,x=clamp(p.x+speed*(side*Math.cos(a)-forward*Math.sin(a)),-10.12,10.12),
 z=clamp(p.z-speed*(forward*Math.cos(a)+side*Math.sin(a)),-64,8);
 if(!blocked(x,p.z,0))p.x=x;if(!blocked(p.x,z,0))p.z=z;
 p.y+=(1.64-.66*c-p.y)*Math.min(1,dt*14);
 zoom+=(Number(ads&&!reload)-zoom)*Math.min(1,dt*16);
 cam.fov=70-29*zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 cool-=dt;damage-=dt;confirmHit-=dt;kick=Math.max(0,kick-dt*12);
 if(damage<0)hp=Math.min(hp+dt*13,100);
 if(reload>0){reload=Math.max(0,reload-dt);if(!reload){ammo=30;ping(420)}}
 combat(dt);if(state!=='play')return;
 if((fire||key('Space'))&&!reload&&cool<=0)shoot();
 const movement=$('fx').checked?Math.hypot(side,forward)*(1-zoom):0;
 bob+=speed*2.7;
 const dip=Math.sin(reload/1.38*Math.PI);
 gun.position.set((.193+.009*Math.cos(bob)*movement)*(1-zoom),-.25+.061*zoom+.008*Math.sin(bob*2)*movement-.16*dip,-.134+.068*zoom+.043*kick);
 gun.rotation.set(.055*kick*Number($('fx').checked)-.4*dip,.022*(1-zoom),-.56*dip);
 flare.visible=kick>.53&&$('fx').checked;flash.intensity=flare.visible?1.22:0;
 const [tx,tz]=sites[stage],distance=Math.hypot(tx-p.x,tz-p.z),near=distance<2.9&&!enemies.length;
 progress=near&&key('KeyE')?progress+dt:0;
 if(progress>=1.2){
 ping(890,.38);stage++;checkpoint={kills,shots,landed};
 if(stage===3){stop('win');return}
 sector(false);return
 }
 const target=enemies.length?enemies.reduce((a,b)=>a.g.position.distanceToSquared(p)<b.g.position.distanceToSquared(p)?a:b).g.position:V(tx,2.45,tz);
 const v=target.clone().project(cam),behind=target.clone().sub(p).dot(cam.getWorldDirection(V()))<0;
 const mark=$('mark');mark.style.left=50+clamp(v.x*(behind?-1:1)*50,-43,43)+'%';mark.style.top=behind?'48%':50-clamp(v.y*50,-35,35)+'%';
 const obscured=enemies.length&&limit(new T.Ray(p,target.clone().sub(p).normalize()))<target.distanceTo(p)-.2;
 mark.textContent=enemies.length?behind||obscured||Math.abs(v.x)>1||Math.abs(v.y)>1?'◆ '+tr('DRONE','無人機'):'' : '◇ '+Math.ceil(distance)+' M';
 $('objective').innerHTML='<b>'+'0'+(stage+1)+'   /   '+tr(['FREIGHT YARD','REFINERY','SOUTH BERTH'][stage],['貨櫃場','煉油區','南側泊位'][stage])+'</b><br>'+(enemies.length?tr('DESTROY DRONES   × ','擊落無人機   × ')+enemies.length:stage===2?tr('REACH EXTRACTION','前往撤離信標'):tr('RESTORE RELAY','重啟中繼站'));
 $('note').textContent=near?tr('HOLD E  /  ','按住 E  /  ')+Math.floor(progress/1.2*100)+'%':reload?tr('RELOADING','裝填中'):'';
 $('aim').textContent=confirmHit>0?'×':zoom>.6?'·':'+';
 $('healthFill').style.width=hp+'%';
 $('healthFill').style.backgroundColor=hp<35?'#ff5a39':'#c5ede9';
 $('ammoFill').style.width=ammo/30*100+'%';
 const heading=(Math.round(-a*180/Math.PI)%360+360)%360;
 $('bearing').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8]+'   '+String(heading).padStart(3,'0')+'°';
 $('hp').innerHTML='<b>'+tr('VITALS','生命值')+'</b> '+Math.ceil(hp);
 $('ammo').innerHTML=String(ammo).padStart(2,'0')+' <b>/ 30</b>';
 $('hit').style.opacity=clamp(damage-2.88,0,.8)
}
let last=0;
function loop(now){
 const dt=clamp((now-last)*.001,0,.05);last=now;
 if(state==='play')tick(dt);
 if(state==='intro'){cam.position.set(-.55,1.21,5.8);cam.rotation.set(.12,1.12+.055*Math.sin(now*.00021),0);advanceEffects(dt)}
 if(state==='play'||state==='intro')render(now*.001,state==='play');
 requestAnimationFrame(loop)
}
labels();$('start').disabled=false;requestAnimationFrame(loop);
