import * as THREE from 'three'
import {toll} from './game'
const T=THREE
export function level(scene,actors){
 let seed=42; const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const verts=[],colors=[],normals=[],kind=[]
 let shift=false
 const cube=new T.BoxGeometry(), rod=new T.CylinderGeometry(1,1,1,8),v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion()
 function add(g,x,y,d,w,h,l,c,k=0,rot=null){
  m.compose(new T.Vector3(x+(shift&&x>2.6?1.62:0),y,-d),rot||new T.Quaternion(),new T.Vector3(w,h,l));let C=new T.Color(c).convertLinearToSRGB();
  for(let i=0;i<(g.index?.count||g.attributes.position.count);i++){
   let j=g.index?g.index.array[i]:i;v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(m); verts.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,j).transformDirection(m);normals.push(v.x,v.y,v.z);colors.push(C.r,C.g,C.b);kind.push(k)
  }
 }
 const box=(...a)=>add(cube,...a),beam=(a,b,r,c,k=0)=>{let [x,y,z]=a,[u,t,s]=b;v.set(u-x,t-y,z-s);let len=v.length();q.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());box((x+u)/2,(y+t)/2,(z+s)/2,r,len,r,c,k,q)}
 const iron=0x304546,trim=0x766548,stone=0xad9f83,brass=0xba925a,black=0x18242a,light=0xffe9ad
 // limestone causeway
 box(0,-.17,26,5.8,.34,61,0xb4a68a,1);box(0,-.5,26,5.5,.46,61,iron)
 for(let s of [-1,1]){
  for(let [x,w,c] of [[2.28,.06,trim],[2.43,.18,iron],[2.65,.15,stone]])box(x*s,.006,26,w,.012,61,c)
  // filigree balustrades
  let x=s*2.77
  for(let [h,w,c] of [[.08,.14,iron],[.24,.04,iron],[.77,.035,iron],[.9,.085,iron],[.96,.06,brass]])box(x,h,11,w,w,28,c)
  for(let d=-3;d<25;d++){
   box(x,.48,d,.068,.96,.068,iron);box(x,.15,d,.12,.3,.12,iron);box(x,.8,d,.11,.045,.11,brass)
   for(let a of [0.25,.5,.75])box(x,.53,d+a,.025,.76,.025,iron)
   for(let b of [-1,1])for(let a of [-1,1])beam([x,.5,d+.5+.48*a],[x,.5+.27*b,d+.5],.028,trim)
  }
  for(let d=4;d<20;d+=8){
    box(x,1.46,d,.1,2.9,.1,iron);for(let h of [1,2.5,3.16])box(x,h,d,.34,.085,.34,trim)
    box(x,2.82,d,.25,.55,.25,light,2);add(new T.ConeGeometry(.33,.33,4),x,3.36,d,1,1,1,iron)
    for(let a of [-1,1])for(let b of [-1,1])box(x+.13*a,2.83,d+b*.13,.03,.59,.03,iron)
  }
  // shopping galleries
  box(s*10,1,22,1,23,58,black)
  for(let y of [-4.5,0,4.5]){
   box(s*7.9,y-.35,22,3.9,.6,58,stone);box(s*6,y-.15,22,.3,.18,58,iron);box(s*6,y-.48,22,.18,.08,58,trim)
   for(let h of [.1,.78,.9])box(s*6,y+h,22,.06,.055,58,iron)
   for(let z=-6;z<50;z+=.45)box(s*6,y+.47,z,.035,.9,.035,iron)
   for(let d=-4;d<48;d+=4){
    x=s*8.55;box(x,y+1.7,d,1,3.5,3.98,iron);box(x-.55*s,y+1.56,d,.15,3,3.7,rnd()>.55?0x655640:0x294045,3)
    for(let j=-1.8;j<2;j+=.9)box(x-.68*s,y+1.5,d+j,.1,3,.06,black)
    for(let h of [.13,2.55,3.06,3.72])box(x-.7*s,y+h,d,.16,.12,4,trim)
    box(x-.69*s,y+3.4,d,.14,.5,4,black)
    for(let j=-.85;j<.86;j+=.16)box(x-.77*s,y+3.4,d+j,.02,.18,.045+rnd()*.085,light,2)
    box(6.6*s,y+2,d-2,.44,4.1,.48,stone);for(let h of [.26,3.68])box(6.6*s,y+h,d-2,.72,.48,.72,trim)
   }
  }
  // hanging woven banners with a sun motif
  for(let d=3;d<42;d+=8){x=s*5.6;box(x,7.7,d,1.7,.1,.1,brass);box(x,5.61,d,1.52,4.14,.04,0x974434,4)}
 }
 // barrel vault, ribs, trusses
 function roof(z,a){return [6.65*Math.cos(a),8.7+3.8*Math.sin(a),z]}
 for(let j=0;j<=16;j++){
  let a=j*Math.PI/16;beam(roof(-8,a),roof(45,a),.095,iron)
  if(j<16){let [x,y]=roof(20,a),[u,t]=roof(20,a+Math.PI/16);box((x+u)/2,(y+t)/2+.07,20,Math.hypot(x-u,y-t)+.01,.04,54,0xe5f9ff,5,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(t-y,u-x)))
   for(let d=-6;d<45;d+=2)beam(roof(d,a),roof(d,a+Math.PI/16),d%4?.065:.17,iron)
  }
 }
 for(let z=2;z<45;z+=4){beam([-6.65,8.65,z],[6.65,8.65,z],.12,iron);for(let i=-6;i<=6;i+=2)for(let side of [-1,1])beam([i,8.65,z],[i+side,9.6,z],.068,iron);box(0,9.6,z,13,.1,.1,iron)}
 // hanging clock
 box(0,7.13,14,.1,3.1,.1,iron)
 for(let [r,d,c,k] of [[1.17,14,iron,0],[1.07,13.86,brass,0],[1,13.75,0xffefc6,2]])add(rod,0,5.15, d,r,.16,r,c,k,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2))
 for(let i=0;i<12;i++){let a=i*Math.PI/6;beam([Math.cos(a)*.78,5.15+Math.sin(a)*.78,13.64],[Math.cos(a)*.94,5.15+Math.sin(a)*.94,13.64],.055,black)}
 beam([0,5.15,13.63],[.32,5.83,13.63],.06,black);beam([0,5.15,13.63],[-.5,5.38,13.63],.08,black)
 shift=true
 // undercroft and luminous terminus
 box(0,-6,22,20,.3,60,iron);for(let s of [-1,1])box(8*s,2,26.0,10,30,1,iron);
 for(let s of [-1,1]){box(6*s,4,31.0,6,20,13,0x344343);for(let d=25.0;d<38.0;d+=2){box(s*2.93,2,d,.32,4,.45,trim);shift=false;beam([s*2.9+(s>0?1.62:0),3.8,d],[s*1.7+(s>0?1.62:0),5,d],.34,trim);shift=true;box(.81,5,d,5.22,.32,.4,trim);box(s*2.74,1.2,d,.1,.85,.14,light,2)}}
 box(.81,6,31.0,7.62,1.75,13,iron);box(.81,4,37.0,7.62,9,.3,0xfff5cc,2)
 // Fare line, enamel tile bands and illuminated readers
 for(let side of [-1,1]){
  for(let d=25.5;d<36;d+=1){
   box(2.97*side,1.85,d,.09,3.66,.98,0x97adad)
   box(2.91*side,2.43,d,.06,.34,1,0xca3626)
   box(2.91*side,2.69,d,.06,.055,1,light,2)
  }
  box(1.24*side,4.66,29,.14,.09,8,light,2)
 }
 shift=false
 box(3.75,-.18,31,1.74,.34,13,0x766548,1)
 const start=verts.length
 for(let i=-2;i<=2;i++){
  const x=i*1.32
  box(x,.42,toll,.34,.84,.91,0x99abb5);box(x,.06,toll,.39,.12,.96,black)
  box(x,.84,toll,.36,.11,.94,black);box(x,.91,toll-.26,.22,.04,.28,0x43eaba,2)
  box(x,.64,toll-.465,.24,.18,.04,black)
  for(let s of [-1,1])beam([x,.70,toll-.49],[x+s*.08,.61,toll-.49],.035,0x64ffbb,2)
  if(i<2){box(x+.66,.48,toll,1,.59,.08,0x98261d);box(x+.66,.8,toll,1,.08,.1,0xff5a36,2)
   for(let s of [-1,1])box(x+.66+s*.24,.56,toll-.05,.36,.05,.04,light,2)
  }
 }
 const depth=new T.BufferGeometry();depth.setAttribute('position',new T.Float32BufferAttribute(verts.slice(start),3))
 const gates=new T.Mesh(depth,new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}));gates.renderOrder=-10;actors.add(gates)
 for(let i=-8;i<=8;i++)box(i*.31,.02,toll-.87,.24,.025,.17,0xfec344,2)
 const g=new T.BufferGeometry();for(let [key,a,n] of [['position',verts,3],['normal',normals,3],['color',colors,3],['kind',kind,1]])g.setAttribute(key,new T.Float32BufferAttribute(a,n))
 const noise=new Uint8Array(256*256);for(let i=0;i<noise.length;i++)noise[i]=rnd()*255
 const map=new T.DataTexture(noise,256,256,T.RedFormat);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.needsUpdate=true
 const mat=new T.ShaderMaterial({uniforms:{tex:{value:map}},side:T.DoubleSide,vertexShader:`attribute vec3 color;attribute float kind;varying vec3 p,c,n;varying float k;
 void main(){p=position;n=normal;c=color;k=kind;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D tex;varying vec3 p,c,n;varying float k;
 float f(vec2 uv){return texture2D(tex,uv/256.).r-.5;}
 void main(){if(cameraPosition.y>12.&&p.y>3.8)discard;vec2 uv=abs(n.y)>.6?p.xz:abs(n.x)>.6?p.zy:p.xy;
 float a=f(uv*2.)*.15+f(uv*9.)*.13+f(uv*43.)*.14+f(uv*95.)*.11;
 vec3 col=c*(.78+.2*n.y+.16*n.z-.13*n.x+a);
 vec2 grid=p.xz+vec2(.43,-1.96)*p.y;grid.y+=grid.x*.71;
 float s=mod(grid.y+2.9,8.);
 float sun=smoothstep(.02,.32,s)*smoothstep(4.6,4.1,s)*(.42+.58*smoothstep(.04,.14,abs(mod(s,1.37)-.15)))*(.56+.44*smoothstep(.025,.085,abs(mod(grid.x+.1,1.45)-.5)));
 if(k>.5&&k<1.5){vec2 st=p.xz*vec2(1.12,.83);vec2 e=abs(fract(st)-.5);float line=max(e.x,e.y);col*=.88+.27*f(floor(st))-.37*smoothstep(.486,.501,line)+.16*smoothstep(.47,.486,line);col*=1.-.44*smoothstep(1.75,2.8,abs(p.x));}
 if(k>2.5&&k<3.5){col+=vec3(.13,.125,.10)*(1.+sin(p.z*2.+p.y));col+=vec3(.6,.4,.15)*step(.96,fract(p.y/4.5+.48))*step(.25,fract(p.z*.65));}
 if(k>3.5&&k<4.5){vec2 b=vec2(abs(p.x)-5.6,p.y-5.61);float r=length(b);if(abs(r-.44)<.025||r<.23||abs(b.x)<.018||abs(b.x)>.67||abs(b.y)>1.97)col=vec3(.88,.72,.43);}
 col*=vec3(.57,.67,.74)+vec3(.96,.84,.63)*sun*smoothstep(-26.,-22.,p.z);
 if(k>1.5&&k<2.5)col=c*1.13;
 if(k>4.5&&k<5.5)col=c*(1.15+f(uv*.8)*.27);
 if(k>5.5)col=vec3(.91,.75,.45)+a;
 float dist=cameraPosition.y>12.?8.:length(cameraPosition-p);float fog=1.-exp(-.0023*dist*dist);
 vec3 mist=mix(vec3(.49,.59,.61),vec3(1.,.99,.92),smoothstep(-2.,8.,p.y));
 if(p.z< -24.)mist=vec3( .79,.84,.80);
 col=mix(col,mist,fog);col+=vec3(.16,.14,.09)*smoothstep(6.,12.,p.y);gl_FragColor=vec4(col,1.);}`})
 scene.add(new T.Mesh(g,mat))
}
