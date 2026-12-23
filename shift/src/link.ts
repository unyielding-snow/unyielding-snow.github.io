import {Peer} from 'peerjs'

// Two seats per room. Each seat is a fixed id on the PeerJS broker, which only lets one page hold
// an id at a time, so claiming a seat is just asking for its id. Once both seats are taken the two
// browsers talk directly over WebRTC and the broker is no longer involved.
// Add ?room=anything to the page address for a private pair. Without it everyone shares one room.
const name=(new URLSearchParams(location.search).get('room')||'main').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'main'
const seat=slot=>`unyielding-snow-shift-${name}-p${slot+1}`
// Set window.SHIFT_PEER_OPTIONS before game.js loads to use your own PeerServer.
const options=(window as any).SHIFT_PEER_OPTIONS||{}

export function link({onSeat,onOpen,onClose,onMessage,onProblem}){
 const born=performance.now()
 let peer,conn,slot=-1,open=false,dead=false,heard=0,retry,age=0,dialled=0
 const later=(f,ms)=>{clearTimeout(retry);retry=setTimeout(()=>{if(!dead)f()},ms)}

 function claim(want=0){
  peer?.destroy()
  const p=peer=new Peer(seat(want),options)
  p.on('open',()=>{if(p!==peer||dead||slot===want)return;slot=want;onProblem('');onSeat(slot);dial()})
  p.on('connection',c=>{
   // Seat one answers, seat two dials. Turn away anyone else, and anyone barging in on a live game.
   if(p!==peer||slot!==0||c.peer!==seat(1)||open&&performance.now()-heard<5000){c.on('open',()=>c.close());return}
   use(c)
  })
  p.on('disconnected',()=>{if(p===peer&&slot>=0&&!dead&&!p.destroyed)setTimeout(()=>{if(p===peer&&!dead&&!p.destroyed&&p.disconnected)p.reconnect()},2000)})
  p.on('error',e=>{
   if(p!==peer||dead)return
   if(e.type==='peer-unavailable'){if(!open&&conn)drop(conn);return} // partner's seat is empty; the timer below dials again
   if(e.type==='unavailable-id'&&slot<0){
    if(want===0)claim(1)
    else {onProblem('');onSeat(-1);later(()=>claim(0),4000)}
    return
   }
   if(e.type==='browser-incompatible'){onProblem('This browser does not support online play');return}
   if(slot<0||p.destroyed){if(!open){slot=-1;onProblem('Can’t reach the matchmaking server. Retrying…')}later(()=>claim(0),5000)}
  })
 }
 // Give a slow handshake 12 seconds before trying again.
 function dial(){if(slot===1&&!open&&!dead&&!peer.disconnected&&!peer.destroyed&&(!conn||performance.now()-dialled>12000)){dialled=performance.now();use(peer.connect(seat(0),{serialization:'json',reliable:true}))}}
 function use(c){
  const old=conn;conn=c;if(old&&old!==c)old.close()
  if(open){open=false;onClose()}
  const hello=()=>{heard=performance.now();age=Math.round(heard-born);c.send({hello:age})}
  c.on('open',()=>{if(c===conn)hello()})
  c.on('data',e=>{
   if(c!==conn||dead||!e)return
   heard=performance.now()
   // The page that has been here longest runs the simulation. Both compare the same two numbers.
   if(Number.isFinite(e.hello)){if(!open){open=true;onOpen(age===e.hello?slot===0:age>e.hello)}}
   else if(open)onMessage(e)
  })
  c.on('close',()=>drop(c));c.on('error',()=>drop(c))
 }
 function drop(c){if(c!==conn)return;conn=undefined;c.close();if(open){open=false;onClose()}}
 const beat=setInterval(()=>{if(conn&&open&&performance.now()-heard>9000)drop(conn);if(!open)dial()},2500)
 const leave=()=>{dead=true;clearInterval(beat);clearTimeout(retry);peer?.destroy()}
 const back=e=>{if(e.persisted)location.reload()}
 window.addEventListener('pagehide',leave);window.addEventListener('pageshow',back)
 claim()
 return {send(e){if(open)conn.send(e)},close(){leave();window.removeEventListener('pagehide',leave);window.removeEventListener('pageshow',back)}}
}
