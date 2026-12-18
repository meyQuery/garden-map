// Floor coordinates are metres from the rear left of the ground floor.
const ideas=[
 'A · آشپزخانه در سمت آلاچیق و غذاخوری کنار باغ است. اتاق بزرگ‌ترِ بالا سمت چپ قرار دارد.',
 'B · نشیمن در سمت چپ و آشپزخانه نزدیک ورودی است. درِ کشویی پهن‌تر و نشیمن طبقهٔ بالا به محور باغ دید دارند.',
 'C · تیغهٔ ورودی دید مستقیم از پارکینگ را محدود می‌کند. خواب اصلی در سمت دور از کوچه و میز کار در خواب دوم است.'
]
let upper=false,furnished=true,large=false
function floorDrawing(m,opts,d){
 const {line,rect,poly,dim,text,layer,ink,grey,accent,rust}=d
 const up=opts.upper,soft=opts.furnished,k='ABC'[m]
 const x=t=>39+20*t,y=t=>62+20*t
 const left=up?.85:0,right=12-left,depth=up?6:7.5
 const a=[4.15,3.98,4.32][m],b=a+2.1,r=b+1.8
 const kitchenRight=m===1,front=m===1?3.4:2.6
 const wood=soft?'#e7c89d':'white',cloth='#d2e1d8',pale='#f8f6ee'
 const box=(l,t,w,h,fill='none',weight=.2,color=grey)=>rect(x(l),y(t),20*w,20*h,fill,weight,color)
 const ln=(l,t,j,z,w=.22,col=grey,dash='')=>line(x(l),y(t),x(j),y(z),w,col,dash)
 function oval(l,t,w,h,fill='none'){
  poly(Array.from({length:24},(_,i)=>[x(l+w*Math.cos(i*Math.PI/12)),y(t+h*Math.sin(i*Math.PI/12))]),fill,.19,grey)
 }
 const tag=(l,t,name,en,size=3.35,color=ink,angle=0)=>text(x(l),y(t),name,size,color,angle,en,true)
 function wall(l,t,w,h){layer('WALL');box(l,t,w,h,ink,.38,ink)}
 function horiz(l,t,end,holes){
  let cursor=l
  for(let [start,width,type] of holes){
   wall(cursor,t,start-cursor,.2)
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
 function side(l,holes){
  let cursor=.2
  for(let [start,w,door] of holes){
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
  wall(l,cursor,.2,depth-.2-cursor)
 }
 layer('FLOOR')
 if(up){
  box(-.25,0,12.5,8,soft?'#f1e4cd':'white',.48)
  for(let i=1;i<40;i++){
   let j=i*.2
   if(j>6)ln(-.25,j,12.25,j,.1,'#c4b8a2')
   else for(let z of [-.25,11.15])ln(z,j,z+1.1,j,.1,'#c4b8a2')
  }
  box(-.18,.07,12.36,7.86,'none',.26)
 }
 box(left,0,right-left,depth,soft?pale:'white',0)
 if(soft){
  box(b+.1,.2,1.6,2.7,'#e1ecec',0)
  if(up){box(1.05,.2,a-1.15,5.6,'#f3eadc',0);box(r,.2,10.95-r,5.6,'#f3eadc',0)}
 }
 wall(left,0,right-left,.2)
 side(left,up?[[2.9,1.5]]:[[1.25,1.45],[4.4,1.8]])
 side(right-.2,up?[[2.9,1.5]]:[[1.2,1.3],[3.2,1.1,true],[5.2,1.35]])
 horiz(left,depth-.2,right,up?[[1.72,1.6,'slide'],[5,2,'slide'],[8.68,1.6,'slide']]:[[.85,2.7],[6-front/2,front,'slide'],[8.45,2.7]])
 // Two equal flights share an intermediate landing at the rear.
 wall(a-.1,.2,.1,up?3.55:3.24)
 wall(b,.2,.1,3.24)
 wall(r-.1,.2,.1,up?3.55:2.8)
 wall(b+.1,2.9,.65,.1);wall(b+1.55,2.9,.15,.1)
 swing(b+1.55,2.9,-.8,0,0,-.8)
 if(up){
  wall(a-.1,4.65,.1,1.15);wall(r-.1,4.65,.1,1.15)
  swing(a-.1,3.75,0,.9,-.9,0);swing(r,3.75,0,.9,.9,0)
  if(!soft){tag(a-.44,4.36,'D .90','D .90',2.55);tag(r+.34,4.36,'D .90','D .90',2.55)}
 }else if(m===2)wall(10.3,2.92,.1,1.56)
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
 box(b+.14,.26,1.52,.88,'white')
 ln(b+.14,.26,b+1.66,1.14);ln(b+.14,1.14,b+1.66,.26)
 if(!up){
  box(b+.17,.3,.64,.8,wood);box(b+.96,.3,.64,.8,wood)
  tag(b+.9,.69,'تأسیسات','UTILITY',2.65)
 }
 box(b+.14,1.31,.14,.45,'white')
 oval(b+.5,1.535,.245,.189,'white');oval(b+.51,1.535,.148,.113)
 box(b+.15,2.15,.42,.55,'white')
 box(b+.21,2.24,.27,.36)
 tag(b+.91,1.95,up?'حمام':'سرویس',up?'BATH':'WC',2.95)
 function sofa(l,t,w,h){
  box(l,t,w,h,cloth);box(l+.07,t+.08,w-.14,h-.16,'#f8fbf6')
  if(w>h){ln(l+w/2,t+.08,l+w/2,t+h-.08);ln(l+.08,t+.18,l+w-.08,t+.18)}
  else{ln(l+.07,t+h/2,l+w-.07,t+h/2);ln(l+.16,t+.08,l+.16,t+h-.08)}
 }
 function dining(l,t){
  box(l,t,1.82,.9,wood)
  for(let i=0;i<3;i++)for(let j of [-.4,.93])box(l+.11+i*.58,t+j,.43,.37,cloth)
 }
 function bedroom(l,end,master){
  let center=(l+end)/2,w=master?1.6:1.15
  box(center-w/2,.27,w,2.05,'white')
  box(center-w/2+.03,.87,w-.06,1.4,master?'#9cb9ae':'#c3d6db')
  for(let j of [-1,1])box(center+j*w/4-w*.19,.36,w*.38,.35,pale)
  const edge=l<2?l+.03:end-.59
  box(edge,4.46,.56,1.31,wood)
  ln(edge,4.46,edge+.56,5.77)
  if(!master){
   let desk=l<2?l+.03:end-.56
   box(desk,2.47,.53,1.02,wood);box(l<2?desk+.59:desk-.46,2.78,.41,.42,cloth)
  }
 }
 layer('FURNITURE')
 if(up){
  if(soft){
   bedroom(1.05,a-.1,m!==1);bedroom(r,10.95,m===1)
   sofa(m===1?a+.04:r-.76,4.71,.66,1.03)
   dining(m===2?3.22:6.82,6.55)
   sofa(m===2?7.2:2.86,7,1.8,.76)
  }
  for(let j=0;j<2;j++){
   let master=j===(m===1?1:0)
   tag(j?(r+10.95)/2:(1.05+a-.1)/2,soft?3.35:2.78,master?'خواب اصلی':'خواب دوم',master?'MASTER':'BED 2',3.65)
  }
  tag(6,4.88,'نشیمن خصوصی','LOUNGE',3.35)
  tag(9.63,7.02,'تراس سه‌طرفه','TERRACE',3.8,rust)
  tag(.3,2,'۱٫۱۰ متر','1.10 m',2.9,rust,-90)
 }else{
  let kl=kitchenRight?r+.07:.24,kw=kitchenRight?11.74-kl:a-.4
  box(kl,.24,kw,.61,wood)
  box(kl,.85,.61,1.88,wood)
  ln(kl,2.02,kl+.61,2.02);ln(kl,2.02,kl+.61,2.73);ln(kl,2.73,kl+.61,2.02)
  box(kl+.85,.29,.82,.48,'white')
  box(kl+2.05,.34,.62,.4,'white')
  for(let px of [2.2,2.52])for(let py of [.445,.635])oval(kl+px,py,.073,.073)
  ln(kl+1.26,.29,kl+1.26,.77)
  for(let px of [1.05,1.47])oval(kl+px,.52,.034,.034,grey)
  if(m!==2)box(kl+1.46,2.27,1.86,.68,wood)
  else box(kl+.61,2.13,1.96,.6,wood)
  const closet=kitchenRight?.27:r+.12
  box(closet,.27,2.4,.62,wood)
  tag(closet+1.2,.56,'انبار و کمد','STORAGE',2.8)
  tag(kl+kw*.57,1.54,'آشپزخانه','KITCHEN',3.72)
  tag(11.02,4.13,'ورودی','ENTRY',3.08)
  let dx=kitchenRight?8.62:1.58,sx=kitchenRight?.65:7.55
  if(soft){
   dining(dx,5.36);sofa(sx,4.6,3,.8);sofa(sx,5.55,.8,1.4)
   box(sx+1.28,5.86,1.35,.67,wood)
   box(sx+3.46,5.45,.36,1.48,wood)
   if(!kitchenRight)box(10.97,1.07,.72,1.55,cloth)
   else{box(1.07,1.48,1.92,.72,wood);box(1.75,2.23,.49,.5,cloth)}
  }
  tag(dx+.91,soft?4.44:5.52,'غذاخوری','DINING',3.75)
  tag(sx+1.5,soft?4.15:5.45,'پذیرایی','LIVING',3.75)
  tag(6,6.33,'خروج به باغ','GARDEN',3.12,accent)
 }
 layer('DIMENSIONS')
 const horizDim=(l,t,end,offset)=>dim(x(l),y(t),x(end),y(t),offset,num(end-l))
 const vertDim=(l,t,end,offset)=>dim(x(l),y(t),x(l),y(end),offset,num(end-t))
 const axes=[left,a-.05,b+.05,r-.05,right]
 horizDim(left,0,right,-33)
 if(!soft){
  for(let i=1;i<axes.length;i++)horizDim(axes[i-1],0,axes[i],-21)
  const spans=up?[left,1.72,3.32,5,7,8.68,10.28,right]:[0,.85,3.55,6-front/2,6+front/2,8.45,11.15,12]
  for(let i=1;i<spans.length;i++)horizDim(spans[i-1],depth,spans[i],up?52:12)
  layer('AXES')
  axes.forEach((v,i)=>{
   ln(v,-.55,v,0,.2,grey,'1 .5')
   box(v-.16,-.87,.32,.32,'white')
   tag(v,-.71,String(i+1),String(i+1),3)
  })
  for(let [i,j] of [0,3.44,depth].entries()){
   ln(left-.58,j,left,j,.2,grey,'1 .5')
   box(left-.9,j-.16,.32,.32,'white')
   tag(left-.74,j,'ABC'[i],'ABC'[i],3)
  }
  const jambs=up?[0,2.9,4.4,6]:[0,1.2,2.5,3.2,4.3,5.2,6.55,7.5]
  for(let i=1;i<jambs.length;i++)vertDim(right,jambs[i-1],jambs[i],up?-29:-12)
  const leftJambs=up?[0,2.9,4.4,6]:[0,1.25,2.7,4.4,6.2,7.5]
  if(!up)for(let i=1;i<leftJambs.length;i++)vertDim(left,leftJambs[i-1],leftJambs[i],20)
 }
 vertDim(left,0,depth,up?32:26)
 if(up){horizDim(-.25,8,12.25,25);vertDim(12.25,6,8,-9)}
 else horizDim(0,7.5,12,25)
 text(159,15,'پشت بنا  /  ضلع AB بدون پنجره',3.65,grey,0,'REAR / AB / NO WINDOWS')
 text(244,249,'رو به باغ و استخر  ·  ضلع CD',3.8,accent,0,'GARDEN / CD')
 line(48,17,22,21,.44);line(22,21,26,18,.4);line(22,21,27,22,.4);text(17,21,'N',3.6)
 for(let j=0;j<2;j++)rect(16+20*j,241,20,1.7,j?'white':ink)
 text(28,237,'۲ متر',3.2,ink,0,'2 m')
 layer('SCHEDULE')
 const head=(t,fa,en)=>{rect(309.3,t,102.4,11,'#e1ece9',0);text(360.5,t+5.5,fa,3.9,accent,0,en,true)}
 head(8.4,'ریز مساحت‌ها  /  مترمربع','AREA / m2')
 let stair=2.1*3.24,bath=1.6*2.7
 const wallArea=(right-left)*depth-(right-left-.4)*(depth-.4)+.1*((up?4.7:3.24)+3.24+(up?4.7:2.8)+.8)+(m===2&&!up?.156:0)
 const leftBed=(a-1.15)*5.6,rightBed=(10.95-r)*5.6
 const kitchen=(kitchenRight?11.8-r:a-.3)*2.8,diningZone=3.9*3.2
 let items=up?[
  ['خواب چپ','LEFT BED',leftBed],['خواب راست','RIGHT BED',rightBed],
  ['نشیمن و گردش','LOUNGE / HALL',61.8-wallArea-stair-bath-leftBed-rightBed]
 ]:[['آشپزخانه','KITCHEN',kitchen],['غذاخوری','DINING',diningZone],['پذیرایی، ورودی و گردش','LIVING / ENTRY',90-wallArea-stair-bath-kitchen-diningZone]]
 items.push(['راه‌پله','STAIR',stair],[up?'حمام و سرویس':'سرویس و تأسیسات','WET ROOM',bath],['دیوار و آستانه','WALLS',wallArea],['ناخالص بسته','GROSS',up?61.8:90])
 if(up)items.push(['تراس','TERRACE',38.2],['جمع با تراس','TOTAL',100])
 items.forEach(([name,en,value],i)=>{
  let t=25+9*i
  text(377,t,name,3.45,ink,0,en);text(326,t,num(value),3.6,i>=6?accent:ink,0,num(value),i>=6)
  line(309,t+4.5,412,t+4.5,.15,grey)
 })
 line(343,19.5,343,20.5+9*items.length,.2)
 head(106,'راهنمای نقشه','PLAN NOTES')
 const notes=[
 ['دیوار بیرونی ۲۰ و تیغه ۱۰ سانتی‌متر','WALLS 200 / 100 mm'],
 ['آکس میانی روی مرکز تیغه‌ها','AXES AT PARTITION CENTRES'],
 ['در لولایی D و کشویی S و پنجره W','D DOOR / S SLIDER / W WINDOW'],
 ['عرض در اتاق ۹۰ و سرویس ۸۰ سانتی‌متر','BED DOOR .90 / BATH .80 m'],
 ['پله با دو بازوی یک‌متری و پاگرد یک‌متری','FLIGHTS AND LANDING 1 m'],
 ['۱۸ ارتفاع ۱۷ و کف ۲۸ سانتی‌متر','18 RISERS 170 / GOING 280 mm'],
 ['تهویهٔ مکانیکی سرویس پیش‌بینی شود','MECHANICAL EXHAUST REQUIRED'],
 ['اندازه‌ها به متر و مساحت‌ها تقریبی‌اند','DIMENSIONS m / AREAS APPROX.'],
 [up?'عمق تراس جلو ۲ و کناره‌ها ۱٫۱ متر':'ورودی از سمت کوچه در جبههٔ راست',up?'TERRACE 2.00 / 1.10 m':'ENTRY ON RIGHT'],
 ['ترازها فرضی و نسبت به همکف‌اند','ASSUMED LEVELS FROM GROUND']
 ]
 notes.forEach(([name,en],i)=>text(360.5,123+i*9.3,name,3.18,ink,0,en))
 head(215,'تراز پیشنهادی کف','PROPOSED FFL')
 text(360.5,237,up?'+3.06 m':'±0.00 m',5.5,accent,0,up?'+3.06 m':'+/-0.00 m',true)
 layer('FRAME')
 for(let j of [83,176,309])line(j,253,j,289,.35)
 const code='AR-'+k+(up?'1':'0')+(soft?'F':'T')
 text(45,264,code,5.8,accent,0,code,true)
 text(45,278,'A3   /   1:50',4)
 text(129,264,'پیش‌نویس معماری',4.2,rust,0,'DESIGN REVIEW',true)
 text(129,278,'فاقد تأیید رسمی و مجوز اجرا',3.5,rust,0,'NOT FOR CONSTRUCTION')
 text(242,264,up?'پلان طبقهٔ بالا':'پلان همکف',5.2,ink,0,up?'UPPER FLOOR':'GROUND FLOOR',true)
 text(242,278,soft?'چیدمان پیشنهادی مبلمان':'ابعاد و محورهای معماری',3.6,grey,0,soft?'FURNISHED':'DIMENSIONS')
 text(360,264,modes[m],4.7,accent,0,'OPTION '+k,true)
 text(360,278,'طرح '+k,4,ink,0,k)
}
const selectedFloor=()=>({upper,furnished})
const floorName=()=>'floor-'+'ABC'[mode]+'-'+(upper?'upper':'ground')+'-'+(furnished?'furnished':'technical')
let lastFloor=''
function showFloor(){
 const name=floorName()
 if(lastFloor===name)return
 lastFloor=name
 $('#concept').textContent=ideas[mode]
 $('#floorPaper').innerHTML=sheet(plans[mode],mode,false,selectedFloor())
 $('#floorPaper svg').style.width=large?'1600px':'100%'
 for(let [id,v] of Object.entries({upper,lower:!upper,furnish:furnished,technical:!furnished}))$('#'+id).setAttribute('aria-pressed',v)
 document.querySelectorAll('#choices button').forEach((el,i)=>el.setAttribute('aria-pressed',mode===i))
 $('#floorStatus').textContent='ABC'[mode]+'  /  '+(upper?'بالا · ۱۰۰ مترمربع با تراس':'همکف · ۹۰ مترمربع')
}
$('#choices').innerHTML=modes.map((n,i)=>'<button data-plan="'+i+'">'+'ABC'[i]+' · '+n+'</button>').join('')
$('#lower').onclick=()=>{upper=false;showFloor()}
$('#upper').onclick=()=>{upper=true;showFloor()}
$('#furnish').onclick=()=>{furnished=true;showFloor()}
$('#technical').onclick=()=>{furnished=false;showFloor()}
$('#magnify').onclick=()=>{large=!large;$('#magnify').textContent=large?'نمای کامل':'بزرگ‌نمایی';lastFloor='';showFloor()}
$('#floorPdf').onclick=()=>saveDrawing($('#floorPdf'),sheet(plans[mode],mode,false,selectedFloor()),floorName())
$('#floorCad').onclick=()=>download(new Blob([sheet(plans[mode],mode,true,selectedFloor())],{type:'application/dxf'}),floorName()+'.dxf')
$('#printFloor').onclick=()=>{document.body.classList.add('floorPrint');window.print()}
window.addEventListener('afterprint',()=>document.body.classList.remove('floorPrint'))
