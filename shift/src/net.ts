import {atCrown,fresh,step,idle,zone,freezeAt} from './game'
import {link} from './link'

export function session(draw,update){
 let host=true,me=-1,peer=false,dead=false,ready=false,err='',g=fresh(),keys=idle(),remote=idle(),lastMsg=0,seq=0,lastSeq=-1,both=false,first=true,status='',anim,match=0
 let started=null,changed=true,replay=false
 const canvas=document.querySelector('canvas')
 const elapsed=()=>started===null?0:Math.max(0,performance.now()-started)
 // One paced stream per page. Key repeats, resizes and presence changes never send directly.
 function tx(){
  const now=performance.now()
  if(dead||me<0||!peer)return
  const moving=g.arrows.length||g.guards.some(b=>b.moving||b.hit>0&&b.hit<.5)||g.p.some(p=>p.walk||p.y||p.swing||p.hurt)||g.win&&g.win<3
  const interval=changed||moving||!both?200:950
  if(now<lastTx+interval)return
  lastTx=now;changed=false
  const event:any={n:++seq,keys:{...keys},replay}
   if(host){
    event.match=match;event.elapsed=both?elapsed():null
    event.state={bow:g.bow,arrows:g.arrows.map(r=>({...r})),guards:g.guards.map(b=>({...b})),drop:{...g.drop},owner:g.owner,p:g.p.map(({hp,hurt,x,d,a,y,v,j,walk,carry,jump,slash,swing,prevJ,sprint,input,cut,intent,latched})=>({hp,hurt,x,d,a,y,v,j,walk,carry,jump,slash,swing,prevJ,sprint:!!sprint,input:input??null,cut:cut??0,intent:intent??a,latched:!!latched})),win:g.win,dir:g.dir,hold:g.hold}
   }
  net.send(event)
 }
 let lastTx=-Infinity
 function reset(){started=both?performance.now():null;g=fresh();g.p[me].slash=keys.slash;g.p[1-me].slash=remote.slash;g.p[me].jump=keys.space;g.p[1-me].jump=remote.space;match++;changed=true}
 function restart(){if(g.win>3){if(host)reset();else {replay=true;changed=true}}}
 function setKey(k,val){if(me<0)return;if(k==='k'&&val&&!keys.k)keys.slash++;if(k==='space'){if(val)keys.space++;else return}else keys[k]=val;changed=true}
 function clear(){keys={...idle(),space:keys.space,slash:keys.slash};changed=true}
 function key(e){let k=e.key==='Shift'?'shift':e.code.replace('Key','').toLowerCase();if(k in keys&&me>=0&&!e.metaKey&&!e.ctrlKey&&!e.altKey){if(k==='space'&&e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;e.preventDefault();if(!e.repeat)setKey(k,e.type==='keydown'||(k==='shift'&&e.shiftKey))}}
 // Partner arrived or left. Keep both bodies exactly where the previous controller left them.
 function partner(here,lead){
  peer=here;host=lead;lastSeq=-1;lastMsg=0;remote=idle();both=false;started=null;first=true;match=0;changed=true;replay=false
  if(me>=0){const o=g.p[1-me];o.jump=o.slash=0;o.carry=null}
 }
 function receive(e){
  if(dead||!e.keys||!Number.isFinite(e.n)||e.n<=lastSeq)return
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
 const net=link({
  onSeat:slot=>{if(slot>=0&&me>=0&&slot!==me){g=fresh();clear()}me=slot;ready=true},
  onOpen:lead=>partner(true,lead),
  onClose:()=>partner(false,true),
  onMessage:receive,
  // Matchmaking down: still let the page wander alone as player 1.
  onProblem:text=>{err=text;if(text&&me<0)me=0}
 })
 // Animation frames stop in a background tab, so keep the partner informed from a timer too.
 const beat=setInterval(tx,1800)
 let prev=performance.now(),rendered=0
 function frame(now){if(dead)return;anim=requestAnimationFrame(frame);let dt=Math.min(.25,(now-prev)/1000);prev=now
  if(me>=0){
   keys.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);if(now-lastMsg>4200)both=false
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
 anim=requestAnimationFrame(frame);window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear)
 return {restart,setKey,close(){dead=true;clearInterval(beat);cancelAnimationFrame(anim);net.close();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)}}
}
