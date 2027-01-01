(() => {
  'use strict';
  const canvas = document.getElementById('model');
  const reset = document.getElementById('reset');
  const guide = document.getElementById('guide');
  const defaultGuide = guide.textContent;
  const houseButton = document.getElementById('house');
  const roofButton = document.getElementById('roof');
  const upperButton = document.getElementById('upper');
  const plinthButton = document.getElementById('plinth');
  const parkingButton = document.getElementById('parking');
  const pitchedButton = document.getElementById('pitched');
  const flatButton = document.getElementById('flat');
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90),
    new THREE.ShadowMaterial({opacity:0.15}));
  ground.rotation.x = -Math.PI/2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Walls, partitions and door gaps follow the dimensions in two-units/plans.swift.
  const storeys = [new THREE.Group(), new THREE.Group()];
  const roofGroup = new THREE.Group();
  const building = new THREE.Group(), plinth = new THREE.Group(), parking = new THREE.Group();
  scene.add(building, plinth, parking);
  building.add(...storeys, roofGroup);

  function apartment(y) {
    const height=2.88, thickness=0.23;
    block(-0.045,-0.045,y-0.18,10.09,9.09,0.18,slab);

    // Perimeter walls are built around the openings so they read from both sides.
    function facade(alongZ, face, openings) {
      function piece(start, length, bottom, h, color, depth=thickness) {
        const d=face+(thickness-depth)/2;
        if (alongZ) block(d,start,y+bottom,depth,length,h,color);
        else block(start,d,y+bottom,length,depth,h,color);
      }
      let pos=alongZ ? thickness : 0;
      for(const [a,w,sill,h,door] of openings) {
        piece(pos,a-pos,0,height,plaster);
        if(sill) piece(a,w,0,sill,plaster);
        piece(a,w,sill+h,height-sill-h,plaster);
        piece(a,w,sill,h,door ? 0xb98c62 : glass,0.042);
        for (const edge of [a,a+w-0.06]) piece(edge,0.06,sill,h,metal,0.095);
        for (const edge of [sill,sill+h-0.06]) piece(a,w,edge,0.06,metal,0.09);
        if (!door && w>1) piece(a+w/2-0.025,0.05,sill,h,metal,0.08);
        pos=a+w;
      }
      piece(pos,(alongZ ? 9-thickness : 10)-pos,0,height,plaster);
    }
    facade(false,8.77,[[4.47,2.45,0,2.32],[7.44,1.72,0.78,1.54]]);
    facade(false,0,[[5.44,1.10,0,2.25,true]]);
    facade(true,0,[[1.14,1.78,0.87,1.45],[3.84,0.88,1.67,0.65],[5.93,1.95,0.87,1.45]]);
    facade(true,9.77,[[1.22,1.55,1.04,1.28],[4.15,1.59,0.78,1.54],[6.25,1.90,0.78,1.54]]);

    // Doorways remain open in the cutaway. A darker top edge traces the rooms.
    const partitions=[
      [3.68,0.23,0.12,3.29],[3.68,5.10,0.12,3.67],
      [0.23,3.40,2.49,0.12],[3.62,3.40,0.06,0.12],
      [0.23,5.10,2.49,0.12],[3.62,5.10,0.06,0.12],
      [2.62,3.52,0.12,0.66],[2.62,5.00,0.12,0.10],
      [5.20,0.23,0.12,0.80],[5.20,1.86,0.12,0.20],[3.80,1.94,1.40,0.12],
      [5.16,2.06,0.12,1.18],[5.16,4.51,0.12,0.71],[3.80,5.10,1.36,0.12],
      [6.71,0.23,0.12,2.38],[7.96,3.53,1.81,0.12]
    ];
    for (const [x,z,w,d] of partitions) {
      block(x,z,y,w,d,height-0.035,plaster);
      block(x,z,y+height-0.035,w,d,0.035,0x59716c);
    }

    // Only the main furniture volumes and floor colours identify each space.
    const sand=0xd4b68f, sage=0x9fc1b2, tile=0xb6d5dc;
    function item(x,z,w,d,h,color) { block(x,z,y,w,d,h,color); }
    item(0.23,0.23,9.54,8.54,0.01,0xeee4d3);
    item(0.23,3.52,2.39,1.58,0.02,tile);
    item(3.80,0.23,1.4,1.71,0.02,tile);
    item(0.23,3.52,0.89,1.58,0.09,0x84b4c3);
    item(1.43,3.53,0.68,0.42,0.83,plaster);
    item(4.21,0.30,0.53,0.68,0.48,plaster);
    item(3.80,0.81,0.33,0.50,0.82,plaster);
    item(0.52,0.39,1.04,2,0.5,sage);
    item(0.88,6.74,1.6,2,0.5,sage);
    for(const [x,z] of [[0.69,0.49],[0.97,8.26],[1.77,8.26]]) block(x,z,y+0.5,0.62,0.36,0.10,plaster);
    for(const z of [0.32,6.78]) item(3.08,z,0.60,1.90,2.12,sand);
    item(3.80,2.06,1.36,0.60,2.12,sand);
    item(6.83,0.23,2.94,0.62,0.89,sand);
    item(9.15,0.85,0.62,2.68,0.89,sand);
    item(7.96,2.99,1.19,0.54,0.89,sand);
    item(6.89,0.27,0.74,0.73,1.86,base);
    item(7.56,4.55,1.54,0.84,0.75,sand);
    for (const x of [7.73,8.50]) for (const z of [4.1,5.47]) item(x,z,0.46,0.37,0.45,sage);
    for (const x of [7.1,9.16]) item(x,4.75,0.39,0.45,0.45,sage);
    item(8.55,6.28,0.91,2.29,0.45,sage);
    item(9.26,6.28,0.20,2.29,0.83,sage);
    item(7.50,7.87,0.81,0.76,0.48,sage);
    item(6.56,6.83,0.61,1.06,0.40,sand);
    item(4.02,6.48,0.35,1.73,0.53,sand);
  }
  const low = 1.20, high = 4.26, eaves = 7.32;
  const [lower,upper] = storeys;
  const pilotLevel=2.88, lift=pilotLevel-low;
  layer=plinth;
  block(0,0,0,10,9,low-0.18,base);
  layer=lower;
  apartment(low);
  layer=upper;
  apartment(high);
  layer=roofGroup;
  block(0,0,eaves-0.18,10,9,0.18,plaster);
  const pitchedRoof=new THREE.Group(), flatRoof=new THREE.Group();
  roofGroup.add(pitchedRoof,flatRoof);
  // Simple pitched roof, with the ridge parallel to the garden facade.
  layer=pitchedRoof;
  const gable = new THREE.Shape();
  gable.moveTo(0,0);
  gable.lineTo(9,0);
  gable.lineTo(4.5,1.35);
  gable.closePath();
  const end = mesh(new THREE.ExtrudeGeometry(gable, {depth:10, bevelEnabled:false}), plaster);
  end.rotation.y = Math.PI/2;
  end.position.set(0, eaves, 9);
  for (const sign of [-1,1]) {
    const pitch = Math.atan(0.3);
    const face = mesh(cube,roof);
    face.scale.set(10.98, 0.16, 5.12 / Math.cos(pitch));
    face.position.set(5, eaves+1.35-2.54*0.3+0.07, 4.5+sign*2.54);
    face.rotation.x = sign*pitch;
  }

  // Silver membrane with subtle roll seams and a low perimeter upstand.
  layer=flatRoof;
  const membrane=0xa7b0b4;
  block(0.18,0.18,eaves,9.64,8.64,0.06,membrane);
  for(let i=1;i<10;i++) block(0.17+i*0.964,0.18,eaves+0.06,0.02,8.64,0.004,0x939fa5);
  for(const z of [0,8.82]) {
    block(0,z,eaves,10,0.18,0.40,plaster);
    block(-0.035,z-0.035,eaves+0.40,10.07,0.25,0.055,0x849292);
  }
  for(const x of [0,9.82]) {
    block(x,0.18,eaves,0.18,8.64,0.40,plaster);
    block(x-0.035,0.215,eaves+0.40,0.25,8.57,0.055,0x849292);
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

  // The same switchback serves both the apartments and the open parking level.
  function flights(bottom,top) {
    const mid=(bottom+top)/2, rise=(top-bottom)/18;
    block(1.55,-2.60,mid-0.18,1.30,2.60,0.18,slab);
    for (let i=0; i<8; i++) {
      block(4.95-i*0.3,-1.2,bottom+(i+1)*rise-0.26,0.30,1.20,0.26,stair);
      block(2.85+i*0.3,-2.6,mid+(i+1)*rise-0.26,0.30,1.20,0.26,stair);
    }
    rail(5.25,-1.16,bottom,2.85,-1.16,mid);
    rail(2.85,-1.16,mid,2.85,-1.44);
    rail(2.85,-1.44,mid,5.25,-1.44,top);
    rail(2.85,-2.56,mid,5.25,-2.56,top);
    rail(2.85,-2.56,mid,1.59,-2.56);
    rail(1.59,-2.56,mid,1.59,-0.05);
  }

  layer=plinth;
  block(4.35,9,0,2.69,1.35,low,base);
  yardSteps(7.04,9,1.35);
  yardSteps(7.05,-1.30,1.30);
  block(5.25,-2.60,0,1.80,2.60,low,base);
  rail(5.27,-2.56,low,5.27,-1.16);
  rail(7.01,-2.56,low,7.01,-1.26);
  rail(4.39,10.31,low,7.04,10.31);

  // Open undercroft. Two bays face the gate on the right of the plan.
  layer=parking;
  block(0,0,-0.08,10,9,0.11,0xd1d4ce);
  const beamBottom=2.43;
  for(const z of [0,4.32,8.64]) {
    block(0,z,beamBottom,10,0.36,pilotLevel-0.18-beamBottom,base);
    for(const x of [0,4.35,9.64]) block(x,z,0,0.36,0.36,beamBottom,slab);
  }
  for(const x of [0,4.35,9.64]) for(const z of [0.36,4.68])
    block(x,z,beamBottom,0.36,3.96,pilotLevel-0.18-beamBottom,base);
  const tyre=new THREE.CylinderGeometry(0.31,0.31,0.20,16);
  function car(z,color) {
    const x=7.20;
    block(x-2.22,z-0.9,0.30,4.44,1.8,0.60,color);
    const cabin=new THREE.Shape();
    cabin.moveTo(-1.85,0.9);
    cabin.lineTo(-1.35,1.49);
    cabin.lineTo(0.48,1.49);
    cabin.lineTo(1.25,0.9);
    cabin.closePath();
    const windows=mesh(new THREE.ExtrudeGeometry(cabin,{depth:1.66,bevelEnabled:false}),0x435e66);
    windows.position.set(x,0,z-0.83);
    block(x-1.36,z-0.84,1.49,1.86,1.68,0.07,color);
    for (const side of [-1,1]) {
      block(x+2.21,z+side*0.63-0.19,0.66,0.03,0.38,0.13,0xfff8d6);
      for (const axle of [-1.4,1.4]) {
        const wheel=mesh(tyre,0x293939);
        wheel.rotation.x=Math.PI/2;
        wheel.position.set(x+axle,0.34,z+side*0.83);
      }
    }
  }
  car(2.34,0xe3b085);
  car(6.66,0x7ca6b7);

  // Rear entry and garden exit both reach the new floor without moving the pool.
  block(5.25,-2.60,pilotLevel-0.18,1.80,2.60,0.18,slab);
  rail(7.01,-2.56,pilotLevel,7.01,0);
  flights(0,pilotLevel);
  const gardenStairs=new THREE.Group();
  gardenStairs.rotation.y=Math.PI;
  gardenStairs.position.set(7.04+5.25,0,9);
  parking.add(gardenStairs);
  layer=gardenStairs;
  flights(0,pilotLevel);
  rail(5.25,-0.04,0,2.85,-0.04,pilotLevel/2);
  rail(2.85,-0.04,pilotLevel/2,1.59,-0.04);
  for(const z of [-2.58,-0.19]) block(1.57,z,0,0.17,0.17,pilotLevel/2-0.18,slab);
  layer=parking;
  block(4.35,9,pilotLevel-0.18,2.69,2.60,0.18,slab);
  for (const x of [4.39,6.82]) block(x,11.38,0,0.18,0.18,pilotLevel-0.18,slab);
  rail(4.39,10.31,pilotLevel,4.39,11.56);
  rail(4.39,11.56,pilotLevel,7.04,11.56);
  rail(7.04,11.56,pilotLevel,7.04,10.16);

  layer=lower;
  rail(4.39,9,low,4.39,10.31);
  layer=upper;
  block(4.35,9,high-0.2,5,2,0.2,slab);
  // Keep the terrace posts between the garden stair flights in parking mode.
  const posts=[4.39,9.11].map(x=>block(x,10.72,0,0.20,0.20,high-0.2,slab));
  rail(4.41,10.94,high,9.29,10.94);
  for(const x of [4.41,9.29]) rail(x,9,high,x,10.94);
  block(5.25,-2.60,high-0.18,1.80,2.60,0.18,slab);
  const mid = (low+high)/2;
  flights(low,high);
  for (const level of [low,high]) {
    layer=level===low ? lower : upper;
    rail(5.25,-2.56,level,7.01,-2.56);
    if(level===high) rail(7.01,-2.56,level,7.01,0);
  }

  layer=upper;
  rail(5.27,-1.44,high,5.27,-0.03);
  const rearPosts=[];
  for (const x of [1.57,6.86]) {
    const landing=x<2 ? mid : high;
    for (const [z,top] of [[-2.58,6.74],[-0.19,6.92]]) {
      // Split the posts at the landing so they also work in the lower cutaway.
      const joint=x<2 ? pilotLevel/2 : pilotLevel;
      layer=parking;
      block(x,z,0,0.17,0.17,joint-0.18,slab);
      layer=upper;
      const post=block(x,z,0,0.17,0.17,landing-0.18,slab);
      rearPosts.push({post,landing,joint});
      layer=roofGroup;
      block(x,z,landing,0.17,0.17,top-landing,slab);
    }
  }
  layer=pitchedRoof;
  block(1.30,-2.85,6.80,6.02,2.85,0.13,roof).rotation.x=-0.08;
  layer=flatRoof;
  for(const x of [1.57,6.86]) block(x,-2.58,6.74,0.17,0.17,0.18,slab);
  block(1.30,-2.85,6.92,6.02,2.85,0.14,slab);
  block(1.30,-2.85,7.06,6.02,2.85,0.04,membrane);

  // Local metres from A, with AB horizontal, as in the original site sheets.
  // Keep the house in its plan coordinates, shifting the parcel around it.
  const site = new THREE.Group();
  scene.add(site);
  layer=site;
  const houseX=17, houseZ=4.35;
  site.position.set(-houseX,0,-houseZ);
  const lengthAB=Math.hypot(41.94,7.11);
  const [A,B,D,C]=[[0,0],[41.94,7.11],[45.47,39.01],[2.28,32.84]]
    .map(([x,z])=>[(41.94*x+7.11*z)/lengthAB,(41.94*z-7.11*x)/lengthAB]);
  const boundaryX=z=>B[0]+(D[0]-B[0])*z/D[1];
  const gateStart=[boundaryX(4.6),4.6], gateEnd=[boundaryX(8.1),8.1];
  const gateLabel=document.getElementById('gate');
  const gatePoint=new THREE.Vector3(boundaryX(6.35)-houseX,1.3,6.35-houseZ);
  const gatePosts=[gateStart,gateEnd].map(([x,z])=>new THREE.Vector3(x-houseX,2.05,z-houseZ));

  function footprint(points, bottom, top, color) {
    const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
    const part=mesh(new THREE.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false}),color);
    part.rotation.x=-Math.PI/2;
    part.position.y=bottom;
    part.castShadow=false;
    return part;
  }
  // Schematic level site. No surveyed contour lines are available.
  footprint([A,B,D,C],-0.34,0,0xb9cfa9);
  const roadB=[B[0]+3.6,B[1]], roadD=[D[0]+3.6,D[1]];
  footprint([B,roadB,roadD,D],-0.16,-0.01,0xc9cfcb);
  function border([x,z],[x2,z2]) {
    const width=Math.hypot(x2-x,z2-z);
    const m=mesh(cube,0x557868);
    m.position.set((x+x2)/2,0.11,(z+z2)/2);
    m.scale.set(width,0.22,0.16);
    m.rotation.y=-Math.atan2(z2-z,x2-x);
  }
  border(A,B);
  border(B,gateStart);
  border(gateEnd,D);
  border(D,C);
  border(C,A);
  for(const [x,z] of [gateStart,gateEnd]) block(x-0.22,z-0.22,0,0.44,0.44,2.05,0xab7044);

  // The short approach bends towards the bottom step at the rear entrance.
  const path=0xe6dcc6;
  const entryX=houseX+9.36, entryZ=houseZ-0.65;
  footprint([gateStart,gateEnd,[39,8.1],[39,4.6]],0,0.025,path);
  const walk=footprint([[39,5.6],[30.4,5.6],[28.4,entryZ-0.75],[entryX,entryZ-0.75],
    [entryX,entryZ+0.75],[27.65,entryZ+0.75],[29.65,7.1],[39,7.1]],0,0.025,path);

  const driveway=footprint([[39,4.6],[33,4.6],[29,houseZ],[27,houseZ],[27,houseZ+9],
    [33,houseZ+9],[37,8.1],[39,8.1]],0,0.025,0xd1d4ce);
  const parkingWalk=footprint([[32,4.5],[30,3.0],[houseX+7.05,3.0],[houseX+7.05,4.35],
    [29.5,4.35],[30.4,5.15]],0,0.03,path);

  // Original A centre line at x=22. The 8 x 4 pool clears the deeper new house.
  const poolX=22, poolZ=20;
  block(poolX-5,poolZ-3,0,10,6,0.045,path);
  block(poolX-4.15,poolZ-2.15,0.045,8.30,4.30,0.07,0xfaf9ee);
  block(poolX-4,poolZ-2,0.115,8,4,0.025,0x42aecb);

  const siteCenter=new THREE.Vector3((A[0]+B[0]+C[0]+D[0])/4-houseX,0,
    (A[1]+B[1]+C[1]+D[1])/4-houseZ);
  const corners=[A,roadB,roadD,C].map(([x,z])=>new THREE.Vector3(x-houseX,0,z-houseZ));
  const bounds=[...corners,...gatePosts,new THREE.Vector3(0,8.8+lift,4.5),new THREE.Vector3(10,8.8+lift,4.5)];
  const projected=new THREE.Vector3();
  function frameSite(aspect) {
    // Fit the projected parcel for both portrait and landscape screens.
    camera.updateMatrixWorld();
    let half=0;
    for(const point of bounds) {
      projected.copy(point).applyMatrix4(camera.matrixWorldInverse);
      half=Math.max(half,Math.abs(projected.x)/aspect,Math.abs(projected.y));
    }
    return Math.max(half*1.12,12);
  }
  function markGate() {
    projected.copy(gatePoint).project(camera);
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const x=(1+projected.x)*w/2, y=(1-projected.y)*h/2;
    const top=Math.min(...gatePosts.map(post=>(1-projected.copy(post).project(camera).y)*h/2));
    const left=clamp(x,41,w-41), bottom=Math.max(30,top-8);
    gateLabel.hidden=x<10 || x>w-10 || y<bottom || y>h;
    gateLabel.style.left=left+'px';
    gateLabel.style.top=bottom+'px';
    gateLabel.style.setProperty('--stem',(y-bottom)+'px');
    gateLabel.style.setProperty('--offset',(x-left)+'px');
  }

  const target = new THREE.Vector3(5, 3.9, 4.2);
  const clamp = THREE.MathUtils.clamp;
  let angle, elevation, zoom, frame;
  function refresh() {
    if (frame) return;
    frame=requestAnimationFrame(() => {
      frame=0;
      const aspect=canvas.clientWidth/canvas.clientHeight;
      // Frame the longer garden stairs identically in both alternatives.
      const span=Math.max(16.6,2.1*(9.4*Math.sin(elevation)+target.y*Math.cos(elevation)));
      const radius=site.visible ? 60 : 35;
      const distance=radius*Math.cos(elevation);
      camera.position.set(distance*Math.sin(angle),radius*Math.sin(elevation),distance*Math.cos(angle)).add(target);
      camera.lookAt(target);
      const h=(site.visible ? frameSite(aspect) : Math.max(span,19.8/aspect)/2)/zoom;
      Object.assign(camera,{top:h,bottom:-h,left:-h*aspect,right:h*aspect});
      camera.updateProjectionMatrix();
      if(site.visible) markGate();
      renderer.render(scene,camera);
    });
  }
  let removeRoof=false, groundOnly=false;
  function setFlatRoof(flat) {
    flatRoof.visible=flat;
    pitchedRoof.visible=!flat;
    flatButton.setAttribute('aria-pressed',String(flat));
    pitchedButton.setAttribute('aria-pressed',String(!flat));
    // Choosing a roof in a cutaway restores the exterior at the same angle.
    removeRoof=groundOnly=false;
    showLayers();
  }
  pitchedButton.addEventListener('click',()=>setFlatRoof(false));
  flatButton.addEventListener('click',()=>setFlatRoof(true));
  function setParking(enabled) {
    parking.visible=driveway.visible=parkingWalk.visible=enabled;
    plinth.visible=walk.visible=!enabled;
    const rise=enabled ? lift : 0;
    building.position.y=rise;
    for (const {post,landing,joint} of rearPosts) {
      const start=enabled ? joint-rise : 0;
      post.scale.y=landing-0.18-start;
      post.position.y=start+post.scale.y/2;
    }
    for(const post of posts) {
      post.scale.y=high-0.2+rise;
      post.position.y=post.scale.y/2-rise;
      post.position.z=enabled ? 10.30 : 10.82;
    }
    plinthButton.setAttribute('aria-pressed',String(!enabled));
    parkingButton.setAttribute('aria-pressed',String(enabled));
    showLayers();
  }
  plinthButton.addEventListener('click',()=>setParking(false));
  parkingButton.addEventListener('click',()=>setParking(true));
  function showLayers() {
    upper.visible=!groundOnly;
    roofGroup.visible=!groundOnly && !removeRoof;
    roofButton.setAttribute('aria-pressed',String(removeRoof && !groundOnly));
    upperButton.setAttribute('aria-pressed',String(groundOnly));
    ground.visible=!site.visible;
    gateLabel.hidden=!site.visible;
    reset.setAttribute('aria-pressed',String(site.visible));
    houseButton.setAttribute('aria-pressed',String(!site.visible && roofGroup.visible));
    const level=parking.visible ? '۲٫۸۸' : '۱٫۲۰';
    guide.textContent=site.visible ? defaultGuide :
      'کف واحد پایین '+level+' متر از زمین بالاتر است. برای چرخاندن، روی مدل بکشید.';
    if(site.visible) target.copy(siteCenter);
    else target.set(5,groundOnly ? 2.85 : removeRoof ? 4.40 : 4.75,4.2);
    // Use higher lighting inside, and invalidate shadows from hidden parts.
    sun.position.y=roofGroup.visible ? 22 : 52;
    sun.shadow.camera.far=80;
    sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;
    refresh();
  }
  function toggleFloor(isGround) {
    site.visible=false;
    const wasClosed=roofGroup.visible;
    if (isGround) groundOnly=!groundOnly;
    else {
      removeRoof=groundOnly || !removeRoof;
      groundOnly=false;
    }
    if (wasClosed) {
      angle=0.15;
      elevation=1.33;
      zoom=1;
    } else if (!groundOnly && !removeRoof) {
      viewHouse();
      return;
    }
    showLayers();
  }
  roofButton.addEventListener('click',()=>toggleFloor(false));
  upperButton.addEventListener('click',()=>toggleFloor(true));
  function home() {
    site.visible=true;
    removeRoof=groundOnly=false;
    angle=0.36;
    elevation=0.76;
    zoom=1;
    showLayers();
  }
  function viewHouse() {
    site.visible=false;
    removeRoof=groundOnly=false;
    angle=1.23;
    elevation=0.17;
    zoom=1;
    showLayers();
  }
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
  houseButton.addEventListener('click',viewHouse);
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true;
    resize();
  });
  new ResizeObserver(resize).observe(canvas);
  const params=new URLSearchParams(location.search);
  const startParking=params.get('parking')==='1';
  const startFlat=params.get('roof')==='flat';
  setParking(startParking);
  setFlatRoof(startFlat);
  if(startFlat) {
    viewHouse();
    angle=0.76;
    elevation=0.51;
  } else if(startParking) viewHouse();
  else home();
  resize();
})();
