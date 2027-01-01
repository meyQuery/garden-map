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
// Rectangles use x, z, width and depth. Both sinks use the same coordinates.
const kitchenSink=[1.28,.29,.82,.48]
const loft={
  depth:6.8,bedDepth:7.1,split:6.85, zone:[1.05,.2,2.7,2.7],
  rear:[8.15,.2,2.80,3.70],front:[6.95,4,4,2.9],
  partition:[[8.05,.2,.1,2.85],[6.85,3.9,4.1,.1],[6.85,4,.1,.1],[6.85,5,.1,1.9]],
  mainDoor:[6.95,4.1,.9],bedroomDoor:[8.15,3.05,.85],
  furniture:{
    mainBed:[8.85,4.65,2.05,1.6], singleBed:[9.05,.25,1,2.05],
    mainCloset:[7.02,5.13,.6,1.70], closet:[9.33,3.28,1.60,.60],
    counter:[1.05,.24,2.7,.61], returnTop:[3.14,.85,.61,1.67],
    fridge:[1.08,2.13,.64,.68], couch:[1.88,4.48,2.25,.78],
    table:[1.28,7.94,.68,.65],chair1:[.58,8.02,.48,.49],chair2:[2.18,8.02,.48,.49]
  },
  sink:kitchenSink,hob:[3.21,1.33,.47,.62],
  slider:[4.55,2.1,0],picture:[1.38,2.98,.38]
}
// Two enclosed rectangles and four non-overlapping balcony rectangles.
// The rail follows the stepped outer edge, returning to the side walls at z=3.10.
const enclosed=[[.85,0,loft.split-.85,loft.depth],[loft.split,0,11.15-loft.split,loft.bedDepth]]
const deckStart=3.10,gardenEnd=8.80,bedEnd=8.20
const decks=[
 ['تراس نشیمن',[-.25,loft.depth,loft.split+.25,gardenEnd-loft.depth]],
 ['تراس جلوی خواب',[loft.split,loft.bedDepth,12.25-loft.split,bedEnd-loft.bedDepth]],
 ['تراس چپ',[-.25,deckStart,1.1,loft.depth-deckStart]],
 ['تراس راست',[11.15,deckStart,1.1,loft.bedDepth-deckStart]]
]
const balconyEdge=[[.85,deckStart],[-.25,deckStart],[-.25,gardenEnd],[loft.split,gardenEnd],
 [loft.split,bedEnd],[12.25,bedEnd],[12.25,deckStart],[11.15,deckStart]]
const sumRects=rects=>rects.reduce((sum,[,,w,d])=>sum+w*d,0)
const loftGross=sumRects(enclosed),deckGross=sumRects(decks.map(([,r])=>r))
// Keep the stairwell in the gross area, leave its physical opening in the slab.
const upperSlab=[[.85,0,3,loft.depth],[3.85,0,2.1,.2],[3.85,3.44,2.1,loft.depth-3.44],
 [5.95,0,loft.split-5.95,loft.depth],enclosed[1],...decks.map(([,r])=>r)]
const openings=[
 {front:[[.85,2.7,.58],[3.85,1.97,0],[8.45,2.7,.58]],left:[[1.25,1.45,1.04],[4.4,1.8,.7]],right:[[1.2,1.3,.75],[4.2,1.1,0,true],[5.85,1.05,.75]]},
 {front:[loft.picture,loft.slider,[8.15,2.15,.85]],left:[[.95,1,1.06],[3.35,1.45,.8]],right:[[.94,1.62,1.02]]}
]
// Non-overlapping usable zones, measured to wall faces before column nibs.
const spacePlans=[
 [
  ['آشپزخانه',[.2,.2,3.55,3.04]],['غذاخوری',[.2,3.24,3.55,4.06]],
  ['کمد و فضای جانبی',[8.15,.2,3.65,3.8]],['پذیرایی',[6.45,5.30,5.35,2]],['ورودی',[6.45,4,5.35,1.30]],
  ['گذر به تراس',[3.75,3.44,2.7,3.86]],['پیش‌فضا',[6.45,3,1.7,1]],
  ['سرویس',[6.45,1.14,1.6,1.76]],['تأسیسات',[6.45,.2,1.6,.94]],
  ['تراس باغ',[-1.4,7.5,14.8,1.8]],['تراس چپ',[-1.4,0,1.4,7.5]],['تراس راست',[12,0,1.4,7.5]]
 ],
 [
  ['آشپزخانه',loft.zone],['خواب اصلی',loft.front],['خواب دوم',loft.rear],
  ['نشیمن رو به باغ',[1.05,3.90,5.8,2.7]],['راهرو',[5.95,3,2.1,.9]],
  ['ورودی آشپزخانه',[1.05,2.9,2.7,1]],['مرز پله و نشیمن',[3.75,3.44,2.2,.46]],['حمام',[6.45,.2,1.6,2.7]],
  ...decks
 ]
]
for(const [i,plan] of spacePlans.entries()){
 plan.push(['پله',[flight.x,flight.z,flight.w,flight.d]],['داکت',[5.95,.2,.50,i?2.80:3.24]])
}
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
