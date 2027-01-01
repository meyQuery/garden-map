const digits=v=>String(v).replace(/[0-9]/g,k=>'۰۱۲۳۴۵۶۷۸۹'[+k]).replaceAll('.', '٫')
const sizes=v=>digits((Math.round((v+1e-10)*100)/100).toFixed(2))
function drawing(kind) {
 const ink='#203e3e',grey='#607b78',accent='#167967',rust='#a45b32',wood='#e6c399',cloth='#c4dad1',pale='#faf7ef'
 const measures=kind.endsWith('Dims')
 kind=kind.replace('Dims','')
 const up=kind==='upper', soft=true
 let svg=''
 const views={ground:[-2.85,-1.85,19,12.55],upper:[-2,-1.85,16,12.15],parking:[-1.85,-1.95,18.3,14.4],foundation:[-2,-2.1,16,11.8],motion:[-1,-1.7,36,19.5],section:[-2.8,-9.6,30,17.8],systems:[-2,-1.25,28.5,16.3],site:[-18.7,-3.3,60,38]}
 const box=(x,y,w,h,fill='none',weight=.2,color=grey,rad=0)=>svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+weight/10+'"/>'
 const ln=(x,y,j,z,w=.22,col=grey,dash='')=>svg+='<line x1="'+x+'" y1="'+y+'" x2="'+j+'" y2="'+z+'" stroke="'+col+'" stroke-width="'+w/10+'" stroke-dasharray="'+(dash||'none')+'"/>'
 const oval=(x,y,w,h,fill='none')=>svg+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'" stroke="'+grey+'" stroke-width=".017"/>'
 const poly=(q,fill,c=grey,w=.03)=>svg+='<polygon points="'+q.map(v=>v.join(',')).join(' ')+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>'
 function tag(x,y,t,en='',sz=3.35,color=ink,angle=0){
  svg+='<text transform="translate('+x+' '+y+') rotate('+angle+')" y=".32em" font-size="'+sz*.076+'" fill="'+color+'" font-weight="650">'+t+'</text>'
 }
 function arrow(x,y,j,z,col=rust,w=.42){
  ln(x,y,j,z,w,col)
  const a=Math.atan2(z-y,j-x)
  for(const d of [-.5,.5])ln(j,z,j-w*.56*Math.cos(a+d),z-w*.56*Math.sin(a+d),w,col)
 }
 function dim(x,y,j,z,label,offset=.26){
  ln(x,y,j,z,.16)
  for(const [a,b] of [[x,y],[j,z]])ln(a-.1,b+.1,a+.1,b-.1,.28,ink)
  tag((x+j)/2-(x===j?offset:0),(y+z)/2-(x===j?0:offset),label||digits(Math.hypot(j-x,z-y).toFixed(2)),'',3.4,grey,x===j?-90:0)
 }
 function floor(){
 const holes=openings[+up]
 const left=up?.85:0,right=12-left,depth=up?loft.depth:7.5
 const a=flight.x,b=a+flight.w,r=8.15,kitchenRight=false,front=2.6
 const layer=()=>{}
 function wall(l,t,w,h){layer('WALL');box(l,t,w,h,ink,.38,ink)}
 function horiz(l,t,end,holes){
  let cursor=l
  for(let [start,width,type] of holes){
   if(start-cursor>1e-8)wall(cursor,t,start-cursor,.2)
   layer(type==='slide'?'SLIDERS':'WINDOWS')
   box(start,t,width,.2,'white')
   ln(start,t+.07,start+width*.52,t+.07,.38,accent)
   ln(start+width*.48,t+.13,start+width,t+.13,.38,accent)
   if(!soft)tag(start+width/2,t+.43,(type==='slide'?'S ':'W ')+num(width),(type==='slide'?'S ':'W ')+num(width),2.6)
   cursor=start+width
  }
  wall(cursor,t,end-cursor,.2)
 }
 function swing(l,t,dx,dy,vx,vy){
  layer('DOOR')
  ln(l,t,l+vx,t+vy,.52,accent)
  for(let i=0;i<16;i++){
   let step=n=>[l+dx*Math.cos(n)+vx*Math.sin(n),t+dy*Math.cos(n)+vy*Math.sin(n)]
   ln(...step(i*Math.PI/32),...step((i+1)*Math.PI/32),.15,grey)
  }
 }
 function side(l,holes,end=depth){
  let cursor=.2
  for(let [start,w,sill,door] of holes){
   wall(l,cursor,.2,start-cursor)
   if(door)swing(l,start,0,w,-w,0)
   else{
    layer('WINDOWS')
    box(l,start,.2,w,'white')
    ln(l+.1,start,l+.1,start+w,.45,accent)
   }
   if(!soft)tag(l+(l<1?-.22:.43),start+w/2,(door?'D ':'W ')+num(w),(door?'D ':'W ')+num(w),2.6,grey,-90)
   cursor=start+w
  }
  wall(l,cursor,.2,end-.2-cursor)
 }
 layer('FLOOR')
 if(up){
  for(const [,[x,z,w,h]] of decks){
   box(x,z,w,h,'#f1e4cd',0)
   for(let j=z+.2;j<z+h-.01;j+=.2)ln(x,j,x+w,j,.1,'#c4b8a2')
  }
 }
 else {
  box(-1.4,0,14.8,9.3,'#f1e4cd',.48)
  for(let i=1;i<47;i++){
   let j=i*.2
   if(j>7.5)ln(-1.4,j,13.4,j,.1,'#c4b8a2')
   else for(let z of [-1.4,12])ln(z,j,z+1.4,j,.1,'#c4b8a2')
  }
  box(13.4,7.65,2.1,1.5,'#efe7dc')
  if(!measures)for(let i=0;i<8;i++)ln(13.4+i*.3,7.65,13.4+i*.3,9.15)
  if(!measures)arrow(15.35,8.4,13.55,8.4)
  tag(14.45,7.22,'ورود پیاده','',3.65,rust)
  tag(14.45,9.52,'۸ پله','',3.2)
  if(!measures){tag(6,8.4,'تراس رو به استخر','',4,rust)
  tag(-.7,3.8,'۱٫۴۰ متر','',3.4,rust,-90)
  arrow(12.7,7.85,12.7,4.75)
  arrow(12.7,4.75,12.12,4.75)}
 }
 if(up)for(const piece of enclosed)box(...piece,pale,0)
 else box(left,0,right-left,depth,pale,0)
 if(soft){
  box(6.45,.2,1.6,2.7,'#e1ecec',0)
  if(up){
   for(const room of [loft.front,loft.rear])box(...room,'#f3eadc',0)
   box(...loft.zone,'#ece5d6',0)
   if(!measures)box(1.67,4.35,2.68,1.98,'#dce9df',0,grey,.11)
  }
 }
 if(measures){
  for(const [name,[x,z,w,h]] of spacePlans[+up]){
   const deck=name.startsWith('تراس')
   box(x,z,w,h,deck?'#f4e7d2':name==='پله'?'#dce6e4':'none',0)
   svg+='<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" stroke="#73928b" stroke-dasharray=".08 .05" stroke-width=".017" fill="none"/>'
  }
 }
 wall(left,0,right-left,.2)
 side(left,holes.left)
 side(right-.2,holes.right,up?loft.bedDepth:depth)
 const glazing=holes.front.map(([x,w,h])=>[x,w,h?'window':'slide'])
 if(up){
  horiz(left,depth-.2,loft.split,glazing.filter(([x])=>x<loft.split))
  horiz(loft.split,loft.bedDepth-.2,right,glazing.filter(([x])=>x>=loft.split))
  for(let i=1;i<balconyEdge.length;i++)ln(...balconyEdge[i-1],...balconyEdge[i],.52,ink)
  for(const [x,z] of balconyEdge)box(x-.045,z-.045,.09,.09,ink,0)
 }else horiz(left,depth-.2,right,glazing)
 // Two equal flights share an intermediate landing at the rear.
 wall(a-.1,.2,.1,3.24)
 wall(b,.2,.5,up?2.8:3.24)
 if(!up)wall(r-.1,.2,.1,2.8)
 wall(b+.5,2.9,.65,.1);wall(b+1.95,2.9,.15,.1)
 if(!measures)swing(b+1.95,2.9,-.8,0,0,-.8)
 if(up){
  for(const wallRect of loft.partition)wall(...wallRect)
  ln(5.95,3,5.95,3.44,.45,ink)
  if(!measures){
   const [x,z,w]=loft.mainDoor,[x2,z2,w2]=loft.bedroomDoor
   swing(x,z,0,w,w,0)
   swing(x2,z2+w2,0,-w2,w2,0)
  }
 }
 if(measures){
  const fmt=sizes
  for(const [name,[x,z,w,h]] of spacePlans[+up]){
   const mid=x+w/2,y=z+h/2,pair=fmt(w)+' × '+fmt(h),area=fmt(w*h)+' م²'
   const side=name.startsWith('تراس')&&w<2
   if(name==='داکت'){
    tag(mid,y,pair+' ‌ | ‌ '+area,'',2.92,'white',-90)
   }else if(side){
    if(up){
     tag(mid-.21,y,name,'',3.18,rust,-90)
     tag(mid+.17,y,pair+' ‌ | ‌ '+area,'',3.05,ink,-90)
    }else tag(mid,y,name+' ‌ ‌ '+pair+' ‌ ‌ | ‌ ‌ '+area,'',3.65,rust,-90)
   }else if(h<.5){
    tag(mid,y,pair+' ‌ | ‌ '+area,'',2.45,ink)
   }else{
    const compact=w<2||h<=1.15,dy=h<=1.15?.27:.36
    tag(mid,y-dy,name,'',compact?2.9:4,name.startsWith('تراس')?rust:ink)
    tag(mid,y,pair,'',compact?3:3.75,ink)
    tag(mid,y+dy,area,'',compact?3:3.65,accent)
   }
  }
  if(!up){
   tag(14.45,8.16,'۲٫۱۰ × ۱٫۵۰','',3)
   tag(14.45,8.66,'۳٫۱۵ م²','',3.1,accent)
  }
 }else{
 layer('STAIR')
 box(a,.2,2.1,3.24,soft?'#e7ebe4':'white')
 box(a+1,1.2,.1,2.24,grey)
 for(let i=0;i<=8;i++)ln(a,1.2+i*.28,b,1.2+i*.28,.2)
 ln(a+.5,3.3,a+.5,.7,.42,accent);ln(a+.5,.7,b-.5,.7,.42,accent);ln(b-.5,.7,b-.5,3.32,.42,accent)
 for(let f of [-1,1])ln(b-.5,3.32,b-.5+f*.13,3.07,.42,accent)
 tag(a+1.05,.46,'پله','STAIR',2.9)
 tag(a+1.05,3.65,up?'ورود به طبقه':'شروع پله','18 R / 17 cm',2.8,accent)
 if(!soft)tag(b+1.13,3.19,'D .80','D .80',2.65)
 layer('FIXTURES')
 const bath=b+.4
 box(bath+.14,.26,1.52,.88,'white')
 ln(bath+.14,.26,bath+1.66,1.14);ln(bath+.14,1.14,bath+1.66,.26)
 if(!up){
  box(bath+.17,.3,.64,.8,wood);box(bath+.96,.3,.64,.8,wood)
  tag(bath+.9,.69,'تأسیسات','UTILITY',2.65)
 }
 box(bath+.14,1.31,.14,.45,'white')
 oval(bath+.5,1.535,.245,.189,'white');oval(bath+.51,1.535,.148,.113)
 box(bath+.15,2.15,.42,.55,'white')
 box(bath+.21,2.24,.27,.36)
 tag(bath+.91,1.95,up?'حمام':'سرویس',up?'BATH':'WC',2.95)
 function sofa(l,t,w,h){
  box(l,t,w,h,cloth);box(l+.07,t+.08,w-.14,h-.16,'#f8fbf6')
  if(w>h){ln(l+w/2,t+.08,l+w/2,t+h-.08);ln(l+.08,t+.18,l+w-.08,t+.18)}
  else{ln(l+.07,t+h/2,l+w-.07,t+h/2);ln(l+.16,t+.08,l+.16,t+h-.08)}
 }
 function dining(l,t){
  box(l,t,1.82,.9,wood)
  for(let i=0;i<3;i++)for(let j of [-.4,.93])box(l+.11+i*.58,t+j,.43,.37,cloth)
 }
 function bed([x,z,w,h],color){
  box(x,z,w,h,'white')
  if(w>h){
   box(x+.05,z+.03,w-.65,h-.06,color)
   for(const j of [-1,1])box(x+w-.45,z+h/2+j*h/4-h*.19,.35,h*.38,pale)
   return
  }
  box(x+.03,z+.6,w-.06,h-.65,color)
  for(const j of [-1,1])box(x+w/2+j*w/4-w*.19,z+.09,w*.38,.35,pale)
 }
 layer('FURNITURE')
 if(up){
  const f=loft.furniture
  bed(f.mainBed,'#9cb9ae');bed(f.singleBed,'#c3d6db')
  for(const rect of [f.mainCloset,f.closet,f.fridge]){
   const [x,z,w,d]=rect
   box(x,z,w,d,wood)
   if(rect===f.fridge)ln(x,z,x+w,z+d)
   else if(w>d){
    ln(x,z+.06,x+w*.55,z+.06,.35,ink);ln(x+w*.45,z+.12,x+w,z+.12,.35,ink)
    tag(x+w/2,z+.34,'کمد ریلی','',2.62)
   }else{
    ln(x+w-.06,z,x+w-.06,z+d*.55,.35,ink);ln(x+w-.12,z+d*.45,x+w-.12,z+d,.35,ink)
    tag(x+.24,z+d/2,'کمد ریلی','',2.62,ink,-90)
   }
  }
  ln(4.92,3.43,3.87,3.43,.52,ink)
  for(const top of [f.counter,f.returnTop])box(...top,wood)
  box(...loft.sink,'white',.2,grey,.05)
  box(...loft.hob,'white',.2,grey,.03)
  for(const x of [3.33,3.55])for(const z of [1.49,1.79])oval(x,z,.075,.075)
  oval(1.69,.55,.049,.049,grey)
  sofa(...f.couch)
  box(...f.table,wood)
  for(const chair of [f.chair1,f.chair2]){
   box(...chair,cloth,.2,grey,.045)
   const x=chair[0]+(chair===f.chair1?.055:chair[2]-.055)
   ln(x,chair[1],x,chair[1]+chair[3],.47,accent)
  }
  arrow(5.10,4.55,5.10,7.17,accent,.39)
  tag(8.23,5.51,'خواب اصلی','',2.76)
  tag(9.85,2.77,'خواب دوم','',3.45)
  tag(3,5.92,'نشیمن رو به باغ','',3.75,accent)
  tag(2.15,1.48,'آشپزخانه','',3.25)
  tag(2.15,1.88,'۷٫۲۹ مترمربع','',2.81,rust)
  tag(5.10,7.55,'خروج به تراس','',3.1,accent)
  tag(2.14,7.36,'تراس نشیمن  ‌•‌  عمق ۲ متر','',3.58,rust)
  tag(.3,4.95,'۱٫۱۰ متر','',3.1,rust,-90)
  tag(9.48,7.64,'عمق ۱٫۱۰ متر','',3.14,rust)
  tag(9.61,5.45,'۱٫۶۰ × ۲٫۰۵','',2.62)
  tag(9.55,1.56,'۱٫۰۰ × ۲٫۰۵','',2.83,ink,-90)
 }else{
  let kl=.43,kw=3.25
  box(kl,.24,kw,.61,wood)
  box(kl,.85,.61,1.88,wood)
  ln(kl,2.02,kl+.61,2.02);ln(kl,2.02,kl+.61,2.73);ln(kl,2.73,kl+.61,2.02)
  box(...kitchenSink,'white')
  box(kl+2.05,.34,.62,.4,'white')
  for(let px of [2.2,2.52])for(let py of [.445,.635])oval(kl+px,py,.073,.073)
  ln(kl+1.26,.29,kl+1.26,.77)
  for(let px of [1.05,1.47])oval(kl+px,.52,.034,.034,grey)
  box(kl+1.25,2.27,1.7,.68,wood)
  const closet=kitchenRight?.27:r+.12
  box(closet,.27,2.4,.62,wood)
  tag(closet+1.2,.56,'انبار و کمد','STORAGE',2.8)
  tag(2.42,1.37,'آشپزخانه','',4)
  tag(2.42,1.87,'۱۰٫۷۹ مترمربع','',3.35,accent)
  tag(10.2,4.93,'ورودی','ENTRY',3.08)
  let dx=kitchenRight?8.62:1.58,sx=kitchenRight?.65:7.05
  if(soft){
   dining(dx,5.36);sofa(sx,5.33,2.85,.72);sofa(sx,6.15,.8,.85)
   box(sx+1.28,6.24,1.35,.67,wood)
   box(sx+3.46,5.65,.36,1.34,wood)
   if(!kitchenRight)box(10.97,1.07,.72,1.55,cloth)
   else{box(1.07,1.48,1.92,.72,wood);box(1.75,2.23,.49,.5,cloth)}
  }
  tag(dx+.91,soft?4.44:5.52,'غذاخوری','DINING',3.75)
  tag(sx+1.5,soft?5.07:5.45,'پذیرایی','LIVING',3.75)
  tag(4.85,6.33,'خروج به تراس','GARDEN',3.12,accent)
 }
 }
 if(!up) posts(true)
 dim(left,-.42,right,-.42)
 dim(up?-.25:-1.4,up?9.72:10.12,up?12.25:13.4,up?9.72:10.12)
 const x=up?-1.35:-2.06
 dim(x,0,x,depth)
 dim(x,depth,x,up?gardenEnd:9.3)
 if(up){
  dim(13.45,0,13.45,loft.bedDepth)
  dim(13.45,loft.bedDepth,13.45,bedEnd)
  tag(9.51,8.89,'مجموع با تراس ‌ '+sizes(loftGross+deckGross)+' م²','',3.5,accent)
 }
 tag(6,-1.33,'دیوار پشتی روی ضلع AB','',4.1,accent)
 }
 function posts(labels){
  for(const {x,z,id} of columns){
   box(x-.2,z-.2,.4,.4,rust,.16,'white')
   if(labels)tag(x,z,id,'',2.45,'white')
  }
 }
 function grid(){
  for(let i=0;i<3;i++){
   const x=axesX[i],z=axesZ[i]
   ln(x,-.86,x,7.92,.17,grey,'.12 .12')
   ln(-.8,z,12.08,z,.17,grey,'.12 .12')
   if(i){dim(axesX[i-1],-.66,x,-.66);dim(-.69,axesZ[i-1],-.69,z)}
   tag(x,8.23,'ABC'[i],'',3.85)
   tag(-.35,z,digits(i+1),'',3.6)
  }
  posts(true)
  tag(6,-1.55,'ضلع AB','',4,accent)
 }
 function car(z,i){
  const x=carX
  box(x,z-carW/2,carL,carW,i?'#dcbd9d':'#b4d5cc',.3,ink,.28)
  box(x+1.05,z-.81,2.82,1.62,'#486462',.25,ink,.24)
  box(x+1.56,z-.68,1.84,1.36,'#f9f8f2',.24,grey,.1)
  for(const side of [-1,1]){
   box(x+.13,z+side*.61-.15,.12,.3,'#fffaf1')
   box(x+4.25,z+side*.61-.15,.12,.3,'#b76747')
  }
  tag(x+2.48,z-.16,'پارک '+digits(i+1),'',2.8)
  tag(x+2.48,z+.14,'۵ × ۲٫۶۵','',2.8)
  tag(x+2.48,z-1.12,'۱۳٫۲۵ م²','',3.45,accent)
 }
 function egress(){
  box(exitX,7.35,exitW,4.05,'#f3e5cd')
  for(let j=0;j<=7;j++)ln(exitX,9.3+.3*j,exitX+exitW,9.3+.3*j)
  arrow(4.85,6.1,4.85,11.28,rust,.55)
 }
 function parking(){
  box(0,0,13.4,7.5,'#eef2ee',.35)
  box(0,0,6.05,7.5,'#e1ece5',0)
  box(0,0,13.4,.15,ink)
  box(0,0,.16,7.5,ink)
  box(0,7.35,exitX,.15,ink);box(exitX+exitW,7.35,13.4-exitX-exitW,.15,ink)
  box(13.4,.15,2.47,7.2,'#e5e9e6',0)
  box(13.18,.15,.13,7.2,'#568492')
  grid()
  bays.forEach((z,i)=>{
   box(6.55,z-1.325,5,2.65,'#fffdf7',.18,accent,.09)
   car(z,i)
   arrow(15.48,z,12.08,z)
   tag(14.55,z-.46,'از رمپ','',3.9,rust)
   box(4.45,z+.94,4.75,.8,'#1679671f',0)
   arrow(8.8,z+1.34,4.85,z+1.34,accent,.43)
  })
  box(4.45,3.535,.8,2.75,'#1679671f',0)
  ln(4.85,3.135,4.85,6.685,.49,accent)
  tag(2.94,1.84,'بین وجوه ستون‌ها','',4.55)
  tag(2.94,2.43,'تراز ‎−۱٫۳۰ متر','',3.8,accent)
  tag(2.93,3.04,'۵٫۶۵ × ۶٫۷۰ ‌ | ‌ ۳۷٫۸۶ م²','',3.5)
  tag(2.25,5.34,'گذر ۸۰ سانتی','',4,accent)
  tag(14.72,3.72,'دهانهٔ ۳٫۱۵','',3.6)
  egress()
  tag(2,8.64,'زیر تراس','',3.5,grey);tag(2,9.15,'۱٫۵۰ × ۱٫۹۵ ‌ | ‌ ۲٫۹۳ م²','',3.2)
  tag(2,10.91,'۱٫۵۰ × ۲٫۱۰ ‌ | ‌ ۳٫۱۵ م²','',3.2)
  tag(2,10.36,'۸ پله تا باغ','',3.8,rust)
  box(4.1,11.4,12, .92,'#f3e5cd',0)
  arrow(4.85,11.86,15.92,11.86,rust,.49)
  tag(10.1,11.01,'اتصال به پلهٔ ورودی خانه','',3.75,rust)
  tag(10.1,9.5,'آبروی عرضی در پای رمپ','',3.6,grey)
  ln(12.12,9.28,13.24,7.28,.21,grey)
 }
 function foundation(){
  box(0,0,12,7.5,'#e4edeb',.43,ink)
  for(let x=0;x<12;x+=.32)ln(x,0,x,7.5,.07,'#b6cdca')
  for(const [x,z,a,b] of grids){ln(x,z,a,b,1.42,'#8eada4');ln(x,z,a,b,.34,accent)}
  grid()
  tag(3.2,1.86,'محدودهٔ پی یکپارچه','',4.3)
  tag(3.2,2.49,'طرح مفهومی','',3.8,rust)
  tag(9,1.98,'محور تقویت پی','',4.15)
  tag(3.2,5.48,'شبکهٔ اتصال ستون‌ها','',3.83)
  tag(9,5.5,'زیر پارکینگ','',3.95)
  tag(6,8.96,'لبهٔ پی در ضلع AB داخل ملک می‌ماند','',3.9,accent)
  tag(6,9.45,'خطوط سبز محور پیشنهادی شناژ یا نوار تقویت‌اند','',3.35,grey)
 }
 function motion(){
  const [A,B,D]=parcel
  poly([B,[B[0]+3.6,0],[roadX(17)+3.6,17],[roadX(17),17]],'#e3e7e5')
  box(0,0,12,7.5,'#e4ede8')
  poly(drive,'#eeefea')
  poly(footpath,'#f6dfbd')
  for(const pad of walkPads)box(...pad,'#f6dfbd',0)
  for(const [x] of ramp)ln(x,.15,x,7.35,.32,grey,'.16 .15')
  for(const [x,z] of gates)box(x-.2,z-.2,.4,.4,ink)
  box(13.4,7.65,2.1,1.5,'#efcfaa')
  egress()
  posts(false)
  bays.forEach((z,i)=>{
   const path=route(z,.04),co=i?'#3c6998':accent
   svg+='<g opacity=".11">'
   for(let j=0;j<path.length;j+=5)poly(outline(path[j]),co,co,.02)
   svg+='</g>'
   for(let j=0;j<path.length;j+=90)poly(outline(path[j]),'none',co,.047)
   svg+='<polyline fill="none" stroke="'+co+'" stroke-width=".08" points="'+path.map(p=>p.slice(0,2).join(',')).join(' ')+'"/>'
   car(z,i)
  })
  tag(6,-.91,'پارکینگ','',8)
  tag(18.9,-.91,'رمپ دو مسیر','',8)
  tag(27,-.91,'درِ خودرو','',7.4)
  tag(22.8,8.46,'درِ پیاده','',6.9,rust)
  arrow(32.4,15.35,31.72,12.99,ink,1)
  tag(28.55,14.9,'ورود از D','',7.2)
  tag(10.18,14.5,'سبز و آبی، دو مسیر جایگزین ورود','',7.4,accent)
  tag(10.18,15.86,'خروج با دنده‌عقب در همان مسیر','',6.75,grey)
 }
 function section(){
  const pts=ramp.map(([x,h])=>[x,-h])
  poly([[-2,0],[0,0],[0,1.3],...pts,[26.8,0],[26.8,2.45],[-2,2.45]],'#e0d7c6')
  box(0,1.3,13.4,.15,grey,0);box(0,1.45,12,.43,'#92b4ac',0)
  box(0,-1.3,12,2.6,'#eef4f1',0)
  for(const [y,x,w,l,r] of [[-1.3,0,12,-1.4,14.8],[-4.36,.85,10.3,-.25,12.5]]){
   box(x,y-3.06,w,3.06,pale,0);box(l,y,r,.22,ink,0)
   for(const a of [x,x+w-.2])box(a,y-3.06,.2,3.06,ink,0)
   for(const a of [l,l+r])ln(a,y,a,y-1.04,.5)
  }
  box(.6,-7.42,10.8,.22,ink,0);poly([[.57,-7.42],[6,-8.7],[11.43,-7.42]],'#86a99b',ink,.09)
  for(const x of axesX){box(x-.2,-1.08,.4,2.38,grey,0);box(x-.2,-4.14,.4,2.84,grey,0)}
  box(0,-1.08,12,.18,grey,0)
  ln(-2,0,26.8,0,.26,accent,'.2 .12')
  for(let j=1;j<4;j++)ln(...pts[j-1],...pts[j],.82,ink)
  dim(13.4,2.12,24.4,2.12,'۱۱ متر')
  tag(19.2,-.69,'شیب میانگین ۱۱٫۸٪','',6,rust)
  tag(23.2,-1.54,'تراز باغ ±۰٫۰۰','',5.7,accent)
  tag(6,-5.78,'طبقهٔ بالا  ‎+۴٫۳۶','',6.6)
  tag(3.2,-2.62,'همکف  ‎+۱٫۳۰','',6.3)
  tag(3.22,.54,'پارکینگ  ‎−۱٫۳۰','',5.3)
  dim(-1.95,-1.3,-1.95,1.3,'۲٫۶۰',.36)
  dim(10.98,-.9,10.98,1.3,'۲٫۲۰',.36)
  tag(8.57,.61,'ارتفاع هدف','',4.35)
  tag(12,3.34,'پروفیل طولی رمپ با نمایش ستون‌های محور ۲ در پس‌زمینه','',5.6,grey)
  const xx=x=>(x-13.4)*2+1
  for(let j=1;j<4;j++){
   const [x,y]=ramp[j-1],[a,h]=ramp[j]
   ln(xx(x),4.8-y,xx(a),4.8-h,1,accent)
   dim(xx(x),7.15,xx(a),7.15,digits((a-x).toFixed(2)),.36)
   tag(xx((x+a)/2),5.05+(2-j)*.55,j===2?'۱۳٫۶۸٪':'۶٫۸۴٪','',5,rust)
  }
  tag(12,7.86,'طول قطعات به متر • نمودار شیب بدون مقیاس','',4.68,grey)
 }
 function systems(){
  for(const [x,y,w,d] of [[0,0,12,7.5],[14.85,0,10.3,loft.depth]]){
   const up=x>0,dx=up?14:0
   box(x,y,w,d,pale,.45,ink)
   box(x+.2,.2,w-.4,d-.4,'#e1ece1',.1)
   if(up){
    box(dx+loft.split,d-.2,11.15-loft.split,loft.bedDepth-d+.2,pale,.28,ink)
    box(dx+loft.split+.1,d-.28,4,loft.bedDepth-d+.08,'#e1ece1',0)
   }
   box(dx+3.75,0,2.2,3.44,pale,.23);box(dx+5.95,0,2.2,3,pale,.23)
   box(dx+flight.x,.2,flight.w,flight.d,'#e2dfd8')
   box(dx+6.45,.2,1.6,2.7,'#c2dde5')
   tag(dx+4.9,1.8,'پله','',4.6)
   tag(dx+7.25,1.71,up?'حمام':'سرویس','',4)
   box(dx+6.06,.47,.29,2.4,rust)
   if(up){

    box(dx+loft.zone[0],loft.zone[1],...loft.zone.slice(2),'#ebdfc8',.18)
    for(const [a,b,w,h] of loft.partition)box(dx+a,b,w,h,ink,0)
    for(const [a,b,w,h] of [loft.furniture.counter,loft.furniture.returnTop,loft.furniture.fridge])box(dx+a,b,w,h,wood,.15)
    tag(16.1,1.57,'آشپزخانه','',4.05)
    tag(23,5.22,'خواب ۱','',5.3);tag(23.5,1.74,'خواب ۲','',5.3)
    tag(17.95,5.12,'نشیمن رو به باغ','',4.85)
   }else{
    box(.43,.24,3.25,.61,wood)
    tag(2,1.97,'آشپزخانه','',5.2)
    tag(6,5.51,'پذیرایی و غذاخوری','',5.35)
   }
   box(dx+kitchenSink[0],kitchenSink[1],...kitchenSink.slice(2),'#347693',0)
   oval(dx+1.69,.53,.105,.105,'white')
   tag(dx+6,-.65,up?'طبقهٔ بالا':'همکف','',5.5,accent)
  }
  tag(19.96,7.74,'سینک‌های دو طبقه در یک راستا','',5,'#347693')
  ln(20.24,2.6,20.24,3.43,.34,rust)
  tag(12.8,8.63,'جمع‌آوری آب  /  نمای شماتیک پارکینگ و رمپ','',5.8,ink)
  box(.1,9.61,12,4.44,'#e4edeb')
  box(12.1,9.61,13,4.44,'#eee7d9')
  box(13.2,9.61,.3,4.44,'#347693')
  box(24.4,9.61,.3,4.44,'#347693')
  for(const z of [10.26,12.97])arrow(23.65,z,13.87,z,'#347693',.7)
  tag(18.9,11.67,'آبرو در ابتدا و انتهای رمپ','',5.5)
  tag(6.14,11.84,'پارکینگ و تهویهٔ مستقل','',5.5)
  tag(12.5,14.61,'خروج آب و نیاز به پمپ پس از تعیین تراز تخلیه بررسی شود','',4.6,grey)
 }
 function site(){
  const [A,B,D,C]=parcel
  poly([B,[B[0]+3.6,0],[D[0]+3.6,D[1]],D],'#dddeda')
  poly(parcel,'#e0ead8',accent,.11)
  for(const [x,y] of [[-8,6],[-6,10],[-5,24],[25,24],[29,19],[15,26],[4,28],[16,18],[-.7,21],[26,13]]){
   oval(x,y,1.68,1.68,'#b7ceb1');oval(x-.3,y-.3,1.08,1.08,'#a0bb99')
  }
  box(-1.4,0,14.8,9.3,'#ebd1ac')
  box(0,0,12,7.5,ink)
  box(13.4,7.65,2.1,1.5,'#c28e63')
  poly(drive,'#cbd1cb')
  for(let i=0;i<11;i++)ln(13.4+i,.15,13.4+i,7.35,.5,'#adbbba')
  arrow(24,3.48,13.6,3.48,accent,1.6)
  tag(18.86,5,'۱۱ × ۷٫۲۰ ‌ | ‌ ۷۹٫۲۰ م²','',9)
  tag(18.86,2.17,'رمپ خودرو','',10.7)
  poly(footpath,'#f6e5cb')
  for(const pad of walkPads)box(...pad,'#f6e5cb',.12)
  box(exitX,9.3,exitW,2.1,'#c28e63')
  arrow(28,8.4,14,8.4,rust,1.27)
  arrow(4.85,9.5,4.85,12,rust,1.02)
  arrow(4.85,12,16.55,12,rust,1.02)
  arrow(16.55,12,16.55,8.4,rust,1.02)
  tag(22.8,10.5,'مسیر پیاده','',10.4,rust)
  tag(6,3.02,'دوبلکس','',13,'white');tag(6,4.57,'۱۲ × ۷٫۵ ‌ | ‌ ۹۰ م²','',9,'white')
  box(1,12.9,10,6.2,'#fcf3df')
  box(2,14,8,4,'#64b7c5')
  tag(6,15.48,'استخر ۸ × ۴','',10.6);tag(6,16.58,'۳۲ م²','',10)
  box(-6,19,4,4,'#d7b892')
  tag(-4,20.17,'آلاچیق','',10);tag(-4,21.13,'۴ × ۴','',9);tag(-4,22,'۱۶ م²','',9)
  tag(6,-1.48,'دیوار پشت بنا روی ضلع AB','',11.4,accent)
  tag(33,4.15,'سواره','',10,rust)
  tag(34,8.5,'پیاده','',10,rust)
  ln(...gates[0],...gates[1],3.6,accent);ln(...gates[1],...gates[2],3.6,rust)
  for(const [x,z] of gates)box(x-.2,z-.2,.4,.4,ink)
  ;[A,B,C,D].forEach(([x,y],i)=>tag(x,y+(i<2?-1.1:1.26),'ABCD'[i],'',14))
  tag(12,23.5,'باغ','',14,accent)
  tag(34,16,'کوچه','',11,ink,74)
 }
 ;({ground:floor,upper:floor,parking,section,site,foundation,motion,systems})[kind]()
 return '<svg xmlns="http://www.w3.org/2000/svg" direction="rtl" text-anchor="middle" viewBox="'+views[kind].join(' ')+'">'+svg+'</svg>'
}
