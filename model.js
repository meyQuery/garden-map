(() => {
  'use strict';
  const canvas = document.getElementById('model');
  const reset = document.getElementById('reset');
  const guide = document.getElementById('guide');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  } catch {
    canvas.hidden = true;
    canvas.style.display = 'none';
    reset.hidden = true;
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
  function mesh(geometry, color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({color}));
    const m = new THREE.Mesh(geometry, materials.get(color));
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90),
    new THREE.ShadowMaterial({opacity:0.15}));
  ground.rotation.x = -Math.PI/2;
  ground.receiveShadow = true;
  scene.add(ground);

  const low = 1.20, high = 4.26, eaves = 7.32;
  block(0, 0, 0, 10, 9, low, base);
  for (const y of [low, high]) {
    block(-0.045, -0.045, y-0.18, 10.09, 9.09, 0.18, slab);
    block(0, 0, y, 10, 9, 2.88, plaster);
    // Glazing, sliding doors and the entrance share the same positions on both floors.
    function opening(side, start, width, sill, height, door=false) {
      const alongZ = side === 'left' || side === 'right';
      const face = {left:0, right:10, front:9, back:0}[side];
      const sign = side === 'left' || side === 'back' ? -1 : 1;
      function panel(a, b, w, h, offset, color) {
        const d = face + sign*offset - 0.025;
        const x = start + a, bottom = y + sill + b;
        if (alongZ) block(d, x, bottom, 0.05, w, h, color);
        else block(x, d, bottom, w, 0.05, h, color);
      }
      panel(0, 0, width, height, 0.022, metal);
      panel(0.065, 0.065, width-0.13, height-0.13, 0.032, door ? 0xb98c62 : glass);
      if (!door && width > 1) panel(width/2-0.025, 0, 0.05, height, 0.045, metal);
    }
    opening('front',4.47,2.45,0,2.32);
    opening('front',7.44,1.72,0.78,1.54);
    opening('back',5.44,1.10,0,2.25,true);
    opening('left',1.14,1.78,0.87,1.45);
    opening('left',3.84,0.88,1.67,0.65);
    opening('left',5.93,1.95,0.87,1.45);
    opening('right',1.22,1.55,1.04,1.28);
    opening('right',4.15,1.59,0.78,1.54);
    opening('right',6.25,1.9,0.78,1.54);
  }

  // Simple pitched roof, with the ridge parallel to the garden facade.
  const gable = new THREE.Shape();
  gable.moveTo(0,0);
  gable.lineTo(9,0);
  gable.lineTo(4.5,1.35);
  gable.closePath();
  const end = mesh(new THREE.ExtrudeGeometry(gable, {depth:10, bevelEnabled:false}), plaster);
  end.rotation.y = Math.PI/2;
  end.position.set(0, eaves, 9);
  block(0,0,eaves-0.18,10,9,0.18,plaster);
  for (const sign of [-1,1]) {
    const pitch = Math.atan(0.3);
    const face = mesh(cube,roof);
    face.scale.set(10.98, 0.16, 5.12 / Math.cos(pitch));
    face.position.set(5, eaves+1.35-2.54*0.3+0.07, 4.5+sign*2.54);
    face.rotation.x = sign*pitch;
  }

  // Rails follow the slope of each flight as well as the level landings.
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
  function yardSteps(x,z,depth) {
    for(let i=0;i<7;i++) block(x+i*0.33,z,0,0.33,depth,low-(i+1)*0.15,stair);
    for (const edge of [z+0.04,z+depth-0.04]) rail(x,edge,low,x+2.31,edge,0.15);
  }

  // Garden landing, terrace and supports outside the walking path.
  block(4.35,9,0,2.69,1.35,low,base);
  yardSteps(7.04,9,1.35);
  rail(4.39,9,low,4.39,10.31);
  rail(4.39,10.31,low,7.04,10.31);
  block(4.35,9,high-0.2,5,2,0.2,slab);
  for(const x of [4.39,9.11]) block(x,10.72,0,0.20,0.20,high-0.2,slab);
  rail(4.41,10.94,high,9.29,10.94);
  for(const x of [4.41,9.29]) rail(x,9,high,x,10.94);

  // Rear entrance and two flights of nine risers each.
  yardSteps(7.05,-1.30,1.30);
  block(5.25,-2.60,0,1.80,2.60,low,base);
  block(5.25,-2.60,high-0.18,1.80,2.60,0.18,slab);
  const mid = (low+high)/2;
  block(1.55,-2.60,mid-0.18,1.30,2.60,0.18,slab);
  for (let i=0; i<8; i++) {
    block(4.95-i*0.3,-1.2,low+(i+1)*0.17-0.26,0.30,1.20,0.26,stair);
    block(2.85+i*0.3,-2.6,mid+(i+1)*0.17-0.26,0.30,1.20,0.26,stair);
  }
  rail(5.25,-1.16,low,2.85,-1.16,mid);
  rail(2.85,-1.16,mid,2.85,-1.44);
  rail(2.85,-1.44,mid,5.25,-1.44,high);
  rail(2.85,-2.56,mid,5.25,-2.56,high);
  rail(2.85,-2.56,mid,1.59,-2.56);
  rail(1.59,-2.56,mid,1.59,-0.05);
  for (const level of [low,high]) {
    rail(5.25,-2.56,level,7.01,-2.56);
    rail(7.01,-2.56,level,7.01,level===low ? -1.26:0);
  }
  rail(5.27,-2.56,low,5.27,-1.16);
  rail(5.27,-1.44,high,5.27,-0.03);
  for (const x of [1.57,6.86]) {
    block(x,-2.58,0,0.17,0.17,6.74,slab);
    block(x,-0.19,0,0.17,0.17,6.92,slab);
  }
  const canopy=block(1.30,-2.85,6.80,6.02,2.85,0.13,roof);
  canopy.rotation.x=-0.08;

  const target = new THREE.Vector3(5, 3.9, 4.2);
  const clamp = THREE.MathUtils.clamp;
  let angle, elevation, zoom, frame;
  function refresh() {
    if (frame) return;
    frame=requestAnimationFrame(() => {
      frame=0;
      const aspect=canvas.clientWidth/canvas.clientHeight;
      const h=Math.max(15.6+3.3*Math.max(0,Math.sin(elevation)-0.4),19.5/aspect)/(zoom*2);
      Object.assign(camera,{top:h,bottom:-h,left:-h*aspect,right:h*aspect});
      camera.updateProjectionMatrix();
      const distance=35*Math.cos(elevation);
      camera.position.set(distance*Math.sin(angle),35*Math.sin(elevation),distance*Math.cos(angle)).add(target);
      camera.lookAt(target);
      renderer.render(scene,camera);
    });
  }
  function home() {
    angle=0.63;
    elevation=0.39;
    zoom=1;
    refresh();
  }
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    refresh();
  }
  function orbit(dx,dy,scale=1) {
    angle-=dx;
    elevation=clamp(elevation+dy,0.03,1.52);
    zoom=clamp(zoom*scale,0.67,2.4);
    refresh();
  }
  const fingers=new Map();
  function distance() {
    const [a,b]=fingers.values();
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  }
  canvas.addEventListener('pointerdown', e => {
    if(e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);
  });
  canvas.addEventListener('pointermove', e => {
    const prev=fingers.get(e.pointerId);
    if(!prev) return;
    const before=fingers.size===2 ? distance() : 0;
    fingers.set(e.pointerId,e);
    if(before) orbit(0,0,distance()/before);
    else if(fingers.size===1) {
      const rate=Math.PI/Math.min(canvas.clientWidth,600);
      orbit((e.clientX-prev.clientX)*rate,(e.clientY-prev.clientY)*rate);
    }
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,e=>fingers.delete(e.pointerId));
  }
  canvas.addEventListener('wheel',e=>{
    if(document.activeElement!==canvas || e.ctrlKey) return;
    e.preventDefault();
    orbit(0,0,Math.exp(-clamp(e.deltaY,-150,150)*0.0016));
  },{passive:false});
  canvas.addEventListener('keydown', e => {
    const actions={ArrowRight:[0.18,0],ArrowLeft:[-0.18,0],ArrowUp:[0,0.12],ArrowDown:[0,-0.12],
      '+':[0,0,1.15],'-':[0,0,1/1.15]};
    if(e.key==='Home') home();
    else if(Object.hasOwn(actions,e.key)) orbit(...actions[e.key]);
    else return;
    e.preventDefault();
  });
  reset.addEventListener('click',home);
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true;
    resize();
  });
  new ResizeObserver(resize).observe(canvas);
  home();
  resize();
})();
