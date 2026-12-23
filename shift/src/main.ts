import {session} from './net'
import {ambience} from './audio'
import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Volume2,VolumeX,Hourglass} from 'lucide-react'
import {view} from './view'
function Cloak({i}){return <svg width="17" height="23" viewBox="0 0 18 24" fill={i?'#85c6ed':'#ef754c'}>{!i&&<path fill="#ecc182" d="M6 4 Q2 5 1 0 Q0 8 6 6 M12 4 Q16 5 17 0 Q18 8 12 6"/>}{!!i&&<path fill="#b18a98" d="M3 13L4 5Q9 -4 14 5L15 13Z"/>}<circle cx="9" cy="5" r="4"/><path d="M7 10h4l6 12Q9 24 1 22Z"/></svg>}
function Hearts({health=[3,3],me}){
 return <div className="health" data-part="Hearts">{[me,1-me].map(i=><div key={i} role="img" aria-label={`${i===me?'You':'Partner'}: ${health[i]} of 3 hearts`}><Cloak i={i}/>{[0,1,2].map(n=><svg className="heart" key={n} viewBox="0 0 20 18" aria-hidden="true">
 <path d="M1 4H3V2H8V4H12V2H17V4H19V10H17V12H15V14H13V16H11V18H9V16H7V14H5V12H3V10H1Z" fill={n<health[i]?'#e4454c':'#54484a'}/>
 {n<health[i]&&<><path fill="#ff7165" d="M1 4H3V2H8V4H12V2H17V4H19V7H1Z"/><path fill="#ffddba" d="M4 4H7V6H4Z"/></>}</svg>)}</div>)}</div>
}
function App(){
 const [status,set]=useState({me:0,waiting:true}),[sound,toggle]=useState(false)
 const net=React.useRef(null),audio=React.useRef(null)
 useEffect(()=>{net.current=session(view(document.querySelector('canvas')),set);return ()=>{net.current.close();audio.current?.()}},[])
 const {me,waiting,msg,timer,stuck,full,won,armed,keys:pressed}=status
 function key(k){let code=k.toLowerCase(),send=v=>net.current.setKey(code,v);return <button key={k} aria-label={k} aria-pressed={!!pressed?.[code]} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);send(true)}} onLostPointerCapture={()=>send(false)} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)send(true)}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter')send(false)}}>{k}</button>}
 return <main data-part="game">
 <header data-part="letterbox"><h1>Shift</h1>{!full&&<div className="players"><span><Cloak i={me}/>Player {me+1} <em>You</em></span>{waiting?<span className="wait"><Cloak i={1-me}/>Player {2-me} <em>Idle</em></span>:<span><Cloak i={1-me}/>Player {2-me}</span>}</div>}</header>
 <section><canvas aria-label="Find the crown together in Christie Pits Park beyond the subway tunnel."/><div id="marker"/>{!full&&!won&&!status.rest&&<Hearts me={me} health={status.health}/>}{timer&&<div data-part="freeze timer" className={stuck?"clock stuck":"clock"}><Hourglass size={14}/>{timer}</div>}{msg&&<aside className={full||won?'end':''}>{msg}{won&&<button onClick={()=>net.current.restart()}>Play again</button>}</aside>}</section>
 {!full&&<footer data-part="controls"><nav>{[['W','A','S','D','Move'],['Shift','Sprint'],['Space','Jump'],['J','Hold hands'],...(armed?[["K",status.bow?"Shoot":"Swing"]]:[])].map(keys=><div key={keys[0]}><div>{keys.slice(0,-1).map(key)}</div>{keys.at(-1)}</div>)}</nav><button aria-label={sound?'Mute':'Enable ambient sound'} onClick={()=>{if(sound){audio.current?.();audio.current=null}else audio.current=ambience();toggle(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button></footer>}</main>
}
// Bigger buttons on touch screens (see style.css)
if(matchMedia('(pointer: coarse)').matches)document.documentElement.dataset.pointer='coarse'
createRoot(document.getElementById('app')).render(<App/>)
