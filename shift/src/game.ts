export const atCrown=p=>Math.hypot(p.x,p.d-41.25)<=2.4
const edge=d=>2.16+Math.min(2.34,Math.max(0,(d-36)*.52))
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),speed=1.95
const player=x=>({hp:3,hurt:0,x,d:.63,a:0,y:0,v:0,j:false,down:false,walk:false,carry:null,jump:0,slash:0,swing:0})
const posts=[[-1.8,19.4],[1.72,21.4],[-1.13,23.45],[0,31.65]]
export const toll=28.5,bowD=26.15
const onGate=d=>Math.abs(d-toll)<.49
export const fresh=()=>({p:[player(-.47),player(.47)],drop:{x:0,d:18,delay:0,from:-1},bow:-1,arrows:[],owner:-1,hold:false,win:0,guards:posts.map(([x,d])=>({x,d,a:Math.atan2(-x,18-d),moving:false,hit:0,recoil:0,rx:0,rz:0})),clock:7,turn:0,frozen:-1,dir:[0,0]})
export const idle=()=>({w:false,s:false,a:false,d:false,j:false,shift:false,space:0,k:false,slash:0})
// Camera forward in the ground plane is (sin(yaw), cos(yaw)) in x, depth.
export const zone=d=>Math.min(3,Math.floor(d/12))
export function cameraPose(cut,a){
 if(cut===3)return {x:0,z:-30,yaw:0}
 const side=Math.min(1,a/1.46)
 if(cut===1){const x=0,z=-15.8
  return {x,z,yaw:Math.atan2(-x,z+18)}}
 return cut===0?{x:-4.35*side,z:5.3,yaw:.425*side}:{x:4.35*side,z:-18.7,yaw:-.425*side}
}
// A single wall-clock timeline. No accumulated frame time, timers or per-turn writes.
export function freezeAt(g,elapsedMs){
 const elapsed=Math.max(0,elapsedMs),phase=Math.floor(elapsed/7000)
 const turn=Math.floor(phase/2)%2
 const frozen=phase%2&&!g.win&&g.p[turn].d<36?turn:-1
 if(frozen!==g.frozen&&frozen>=0)g.p[frozen].carry=null
 g.turn=turn;g.frozen=frozen;g.clock=7-(elapsed%7000)/1000
}
export function step(g,keys,dt,both,host,me=0){
 let P=g.p
 if(g.win){g.win+=dt;for(let i=0;i<2;i++){let p=P[i],f=Math.min(1,dt*2.6);p.a=i?-Math.PI/2:Math.PI/2;p.d+=(41.15+(i?.17:-.17)-p.d)*f;p.x+=((i?.325:-.325)-p.x)*f;p.sprint=false;p.walk=g.win<1;p.down=false}g.hold=g.win>1;return}
 if(host&&g.frozen>=0&&g.owner===g.frozen){
  const p=P[g.owner]
  p.swing=0
  g.drop={x:p.x+(p.x>0?-.83:.83),d:clamp(p.d,.7,35.2),delay:.48,from:g.owner}
  g.owner=-1
 }
 g.drop.delay=Math.max(0,g.drop.delay-dt)
 let active=keys.map((k,i)=>k.j),dist=Math.hypot(P[0].x-P[1].x,P[0].d-P[1].d),was=g.hold
 g.hold=active.some(Boolean)&&(was||dist<=.98&&Math.abs(P[0].y-P[1].y)<.72)
 let moves=P.map((p,i)=>{
  let k=keys[i],free=g.frozen!==i,right=+k.d-k.a,move=+k.w-k.s,combo=right+':'+move
  p.hurt=Math.max(0,p.hurt-dt)
  // A brief recovery at zero keeps the pair together without a game over.
  if(!p.hp&&p.hurt<=1)p.hp=3
  p.down=!free&&!g.hold;p.j=k.j&&!p.down
  const cut=zone(p.d),yaw=cameraPose(cut,Number.isFinite(k.aspect)?k.aspect:1.8).yaw
  let angle=yaw+Math.atan2(right,move)
  // Don't bounce across a cut if the same held key now points back over it.
  if(free&&(right||move)){
   if(p.input===combo && (p.cut!==cut||p.latched) && Math.cos(p.intent)*Math.cos(angle)<0){p.latched=true;p.a=p.intent}
   else {p.latched=false;p.a=p.intent=angle}
   p.input=combo;p.cut=cut
  }else {p.input=null;p.latched=false}
  p.swing=Math.max(0,p.swing-dt)
  if(p.slash!==k.slash){p.slash=k.slash;if(free&&!p.swing){
   if(g.owner===i)p.swing=.51
   if(g.bow===i){
    p.swing=.8
    const target=g.guards.filter(b=>!b.hit&&zone(b.d)===cut).sort((a,b)=>Math.hypot(a.x-p.x,a.d-p.d)-Math.hypot(b.x-p.x,b.d-p.d))[0]
    const a=target?Math.atan2(target.x-p.x,target.d-p.d):p.a
    if(target)p.a=a
    g.arrows.push({x:p.x,d:p.d,a,age:0})
   }
  }}
  if(p.jump!==k.space){p.jump=k.space;if(free&&(!p.y||onGate(p.d)&&p.y===.86))p.v=5.31}
  p.v-=dt*11;const floor=onGate(p.d)?.86:0;p.y=Math.max(floor,p.y+dt*p.v);if(p.y===floor)p.v=0
  if(was&&!g.hold&&p.prevJ)p.carry={combo,continued:false,vec:[0,0]}
  p.prevJ=k.j
  if(g.hold||!free||p.carry?.combo!==combo||(!k.j&&p.carry?.continued))p.carry=null
  if(!free)return [0,0]
  if(p.carry){const [x,d]=p.carry.vec;if(x||d)p.a=Math.atan2(x,d);return p.carry.vec}
  return right||move?[Math.sin(p.a),Math.cos(p.a)]:[0,0]
 })
 if(g.hold){let x=moves[0][0]+moves[1][0],d=moves[0][1]+moves[1][1],l=Math.hypot(x,d);g.dir=l<.065?[0,0]:[x/l,d/l];moves=[g.dir,g.dir];if(l>=.065)for(const p of P)p.a=Math.atan2(x,d)}
 // Normalize first so sprint changes pace without weighting either direction.
 let run=keys.map((k,i)=>!!k.shift&&i!==g.frozen)
 let stride=P.map((p,i)=>{p.sprint=g.hold?run.some(Boolean):run[i];return speed*(p.sprint?1.5:1)*dt})
 let dx=moves.map((m,i)=>m[0]*stride[i]),dz=moves.map((m,i)=>m[1]*stride[i])
 for(let i=0;i<2;i++){let p=P[i];let b=edge(p.d);dx[i]=clamp(dx[i],-b-p.x,b-p.x);dz[i]=clamp(dz[i],(Math.abs(p.x)>2.16?36+(Math.abs(p.x)-2.16)/.52:0)-p.d,46.4-p.d)
  if(p.y<.86&&(both||i===me||!g.hold)&&!onGate(p.d)&&onGate(p.d+dz[i]))dz[i]=0
 }
 for(let i=0;i<2;i++){let p=P[i],shorter=(v)=>Math.abs(v[0])<Math.abs(v[1])?v[0]:v[1],x=g.hold?shorter(dx):dx[i],d=g.hold?shorter(dz):dz[i];p.x+=x;p.d+=d;p.walk=Math.hypot(x,d)>.00001}
 let x=P[1].x-P[0].x,z=P[1].d-P[0].d,l=Math.hypot(x,z)||.001
 if(l<.87){for(let i=0;i<2;i++){let p=P[i],f=(i?1:-1)*(.87-l)/l*(p.down?0:P[1-i].down?1:.5);p.x=clamp(p.x+x*f,-edge(p.d),edge(p.d));if(p.y>=.86||!onGate(p.d+z*f))p.d=clamp(p.d+z*f,0,46.4);p.x=clamp(p.x,-edge(p.d),edge(p.d))}}
 if(host&&g.bow<0)g.bow=P.findIndex((p,i)=>(both||i===me)&&i!==g.owner&&i!==g.frozen&&!p.y&&Math.hypot(p.x,p.d-bowD)<1.04)
 g.arrows=g.arrows.filter(r=>{
  r.age+=dt;r.x+=Math.sin(r.a)*dt*3.9;r.d+=Math.cos(r.a)*dt*3.9
  const b=g.guards.find(b=>!b.hit&&Math.hypot(b.x-r.x,b.d-r.d)<.62)
  if(b&&host){b.hit=.001;b.moving=false}
  return !b&&r.age<3&&Math.abs(r.x)<2.9&&r.d<36
 })
 if(host&&g.owner<0&&!g.drop.delay)g.owner=P.findIndex((p,i)=>(both||i===me)&&i!==g.frozen&&i!==g.bow&&(!both||i!==g.drop.from||g.bow>=0)&&Math.hypot(p.x-g.drop.x,p.d-g.drop.d)<.98&&!p.y)
 patrol(g,dt,both,me,host)
 if(host&&P.every(p=>atCrown(p)&&!p.y&&!p.down))g.win=.001
}
function patrol(g,dt,both,me,host){
 
 const wielder=g.p[g.owner]
 g.guards.forEach((b,i)=>{
  const subway=i===3,lo=subway?toll+.92:12.4,hi=subway?32.55:23.6
  const targets=g.p.filter((p,j)=>(both||me===j)&&zone(p.d)===(subway?2:1))
  if(b.hit){b.hit=Math.min(.5,b.hit+dt);return}
  if(host&&targets.includes(wielder)&&!wielder.down&&wielder.swing>.11&&wielder.swing<.47){
   const x=b.x-wielder.x,d=b.d-wielder.d
   if(Math.hypot(x,d)<=2.16&&x*Math.sin(wielder.a)+d*Math.cos(wielder.a)>=-.05){b.hit=dt||.001;b.moving=false;return}
  }
  if(b.recoil>0){
   const f=Math.min(dt,b.recoil)*b.recoil*30
   b.x=clamp(b.x+b.rx*f,-2.16,2.16);b.d=clamp(b.d+b.rz*f,lo,hi)
   b.recoil=Math.max(0,b.recoil-dt);b.moving=false;return
  }
  let [x,d]=posts[i],range=6.3,chasing=false
  for(const p of targets){const l=Math.hypot(p.x-b.x,p.d-b.d);if(l<range){range=l;x=p.x;d=p.d;chasing=true}}
  d=Math.max(lo,d);let dx=x-b.x,dz=d-b.d,l=Math.hypot(dx,dz)
  const stride=Math.min(l-(chasing?.84:0),dt*(chasing?.9:.55))
  b.moving=stride>.0001
  b.a=l>.01?Math.atan2(dx,dz):Math.atan2(-x,18-d)
  if(b.moving){b.x+=dx*stride/l;b.d+=dz*stride/l}
  for(const c of g.guards.slice(0,i))if(!c.hit){let x=b.x-c.x,z=b.d-c.d,r=Math.hypot(x,z);if(r<.82&&r>0){b.x+=x*(.82-r)/r;b.d+=z*(.82-r)/r}}
  b.x=clamp(b.x,-2.16,2.16);b.d=clamp(b.d,lo,hi)
  if(host)for(const p of targets){
   const u=b.x-p.x,v=b.d-p.d,r=Math.hypot(u,v)
   if(p.y>0||p.hurt>0||r>.87)continue
   p.hp--;p.hurt=p.hp?1.15:2.5
   b.rx=r?u/r:0;b.rz=r?v/r:1;b.recoil=.24;b.moving=false
   break
  }
 })
}
