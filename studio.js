(()=>{
const host=$('#scene'), views=['کنار استخر','دید هوایی','ورودی','انتهای باغ','تراس','پذیرایی','آشپزخانه','خواب اصلی','همکف سه‌بعدی','طبقهٔ بالا'], ids=['pool','aerial','entry','garden','terrace','living','kitchen','bedroom','ground','upper']
let mirror,T,renderer,scene,cam,night=false,index=0,current='',ready=false,origin,aim,eye,orbit,scale,yaw,pitch,frame=0,broken=false
const file=(i=index,n=night&&index===0)=>'gallery/'+'ABC'[mode]+'-'+(n?'night':ids[i])+'.jpg'
$('#sOptions').innerHTML=modes.map((n,i)=>'<button data-plan="'+i+'">'+'ABC'[i]+' · '+n+'</button>').join('')
$('#cameras').innerHTML=views.map((n,i)=>'<button>'+n+'</button>').join('')
function ui(){
 for(let [selector,value] of [['#sOptions',mode],['#cameras',index]])document.querySelectorAll(selector+' button').forEach((el,i)=>el.setAttribute('aria-pressed',i===value))
 $('#sLight').textContent=night?'نمای روز':'نمای شب'
 $('#sStatus').textContent='ABC'[mode]+' · '+views[index]+(broken?' · تصویر ثابت، WebGL در دسترس نیست':'')
 if($('#gallery').dataset.option!==String(mode)){
  $('#gallery').dataset.option=mode
  $('#gallery').innerHTML=[...views,'شب'].map((name,i)=>'<button><img loading="lazy" src="'+file(i,i===10)+'" alt="'+name+'">'+name+'</button>').join('')
  document.querySelectorAll('#gallery button').forEach((b,i)=>b.onclick=()=>window.open(file(i,i===10),'_blank','noopener'))
 }
}
function dispose(){
 if(!scene)return
 if(mirror){mirror.target.dispose();mirror=null}
 const resources=new Set()
 scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map);if(o.material.uniforms?.ripples)resources.add(o.material.uniforms.ripples.value)}if(o.shadow)o.shadow.dispose();if(o.isInstancedMesh)o.dispose()})
 resources.forEach(o=>o.dispose())
}
function build(){
 dispose()
 const m=mode,p=plans[m],[[hx,hy],[px,py],[cx,cy],[gx,gy]]=p
 const bottom=index===8,top=index===9,cut=bottom||top
 origin=[hx-6,hy-3.75]
 let seed=1273
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 scene=new T.Scene()
 const vec=(x,h,z)=>new T.Vector3(x,h,z)
 const groups=new Map(),tmp=new T.Object3D(),mats=new Map(),geos=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,8),new T.CylinderGeometry(.5,.5,1,16),new T.PlaneGeometry()]
 const texture=(kind)=>{
  let canvas=document.createElement('canvas');canvas.width=canvas.height=512
  let c=canvas.getContext('2d')
  if(kind==='shade'){
   let g=c.createRadialGradient(256,256,10,256,256,256)
   g.addColorStop(0,'rgba(14,20,10,.72)');g.addColorStop(.55,'rgba(24,27,17,.32)');g.addColorStop(1,'rgba(28,30,18,0)');c.fillStyle=g;c.fillRect(0,0,512,512)
  }else if(kind==='leaf'){
   for(let i=0;i<245;i++){
    let t=rand()*6.28,r=Math.sqrt(rand())*211,j=80+rand()*172
    c.fillStyle='rgb('+j+','+j+','+j+')';c.beginPath();c.ellipse(256+r*Math.cos(t),256+r*Math.sin(t),12+rand()*17,5+rand()*8,t+rand()*2,0,6.29);c.fill()
   }
  }else{
   c.fillStyle='#eeeeee';c.fillRect(0,0,512,512)
   let grass=kind==='grass',water=kind==='water'
   for(let i=0;i<(grass?38000:18000);i++){
    let j=rand()*160+40
    c.fillStyle='rgba('+j+','+j+','+j+','+(grass?.53:water?.25:kind==='wood'?.12:.048)+')'
    c.fillRect(rand()*512,rand()*512,kind==='wood'?1:water?rand()*24:rand()*4,kind==='wood'?rand()*74:rand()*4)
   }
   if(water)for(let i=0;i<2400;i++){
    c.strokeStyle='rgba(255,255,255,.55)';c.beginPath();let x=rand()*512,y=rand()*512;c.moveTo(x,y);c.quadraticCurveTo(x+9,y-4,x+14,y+1);c.stroke()
   }
  }
  let t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  if(kind==='grass')t.repeat.set(44,44)
  if(kind==='water')t.repeat.set(3,3)
  return t
 }
 const maps={}
 function mat(c,kind=''){
  let key=c+kind
  if(mats.has(key))return mats.get(key)
  let opts={color:c,roughness:.83}
  if(['grass','stone','wood','leaf','shade','water'].includes(kind))opts.map=maps[kind]??=texture(kind)
  if(kind==='leaf')Object.assign(opts,{side:T.DoubleSide,alphaTest:.47,roughness:1})
  if(kind==='glass')Object.assign(opts,{transparent:true,opacity:night?.14:.29,roughness:.12,depthWrite:false,side:T.DoubleSide})
  if(kind==='water')Object.assign(opts,{roughness:.2,metalness:.16})
  if(kind==='shade')Object.assign(opts,{transparent:true,depthWrite:false})
  let a=kind==='glow'||kind==='shade'?new T.MeshBasicMaterial({color:c,map:opts.map||null,transparent:!!opts.map,depthWrite:!opts.map}):new T.MeshStandardMaterial(opts)
  mats.set(key,a);return a
 }
 // Positions use plan x,y then height above the ground floor.
 const add=(g,x,y,z,w,d,h,c,k='',ry=0,rx=0,rz=0)=>{
  let id=g+c+k
  if(!groups.has(id))groups.set(id,{g,material:mat(c,k),transforms:[],kind:k})
  tmp.position.set(x,z,y);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  groups.get(id).transforms.push(tmp.matrix.clone())
 }
 const box=(...args)=>add(0,...args),ball=(...args)=>add(1,...args),tube=(...args)=>add(2,...args)
 const shadow=(x,y,z,w,d)=>add(3,x,y,z,w,1,d,'#ffffff','shade',0,-Math.PI/2)
 const [stone,wood,dark]=finishes[m],ivory='#fff3db',floor='#dfcbb1',linen='#e9dfc9',sage='#809587',bronze='#986337'
 function light(x,y,z,power,distance){
  if(!night)return
  const l=new T.PointLight(0xffbb70,power,distance,1.65);l.position.set(x,z,y);scene.add(l)
 }
 function wall(x,y,z,w,d,h,c=stone,k='stone'){box(x+w/2,y+d/2,z+h/2,w,d,h,c,k)}
 function pot(x,y,z,r){
  tube(x,y,z+r*.53,r*1.35,r*1.35,r*1.06,bronze)
  for(let i=0;i<12;i++){
   let t=i*2.4
   ball(x+Math.cos(t)*r*.5,y+Math.sin(t)*r*.5,z+r*1.55,r*.33,r*.27,r*(1+rand()),i%2?'#61784b':'#3e6347','',-t,0,-.62)
  }
 }
 function pane(horizontal,pos,l,w,z,sill,entry=false){
  const put=(t,b,ww,height,c,k='',depth=.085)=>horizontal?box(t,pos,b,ww,depth,height,c,k):box(pos,t,b,depth,ww,height,c,k)
  let h=2.44-sill,t=z+sill+h/2
  if(entry){
   put(l+w/2,t,w,h,wood,'wood',.15)
   box(pos+.12,l+.87,z+1.12,.06,.045,.83,dark)
   return
  }
  let parts=w>2.5?3:2
  put(l+w/2,t,w,h,'#81b5be','glass',.014)
  for(let j=0;j<=parts;j++)put(l+j*w/parts,t,.058,h,dark)
  for(let a of [sill+.03,2.41])put(l+w/2,z+a,w,.062,dark)
 }
 function shell(up){
  const z=up?3.06:0,L=up?.85:0,R=12-L,D=up?6:7.5,door=m===1?3.4:2.6,H=cut?1.12:2.81
  function facade(front,pos,start,end,holes){
   let q=start
   const piece=(a,b,h,height)=>{if(height>.001&&b>a)front?wall(a,pos,z+h,b-a,.2,height):wall(pos,a,z+h,.2,b-a,height)}
   for(let [a,w,sill,entry] of holes){
    piece(q,a,0,H);piece(a,a+w,0,sill);piece(a,a+w,2.44,H-2.44)
    if(!cut)pane(front,pos+.1,a,w,z,sill,entry)
    q=a+w
   }
   piece(q,end,0,H)
  }
  wall(L,0,z,R-L,.2,H)
  facade(true,D-.2,L,R,up?[[1.72,1.6,0],[5,2,0],[8.68,1.6,0]]:[[.85,2.7,.45],[6-door/2,door,0],[8.45,2.7,.45]])
  facade(false,L,.2,D-.2,up?[[2.9,1.5,.9]]:[[1.25,1.45,1.04],[4.4,1.8,.65]])
  facade(false,R-.2,.2,D-.2,up?[[2.9,1.5,.9]]:[[1.2,1.3,1.04],[3.2,1.1,0,true],[5.2,1.35,.65]])
  if(!cut){
   const slats=(l,w)=>{for(let a=l+.046;a<l+w;a+=.105)box(a,D+.026,z+1.405,.093,.055,2.81,wood,'wood')}
   if(m===0){slats(3.92,1.08-(up?0:.3));slats(up?7:7.32,up?1.08:.76)}
   if(m===1&&up)for(let [l,w] of [[.85,.87],[3.32,1.68],[7,1.68],[10.28,.87]])slats(l,w)
   if(m===2){slats(L,.6);slats(R-.6,.6)}
   for(let j=1;j<6;j++){
    const left=up?1.72:.85,right=up?10.28:11.15
    for(let [a,b] of [[L,left],[right,R]])box((a+b)/2,D+.003,z+.47*j,b-a,.008,.012,'#aa9884')
   }
   for(let xx of [L+.4,R-.4]){
    box(xx,D+.09,z+2.18,.13,.14,.27,dark)
    if(night)box(xx,D+.1,z+2.03,.12,.14,.035,'#ffde90','glow')
    light(xx,D+.29,z+1.9,2,2.5)
   }
   for(let i of [1.32,5.9,10.43]){
    tube(i,D-.48,z+2.795,.37,.37,.03,night?'#ffeaca':ivory,'glow')
    light(i,D-1.6,z+2.35,13,6)
   }
  }
  const a=[4.15,3.98,4.32][m],b=a+2.1,r=b+1.8
  wall(a-.1,.2,z,.1,up?3.55:3.24,H,ivory)
  wall(b,.2,z,.1,3.24,H,ivory)
  wall(r-.1,.2,z,.1,up?3.55:2.8,H,ivory)
  wall(b+.1,2.9,z,.65,.1,H,ivory);wall(b+1.55,2.9,z,.15,.1,H,ivory)
  if(!cut){wall(b+.75,2.9,z,.8,.08,2.18,wood,'wood');wall(b+.75,2.9,z+2.18,.8,.1,.63,ivory)}
  box(b+.91,.75,z+.12,1.4,.85,.24,'#e7eeee');box(b+.4,2.4,z+.4,.47,.54,.8,ivory)
  ball(b+.42,1.56,z+.31,.63,.4,.57,'#ffffff')
  if(up)for(let l of [a-.1,r-.1]){
   wall(l,4.65,z,.1,1.15,H,ivory)
   if(!cut)wall(l,3.75,z+2.15,.1,.9,.66,ivory)
  }
  if(m===2&&!up)wall(10.3,2.92,0,.1,1.56,H,wood,'wood')
  for(let j=0;j<(up?13:16);j++)box(6,.25+j*.45,z+.003,up?9.9:11.6,.008,.002,'#b3a68f')
  if(!cut){
   for(let j=0;j<3;j++){
    const c=[2.5,6,9.5][j]
    for(let dir of [-1,1])for(let t=0;t<6;t++){
     const off=up?[.95,1.15,.95][j]:[1.46,door/2+.1,1.46][j]
     box(c+dir*(off-.03*t),D-.31+.027*(t%2),z+1.34,.039,.036,2.63,t%2?'#e1cfb4':'#f7efdc')
    }
   }
   for(let j=0;j<3;j++)for(let q of [L+.26,R-.26])box(q,.8+j*1.6,z+2.793,.08,.08,.03,ivory,'glow')
  }
 }
 function sofa(x,y,z,w,d){
  shadow(x,y,z+.012,w*1.45,d*1.65)
  box(x,y,z+.25,w,d,.38,sage)
  const wide=w>d
  box(x-(wide?0:w*.4),y-(wide?d*.4:0),z+.57,wide?w:.18,wide?.18:d,.59,sage)
  const count=wide?3:2
  for(let j=0;j<count;j++){
   let t=(j+.5)/count-.5
   box(x+(wide?w*t:.075),y+(wide?.075:d*t),z+.46,wide?w/count-.024:w-.19,wide?d-.19:d/count-.024,.16,linen)
   if(wide)ball(x+w*t,y-.16,z+.69,.55,.3,.44,j===1?bronze:ivory,'',0,-.15)
  }
 }
 function table(x,y,z){
  shadow(x,y,z+.012,3.1,2.5)
  box(x,y,z+.77,1.82,.9,.075,wood,'wood')
  for(let dx of [-.78,.78])for(let dy of [-.34,.34])box(x+dx,y+dy,z+.36,.055,.055,.72,dark)
  for(let dx of [-.59,0,.59])for(let s of [-1,1]){
   let t=y+s*.69
   box(x+dx,t,z+.45,.45,.43,.09,wood,'wood')
   box(x+dx,t+s*.2,z+.68,.45,.045,.43,wood,'wood')
   for(let j of [-.16,.16])for(let k of [-.15,.15])box(x+dx+j,t+k,z+.22,.035,.035,.44,dark)
  }
  pot(x,y,z+.81,.12)
 }
 let a=[4.15,3.98,4.32][m]
 if(!top){
  box(6,3.75,-.16,12,7.5,.32,floor,'stone')
  shell(false)
  const sx=m===1?.65:7.55,dx=m===1?8.62:1.58,kl=m===1?a+3.97:.24
  table(dx+.91,5.81,0)
  box(sx+1.68,5.83,.009,3.35,2.52,.012,'#b59d7b','stone')
  sofa(sx+1.5,5,0,3,.8);sofa(sx+.4,6.25,0,.8,1.4)
  box(sx+1.96,6.18,.34,1.35,.67,.1,wood,'wood')
  box(sx+1.96,6.18,.17,.98,.44,.34,dark)
  pot(sx+2.28,6.17,.39,.105)
  box(sx+3.64,6.19,.25,.36,1.48,.5,wood,'wood')
  box(sx+3.64,6.19,1.08,.065,1.37,.78,'#18262a')
  let width=m===1?11.74-kl:a-.4
  for(let i=0;i<6;i++)wall(kl+width*i/6,.24,0,width/6-.014,.61,.89,wood,'wood')
  wall(kl,.24,.89,width,.64,.06,ivory)
  wall(kl,.85,0,.61,1.88,.92,wood,'wood')
  for(let i=0;i<6;i++)box(kl+width*(i+.5)/6,.869,.78,.26,.028,.024,dark)
  for(let j of [2.2,2.52])for(let q of [.44,.63])tube(kl+j,q,.98,.15,.15,.018,'#555455')
  tube(kl+1.26,.32,1.12,.038,.038,.36,dark)
  box(kl+1.26,.44,1.29,.032,.24,.036,dark)
  const island=kl+(m===2?.61:1.46),iy=m===2?2.13:2.27
  box(island+.94,iy+.35,.93,2.03,.82,.078,ivory)
  pot(island+.38,iy+.35,.98,.136)
  for(let i of [.66,1.5]){
   tube(island+i,iy+.98,.64,.41,.41,.095,wood,'wood')
   for(let t of [0,2.1,4.2])tube(island+i+.12*Math.cos(t),iy+.98+.12*Math.sin(t),.3,.039,.039,.6,dark)
  }
  wall(kl+2.05,.34,.95,.62,.4,.02,dark)
  wall(kl+.85,.29,.95,.82,.48,.02,'#7f9093')
  wall(kl+(m===2?.61:1.46),m===2?2.13:2.27,0,m===2?1.96:1.86,.68,.9,stone)
  if(!cut){
   for(let i=0;i<6;i++)wall(kl+width*i/6,.23,1.54,width/6-.015,.42,.96,ivory)
   for(let i=0;i<3;i++){
    let j=dx+.3+i*.6
    tube(j,5.81,2.27,.018,.018,1.07,dark)
    tube(j,5.81,1.77,.34,.34,.18,bronze)
    tube(j,5.81,1.67,.31,.31,.03,'#ffdea3','glow')
   }
   light(dx+.9,5.81,1.55,3,3)
  }
  wall(m===1?.27:a+4.02,.27,0,2.4,.62,cut?1:2.47,wood,'wood')
  pot(4.16,6.99,0,.31)
 }
 if(!bottom){
  const slab=(x,y,w,d)=>wall(x,y,2.81,w,d,.25,'#efe7d8')
  slab(-.25,0,a+.25,8);slab(a+2.1,0,12.25-a-2.1,8)
  slab(a,0,2.1,.2);slab(a,3.44,2.1,4.56)
  shell(true)
  for(let side of [0,1]){
   const l=side?a+3.9:1.05,r=side?10.95:a-.1,mid=(l+r)/2,master=side===(m===1?1:0),w=master?1.6:1.15
   shadow(mid,1.3,3.07,w*1.6,3.4)
   box(mid,1.3,3.3,w,2.05,.46,wood,'wood')
   box(mid,1.67,3.084,w+.93,2.83,.038,'#b6ad98','stone')
   if(!cut){
    for(let j=-1;j<2;j++){
     box(mid+j*.49,.229,4.92,.449,.038,.638,wood)
     box(mid+j*.49,.253,4.92,.4,.019,.59,ivory)
     ball(mid+j*.49,.265,4.9,.26,.012,.26,j===1?bronze:sage)
    }
    for(let i of [-1,1]){
     tube(mid+i*(w/2+.235),.52,5.55,.016,.016,.61,dark)
     ball(mid+i*(w/2+.235),.52,5.18,.21,.21,.28,'#ffdea4','glow')
    }
   }
   box(mid,.27,3.55,w+.21,.13,.98,wood,'wood')
   box(mid,1.35,3.63,w+.02,2,.22,linen)
   box(mid,1.63,3.75,w+.04,1.41,.12,master?sage:'#8faeb8')
   for(let i of [-1,1])ball(mid+w*.24*i,.56,3.81,w*.48,.44,.26,ivory)
   wall(side?r-.59:l+.03,4.46,3.06,.56,1.31,cut?.95:2.32,wood,'wood')
   if(!master){wall(l<2?l+.03:r-.56,2.47,3.06,.53,1.02,.78,wood);box(l<2?l+.82:r-.81,2.99,3.32,.42,.43,.52,sage)}
   else{tube(l+.29,.61,3.36,.42,.42,.6,bronze);ball(l+.29,.61,3.83,.26,.26,.34,'#ffe1ad','glow');light(l+.29,.61,3.95,2,2)}
  }
  sofa(m===1?a+.37:a+3.47,5.23,3.06,.66,1.03)
  sofa(m===2?8.1:3.76,7.38,3.06,1.8,.76)
  table(m===2?4.13:7.73,7,3.06)
  for(let i of [0,1]){
   pot(i?11.54:.46,7.36,3.06,.35)
   pot(i?11.54:.46,5.36,3.06,.24)
  }
  function guard(x,y,w,d){
   const count=Math.ceil((w+d)/(m===1?1.5:.125))
   for(let j=0;j<=count;j++)box(x+j*w/count,y+j*d/count,3.6,.027,.028,1.08,dark)
   for(let z of [3.11,4.135])box(x+w/2,y+d/2,z,w+.055,d+.055,.05,dark)
   if(m===1)box(x+w/2,y+d/2,3.62,w+.018,d+.018,1,'#9bcede','glass')
  }
  guard(-.25,8,12.5,0)
  for(let j of [-.25,12.25]){guard(j,0,0,8);guard(j<0?j:11.15,0,1.1,0)}
  if(m===2)for(let j=0;j<13;j++)box(12.22,.2+j*.18,4.245,.1,.085,2.33,wood,'wood')
  if(!cut){
   box(6,3,5.995,10.3,6,.25,ivory)
   for(let j of [.94,11.06])box(j,3,6.345,.18,6,.45,stone)
   for(let j of [.09,5.91])box(6,j,6.345,10.3,.18,.45,stone)
   if(m===1)box(6,6.375,5.8,10.3,.75,.14,dark)
   if(night)for(let [z,d,w] of [[2.805,7.96,12.45],[5.865,5.97,10.24]])box(6,d,z,w,.045,.04,'#ffdc96','glow')
  }
 }
 for(let i=0;i<9;i++){
  if(!bottom||i<7)box(a+.5,3.44-(i+.5)*.28,(i+1)*.17-.08,1,.28,.16,wood,'wood')
  if(!bottom)box(a+1.6,1.2+(i+.5)*.28,1.53+(i+1)*.17-.08,1,.28,.16,wood,'wood')
 }
 if(!cut){
  for(let j=0;j<9;j++)tube(a+1.04,1.2+j*.28,2.15+j*.17,.032,.032,.92,dark)
  box(a+1.04,2.32,3.29,.066,2.7,.066,wood,'wood',0,-.546)
  box(a+1.04,2.32,1.31,.064,2.7,.064,wood,'wood',0,.546)
 }
 if(!bottom)box(a+1.05,.7,1.44,2.1,1,.18,wood,'wood')
 if(!cut){
  const {hard,walk}=geometry(p),[ox,oy]=origin,ground=y=>-.15-(y-hy)*.55/32
  const site=(x,y,z,w,d,h,c,k='',ry=0)=>box(x-ox,y-oy,z,w,d,h,c,k,ry)
  // Gentle fall from AB to CD. Keep the pool water horizontal.
  box(25-ox,16-oy,ground(16)-.09,210,210,.18,'#8baa51','grass',0,Math.atan(.55/32))
  for(let [x,y,w,d] of walk)box(x-ox,y-oy,ground(y)+.026,w,d,.055,'#cebd9e','stone',0,Math.atan(.55/32))
  const water=ground(py)+.094
  site(px,py,water-.135,10,6,.27,'#eddbbd','stone')
  // The reflection is rendered from a camera mirrored in the pool surface.
  const level=water+.024
  const target=new T.WebGLRenderTarget(768,432)
  const material=new T.ShaderMaterial({
   uniforms:{reflection:{value:target.texture},ripples:{value:texture('water')},darkness:{value:night?1:0}},
   vertexShader:`varying vec4 screen; varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;screen=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=screen;}`,
   fragmentShader:`varying vec4 screen;varying vec3 world;
   uniform sampler2D reflection;uniform sampler2D ripples;uniform float darkness;
   void main(){
    vec2 uv=screen.xy/screen.w*.5+.5;
    float noise=texture2D(ripples,world.xz*.17).r;
    vec2 wave=vec2(.007*sin(world.z*32.+noise*9.),.022*(noise-.72)+.003*cos(world.x*18.+world.z*25.));
    vec3 mirrored=texture2D(reflection,vec2(1.-uv.x,uv.y)+wave).rgb;
    float f=pow(1.-clamp(normalize(cameraPosition-world).y,0.,1.),3.);
    vec3 base=mix(vec3(.015,.43,.48),vec3(.003,.072,.10),darkness)*(.33+.86*noise);
    vec3 shine=vec3(.035,.46,.39)*darkness*exp(-5.*length(vec2(abs((uv.x-.5)*1.6)-.28,uv.y-.1)));
    gl_FragColor=vec4(shine+mix(base,mirrored,.16+f*.66),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
  })
  const surface=new T.Mesh(new T.PlaneGeometry(8,4),material)
  surface.rotation.x=-Math.PI/2;surface.position.set(px-ox,level,py-oy)
  scene.add(surface);mirror={level,target,surface}
  for(let j of [-1,1]){
   site(px,py+2.1*j,water+.056,8.4,.2,.11,ivory)
   site(px+4.1*j,py,water+.056,.2,4.2,.11,ivory)
  }
  for(let j of [-.68,.68]){
   site(px-4.54,py+j*1.85,water+.18,.72,1.83,.13,wood)
   site(px-4.54,py+j*1.85,water+.29,.65,1.8,.11,linen)
  }
  site(cx,cy,ground(cy)+.035,6,5.5,.08,'#b6b5aa','stone')
  site((cx+3+gate(6.35))/2,6.35,ground(6.35)+.051,gate(6.35)-cx-2,3.5,.12,'#baae99','stone')
  for(let dy of [-1.34,1.34]){
   const xx=cx-ox,yy=cy-oy+dy,zz=ground(cy)+.08,paint=dy>0?'#344344':'#dadfdc'
   box(xx,yy,zz+.62,4.52,1.83,.75,paint)
   box(xx-.14,yy,zz+1.14,2.72,1.68,.55,'#1c323b')
   box(xx-.14,yy,zz+1.43,2.65,1.68,.09,paint)
   for(let j of [-1,1])for(let f of [-1,1])tube(xx+j*1.41,yy+f*.9,zz+.34,.68,.68,.22,'#202223','',0,Math.PI/2)
  }
  const gz=ground(gy)+.13
  site(gx,gy,gz,4,4,.23,wood,'wood')
  for(let j of [-1,1])for(let f of [-1,1])site(gx+j*1.8,gy+f*1.8,gz+1.4,.15,.15,2.8,wood,'wood')
  for(let j=0;j<19;j++)site(gx-1.94+j*.215,gy,gz+2.86,.108,4,.2,wood,'wood')
  for(let j of [-1.8,1.8])site(gx,gy+j,gz+2.65,4,.16,.22,dark)
  table(gx-ox,gy-oy,gz+.12);light(gx-ox,gy-oy,gz+2.3,15,5)
  function fence(x,y,X,Y){
   const length=Math.hypot(X-x,Y-y),n=Math.ceil(length/2.5),angle=-Math.atan2(Y-y,X-x)
   for(let j=0;j<n;j++){
    const u=x+(X-x)*(j+.5)/n,v=y+(Y-y)*(j+.5)/n
    site(u,v,ground(v)+.47,length/n+.015,.16,1.08,'#c6ba9e','stone',angle)
    site(u,v,ground(v)+1.03,length/n+.02,.21,.08,dark,'',angle)
   }
  }
  land.forEach(([x,y],j)=>{
   if(j===1){fence(x,y,gate(4.6),4.6);fence(gate(8.1),8.1,...land[2])}
   else fence(x,y,...land[(j+1)%4])
  })
  for(let z of [4.6,8.1])site(gate(z),z,ground(z)+.98,.44,.44,2.05,stone)
  site(gate(16)+2.45,16,ground(16)+.049,4.6,33,.08,'#999a8e','stone',Math.atan(.2855))
  const trees=[]
  function tree(x,y,r,beyond=false){
   let zone=[x,y,2*r+.35,2*r+.35]
   if(!beyond&&(Math.min(...margins(zone))<0||hard.some(t=>overlap(zone,t))||trees.some(t=>overlap(zone,t))||overlap(zone,[hx,hy+.25,12.5,8])||Math.abs(x-hx)<4.2&&y>hy))return
   if(!beyond)trees.push(zone)
   const xx=x-ox,yy=y-oy,z=ground(y),height=r*(1.9+rand()*.78)
   tube(xx,yy,z+height*.48,.17,.18,height,'#654735')
   if(!beyond)shadow(xx,yy,z+.055,r*3.1,r*2.7)
   let colors=['#487339','#749240','#678443','#3d643b','#8ca348'],c=colors[Math.floor(rand()*5)]
   for(let i=0;i<(beyond?11:32);i++){
    let t=i*2.4,R=r*Math.sqrt(rand())*.85
    add(3,xx+R*Math.cos(t),yy+R*Math.sin(t),z+height+r*(rand()*1.55-.6),r*1.27,1,r*1.28,c,'leaf',t,rand()*2.9,rand()*2)
   }
  }
  if(m===2)for(let j=2;j<31;j+=2.45)tree(25,j,.99)
  for(let j=2;j<32;j+=3.4)for(let i=2;i<51;i+=3.6)tree(i+.38*Math.sin(j+i),j+.33*Math.cos(i),1.02+.36*Math.abs(Math.sin(j*i)))
  for(let i=0;i<104;i++)tree(25+34*Math.cos(i*2.4),16+26*Math.sin(i*2.4),1.9+rand()*1.8,true)
  for(let j of [-1,1])for(let i=0;i<7;i++){
   let x=px+j*5.45,y=py-2.65+i*.88
   if(hard.some(t=>overlap([x,y,.66,.66],t)))continue
   for(let l=0;l<9;l++)ball(x-ox+rand()*.5-.25,y-oy+rand()*.45,ground(y)+.26,.15,.15,rand()*.71+.31,l%3?'#718e39':'#b0a65e','',0,rand()-.5,rand()-.5)
  }
  for(let j of [-1,1]){
   light(px-ox+j*2,py-oy,water+.38,3.5,4)
   for(let i of [-2.7,2.7]){
    const x=px-ox+j*4.86,y=py-oy+i
    box(x,y,water+.28,.08,.08,.56,dark)
    box(x,y,water+.58,.09,.09,.08,night?'#ffe6b4':ivory,'glow')
    light(x,y,water+.73,2,2.7)
   }
  }
 }
 for(const {g,material,transforms,kind} of groups.values()){
  const mesh=new T.InstancedMesh(geos[g],material,transforms.length)
  transforms.forEach((t,i)=>mesh.setMatrixAt(i,t))
  mesh.castShadow=!['glass','water','shade','glow'].includes(kind)
  mesh.receiveShadow=kind!=='glow'
  scene.add(mesh)
 }
 const sky=night?'#263751':'#9ec9e6',horizon=night?'#675a62':'#fff4d7'
 scene.background=new T.Color(cut?'#e7e7de':sky)
 if(!cut){
  scene.fog=new T.FogExp2(night?'#27364d':'#c6d9d9',night?.014:.007)
  const dome=new T.Mesh(new T.SphereGeometry(130,48,32),new T.ShaderMaterial({
   side:T.BackSide,uniforms:{top:{value:new T.Color(sky)},bottom:{value:new T.Color(horizon)}},
   vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 top,bottom;varying vec3 p;void main(){float v=clamp(normalize(p).y*2.,0.,1.);gl_FragColor=vec4(mix(bottom,top,pow(v,.52)),1.);\n#include <colorspace_fragment>\n}'
  }))
  scene.add(dome)
 }
 scene.add(new T.HemisphereLight(night?0x9ac1ff:0xfffaff,night?0x645064:0xe9c9ad,night?.46:1.88))
 const sun=new T.DirectionalLight(night?0xa4c5ff:0xffe6bc,night?.45:2.55)
 sun.target.position.set(6,0,cut?4:8)
 sun.position.set(22,20,20)
 sun.castShadow=true
 let span=cut?9:23
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:78})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.027
 scene.add(sun,sun.target)
 renderer.toneMappingExposure=night?1.13:1.09
 renderer.shadowMap.needsUpdate=true
}
function reset(){
 const [[hx,hy],[px,py]]=plans[mode],ox=hx-6,oy=hy-3.75,m=mode
 const sx=m===1?2:9.1
 const list=[
 [[8.9,1.74,py-oy+5.25],[6,2.38,7],57],
 [[25-ox+9,37,16-oy+36],[25-ox,0,16-oy],48],
 [[m===1?15.83:18.4,m===1?1.86:1.6,4.12],[11.3,2.38,3.8],m===1?96:74],
 [[6,1.63,28-oy],[6,2.04,7],43],
 [[5.79,4.66,6.21],[px-ox,-.04,py-oy+2.6],74],
 [[m===1?1.7:m===2?9.72:10.47,1.55,4.24],[m===1?5.06:6.93,1.03,7.82],76],
 [m===1?[9.05,1.59,5.01]:[4.04,1.56,5.41],m===1?[10.05,1.11,1.37]:[1.99,1.03,1.21],68],
 [m===1?[8.83,4.5,5.11]:[3.32,4.5,5.16],m===1?[9.54,3.94,1.04]:[2.45,3.94,1.04],72],
 [[8,16,10],[6,.2,3.75],36],
 [[8,19,10.4],[6,3.2,4],37]
 ]
 const [from,to,fov]=list[index]
 orbit=index<4||index>=8
 eye=new T.Vector3(...from);aim=new T.Vector3(...to)
 const diff=orbit?eye.clone().sub(aim):aim.clone().sub(eye)
 scale=diff.length();yaw=Math.atan2(diff.x,diff.z);pitch=Math.asin(diff.y/scale)
 cam.userData.base=fov;cam.userData.factor=1
 paint()
}
function paint(){
 if(!scene||frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  let w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  let ratio=Math.min(2,Math.max(1,1500/w))
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
  cam.aspect=w/h
  cam.fov=Math.min(105,cam.userData.base*cam.userData.factor*(cam.aspect<1.3?1.32:1))
  cam.updateProjectionMatrix()
  let delta=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(scale)
  cam.position.copy(orbit?aim.clone().add(delta):eye);cam.lookAt(orbit?aim:eye.clone().add(delta))
  if(mirror&&cam.position.y>mirror.level&&index<7){
   const {level,target,surface}=mirror,rc=cam.clone()
   let look=cam.getWorldDirection(new T.Vector3())
   rc.position.y=2*level-cam.position.y;look.y*=-1
   rc.up.set(0,-1,0);rc.lookAt(rc.position.clone().add(look));rc.updateMatrixWorld()
   // Use an oblique near plane to exclude objects below the water.
   const pl=new T.Plane(new T.Vector3(0,1,0),-level).applyMatrix4(rc.matrixWorldInverse)
   const clip=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant)
   const q=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(rc.projectionMatrixInverse)
   clip.multiplyScalar(2/clip.dot(q))
   const e=rc.projectionMatrix.elements;e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
   surface.visible=false;renderer.setRenderTarget(target);renderer.render(scene,rc);renderer.setRenderTarget(null);surface.visible=true
  }
  renderer.render(scene,cam)
  host.dataset.rendered=current
 })
}
function update(force=false){
 ui()
 if(broken){$('#sLight').hidden=index!==0;$('#sReset').hidden=true;host.innerHTML='<img src="'+file()+'" alt="نمای ثابت">';return}
 if(!ready)return
 let id=JSON.stringify([mode,plans[mode],index,night])
 if(id===current&&!force)return
 const keep=current&&JSON.parse(current)[2]===index&&JSON.parse(current)[0]===mode&&JSON.parse(current)[3]!==night
 const rebuild=!current||JSON.stringify([mode,plans[mode],index>7?index:0,night])!==JSON.stringify(JSON.parse(current).map((v,i)=>i===2&&v<8?0:v))
 current=id
 if(rebuild)build()
 if(keep)paint();else reset()
}
let timer
window.syncStudio=()=>{clearTimeout(timer);timer=setTimeout(()=>update(),120)}
function init(){
 try{
  T=window.THREE
  renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.ACESFilmicToneMapping
  cam=new T.PerspectiveCamera(54,1,.04,200)
  host.replaceChildren(renderer.domElement)
  ready=true;update()
 }catch(err){console.error(err);broken=true;ready=false;update()}
}
function zoom(f){
 if(!cam)return
 if(orbit)scale=Math.max(1,Math.min(88,scale*f))
 else cam.userData.factor=Math.min(1.38,Math.max(.45,cam.userData.factor*f))
 paint()
}
const points=new Map()
function spacing(){let [p,q]=points.values();return Math.hypot(p[0]-q[0],p[1]-q[1])}
host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])}
host.onlostpointercapture=e=>points.delete(e.pointerId)
host.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p||!ready)return
 const dist=points.size===2?spacing():0
 points.set(e.pointerId,[e.clientX,e.clientY])
 if(dist>0){zoom(dist/Math.max(1,spacing()));return}
 yaw-=(e.clientX-p[0])*.008
 pitch=Math.max(orbit?.022:-1.45,Math.min(1.55,pitch+(e.clientY-p[1])*.006))
 paint()
}
host.onwheel=e=>{if(!ready)return;e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.1))}
$('#sFull').onclick=()=>document.fullscreenElement?document.exitFullscreen():host.requestFullscreen()
$('#sReset').onclick=()=>ready&&reset()
$('#sSave').onclick=()=>{
 if(!ready){window.open(file(),'_blank','noopener');return}
 renderer.domElement.toBlob(b=>download(b,'villa-'+'ABC'[mode]+'-'+ids[index]+(night?'-night':'')+'.jpg'),'image/jpeg',.95)
}
$('#sLight').onclick=()=>{night=!night;update()}
document.querySelectorAll('#cameras button').forEach((el,i)=>el.onclick=()=>{index=i;update(true)})
new ResizeObserver(()=>paint()).observe(host)
ui()
const lazy=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 lazy.disconnect()
 const script=document.createElement('script')
 script.src='vendor/three.min.js';script.onload=init;script.onerror=()=>{broken=true;update()}
 document.head.append(script)
},{rootMargin:'500px'})
lazy.observe(host)
})()
