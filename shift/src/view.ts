import * as THREE from 'three'
import {lodge} from './lodge'
import {cameraPose,zone,bowD} from './game'
import {level} from './level'
const T=THREE,V=T.Vector3
function figure(i,scene){
 const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body)
 const paint=i?0x3389bf:0xe63a1c,trim=i?0xffe2a0:0xffb840,shade=i?0x174574:0x8f1915
 const damage={value:0}
 let pieces=[]
 function part(g,c,y,parent=body){let mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:1,emissive:c,emissiveIntensity:.12}));mesh.position.y=y;// Match the gallery's display-space colours in the composite target.
 mesh.material.onBeforeCompile=shader=>{shader.uniforms.damage=damage;shader.fragmentShader="uniform float damage;\n"+shader.fragmentShader.replace('#include <colorspace_fragment>',`
 float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.455))+rim*vec3(.21,.235,.23);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.45,.035,.055)+rim*.23,damage);
 `)};parent.add(mesh);pieces.push(mesh);return mesh}
 const fabric=new T.Group();root.add(fabric);fabric.matrixAutoUpdate=false
 const band=(a,b,h,y,c)=>part(new T.CylinderGeometry(a,b,h,8),c,y,fabric)
 if(i){
  band(.154,.247,.55,.94,paint);band(.247,.48,.54,.395,paint)
  band(.453,.49,.082,.152,trim);band(.41,.426,.027,.258,shade)
  band(.24,.26,.07,.694,shade);band(.16,.345,.235,1.105,shade);band(.34,.35,.032,.984,trim)
 }else{
  band(.19,.456,1.04,.7,paint);band(.455,.47,.045,.17,trim);band(.422,.434,.022,.256,trim);band(.19,.353,.23,1.13,shade);band(.34,.36,.04,1.01,trim)
 }
 const head=part(new T.IcosahedronGeometry(.326,0),i?0xeee0ba:0xc78050,1.5);band(.255,.234,.091,1.23,trim)
 for(let s of [-1,1]){const eye=part(new T.OctahedronGeometry(i?.041:.036),0x261821,1.52);eye.position.set(.092*s,i?1.467:1.52,i?-.292:-.285)}
 const hair=new T.Group();body.add(hair);hair.position.y=1.52
 if(i){
  const lock=(geo,c,x,y,z,sx,sy,sz)=>{let m=part(geo,c,y,hair);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m}
  lock(new T.IcosahedronGeometry(1,1),0x392032,0,.094,.047,.353,.278,.34)
  lock(new T.CylinderGeometry(.29,.32,.63,7),0x321d31,0,-.235,.185,1,1,.59).rotation.x=-.22
  for(const s of [-1,1]){
   lock(new T.OctahedronGeometry(1),0x502539,.259*s,-.152,-.091,.115,.387,.155).rotation.z=.14*s
   lock(new T.OctahedronGeometry(1),0x452138,.146*s,-.49,.313,.17,.37,.12).rotation.x=-.18
   lock(new T.OctahedronGeometry(1),trim,.29*s,-.044,-.182,.048,.086,.042)
  }
  lock(new T.OctahedronGeometry(1),trim,0,-.085,.377,.115,.107,.05)
 }else{
  // Hammered bronze brow, dark angular hair and a pair of swept bone horns.
  const helm=part(new T.IcosahedronGeometry(1,1),0x323338,.115,hair)
  helm.scale.set(.348,.283,.343)
  part(new T.CylinderGeometry(.354,.349,.09,10),0xb06a2c,.075,hair)
  part(new T.CylinderGeometry(.357,.357,.021,10),0xffcf74,.124,hair)
  const fringe=part(new T.CylinderGeometry(.32,.238,.276,8),0x321c1b,-.102,hair)
  fringe.scale.z=.57;fringe.position.z=.15
  const crest=part(new T.OctahedronGeometry(.088),trim,.097,hair);crest.position.z=-.343;crest.scale.y=1.4
  for(const side of [-1,1]){
   let lock=part(new T.OctahedronGeometry(.1),0x452728,-.075,hair);lock.position.x=side*.255;lock.scale.y=1.62
   // Bent hexagonal taper, with a ferrule at each temple.
   const points=[[.25,.14,0,.129],[.385,.118,.017,.118],[.527,.18,.04,.082],[.617,.319,.052,.047],[.633,.497,.007,.002]]
   for(let k=1;k<points.length;k++){
    const vec=([x,y,z])=>new V(x*side,y,z),a=vec(points[k-1]),b=vec(points[k]),dir=b.clone().sub(a)
    const piece=part(new T.CylinderGeometry(points[k][3],points[k-1][3],dir.length()+.027,6),[0,0x9d5620,0xd49c5a,0xffdfa3,0xffefc5][k],0,hair)
    piece.position.lerpVectors(a,b,.5);piece.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
   }
  }
 }
 let scarf=part(new T.BoxGeometry(.13,.64,.04),trim,.88);scarf.position.z=.29;scarf.rotation.x=-.33
 let nose=part(new T.ConeGeometry(.09,.24,4),trim,1.2);nose.rotation.x=-Math.PI/2;nose.position.z=-.265
 const feet=[-1,1].map(s=>{let f=part(new T.BoxGeometry(.12,.24,.18),0x30292a,.125,root);f.position.x=s*.15;return f})
 const arms=[-1,1].map(s=>[part(new T.CylinderGeometry(.078,.115,1,5),paint,0,scene),part(new T.IcosahedronGeometry(.103,0),trim,0,scene)])
 let shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;void main(){gl_FragColor=vec4(.06,.04,.05,.75*(1.-smoothstep(.25,1.,length(u))));}`}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(.77,.54,1);scene.add(shadow)
 const pointer=part(new T.ConeGeometry(.116,.23,4),trim,.038,root);pointer.rotation.x=-Math.PI/2;pointer.position.z=-.62
 let down=0,step=0,air=false,land=0,yaw=0
 return (p,other,joined,t,dt,ghost,won,sword,longbow)=>{
  const visible=!ghost
  root.visible=visible;for(const pair of arms)for(const mesh of pair)mesh.visible=visible
  shadow.visible=visible
  if(!visible)return
  // Shoulders cave first, knees give way, palms catch the impact, then the head sinks.
  down=Math.max(0,Math.min(1,down+(p.down?dt/1.09:-dt/.51)))
  const ease=(a,b)=>{let u=Math.min(1,Math.max(0,(down-a)/(b-a)));return u*u*(3-2*u)}
  const knees=ease(.19,.57),bow=ease(0,.32)*.34+ease(.31,.59)*.49+ease(.73,1)*.17
  const hit=Math.sin(Math.PI*ease(.46,.76)),sag=bow+.19*hit
  let walk=p.walk&&!p.down&&!p.y?1:0;step+=dt*walk*(p.sprint?15:10)
  pointer.visible=!ghost&&!won&&!p.down;pointer.position.y=.04-p.y;let h=p.y+Math.abs(Math.sin(step))*.075*walk;root.position.set(p.x,h,-p.d);const delta=p.a-yaw
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*17)
  root.rotation.y=-yaw
  if(air&&!p.y)land=1
  air=p.y>0
  const lift=Math.sqrt(Math.min(1,p.y/.92)),squash=Math.sin(land*Math.PI)*(1-lift)
  land=Math.max(0,land-dt*4.8)
  const width=1-.31*lift+.16*squash
  
  hair.rotation.x=-.17*lift-.06*walk*Math.sin(step)-.32*sag;hair.position.y=1.52-.14*sag;hair.position.z=-.05*sag
  body.position.y=.055*knees;body.rotation.x=-.84*sag-(p.sprint?.13:0)*walk;body.scale.y=1-.43*knees-.06*hit-.16*squash;body.position.z=-.09*knees;body.rotation.z=Math.cos(step)*walk*.036+(i?1:-1)*(.08*bow+.09*hit)
  // Keep the cloak hem parallel to the ground as the shoulders fold forwards.
  body.updateMatrix();fabric.matrix.copy(body.matrix)
  const m=fabric.matrix.elements
  m[0]*=width;m[1]*=width;m[4]*=1+.115*lift;m[5]*=1+.115*lift;m[6]*=1+.115*lift
  m[9]*=width*(1-knees);m[10]=(m[10]*(1-knees)+knees)*width
  m[13]=-.135*lift-.017*knees;m[14]=.063*knees
  fabric.matrixWorldNeedsUpdate=true
  head.position.y=1.5-.14*sag;head.position.z=-.05*sag;body.rotation.x-=won&&joined?.075:0;scarf.rotation.x=-.33-.57*lift-walk*(.24+.15*Math.sin(step));shadow.position.set(p.x,.01,-p.d);shadow.visible=!ghost
  damage.value=Math.min(.91,Math.max(0,((p.hurt||0)-(p.hp?.57:1.92))*2.4))
  for(let mesh of pieces){mesh.material.transparent=ghost;mesh.material.emissiveIntensity=ghost?.22:.095;mesh.material.opacity=ghost?.59:1}
  body.updateMatrixWorld(true)
  arms.forEach(([arm,hand],j)=>{let s=j*2-1;feet[j].position.z=Math.sin(step)*s*.21*walk+.48*knees;feet[j].position.y=.125-.022*knees;feet[j].rotation.x=1.4*knees
   let from=body.localToWorld(new V(s*.19,1.08,0)),to=body.localToWorld(new V(s*(p.j&&!joined?.61:.35),p.j&&!joined?1.02:.65,Math.sin(step)*.21*s*walk));
   if(down>.01)to.lerp(root.localToWorld(new V((.37+.09*hit)*s,.095,-.7-.16*hit+.09*s)),ease(.11,.57))
   if(joined){let dir=new V(other.x-p.x,0,p.d-other.d).normalize();let side=dir.x*Math.cos(yaw)-dir.z*Math.sin(yaw);if(won||s===(side<0?-1:1)){to.set((p.x+other.x)/2,1+(h+other.y)/2,-(p.d+other.d)/2);if(won)to.addScaledVector(dir,.48).add(new V(dir.z*s*.29,i?-.14:.05,-dir.x*s*.29));else to.addScaledVector(dir,-.035)}}
   const sideOfPartner=(other.x-p.x)*Math.cos(yaw)-(p.d-other.d)*Math.sin(yaw)
   if(longbow&&!won&&s===(joined&&sideOfPartner>=0?-1:1)){
    to=body.localToWorld(new V(.42*s,.97,-.35-.31*p.swing))
    longbow.position.copy(to);longbow.rotation.set(0,-yaw,.27*s)
   }
   if(sword&&!won&&s===(joined&&sideOfPartner>=0?-1:1)){
    const phase=1-p.swing/.51, arc=phase<.77?(phase/.77-.5)*Math.PI:Math.PI/2
    const reach=Math.min(1,p.swing*9,phase*13),angle=yaw+s*(reach*arc+(1-reach)*.54)
    const vector=new V(Math.sin(angle),0,-Math.cos(angle))
    if(!p.down)to.lerp(new V(p.x,h+.99,-p.d).addScaledVector(vector,.63),reach)
    sword.position.copy(to);vector.y=(1-reach)*.83+.12;sword.quaternion.setFromUnitVectors(new V(0,1,0),vector.normalize())
   }
   hand.position.copy(to);arm.position.lerpVectors(from,to,.5);let delta=from.sub(to);arm.scale.y=delta.length();arm.quaternion.setFromUnitVectors(new V(0,1,0),delta.normalize())
  });return root.position
 }
}
export function view(canvas){
 const r=new T.WebGLRenderer({canvas,antialias:false,alpha:false}),room=new T.Scene(),scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.12,105);room.background=new T.Color(0xfff9dd);level(room,scene)
 const haven=lodge(scene)
 const sun=new T.DirectionalLight(0xfff0ce,2.25);sun.position.set(5,9,1);scene.add(sun,new T.HemisphereLight(0xfff9f4,0xd7bc9f,1.65))
 const {blade,crown,ring,longbow,halo,shots}=relics(scene)
 const officers=[0,1,2,3].map(()=>officer(scene))
 let actors=[figure(0,scene),figure(1,scene)],target=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),quad=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({uniforms:{img:{value:target.texture},t:{value:0},size:{value:new T.Vector2()}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 v;uniform sampler2D img;uniform float t;uniform vec2 size;
 float rand(vec2 co){return fract(52.982*fract(dot(co,vec2(.06711,.00583))));}
 void main(){vec2 pix=v*size;vec2 u=v;
 // Sample progressively softer levels of the finished scene for halation.
 vec3 c=texture2D(img,u).rgb;
 vec3 nearLight=texture2D(img,u,1.65).rgb;
 vec3 veil=vec3(0.);
 for(int i=0;i<8;i++){
   float a=float(i)*2.39996;
   vec2 dir=vec2(cos(a),sin(a))/size;
   veil+=texture2D(img,u+dir*10.,3.45).rgb*.075;
   veil+=texture2D(img,u+dir*32.,5.).rgb*.05;
 }
 vec3 luma=vec3(.25,.65,.1);
 float light=dot(veil,luma);
 c=mix(c,nearLight,.145);
 c=mix(c,vec3(dot(c,luma)),.39);
 c=c*vec3(.92,.985,1.035)+vec3(.018,.033,.044);
 c+=vec3(.93,.995,1.)*(.27*smoothstep(.36,.92,light)+.105*smoothstep(.55,.95,dot(nearLight,luma)));
 c*=1.02-.72*dot(v-.5,v-.5);
 vec3 excess=max(c-.79,0.);c=min(c,vec3(.79))+.21*(1.-exp(-excess*4.76));
 c+=(rand(pix)-.5)*.047;
 gl_FragColor=vec4(c,1.);}`});quad.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));r.autoClear=false
 const baked=new T.WebGLRenderTarget(1,1),back=new T.Scene()
 const ripple=new T.ShaderMaterial({uniforms:{...shader.uniforms,img:{value:baked.texture},t:{value:0}},vertexShader:shader.vertexShader,fragmentShader:`varying vec2 v;uniform sampler2D img;uniform float t;uniform vec2 size;void main(){vec2 pix=v*size;vec2 u=v+.73*vec2(sin(floor(pix.y/11.)+t),sin(floor(pix.x/16.)+t*.61))/size;gl_FragColor=texture2D(img,u);}`});back.add(new T.Mesh(new T.PlaneGeometry(2,2),ripple));
 let close=false,last=-1,w=0,h=0,marker=document.querySelector('#marker'),dust=document.querySelector('#dust')
 function frame(g,me,t,dt,waiting){
 let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;let a=W/H,cut=g.win?3:zone(g.p[me].d);
 if(close!==!!g.win||last!==cut||w!==W||h!==H){w=W;h=H;last=cut;close=!!g.win;let scale=Math.min(1.5,1100/w,760/h);let X=Math.round(w*scale),Y=Math.round(h*scale);r.setSize(X,Y,false);target.setSize(X,Y);shader.uniforms.size.value.set(X,Y);cam.aspect=a
 const pose=cameraPose(cut,a);cam.fov=2*Math.atan(Math.max(.389,.61/a))*180/Math.PI
 if(cut===1){cam.position.set(pose.x,16,pose.z);cam.lookAt(0,0,-18);cam.fov=2*Math.atan((Math.max(7.8,3.35/a))/(cam.position.y-1.5))*180/Math.PI}
 else if(cut===3){cam.position.set(0,close?1.94:3.45,close?-36.55:-29);cam.lookAt(0,close?1.31:.82,close?-41.15:-39.6);cam.fov=2*Math.atan(close?Math.max(.49,.42/a):Math.max(.456,.59/a))*180/Math.PI}else{
 cam.position.set(pose.x,3.15,pose.z);cam.rotation.order='YXZ';cam.rotation.set(-.21,-pose.yaw,0)}room.background.setHex(cut===1?0x152022:0xfff9dd);cam.updateProjectionMatrix();baked.setSize(X,Y);r.setRenderTarget(baked);r.clear();r.render(cut===3?haven.room:room,cam);r.setRenderTarget(null)
 }
 ripple.uniforms.t.value=matchMedia('(prefers-reduced-motion: reduce)').matches?0:t*3;r.setRenderTarget(target);r.clear();r.render(back,ortho);r.clearDepth()
 haven.animate(cut===3,t);sun.color.setHex(cut===3?0xffcc91:0xfff0ce)
 crown.visible=cut===3;crown.position.set(0,2.52+.055*Math.sin(t*2),-41.5);crown.rotation.y=t*.52
 blade.visible=!g.win&&(cut===zone(g.drop.d)||g.owner>=0);ring.visible=blade.visible&&g.owner<0
 if(g.owner<0){ring.position.set(g.drop.x,.014,-g.drop.d);blade.position.set(g.drop.x-.51,.1,.46-g.drop.d);blade.rotation.set(-Math.PI/2,0,-.79);ring.material.opacity=.64+.25*Math.sin(t*3)}
 longbow.visible=!g.win&&(cut===2||g.bow>=0);halo.visible=cut===2&&g.bow<0
 if(g.bow<0){longbow.position.set(0,1.02+.09*Math.sin(3*t),-bowD);longbow.rotation.set(0,t*.85,.52)}
 shots.forEach((m,i)=>{const r=g.arrows[i];m.visible=!!r&&!g.win;if(r){m.position.set(r.x,1.14,-r.d);m.rotation.y=-r.a}})
 officers.forEach((pose,i)=>pose(cut===(i===3?2:1)?g.guards[i]:null,t,dt))
 for(let i=0;i<2;i++)actors[i](g.p[i],g.p[1-i],g.hold,t,dt,!g.hold&&((cut===3)!==(g.p[i].d>=36)),g.win,g.owner===i?blade:null,g.bow===i?longbow:null)
 if(g.owner>=0&&g.p[g.owner].d>=36)blade.visible=false
 if(g.bow>=0&&g.p[g.bow].d>=36)longbow.visible=false
 if(cut===3){blade.visible=longbow.visible=false;shots.forEach(m=>m.visible=false)}
 r.render(scene,cam);r.setRenderTarget(null);r.clear();r.render(quad,ortho);let p=g.p[me],v=new V(p.x,(me?2.17:2.28)+p.y-(p.down?.81:0),-p.d).project(cam);marker.style.transform=`translate(${(1+v.x)*w/2-6}px,${(1-v.y)*h/2-6-(cut===1?19:0)}px)`;marker.hidden=!!g.win
 }
 return frame
}
function relics(scene){
 const blade=new T.Group(),crown=new T.Group()
 function jewel(parent,geo,color,y,x=0,z=0){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.38,flatShading:true,side:T.DoubleSide}));parent.add(m);m.position.set(x,y,z);return m}
 const gold=0xff9b13
 jewel(blade,new T.CylinderGeometry(.052,.055,.4,6),0x281525,0)
 jewel(blade,new T.OctahedronGeometry(.115),gold,-.21)
 jewel(blade,new T.BoxGeometry(.56,.1,.11),gold,.19)
 jewel(blade,new T.CylinderGeometry(.083,.14,1,4),0xbbeeff,.73)
 jewel(blade,new T.ConeGeometry(.083,.29,4),0xfaffff,1.375)
 jewel(blade,new T.OctahedronGeometry(.13),0x1840ba,.2)
 const ring=new T.Mesh(new T.RingGeometry(.94,.99,32),new T.MeshBasicMaterial({color:0xffeba1,transparent:true}));ring.rotation.x=-Math.PI/2;ring.position.set(0,.014,-18)
 jewel(crown,new T.CylinderGeometry(.59,.54,.23,12,1,true),0xbd5904,0)
 for(const h of [-.12,.11])jewel(crown,new T.CylinderGeometry(.61,.61,.045,12,1,true),gold,h)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=Math.sin(a)*.55,z=Math.cos(a)*.55,h=i%2?.28:.44
  const tooth=jewel(crown,new T.ConeGeometry(.225,h,4),gold,.1+h/2,x,z);tooth.rotation.y=a
  jewel(crown,new T.OctahedronGeometry(.065),0xffcf48,.12+h,x,z)
  jewel(crown,new T.OctahedronGeometry(.095),i%2?0x007d99:0xb90713,0,x*1.07,z*1.07)
 }
 crown.children.forEach(m=>{m.material.emissiveIntensity=1.04;if(m.material.color.getHex()===gold){m.material.emissive.setHex(0xffc32e)}})
 const longbow=new T.Group(),halo=ring.clone();halo.position.z=-bowD
 halo.material=new T.MeshBasicMaterial({color:0x69fff9})
 const aqua=0x44fff2
 for(const sign of [-1,1]){
  const points=[[0,0],[.28,.045],[.56,.18],[.78,.37],[.89,.33]]
  for(let i=1;i<points.length;i++){
   const [y,z]=points[i-1],[h,d]=points[i]
   const segment=jewel(longbow,new T.CylinderGeometry(.041,.046,Math.hypot(h-y,d-z)+.02,6),i%2?aqua:gold,sign*(y+h)/2,0,(d+z)/2)
   segment.rotation.x=sign*Math.atan2(d-z,h-y)
  }
  jewel(longbow,new T.OctahedronGeometry(.086),gold,sign*.89,0,.33)
 }
 jewel(longbow,new T.BoxGeometry(.016,1.78,.016),0xffface,0,0,.33)
 jewel(longbow,new T.OctahedronGeometry(.123),aqua,0)
 const shots=Array.from({length:4},()=>{
  const shot=new T.Group();scene.add(shot)
  jewel(shot,new T.BoxGeometry(.055,.055,.81),0xffed83,0,0,.32)
  jewel(shot,new T.ConeGeometry(.123,.32,4),aqua,0,0,-.11).rotation.x=-Math.PI/2
  jewel(shot,new T.OctahedronGeometry(.104),aqua,0,0,.7)
  return shot
 })
 scene.add(blade,crown,ring,longbow,halo);return {blade,crown,ring,longbow,halo,shots}
}
function officer(scene){
 const root=new T.Group(),body=new T.Group(),ink=0x10162b,blue=0x243969,gold=0xffc047
 scene.add(root);root.add(body)
 const mat=new Map()
 function part(geo,color,x,y,z){
  if(!mat.has(color))mat.set(color,new T.MeshStandardMaterial({color,flatShading:true,emissive:color,emissiveIntensity:.12}))
  const m=new T.Mesh(geo,mat.get(color));body.add(m);m.position.set(x,y,z);return m
 }
 const box=(x,y,z,w,h,l,c)=>part(new T.BoxGeometry(w,h,l),c,x,y,z)
 const band=(y,a,b,h,c)=>part(new T.CylinderGeometry(a,b,h,8),c,0,y,0)
 const shadow=new T.Mesh(new T.CircleGeometry(.57,12),new T.MeshBasicMaterial({color:0x150e23,transparent:true,opacity:.43}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;root.add(shadow)
 band(.84,.36,.28,.64,blue);band(.6,.32,.32,.13,ink);box(0,.61,-.3,.14,.09,.04,gold)
 const limbs=[-1,1].map(s=>{
  const arm=box(s*.35,.88,0,.17,.55,.24,blue),leg=box(s*.15,.3,0,.21,.54,.23,ink)
  box(s*.34,1.17,0,.22,.07,.29,gold)
  const shoe=box(s*.15,.11,-.05,.23,.19,.34,0x090916)
  const glove=box(s*.35,.61,0,.18,.18,.22,ink)
  return {s,arm,leg,shoe,glove}
 })
 part(new T.IcosahedronGeometry(.31,1),0xcd9166,0,1.42,0)
 box(0,1.43,-.258,.44,.115,.084,ink)
 box(0,1.6,-.26,.58,.058,.43,ink)
 band(1.615,.365,.34,.13,ink);band(1.66,.38,.36,.053,gold)
 band(1.77,.445,.37,.18,blue);band(1.872,.4,.446,.05,0x385383)
 const crest=new T.Shape()
 for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?.103:.235;crest[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
 crest.closePath()
 const badge=part(new T.ShapeGeometry(crest),gold,0,1.905,0)
 badge.rotation.x=-Math.PI/2;badge.material.side=T.DoubleSide
 box(0,1.83,-.376,.46,.054,.088,gold)
 part(new T.OctahedronGeometry(.124),gold,0,1.79,-.38).scale.z=.64
 part(new T.OctahedronGeometry(.075),gold,.14,1.02,-.28)
 let yaw=0,phase=0
 return (b,t,dt)=>{
  root.visible=!!b&&b.hit<.5;if(!root.visible)return
  const fall=b.hit*2,walk=+b.moving
  phase+=dt*10*walk
  yaw+=Math.atan2(Math.sin(b.a-yaw),Math.cos(b.a-yaw))*Math.min(1,dt*12)
  root.position.set(b.x,0,-b.d);root.rotation.y=-yaw
  body.rotation.x=fall*1.5-walk*.1;body.rotation.z=fall*.4
  body.position.y=.065*walk*Math.abs(Math.sin(phase))+.32*Math.sin(fall*Math.PI)
  root.scale.setScalar(1-fall*fall)
  for(const m of mat.values()){m.emissiveIntensity=fall>0&&fall<.3?3:.12}
  for(const {s,arm,leg,shoe,glove} of limbs){const stride=s*Math.sin(phase)*walk;arm.rotation.x=-stride*.58;glove.position.z=.28*stride;arm.position.z=.14*stride;leg.rotation.x=stride*.5;leg.position.z=-.13*stride;shoe.position.z=-.05-.23*stride}
 }
}
