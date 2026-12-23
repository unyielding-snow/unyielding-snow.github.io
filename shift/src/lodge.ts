import * as THREE from 'three'
const T=THREE
// A fictional view across the bowl of Christie Pits. Static scenery is baked at each cut.
export function lodge(scene){
 const room=new T.Scene(),live=new T.Group();scene.add(live);live.position.z=-41
 let seed=731,r=()=> (seed=seed*16807%2147483647)/2147483647
 const vs=[],cs=[],v=new T.Vector3(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1),pole=new T.CylinderGeometry(.72,1,1,7)
 const color=c=>new T.Color(c).convertLinearToSRGB()
 function add(g,x,y,z,w,h,d,c,a=0,tilt=0,shade=.23){
  let C=color(c),p=g.attributes.position,n=g.attributes.normal,rot=new T.Euler(0,a,tilt,'YXZ')
  for(let i=0;i<(g.index?.count||p.count);i++){
   let j=g.index?g.index.array[i]:i;v.fromBufferAttribute(p,j);v.set(v.x*w,v.y*h,v.z*d).applyEuler(rot);vs.push(x+v.x,y+v.y,z+v.z)
   v.fromBufferAttribute(n,j).applyEuler(rot);let f=1-shade*(.65+.53*v.x-.7*v.y+.24*v.z);cs.push(C.r*f,C.g*f,C.b*f)
  }
 }
 const box=(...a)=>add(cube,...a),ball=(...a)=>add(rock,...a)
 const sky=new T.Mesh(new T.SphereGeometry(88,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 dir;void main(){vec3 n=normalize(dir);float s=distance(n,normalize(vec3(.36,.145,-1.)));vec3 c=mix(vec3(1.,.86,.56),vec3(.22,.58,.73),smoothstep(.0,.39,n.y));gl_FragColor=vec4(c+vec3(1.,.76,.38)*(.42*exp(-s*5.)+.54*exp(-s*24.)),1.);}`}));room.add(sky)
 for(let i=0;i<45;i++)ball(r()*108-54,7+r()*12,-54,3+r()*10,.22+r()*.74,2,0xffe7bc,0,0,.09)
 // Distant apartment blocks and tower in the haze
 for(let i=0;i<63;i++){
  let x=r()*118-59,y=4+r()*6,z=-56+r()*10,w=1.2+r()*3
  box(x,y/2,z,w,y,3,r()<.5?0xac9d85:0x8499a1);box(x,y,z,w*.55,.75,1,0x8499a1)
  for(let j=4;j<y;j+=.65)box(x,j,z+1.55,w,.13,.1,0xb7aa93)
 }
 add(pole,-7.8,7,-52,.44,14,.44,0x506175);add(pole,-7.8,15,-52,.12,6,.12,0x545052)
 for(const [y,w,h] of [[12,1.12,.38],[12.4,1.28,.48],[12.8,1,.29],[14,.46,.35]])add(new T.CylinderGeometry(w,w*.81,h,14),-7.8,y,-52,1,1,1,0x485563)
 const iron=0x273838
 for(let x of [-19,15,26]){
  add(pole,x,5,-24,.105,10,.105,iron);box(x,9.85,-24,2,.86,.17,iron)
  for(let i=-2;i<=2;i++)for(let j of [9.65,10.04])ball(x+i*.38,j,-23.88,.15,.15,.09,0xfff5cb)
 }
 for(let i=0;i<76;i++){let x=i-38;if(i%9===0)add(round,x,0,-31,14,3+.9*Math.sin(x*.23),9,0x838d40,0,0,.13);ball(x,3,-32,2,1+r()*3,2,r()<.5?0x476337:0x617631,r())}
 // Painted lawn with long pools of shade
 const lawn=document.createElement('canvas');lawn.width=lawn.height=1536
 const ctx=lawn.getContext('2d');ctx.scale(32,32);ctx.translate(24,36)
 let grad=ctx.createLinearGradient(0,-28,0,9);['#608139','#a2ae43','#91ab39','#50752c'].forEach((c,i)=>grad.addColorStop(i/3,c));ctx.fillStyle=grad;ctx.fillRect(-24,-36,48,48)
 function patch(x,z,w,d,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,z,w,d,0,0,7);ctx.fill()}
 for(let i=0;i<17000;i++)patch(r()*48-24,r()*48-36,r()*.39,r()*.103,r()<.5?'#25472a18':'#ffe76922')
 ctx.strokeStyle='#c7ac72';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(-25,-2);ctx.bezierCurveTo(-5,-14,9,-5,25,-14);ctx.stroke()
 ctx.fillStyle='#aa9c7b';ctx.fillRect(-2.45,4.54,4.9,8)
 ctx.fillStyle="#675c50";for(let i=0;i<7;i++)ctx.fillRect(-2.45,4.55+i*.98,4.9,.025)
 function tree(x,z,s){
  patch(x-s*2,z,3.8*s,1.45*s,'#20361c77');patch(x,z,.8*s,.39*s,'#182f21aa')
  for(let i=0;i<80;i++)patch(x+(r()*8-6)*s,z+(r()-.5)*3.6*s,r()*s,.28*s,'#2438203b')
  add(pole,x,2.25*s,z,.32*s,4.5*s,.32*s,0x49352a,0,.06)
  for(let i=0;i<6;i++){
   let a=i*1.047;add(pole,x+.82*s*Math.cos(a),3.42*s,z-.82*s*Math.sin(a),.165*s,3.2*s,.17*s,0x523c25,a,-.64)
   for(let j=0;j<4;j++){
    let u=(1.1+r()*1.65)*s,b=1+r()*.94
    add(j?rock:round,x+u*Math.cos(a+j*.24),(4.5+r()*2.1)*s,z-u*Math.sin(a+j*.24),s*b,s*b*.78,s*b,[0x365c24,0x628123,0x93a632,0xbbaa35][j],r()*5,r()*.32,.53)
   }
  }
 }
 for(let side of [-1,1]){for(let i=0;i<7;i++)tree(side*(9+r()*8),-11-i*2,.68+r()*.52);tree(side*7.35,-1.6,1.12);tree(side*9,4,1.1)}
 function bench(x,z){
  patch(x-.36,z,1.72,.51,'#20331e99')
  for(let s of [-1,1]){box(x+s,.26,z,.09,.52,.56,iron);box(x+s,.66,z-.3,.075,.72,.08,iron)}
  for(let i=0;i<4;i++)box(x,.52,z-.2+i*.14,2.55,.075,.122,0xb16a31)
  for(let i=0;i<3;i++)box(x,.705+i*.15,z-.26,2.55,.124,.07,0x9c5329)
 }
 bench(5.7,-1);bench(-7.9,-9.6)
 const sx=-4.68,sz=1.38
 patch(sx-.72,sz,1.92,.22,'#28351c77');for(let s of [-1,1])box(sx+1.07*s,.86,sz,.11,1.72,.11,iron)
 box(sx,1.43,sz,2.94,.86,.14,0x152f36)
 const sign=document.createElement('canvas');sign.width=768;sign.height=208;const pen=sign.getContext('2d');pen.fillStyle='#103f58';pen.fillRect(0,0,768,208);pen.fillStyle='#e4c465';pen.fillRect(0,0,768,11);pen.fillStyle='ivory';pen.font='bold 36px sans-serif';pen.fillText('TORONTO',32,66);pen.font='bold 83px sans-serif';pen.fillText('Christie Pits Park',27,166,715)
 function image(canvas,w,h,x,y,z,a){let mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)}));mesh.rotation.x=a;mesh.position.set(x,y,z);room.add(mesh)}
 image(sign,2.9,.81,sx,1.43,sz+.075,0);image(lawn,48,48,0,0,-12,-Math.PI/2)
 box(0,-.06,-12,130,.1,66,0x6a8735)
 // A ring of daisies marks the shared destination
 const petal=(x,z,h)=>{box(x,h/2,z,.012,h,.012,0x657626);ball(x,h,z,.048,.028,.046,r()<.23?0xffbc21:0xfff8d1)}
 for(let i=0;i<235;i++){let a=i*2.4,u=2.28+r()*.25;petal(u*Math.cos(a),u*Math.sin(a)-.25,.065+r()*.12)}
 for(let i=0;i<6300;i++){
  let x=r()*23-11.5,z=r()*14-7;if(Math.abs(x)<2.5&&z>4.48)continue
  let outer=Math.abs(x)>3.4,h=(.035+r()*.103)*(outer?1.68:1),c=r()<.53?0x516f22:0xc0bf41
  for(let k=-1;k<=1;k++){
   vs.push(x-.026,0,z,x+.026,0,z,x+k*h*.54,h*(1-.24*Math.abs(k)),z+.04)
   let C=color(c);for(let f of [.68,.68,1.12])cs.push(C.r*f,C.g*f,C.b*f)
  }
  if(r()<(outer?.13:.034))petal(x,z,h+.038)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));room.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 room.position.z=-41;room.fog=new T.FogExp2(color(0xffdea8),.016)
 const dust=new T.BufferGeometry(),positions=new Float32Array(270);dust.setAttribute('position',new T.BufferAttribute(positions,3));const pollen=new T.Points(dust,new T.PointsMaterial({size:.038,color:0xffe699,transparent:true,opacity:.77}));pollen.frustumCulled=false;live.add(pollen)
 return {room,animate(show,t){live.visible=show;if(!show)return
 for(let i=0;i<90;i++){positions[i*3]=((i*7.82+t*.29)%16)-8;positions[i*3+1]=1.7+1.38*Math.sin(i*46+t*.41);positions[i*3+2]=4-i%13}dust.attributes.position.needsUpdate=true}}
}
