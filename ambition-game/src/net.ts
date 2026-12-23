import {atCrown,fresh,step,idle,zone,freezeAt} from './game'

export function session(card,draw,update){
 const A=window.ambition,R=A.room,C=A.collection('seats'),token=Array.from(crypto.getRandomValues(new Uint32Array(4))).join(".")
 let host=true,me=-1,uid,people=[],peer,peertoken,dead=false,pending=false,dirty=false,ready=false,err='',g=fresh(),keys=idle(),remote=idle(),lastMsg=0,seq=0,lastSeq=-1,both=false,first=true,status='',anim,match=0
 let started=null,nextRead=0,nextSend=0,backoff=0,changed=true,replay=false,sending=false
 const heard=new Map(),observed=new Map(),absent=new Map()
 const canvas=document.querySelector('canvas')
 const elapsed=()=>started===null?0:Math.max(0,performance.now()-started)
 // One paced stream per page. Key repeats, resizes and presence changes never send directly.
 function tx(){
  const now=performance.now()
  if(dead||card||me<0||sending||now<nextSend)return
  const moving=g.arrows.length||g.guards.some(b=>b.moving||b.hit>0&&b.hit<.5)||g.p.some(p=>p.walk||p.y||p.swing||p.hurt)||g.win&&g.win<3
  const interval=peer?(changed||moving||!both?200:950):1250
  if(now<lastTx+interval)return
  lastTx=now;nextSend=now+200;changed=false;sending=true
  const event:any={id:token,n:++seq}
  if(peer){
   event.to=peertoken;event.keys={...keys};event.replay=replay
   if(host){
    event.match=match;event.elapsed=both?elapsed():null
    event.state={bow:g.bow,arrows:g.arrows.map(r=>({...r})),guards:g.guards.map(b=>({...b})),drop:{...g.drop},owner:g.owner,p:g.p.map(({hp,hurt,x,d,a,y,v,j,walk,carry,jump,slash,swing,prevJ,sprint,input,cut,intent,latched})=>({hp,hurt,x,d,a,y,v,j,walk,carry,jump,slash,swing,prevJ,sprint:!!sprint,input:input??null,cut:cut??0,intent:intent??a,latched:!!latched})),win:g.win,dir:g.dir,hold:g.hold}
   }
  }
  R.broadcast(event).then(()=>{backoff=Math.max(0,backoff-100)}).catch(()=>{
   backoff=Math.min(4500,Math.max(650,backoff*2));nextSend=performance.now()+backoff;changed=true
  }).finally(()=>sending=false)
 }
 let lastTx=-Infinity
 function reset(){started=both?performance.now():null;g=fresh();g.p[me].slash=keys.slash;g.p[1-me].slash=remote.slash;g.p[me].jump=keys.space;g.p[1-me].jump=remote.space;match++;changed=true}
 function restart(){if(g.win>3){if(host)reset();else {replay=true;changed=true}}}
 function setKey(k,val){if(me<0)return;if(k==='k'&&val&&!keys.k)keys.slash++;if(k==='space'){if(val)keys.space++;else return}else keys[k]=val;changed=true}
 function clear(){keys={...idle(),space:keys.space,slash:keys.slash};changed=true}
 function key(e){let k=e.key==='Shift'?'shift':e.code.replace('Key','').toLowerCase();if(k in keys&&me>=0&&!e.metaKey&&!e.ctrlKey&&!e.altKey){if(k==='space'&&e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;e.preventDefault();if(!e.repeat)setKey(k,e.type==='keydown'||(k==='shift'&&e.shiftKey))}}
 function sync(){
  if(!uid||dead||card||performance.now()<nextRead)return
  if(pending){dirty=true;return}
  pending=true
  reconcile().catch(e=>{
   if(e.code==='conflict'||e.code==='not_found'){nextRead=performance.now()+350;setTimeout(sync,410)}
   else {nextRead=performance.now()+5000;err='Connection interrupted. Retrying…'}
  }).finally(()=>{pending=false;if(dirty){dirty=false;sync()}})
 }
 function connect(other){
  if(other?.token===peertoken)return
  peer=other?.player;peertoken=other?.token;lastSeq=-1;lastMsg=0;remote=idle();both=false;started=null;first=true;match=0;changed=true;replay=false
  // Keep both bodies exactly where the previous controller left them.
  const o=g.p[1-me];o.jump=o.slash=0;o.carry=null

 }
 async function reconcile(){
  const rows=await C.list();if(dead)return
  const now=performance.now();err=''
  const mine=rows.find(r=>r.value.token===token)
  const stale=rows.filter(({value:v})=>{
   if(v.token===token)return false
   if(!v.epoch)return true // old clients used ephemeral seats without a shared clock
   if(!observed.has(v.token))observed.set(v.token,now)
   if(people.includes(v.player))absent.delete(v.token)
   else if(!absent.has(v.token))absent.set(v.token,now)
   const silence=now-(heard.get(v.token)??observed.get(v.token))
   return (!heard.has(v.token)&&silence>3600)||silence>15000||silence>3200&&now-absent.get(v.token)>2300||v.player===uid&&silence>5200
  })
  const live=rows.filter(r=>!stale.includes(r))
  if(!mine){
   me=-1;both=false;peer=peertoken=undefined;started=null
   if(live.length===2||live.some(r=>r.value.player===uid)){
    ready=live.every(r=>heard.has(r.value.token));return
   }
   // Allow an existing page a heartbeat before deciding its seat is vacant.
   if(live.some(r=>!heard.has(r.value.token)))return
   const slot=live.some(r=>r.value.slot===0)?1:0
   const old=stale.find(r=>r.value.slot===slot)
   const value={order:(live[0]?.value.order??0)+1,slot,player:uid,token,epoch:live[0]?.value.epoch||Date.now()}
   if(old)await C.update(old.id,value,{ifVersion:old.version})
   else await C.add(value,{unique:'slot'})
   dirty=true;return
  }
  me=mine.value.slot;ready=true
  const other=live.find(r=>r.value.slot!==me)?.value
  host=!other||(mine.value.order??0)<(other.order??0)||mine.value.order===other.order&&me===0
  connect(other)
  // Recycle with versioned updates on entry; clear abandoned seats only without contenders.
  if(stale.length&&people.every(id=>id===uid)&&!people.includes(stale[0].value.player))await C.remove(stale[0].id)
 }
 function receive(e,{from}){
  if(!e?.id||dead||card||e.id===token)return
  heard.set(e.id,performance.now())
  if(e.id!==peertoken||peer!==from||e.to!==token||!e.keys||!Number.isFinite(e.n)||e.n<=lastSeq)return
  if(e.replay&&host&&g.win>3){reset();return}
  if(host&&!both){started=performance.now();changed=true}
  lastSeq=e.n;lastMsg=performance.now();remote=e.keys;both=true
  if(host)return
  const state=e.state
  if(!state?.drop||!Array.isArray(state?.p)||state.p.length!==2||!state.p.every(p=>p&&['x','d','a','y','v'].every(k=>Number.isFinite(p[k]))))return
  // Compensate for different computer clocks without ever replicating a freeze flag.
  if(Number.isFinite(e.elapsed)&&(started===null||Math.abs(elapsed()-e.elapsed)>300))started=performance.now()-e.elapsed
  const old=g.p[me],p=state.p[me]
  if(!first&&match===e.match&&!state.win&&g.frozen!==me&&Math.hypot(old.x-p.x,old.d-p.d)<.5){for(let k of ['x','d','y','v'])p[k]+=(old[k]-p[k])*.64;p.jump=old.jump;if(old.slash===keys.slash){p.slash=old.slash;p.swing=old.swing}}
  Object.assign(g,state);match=e.match;first=false;if(!g.win)replay=false
 }
 const unsub=card?[]:[R.onPresence(ids=>{people=ids;sync()}),R.onBroadcast(receive),C.subscribe(sync)]
 if(!card)Promise.all([A.viewer(),R.present()]).then(([u,list])=>{uid=u.id;people=list;sync()}).catch(()=>err='Unable to join')
 const beat=card?null:setInterval(()=>{
  tx()
  if(me<0||err||peer&&!both)sync()
 },1800)
 let prev=performance.now(),rendered=0
 function frame(now){if(dead)return;anim=requestAnimationFrame(frame);let dt=Math.min(.25,(now-prev)/1000);prev=now
  if(me>=0){
   keys.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);if(now-lastMsg>4200||peer&&!people.includes(peer)&&now-lastMsg>600)both=false
   const input=me?[remote,keys]:[keys,remote];if(!both)input[1-me]={...idle(),space:g.p[1-me].jump,slash:g.p[1-me].slash}
   if(!both)started=null
   freezeAt(g,elapsed())
   const n=Math.max(1,Math.ceil(dt*60));for(let i=0;i<n;i++)step(g,input,dt/n,both,host||!both&&!first,me)
   
   tx()
  }
  if(now-rendered<(both||g.arrows.length||g.guards.some(b=>b.moving||b.hit>0&&b.hit<.5)||g.p.some(p=>p.walk||p.y||p.swing||p.hurt)||keys.a||keys.d?16:45))return
  draw(g,Math.max(0,me),now/1000,Math.min(.12,(now-rendered)/1000),!both);rendered=now
  const stuck=g.frozen>=0
  const level=zone(g.p[Math.max(0,me)].d)+1
  let msg=err||(me<0?(ready?'Game full, try again later':''):g.win>3?'thanks for the journey':g.win?'':stuck&&g.frozen===me&&!g.hold?(both?'Your partner can pull you up':''):stuck&&g.owner<0&&g.drop.from===g.frozen&&zone(g.drop.d)===level-1?'Walk over the dropped sword to pick it up':stuck&&!g.hold?`Touch player ${2-me} and hold J to help`:g.owner<0&&zone(g.drop.d)===level-1?(both&&me===g.drop.from?'Your partner can pick up the sword':'Walk over the sword to pick it up'):g.hold?'Holding hands':keys.j?'Move closer to hold hands':g.p[me].d>=36?'Rest together beneath the crown':g.p[me].d>30?'Follow the light through the tunnel':!both?'Hold J beside your partner to lead them':'')
  if(me>=0&&!stuck&&!g.win&&!err){
   if(level===3&&g.p[me].d<29)msg=g.bow<0&&g.p[me].d<27.2?(g.owner===me?'Only an unarmed player can take the bow':'Walk over the bow to pick it up'):g.bow===me?'K to shoot · Space to jump the gates':'Jump the gates with Space'
   if(g.bow===me&&level===zone(g.drop.d)+1&&g.owner<0)msg='Your partner can pick up the sword'
   if(g.bow>=0&&g.owner<0&&g.drop.from===me&&level===zone(g.drop.d)+1)msg='Walk over the sword to pick it up'
  }
  if(me>=0&&!err&&!g.win&&level===4)msg=atCrown(g.p[me])?'Wait here for your partner':'Stand together in the flower ring'
  const subject=g.turn===me?'You':`Player ${g.turn+1}`
  const label=g.frozen<0?`${subject} ${g.turn===me?'freeze':'freezes'} in`:g.turn===me?'You’re frozen ·':`${subject} is frozen ·`
  const timer=me<0||!both||started===null||g.win||level===4?'':`${label} ${Math.ceil(g.clock)}s`
  let s={rest:level===4,health:g.p.map(p=>p.hp),bow:g.bow===me,armed:level!==4&&!g.win&&(g.bow===me||g.owner===me)&&me>=0,me:Math.max(0,me),waiting:!both,msg,timer,stuck,full:me<0&&ready,won:g.win>3,keys:{...keys,space:!!g.p[Math.max(0,me)].y}}
  let st=JSON.stringify(s);if(st!==status){status=st;update(s)}
 }
 anim=requestAnimationFrame(frame);if(!card){window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear)}
 return {restart,setKey,close(){dead=true;clearInterval(beat);cancelAnimationFrame(anim);unsub.forEach(f=>typeof f==='function'&&f());window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)}}
}
