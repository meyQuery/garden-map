(() => {
  'use strict';
  const canvas = document.getElementById('model');
  const guide = document.getElementById('guide');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  } catch {
    canvas.hidden = true;
    canvas.style.display = 'none';
    for (const controls of document.querySelectorAll('.controls')) controls.style.display='none';
    guide.textContent = 'نمای سه‌بعدی به مرورگری با پشتیبانی WebGL نیاز دارد.';
    return;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const sun = new THREE.DirectionalLight(0xfff8ec, 2.15);
  sun.position.set(13, 22, 16);
  sun.target.position.set(5, 0, 4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-13, right:13, bottom:-13, top:13, near:1, far:55});
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00015;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xf7fbff, 0xf0f0e5, 1.94));

  const materials = new Map();
  const cube = new THREE.BoxGeometry();
  const plaster = 0xfffcf1, slab = 0xe7e6dc, base = 0xbfc6bf, roof = 0x587976;
  const metal = 0x365353, glass = 0x91b6bd, stair = 0xdad7ca;
  let layer;
  function mesh(geometry, color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({color}));
    const m = new THREE.Mesh(geometry, materials.get(color));
    m.castShadow = m.receiveShadow = true;
    layer.add(m);
    return m;
  }
  // Coordinates follow the printed plan: x to the right, z towards the garden.
  // Elevations are measured from the ground in metres.
  function block(x, z, y, width, depth, height, color) {
    const m = mesh(cube, color);
    m.scale.set(width, height, depth);
    m.position.set(x + width/2, y + height/2, z + depth/2);
    return m;
  }
  function rail(x,z,y, X,Z,Y=y) {
    const dx=X-x, dz=Z-z, dy=Y-y;
    const count=Math.ceil(Math.hypot(dx,dz)/0.88);
    for(let i=0; i<=count; i++){
      const t=i/count;
      block(x+dx*t-0.024,z+dz*t-0.024,y+dy*t,0.048,0.048,1.02,metal);
    }
    const direction = new THREE.Vector3(dx,dy,dz);
    for (const h of [0.48,1.02]) {
      const bar=mesh(cube,metal);
      bar.scale.set(direction.length()+0.045,0.045,0.045);
      bar.position.set((x+X)/2,(y+Y)/2+h,(z+Z)/2);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),direction.clone().normalize());
    }
  }
  const [site,garage,lower,upper,roofGroup,stairs,terrain,frameBase,posts,beams,cars,exit,retaining]=Array.from({length:13},()=>new THREE.Group())
  scene.add(site,garage,lower,upper,roofGroup,stairs,terrain,frameBase,posts,beams,cars,exit,retaining)
  const cutCaps=new THREE.Group()
  scene.add(cutCaps)
  const timber=0xc19668,sage=0x8eb4a3
  for(const up of [false,true]){
    layer=up?upper:lower
    const y=up?4.36:1.3,edge=up?.85:0,depth=up?loft.depth:7.5
    const rightDepth=up?loft.bedDepth:depth
    if(up){
      for(const [x,z,w,h] of upperSlab)block(x,z,y-.22,w,h,.22,slab)
      for(let j=1;j<balconyEdge.length;j++)rail(...balconyEdge[j-1],y,...balconyEdge[j])
    }else{
      block(-1.4,0,y-.22,14.8,9.3,.22,slab)
      rail(-1.4,.04,y,-1.4,9.3);rail(-1.4,9.3,y,13.4,9.3)
      rail(13.4,0,y,13.4,7.65);rail(13.4,9.15,y,13.4,9.3)
      for(const x of [-1.4,12])rail(x,.04,y,x+1.4,.04)
    }
    const wall=(x,z,w,h)=>{
      block(x,z,y,w,h,2.84,plaster)
      if(up){
        layer=cutCaps
        block(x,z,y+2.84,w,h,.008,0x42605b)
        layer=upper
      }
    }
    wall(edge,0,12-2*edge,.2)
    function facade(fixed,start,end,holes,side=false){
      function piece(s,w,h,t,c){
        if(w<=0||t<=0)return
        if(side)block(fixed,s,y+h,.2,w,t,c)
        else block(s,fixed,y+h,w,.2,t,c)
      }
      for(const [a,w,sill,door] of holes){
        piece(start,a-start,0,2.84,plaster)
        piece(a,w,0,sill,plaster)
        piece(a,w,sill,2.4-sill,door?timber:glass)
        piece(a,w,2.4,.44,plaster)
        for(const v of [a,a+w-.06,...(w>1.3?[a+w/2]:[])])
          piece(v,.06,sill,2.4-sill,metal)
        start=a+w
      }
      piece(start,end-start,0,2.84,plaster)
    }
    if(up){
      layer=cutCaps
      for(const [left,top,width,run] of [[edge,.2,.2,depth-.4],[11.8-edge,.2,.2,rightDepth-.4],
        [edge,depth-.2,loft.split-edge,.2],[loft.split,rightDepth-.2,12-edge-loft.split,.2]])
        block(left,top,y+2.84,width,run,.008,0x42605b)
      for(const [x,z,w,h] of [loft.front,loft.rear,loft.zone])
        block(x,z,y,w,h,.006,0xe5d4bd)
      layer=upper
      for(const [, [l,t,w,h]] of decks)
        block(l,t,y,w,h,.006,0xe1c69e)
    }
    const holes=openings[+up]
    if(up){
      facade(depth-.2,edge,loft.split,holes.front.filter(([x])=>x<loft.split))
      facade(rightDepth-.2,loft.split,12-edge,holes.front.filter(([x])=>x>=loft.split))
    }else facade(depth-.2,edge,12-edge,holes.front)
    facade(edge,.2,depth-.2,holes.left,true)
    facade(11.8-edge,.2,rightDepth-.2,holes.right,true)
    wall(3.75,.2,.1,3.24);wall(5.95,.2,.5,up?2.8:3.24);if(!up)wall(8.05,.2,.1,2.8)
    wall(6.45,2.9,.65,.1);wall(7.9,2.9,.15,.1)
    block(6.5,2.15,y,.42,.55,.81,plaster)
    block(6.48,1.31,y,.55,.45,.44,plaster)
    block(6.49,.26,y,1.52,.88,up?.09:1.75,up?glass:timber)
    if(up){
      rail(5.95,3,4.36,5.95,3.44)
      for(const part of loft.partition)wall(...part)
      const f=loft.furniture
      function piece([x,z,w,d],h,color,base=0){block(x,z,y+base,w,d,h,color)}
      for(const bed of [f.mainBed,f.singleBed]){
        const [x,z,w]=bed
        piece(bed,.52,sage)
        if(bed===f.mainBed)block(x+w-.44,z+.1,y+.52,.38,bed[3]-.2,.11,plaster)
        else block(x+.1,z+.06,y+.52,w-.2,.38,.11,plaster)
      }
      for(const closet of [f.mainCloset,f.closet]){
        const [x,z,w,d]=closet
        piece(closet,2,timber)
        for(let i=0;i<2;i++){
          if(w>d)block(x+i*w/2,z-.015,y+.04,w/2-.012,.02,1.93,0xe3c8a9)
          else block(x+w-.005,z+i*d/2,y+.04,.02,d/2-.012,1.93,0xe3c8a9)
        }
      }
      for(const top of [f.counter,f.returnTop]){
        piece(top,.86,timber);piece(top,.04,0xe7d9bd,.86)
      }
      piece(f.fridge,1.82,0xa3b4b1);piece(loft.sink,.02,glass,.9)
      piece(loft.hob,.02,metal,.9)
      for(const x of [3.33,3.55])for(const z of [1.49,1.79])
        mesh(new THREE.CylinderGeometry(.075,.075,.015,16),base).position.set(x,y+.93,z)
      block(1.66,.25,y+.91,.055,.055,.29,metal)
      block(1.66,.25,y+1.17,.055,.21,.041,metal)
      piece(f.table,.055,timber,.685)
      block(f.table[0]+.29,f.table[1]+.28,y,.1,.1,.685,metal)
      for(const chair of [f.chair1,f.chair2]){
        const [x,z,w,d]=chair
        piece(chair,.09,sage,.36)
        block(x+(chair===f.chair1?0:w-.06),z,y+.44,.06,d,.4,sage)
        for(const a of [x+.04,x+w-.08])for(const b of [z+.035,z+d-.075])block(a,b,y,.04,.04,.36,metal)
      }
      piece([1.67,4.35,2.68,1.98],.012,0xc6d6c9)
      for(const seat of [f.couch]){
        const [x,z,w,d]=seat
        piece(seat,.41,sage)
        block(x,z,y+.41,w,.14,.38,sage)
        for(const xx of [x,x+w-.1])block(xx,z,y+.41,.1,d,.18,sage)
        for(const xx of [x+.11,x+w/2+.01])block(xx,z+.15,y+.41,w/2-.12,d-.16,.075,0xd7e6d9)
      }
    }else{
      block(.43,.24,y,3.25,.61,.9,timber);block(.43,.85,y,.61,1.88,.9,timber)
      block(kitchenSink[0],kitchenSink[1],y+.9,kitchenSink[2],kitchenSink[3],.02,glass)
      block(2.48,.34,y+.9,.62,.4,.02,metal)
      block(1.68,2.27,y,1.7,.68,.9,timber);block(1.58,5.36,y,1.82,.9,.75,timber)
      for(const x of [1.69,2.27,2.85])for(const z of [4.96,6.29])block(x,z,y,.43,.37,.45,sage)
      block(7.05,5.33,y,2.85,.72,.55,sage);block(7.05,6.15,y,.8,.85,.55,sage)
      block(8.33,6.24,y,1.35,.67,.42,timber)
      block(10.51,5.65,y,.36,1.34,.57,timber)
      block(10.97,1.07,y,.72,1.55,.48,sage)
      block(8.27,.27,y,2.4,.62,2,timber)
      for(let i=0;i<7;i++)block(13.4+i*.3,7.65,0,.3,1.5,1.3*(7-i)/8,stair)
      for(const z of [7.65,9.15])rail(13.4,z,1.3,15.5,z,.16)
    }
  }
  layer=stairs
  block(flight.x,.2,2.66,2.1,1,.17,stair)
  for(let i=0;i<8;i++){
    block(flight.x,3.16-i*.28,1.3+i*.17,1,.28,.17,stair)
    block(4.95,1.2+i*.28,2.83+i*.17,1,.28,.17,stair)
  }
  rail(4.9,3.44,1.3,4.9,1.2,2.83);rail(4.9,1.2,2.83,4.9,3.44,4.36);layer=upper;rail(3.86,3.43,4.36,4.91,3.43)
  layer=roofGroup
  // Inaccessible strips of the lower roof beyond the shortened balcony returns.
  for(const x of [0,11.15]){
    block(x,0,4.14,.85,deckStart,.20,slab)
    block(x,0,4.34,.85,deckStart,.012,0x829e9d)
  }
  block(.62,0,7.2,10.76,loft.bedDepth+.36,.22,slab)
  const gable=new THREE.Shape()
  gable.moveTo(.62,0);gable.lineTo(11.38,0);gable.lineTo(6,1.28);gable.closePath()
  mesh(new THREE.ExtrudeGeometry(gable,{depth:loft.bedDepth+.36,bevelEnabled:false}),plaster).position.y=7.42
  for(const sign of [-1,1]){
    const panel=mesh(cube,roof)
    panel.position.set(6+sign*2.7,8.12,(loft.bedDepth+.44)/2)
    panel.scale.set(5.65,.14,loft.bedDepth+.44)
    panel.rotation.z=-sign*Math.atan(1.28/5.38)
  }
  layer=frameBase
  block(0,0,-1.89,12,7.5,.4,0x829e9d)
  for(const [x,z,a,b] of grids)block(x-.19,z-.19,-1.49,a-x+.38,b-z+.38,.04,metal)
  layer=posts
  for(const {x,z} of columns)block(x-.2,z-.2,-1.45,.4,.4,5.59,0xb4784b)
  layer=beams
  for(const z of axesZ)block(0,z-.2,.9,12,.4,.18,base)
  for(const x of axesX)block(x-.2,0,.9,.4,7.5,.18,base)
  layer=garage
  block(0,0,-1.45,13.4,7.5,.15,base)
  for(const z of bays)for(const edge of [z-1.325,z+1.325])block(6.55,edge,-1.299,5,.045,.009,plaster)
  layer=retaining
  block(0,0,-1.3,.16,7.5,1.3,base)
  block(0,0,-1.3,24.4,.15,1.31,base)
  block(0,7.35,-1.3,exitX,.15,1.31,base)
  block(exitX+exitW,7.35,-1.3,24.4-exitX-exitW,.15,1.31,base)
  for(const x of [exitX-.14,exitX+exitW])block(x,7.5,-1.3,.14,3.9,1.31,base)
  layer=exit
  block(exitX,7.35,-1.45,exitW,1.95,.15,stair)
  for(let i=0;i<7;i++)block(exitX,9.3+i*.3,-1.45,exitW,.3,.15+1.3*(i+1)/8,stair)
  for(const x of [exitX-.06,exitX+exitW+.06])rail(x,9.3,0,x,11.4)
  for(const [x,z,w,d] of walkPads)block(x,z,.001,w,d,.012,0xe3c699)
  for(const z of [.08,7.42])rail(13.45,z,.02,24.36,z)
  for(const x of [13.22,24.47])block(x,.15,level(x),.12,7.2,.015,metal)
  const parkingPosts=new THREE.Group()
  scene.add(parkingPosts);layer=parkingPosts
  for(const {x,z} of columns)block(x-.2,z-.2,-1.3,.4,.4,2.2,0xb4784b)
  const vehicles=bays.map((z,i)=>{
    const car=new THREE.Group()
    cars.add(car);layer=car
    const paint=i?0xe6a66f:0x87b6bd
    block(-3.65,-.92,.24,carL,carW,.62,paint)
    block(-2.62,-.83,.86,2.83,1.66,.58,metal)
    block(-2.4,-.84,1.44,2.43,1.68,.06,paint)
    for(const x of [-2.8,0])for(const a of [-1,1]){
      const wheel=mesh(new THREE.CylinderGeometry(.31,.31,.2,20),0x293939)
      wheel.rotation.x=Math.PI/2;wheel.position.set(x,.31,a*.81)
      block(-3.66,a*.64-.14,.57,.02,.28,.12,0xfffae7)
    }
    return car
  })
  const paths=bays.map(z=>route(z,.03))
  function positionCar(car,p){
    const [x,z,c,s]=p
    const slope=Math.atan2(level(x+2.8*c)-level(x),2.8)
    car.position.set(x,level(x)+.016,z)
    car.rotation.set(0,Math.atan2(s,-c),-slope,'YXZ')
  }
  layer=site
  function land(points,y,c){
    const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)))
    const m=mesh(new THREE.ShapeGeometry(shape),c)
    m.rotation.x=-Math.PI/2;m.position.y=y;m.castShadow=false
  }
  const [A,B,D,C]=parcel
  land([A,[0,0],[0,7.5],[exitX,7.5],[exitX,11.4],[exitX+exitW,11.4],[exitX+exitW,7.5],[24.4,7.5],[24.4,0],B,D,C],0,0xb6cfaa)
  land([B,[B[0]+3.6,0],[D[0]+3.6,D[1]],D],.01,0xd1d4ce)
  land([[24.4,.15],gates[0],gates[1],[24.4,7.35]],.025,base)
  land(footpath,.025,0xe3c699)
  for(const [x,z] of gates)block(x-.2,z-.2,0,.4,.4,2.1,timber)
  layer=terrain
  for(let i=1;i<ramp.length;i++){
    const [a,y]=ramp[i-1],[b,h]=ramp[i]
    const strip=mesh(cube,0xadb5b1)
    strip.position.set((a+b)/2,(y+h)/2-.07,3.75)
    strip.scale.set(Math.hypot(b-a,h-y),.14,7.2)
    strip.rotation.z=Math.atan2(h-y,b-a)
  }
  layer=site
  block(1,12.9,0,10,6.2,.09,0xf2e5cf);block(2,14,.09,8,4,.05,0x45adc1)
  block(-6,19,0,4,4,.2,timber);block(-6,19,2.55,4,4,.16,roof)
  for(const x of [-5.9,-2.25])for(const z of [19.1,22.75])block(x,z,0,.15,.15,2.55,timber)
  for(const [x,z] of [[-8,6],[-6,10],[-5,24],[25,24],[29,19],[15,26],[4,28],[16,18],[-.7,21],[26,13]]){
    block(x,z,0,.25,.25,1.9,timber)
    mesh(new THREE.DodecahedronGeometry(1.62,1),0x6a986d).position.set(x,2.76,z)
  }
  layer=terrain
  land([[-3,0],[0,0],[0,7.5],[exitX,7.5],[exitX,11.4],[exitX+exitW,11.4],[exitX+exitW,7.5],[18,7.5],[18,12.85],[-3,12.85]],-.01,0xb6cfaa)
  block(15.5,7.75,-.01,2.5,1.3,.025,0xe3c699)
  const driveControls=document.getElementById('drive-controls')
  const scrub=document.getElementById('progress')
  function move(){
    const active=+document.getElementById('bay').value
    vehicles.forEach((car,i)=>{
      const path=paths[i],t=driveControls.hidden||i!==active?1:scrub.value/100
      positionCar(car,path[Math.round(t*(path.length-1))])
    })
    document.getElementById('position').textContent=digits(scrub.value)+'٪'
    renderer.shadowMap.needsUpdate=true
    refresh()
  }
  scrub.oninput=move;document.getElementById('bay').onchange=move
  const upperFrame=new THREE.Group()
  scene.add(upperFrame);layer=upperFrame
  for(const x of axesX)block(x-.2,0,3.96,.4,7.5,.18,base)
  for(const z of axesZ)block(0,z-.2,3.96,12,z===.2?.2:.4,.18,base)
  const target=new THREE.Vector3()
  const {clamp}=THREE.MathUtils
  const controls=document.querySelector('#view .controls')
  guide.textContent='برای چرخش بکشید. برای جابه‌جایی، با دو انگشت یا نگه‌داشتن Shift بکشید. برای زوم، دو انگشت را باز و بسته کنید یا بعد از کلیک روی مدل، چرخ موس را بچرخانید.'
  for(const [label,action] of [['زوم ＋',()=>orbit(0,0,1.2)],['زوم −',()=>orbit(0,0,1/1.2)],['بازنشانی',()=>select(controls.querySelector('[data-mode][aria-pressed=true]').dataset.mode)]]){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=label
    button.onclick=action
    controls.append(button)
  }
  let angle,elevation,zoom,frame,span
  function refresh(){
    if(frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      const aspect=canvas.clientWidth/canvas.clientHeight
      const h=span/2/zoom*Math.max(1,1.42/aspect)
      const r=site.visible?58:32,d=r*Math.cos(elevation)
      camera.position.set(d*Math.sin(angle),r*Math.sin(elevation),d*Math.cos(angle)).add(target)
      camera.lookAt(target)
      Object.assign(camera,{top:h,bottom:-h,left:h*-aspect,right:h*aspect})
      camera.updateProjectionMatrix();renderer.render(scene,camera)
    })
  }
  function select(mode){
    const driving=mode==='drive', steel=mode==='structure',park=mode==='parking'
    site.visible=mode==='site'||driving
    terrain.visible=site.visible||mode==='house'||park
    exit.visible=retaining.visible=terrain.visible||park
    const upstairs=mode==='upper'
    sun.castShadow=!upstairs
    cutCaps.visible=upstairs
    lower.visible=!(park||driving||steel||upstairs)
    upper.visible=upstairs||(lower.visible && mode!=='ground')
    stairs.visible=lower.visible||upstairs
    roofGroup.visible=mode==='site'||mode==='house'
    garage.visible=mode!=='upper'&&!steel
    cars.visible=!steel&&mode!=='upper'
    posts.visible=beams.visible=!park&&!driving&&!upstairs
    upperFrame.visible=frameBase.visible=steel
    // Separate the lower segments for the unobstructed parking cut.
    parkingPosts.visible=park||driving
    driveControls.hidden=!driving
    if(upstairs)target.set(6,4.8,4.4)
    else if(driving)target.set(17,0,6.5)
    else if(site.visible)target.set(10,0,15)
    else target.set(steel?6:7,steel?1.4:park?0:3.6,park?6:5)
    angle=upstairs?-.04:driving?0:site.visible?.19:roofGroup.visible||steel?.67:.12
    elevation=upstairs?1.51:driving?1.47:site.visible?.95:roofGroup.visible||steel?.47:1.35
    zoom=1;span=upstairs?11.2:driving?26:site.visible?48:park?17:steel?14:17
    move()
    renderer.shadowMap.needsUpdate=true
    for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===mode)
    refresh()
  }
  function home(){select('house')}
  for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>select(el.dataset.mode)
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    refresh();
  }
  function orbit(dx,dy,scale=1) {
    angle-=dx;
    elevation=clamp(elevation+dy,site.visible ? 0.18 : 0.03,1.52);
    zoom=clamp(zoom*scale,0.67,2.4);
    refresh();
  }
  function pan(dx,dy){
    const units=(camera.top-camera.bottom)/canvas.clientHeight
    target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),-dx*units)
    target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1),dy*units)
    refresh()
  }
  const fingers=new Map();
  function distance() {
    const [a,b]=fingers.values();
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  }
  canvas.addEventListener('pointerdown', e => {
    if(e.button!==0 || fingers.size>=2) return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);
  });
  canvas.addEventListener('pointermove', e => {
    const prev=fingers.get(e.pointerId);
    if(!prev) return;
    const before=fingers.size===2 ? distance() : 0;
    fingers.set(e.pointerId,e);
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
    if(before) {
      pan(dx/2,dy/2)
      orbit(0,0,distance()/before)
    } else if(e.shiftKey) pan(dx,dy)
    else if(fingers.size===1) {
      const rate=Math.PI/Math.min(canvas.clientWidth,600);
      orbit((e.clientX-prev.clientX)*rate,(e.clientY-prev.clientY)*rate);
    }
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,e=>fingers.delete(e.pointerId));
  }
  canvas.addEventListener('wheel',e=>{
    if(document.activeElement!==canvas) return;
    e.preventDefault();
    const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1)
    orbit(0,0,Math.exp(-clamp(amount,-150,150)*(e.ctrlKey?.009:.0016)));
  },{passive:false});
  canvas.addEventListener('keydown', e => {
    const actions={ArrowRight:[0.18,0],ArrowLeft:[-0.18,0],ArrowUp:[0,0.12],ArrowDown:[0,-0.12],
      '+':[0,0,1.15],'-':[0,0,1/1.15]};
    if(e.key==='Home') home();
    else if(Object.hasOwn(actions,e.key)) orbit(...actions[e.key]);
    else return;
    e.preventDefault();
  });
  new ResizeObserver(resize).observe(canvas)
  const initial=new URLSearchParams(location.search).get('mode') || (location.hash.startsWith('#upper')?'upper':'house')
  if([...controls.querySelectorAll('[data-mode]')].some(btn=>btn.dataset.mode===initial))select(initial)
  else home()
  resize()
})();
