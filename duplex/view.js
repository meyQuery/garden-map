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
  const [site,garage,lower,upper,roofGroup,stairs,terrain]=Array.from({length:7},()=>new THREE.Group())
  scene.add(site,garage,lower,upper,roofGroup,stairs,terrain)
  const timber=0xc19668,sage=0x8eb4a3
  for(const up of [false,true]){
    layer=up?upper:lower
    const y=up?4.36:1.3, edge=up?.85:0,depth=up?6:7.5,l=up?-.25:-1.4,r=12-l,d=up?8:9.3
    if(up){
      block(l,0,y-.22,4.15-l,d,.22,slab)
      block(6.25,0,y-.22,r-6.25,d,.22,slab)
      block(4.15,3.44,y-.22,2.1,d-3.44,.22,slab)
    }else block(l,0,y-.22,r-l,d,.22,slab)
    rail(l,.04,y,l,d);rail(l,d,y,r,d);rail(r,0,y,r,up?d:7.65)
    if(!up)rail(r,9.15,y,r,d)
    for(const x of [l,12-edge])rail(x,.04,y,x+(up?1.1:1.4),.04)
    const wall=(x,z,w,h)=>block(x,z,y,w,h,2.84,plaster)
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
    facade(depth-.2,edge,12-edge,up?[[1.72,1.6,0],[4.42,2.23,1.05],[6.9,.98,0],[8.68,1.6,0]]:[[.85,2.7,.58],[4.7,2.6,0],[8.45,2.7,.58]])
    facade(edge,.2,depth-.2,up?[[2.9,1.5,.75]]:[[1.25,1.45,1.04],[4.4,1.8,.7]],true)
    facade(11.8-edge,.2,depth-.2,up?[[2.9,1.5,.75]]:[[1.2,1.3,.75],[3.2,1.1,0,true],[5.2,1.35,.75]],true)
    wall(4.05,.2,.1,up?3.55:3.24);wall(6.25,.2,.1,3.24);wall(7.95,.2,.1,up?3.55:2.8)
    wall(6.35,2.9,.65,.1);wall(7.8,2.9,.15,.1)
    if(up){
      for(const x of [4.05,7.95])wall(x,4.65,.1,1.15)
      for(const [x,w] of [[1.75,1.6],[8.92,1.15]]){
        block(x,.27,y,w,2.05,.52,sage)
        block(x+.1,.33,y+.52,w-.2,.38,.11,plaster)
      }
      block(4.16,5.17,y,2.62,.62,.9,timber)
      block(4.62,6.55,y,1.82,.9,.75,timber)
      block(.08,7,y,1.48,.76,.55,sage)
    }else{
      block(.24,.24,y,3.75,.61,.9,timber);block(.24,.85,y,.61,1.88,.9,timber)
      block(1.7,2.27,y,1.86,.68,.9,timber);block(1.58,5.36,y,1.82,.9,.75,timber)
      for(const x of [1.69,2.27,2.85])for(const z of [4.96,6.29])block(x,z,y,.43,.37,.45,sage)
      block(7.55,4.6,y,3,.8,.55,sage);block(7.55,5.55,y,.8,1.4,.55,sage)
      block(8.83,5.86,y,1.35,.67,.42,timber)
      block(8.17,.27,y,2.4,.62,2,timber)
      for(let i=0;i<7;i++)block(13.4+i*.3,7.65,0,.3,1.5,1.3*(7-i)/8,stair)
      for(const z of [7.65,9.15])rail(13.4,z,1.3,15.5,z,.16)
    }
  }
  layer=stairs
  block(4.15,.2,2.66,2.1,1,.17,stair)
  for(let i=0;i<8;i++){
    block(4.15,3.16-i*.28,1.3+i*.17,1,.28,.17,stair)
    block(5.25,1.2+i*.28,2.83+i*.17,1,.28,.17,stair)
  }
  rail(5.2,3.44,1.3,5.2,1.2,2.83);rail(5.2,1.2,2.83,5.2,3.44,4.36)
  layer=roofGroup
  block(.62,0,7.2,10.76,6.36,.22,slab)
  const gable=new THREE.Shape()
  gable.moveTo(.62,0);gable.lineTo(11.38,0);gable.lineTo(6,1.28);gable.closePath()
  mesh(new THREE.ExtrudeGeometry(gable,{depth:6.36,bevelEnabled:false}),plaster).position.y=7.42
  for(const sign of [-1,1]){
    const panel=mesh(cube,roof)
    panel.position.set(6+sign*2.7,8.12,3.22)
    panel.scale.set(5.65,.14,6.44)
    panel.rotation.z=-sign*Math.atan(1.28/5.38)
  }
  layer=garage
  block(0,0,-1.45,13.4,7.5,.15,base)
  for(const x of axesX)for(const z of axesZ)block(x-.2,z-.2,-1.3,.4,.4,2.38,slab)
  for(const z of axesZ)block(0,z-.2,.9,12,.4,.18,base)
  for(const x of axesX)block(x-.2,0,.9,.4,7.5,.18,base)
  for(const z of [1.975,5.525]){
    const c=z<2?0x87b6bd:0xe6a66f
    block(6.8,z-.92,-1.06,4.5,1.84,.62,c)
    block(7.83,z-.83,-.44,2.83,1.66,.58,metal)
    block(8.05,z-.84,.14,2.43,1.68,.06,c)
    for(const x of [7.65,10.42])for(const a of [-1,1]){
      const wheel=mesh(new THREE.CylinderGeometry(.31,.31,.22,20),0x293939)
      wheel.rotation.x=Math.PI/2;wheel.position.set(x,-.99,z+a*.85)
    }
  }
  layer=site
  function land(points,y,c){
    const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)))
    const m=mesh(new THREE.ShapeGeometry(shape),c)
    m.rotation.x=-Math.PI/2;m.position.y=y;m.castShadow=false
  }
  const [A,B,D,C]=parcel
  land([A,[0,0],[0,7.5],[24.4,7.5],[24.4,0],B,D,C],0,0xb6cfaa)
  land([B,[B[0]+3.6,0],[D[0]+3.6,D[1]],D],.01,0xd1d4ce)
  land([[24.4,.4],[roadX(4.6),4.6],[roadX(8.1),8.1],[24.4,7.1]],.03,base)
  block(15.5,7.65,0,13,1.5,.04,0xe6d4bb)
  for(const z of [4.6,8.1])block(roadX(z)-.2,z-.2,0,.4,.4,2.1,timber)
  layer=terrain
  const ramp=mesh(cube,0xadb5b1)
  ramp.position.set(18.9,-.72,3.75);ramp.scale.set(Math.hypot(11,1.3),.14,7.5)
  ramp.rotation.z=Math.atan(1.3/11)
  for(const z of [0,7.35])block(0,z,-1.3,24.4,.15,1.31,base)
  block(0,0,-1.3,.16,7.5,1.3,base)
  layer=site
  block(1,12.9,0,10,6.2,.09,0xf2e5cf);block(2,14,.09,8,4,.05,0x45adc1)
  block(-6,19,0,4,4,.2,timber);block(-6,19,2.55,4,4,.16,roof)
  for(const x of [-5.9,-2.25])for(const z of [19.1,22.75])block(x,z,0,.15,.15,2.55,timber)
  for(const [x,z] of [[-8,6],[-6,10],[-5,24],[25,24],[29,19],[15,26],[4,28],[16,18],[-.7,21],[26,13]]){
    block(x,z,0,.25,.25,1.9,timber)
    mesh(new THREE.DodecahedronGeometry(1.62,1),0x6a986d).position.set(x,2.76,z)
  }
  layer=terrain
  land([[-3,0],[0,0],[0,7.5],[18,7.5],[18,11],[-3,11]],-.01,0xb6cfaa)
  block(15.5,7.65,-.01,2.5,1.5,.04,0xe6d4bb)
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
    site.visible=mode==='site'
    terrain.visible=site.visible||mode==='house'
    lower.visible=mode!=='parking'
    upper.visible=lower.visible && mode!=='ground'
    stairs.visible=lower.visible
    roofGroup.visible=site.visible||mode==='house'
    garage.visible=mode!=='upper'
    if(site.visible)target.set(10,0,15)
    else target.set(6,mode==='parking'?0:3.6,4)
    angle=site.visible?.19:roofGroup.visible?.67:.12
    elevation=site.visible?.95:roofGroup.visible?.42:1.27
    zoom=1;span=site.visible?48:mode==='parking'?12:16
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
  new ResizeObserver(resize).observe(canvas);home();resize()
})();
