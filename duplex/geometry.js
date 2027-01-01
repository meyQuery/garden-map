// Plan A • metres, x parallel to AB and z towards the garden. y is elevation.
const axesX=[.2,6.25,11.8], axesZ=[.2,3.75,7.3]
const columns=axesX.flatMap((x,i)=>axesZ.map((z,j)=>({x,z,id:'ABC'[i]+(j+1)})))
const ab=Math.hypot(41.94,7.11)
const parcel=[[0,0],[41.94,7.11],[45.47,39.01],[2.28,32.84]].map(([x,z])=>[(41.94*x+7.11*z)/ab-16,(41.94*z-7.11*x)/ab])
const roadX=z=>parcel[1][0]+(parcel[2][0]-parcel[1][0])*z/parcel[2][1]
const gates=[1.8,7.5,9.3].map(z=>[roadX(z),z])
const drive=[[12,.15],[24.4,.15],gates[0],gates[1],[24.4,7.35],[12,7.35]]
const footpath=[[15.5,7.75],[roadX(7.75),7.75],[roadX(9.05),9.05],[15.5,9.05]]
const walkPads=[[4.1,11.4,13.2,1.35],[15.8,9.05,1.5,2.35]]
const exitX=4.1,exitW=1.5
const ramp=[[13.4,-1.3],[14.9,-1.3+1.3*.75/9.5],[22.9,-1.3*.75/9.5],[24.4,0]]
function level(x){
 if(x<=13.4)return -1.3
 for(let i=1;i<ramp.length;i++){
  const [a,h]=ramp[i-1],[b,j]=ramp[i]
  if(x<=b)return h+(j-h)*(x-a)/(b-a)
 }
 return 0
}
const bays=[1.795,5.345],carX=7,carW=1.84,carL=4.5
const flight={x:3.85,z:.2,w:2.1,d:3.24}
// Upper-floor footprints shared by the SVG, WebGL cutaway and clearance checks.
// Rectangles use x, z, width and depth. The kitchen zone includes shared access.
const loft={
  zone:[7.95,3.45,3,2.35],
  partition:[[8.05,.2,.1,3.15],[8.05,3.35,.21,.1],[9.16,3.35,1.79,.1],[3.75,4.45,.1,1.35]],
  mainDoor:[3.75,3.55,.9],bedroomDoor:[8.26,3.35,.9],
  furniture:{
    mainBed:[1.6,.27,1.6,2.05], singleBed:[9.48,.27,1.15,2.05],
    mainCloset:[1.08,4.46,.56,1.31], closet:[8.18,.26,.56,1.45],
    counter:[8.23,5.17,2.70,.61], returnTop:[10.32,4.18,.61,.99],
    fridge:[10.29,3.49,.64,.68], couch:[5.20,4.51,1.93,.72],
    terraceSofa:[.08,7,1.48,.76], table:[8.59,6.93,1.48,.74],
    chair1:[8.09,7.09,.42,.42],chair2:[10.15,7.09,.42,.42]
  },
  sink:[8.76,5.24,.7,.46],hob:[10.39,4.35,.47,.62],
  slider:[3.97,1.17,0],picture:[5.14,2.69,.38]
}
const openings=[
 {front:[[.85,2.7,.58],[3.85,1.97,0],[8.45,2.7,.58]],left:[[1.25,1.45,1.04],[4.4,1.8,.7]],right:[[1.2,1.3,.75],[4.2,1.1,0,true],[5.85,1.05,.75]]},
 {front:[[1.72,1.6,0],loft.slider,loft.picture,[8.61,1.57,1.09]],left:[[2.9,1.5,.75]],right:[[.94,1.62,1.02]]}
]
const grids=axesX.map(x=>[x,.2,x,7.3]).concat(axesZ.map(z=>[.2,z,11.8,z]))
// Rear axle follows one arc from D, then a cubic lane change and straight finish.
function route(stall,step=.06){
 const k=roadX(1)-roadX(0),a=Math.atan2(-1,-k),R=4.8,ze=4.3
 const cz=ze+R,zs=cz+R*Math.cos(a),cx=roadX(zs)+2.15+R*Math.sin(a)
 const out=[],c=Math.cos(a),s=Math.sin(a)
 for(let t=4;t>0;t-=step)out.push([roadX(zs)+2.15-t*c,zs-t*s,c,s])
 const n=Math.ceil((Math.PI+a)*R/step)
 for(let i=0;i<n;i++){
  const angle=a-(Math.PI+a)*i/n
  out.push([cx-R*Math.sin(angle),cz+R*Math.cos(angle),Math.cos(angle),Math.sin(angle)])
 }
 const len=cx-15.5
 for(let x=cx;x>carX+3.65;x-=step){
  const u=Math.min(1,(cx-x)/len),s=(stall-ze)*6*u*(1-u)/len,b=Math.hypot(s,1)
  out.push([x,ze+(stall-ze)*u*u*(3-2*u),-1/b,s/b])
 }
 out.push([carX+3.65,stall,-1,0])
 return out
}
function bodyPoint([x,z,c,s],a,b){return [x+a*c-b*s,z+a*s+b*c]}
function outline(p,pad=0){
 const l=-.85-pad,r=3.65+pad,w=carW/2+pad
 return [[l,-w],[r,-w],[r,w],[l,w]].map(([a,b])=>bodyPoint(p,a,b))
}
