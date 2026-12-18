// Orthographic views share a model. Coordinates are in metres, z from ground FFL.
const exViews=['حجم','باغ · CD','ورودی · BD','پشت · AB','کنار · AC','برش طولی','برش پله']
const exIDs=['mass','garden','entry','rear','side','long','stair']
const exTitles=['حجم پیشنهادی','نمای باغ','نمای ورودی','نمای پشت','نمای جانبی','برش طولی L','برش عرضی T']
const strategies=[
 'A · قاب سنگی روشن و چوب در بخش میانی نما، ورودی باغ را مشخص می‌کند.',
 'B · درِ کشویی ۳٫۴ متری و نردهٔ شیشه‌ای دید به باغ را باز نگه می‌دارند. سایه‌بان افقی روی نمای باغ امتداد دارد.',
 'C · تیغه‌های چوبی در سمت کوچه دید مورب به تراس را محدود می‌کنند. جدارهٔ باغ باز می‌ماند.'
]
const finishes=[
 ['#e4d7bf','#b0794d','#39494a','#94b6bb'],
 ['#efece4','#bb916b','#243d46','#88b3bd'],
 ['#d4c7b5','#905c3e','#39433f','#89a6a4']
]
let viewIndex=0,evening=false,exBig=false,shownEx=''
function exteriorDrawing(m,o,d){
 const {line,rect,poly,dim,text,layer,ink,grey,accent,rust}=d
 const v=o.view,vol=v===0,cut=v>4,night=o.night&&!cut
 const [stone,wood,metal,glass]=finishes[m]
 const theta=(vol?o.angle:(v-1)*90)*Math.PI/180
 const sn=Math.sin(theta),cs=Math.cos(theta),tilt=vol?.39:0,sc=vol?15:20
 const center=vol?136:202
 function project(X,Y,Z){
  const u=X-6,t=Y-4
  return [159+sc*(u*cs-t*sn),center+sc*((u*sn+t*cs)*Math.sin(tilt)-(Z-(vol?3.15:0))*Math.cos(tilt))]
 }
 function shade(col,f){
  if(col==='none')return col
  return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(col.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')
 }
 const profile=[4.15,3.98,4.32][m],door=m===1?3.4:2.6
 const faces=[0,1,2,3].filter(i=>[cs,sn,-cs,-sn][i]>.0001)
 // Face coordinate along x for front/rear or along y for side walls.
 function face(i,edge,draw){
  const pt=(t,z)=>project(...(i%2?[edge,t,z]:[t,edge,z]))
  const light=(night?.43:1)*[1,.79,.92,.89][i]
  const panel=(l,b,w,h,color,weight=.18,lit=false)=>{
   poly([[l,b],[l+w,b],[l+w,b+h],[l,b+h]].map(a=>pt(...a)),shade(color,lit?1:light),weight,night?'#263841':ink)
  }
  const stroke=(l,b,r,t,width=.14,color=ink)=>line(...pt(l,b),...pt(r,t),width,color)
  draw(panel,stroke)
 }
 function top(l,t,w,h,z,col){
  if(vol)poly([[l,t],[l+w,t],[l+w,t+h],[l,t+h]].map(([a,b])=>project(a,b,z)),shade(col,night?.49:1),.22,ink)
 }
 function band(l,t,w,h,z,th,col){
  for(const i of faces)face(i,[t+h,l+w,t,l][i],panel=>panel(i%2?t:l,z,i%2?h:w,th,col,.31))
  top(l,t,w,h,z+th,col)
 }
 function facade(i,up){
  let base=up?3.06:0,lo=up?.85:0,depth=up?6:7.5
  const l=i%2?0:lo,w=i%2?depth:12-2*lo
  face(i,[depth,12-lo,0,lo][i],(panel,stroke)=>{
   layer('CLADDING')
   panel(l,base,w,2.81,stone,.42)
   for(let j=1;j<=5;j++){
    stroke(l,base+j*.47,l+w,base+j*.47,.11,shade(stone,night?.35:.68))
    for(let n=l+(j%2?.83:1.66);n<l+w;n+=1.66)stroke(n,base+(j-1)*.47,n,base+j*.47,.1,shade(stone,night?.35:.7))
   }
   function timber(a,width){
    layer('TIMBER')
    panel(a,base,width,2.81,wood)
    for(let t=a+.1;t<a+width;t+=.12)stroke(t,base,t,base+2.81,.16,shade(wood,night?.31:.64))
   }
   if(i===0){
    if(m===0)timber(3.92,4.16)
    if(m===1&&up)timber(lo,w)
    if(m===2){timber(l,.62);timber(l+w-.62,.62)}
   }
   if(i===1&&!up)timber(2.84,1.9)
   if(i===2)timber(m===2?7.2:4.7,m===1?2:1.65)
   function opening(t,width,sill,entry=false){
    layer(entry?'ENTRY':'GLAZING')
    const h=2.44-sill,z=base+sill
    panel(t,z,width,h,metal,.3)
    panel(t+.06,z+.06,width-.12,h-.12,entry?wood:night?'#ffd18a':glass,.12,night&&!entry)
    if(entry){
     stroke(t+.84,z+.78,t+.84,z+1.53,.85,metal)
    }else{
     let n=width>2.5?3:2
     for(let j=1;j<n;j++)panel(t+width*j/n-.022,z,.044,h,metal,0)
     for(let j=0;j<n;j++){
      let a=t+j*width/n
      stroke(a+.13,z+h*.61,a+width/n-.12,z+h*.85,.23,night?'#ffe9b6':'#c3dedd')
     }
    }
   }
   if(i===0){
    if(up)for(const [a,w] of [[1.72,1.6],[5,2],[8.68,1.6]])opening(a,w,0)
    else{opening(.85,2.7,.45);opening(6-door/2,door,0);opening(8.45,2.7,.45)}
   }
   if(i===1||i===3){
    if(up)opening(2.9,1.5,.9)
    else if(i===1){opening(1.2,1.3,1.04);opening(3.2,1.1,0,true);opening(5.2,1.35,.65)}
    else{opening(1.25,1.45,1.04);opening(4.4,1.8,.65)}
   }
   if(i!==2){
    layer('LIGHT')
    for(let pos of i%2?[.55,w-.48]:[l+.4,l+w-.4]){
     panel(pos-.07,base+2.05,.14,.24,metal)
     if(night)panel(pos-.1,base+2,.2,.05,'#ffe19b',0,true)
    }
    if(night)panel(l,base+2.75,w,.04,'#ffe8b7',0,true)
   }
  })
 }
 function rail(i){
  // The side returns end at the rear wall, with a short end guard.
  face(i,[8,12.25,0,-.25][i],(panel,stroke)=>{
   const run=(l,w)=>{
    layer('GUARD')
    const n=Math.ceil(w/(m===1?1.55:1.2))
    if(m===1)for(let k=0;k<n;k++){
     const a=l+k*w/n
     stroke(a,3.13,a,4.12,.24,accent)
     stroke(a+.08,3.36,a+.36,3.74,.22,grey)
    }
    else for(let j=0;j<Math.ceil(w/.125);j++){
     let a=l+j*w/Math.ceil(w/.125)
     stroke(a,3.12,a,4.13,.34,metal)
    }
    panel(l,3.06,w,.065,metal,.12)
    panel(l,4.11,w,.05,metal,.16)
    if(m===2&&i===1){
     layer('SCREEN')
     for(let j=0;j<13;j++)panel(.2+j*.18,3.08,.085,2.33,wood,.13)
    }
   }
   if(i===2){run(-.25,1.1);run(11.15,1.1)}
   else if(i===0)run(-.25,12.5)
   else run(0,8)
  })
 }
 if(!cut){
  if(night)rect(9,9,299,243,'#1c303e',0)
  layer('GROUND')
  if(vol){
   const shadow=[[0,0],[12,0],[14,2],[14,9],[2,9],[0,7.5]]
   poly(shadow.map(([a,b])=>project(a,b,-.15)),night?'#142531':'#d9ddd5',0)
  }else{
   rect(16,205,284,4,night?'#142531':'url(#diag)',0)
   line(16,205,300,205,.5,night?'white':ink)
  }
  band(0,0,12,7.5,-.15,.15,metal)
  faces.forEach(i=>facade(i,false))
  layer('TERRACE')
  band(-.25,0,12.5,8,2.81,.25,'#ede5d6')
  if(vol)for(let j=0;j<4;j++)if(!faces.includes(j))rail(j)
  faces.forEach(i=>facade(i,true))
  layer('ROOF')
  band(.85,0,10.3,6,5.87,.25,'#ede5d6')
  band(.85,0,10.3,6,6.12,.45,stone)
  top(1.03,.18,9.94,5.64,6.58,'#afbab5')
  if(m===1&&cs>-.0001){
   layer('CANOPY')
   band(.85,6,10.3,.75,5.73,.14,metal)
  }
  faces.forEach(rail)
 }
 const sx=u=>159+20*u,sy=z=>202-20*z
 const bg=night?'#e7e8df':ink
 if(cut){
  const long=v===5,offset=long?6:4,xx=a=>sx(a-offset)
  const block=(x,z,w,h,color=ink,weight=.32)=>rect(xx(x),sy(z+h),20*w,20*h,color,weight,ink)
  const path=(x,z,j,t,w=.26,col=ink,dash='')=>line(xx(x),sy(z),xx(j),sy(t),w,col,dash)
  const label=(x,z,t,en)=>text(xx(x),sy(z),t,3.55,accent,0,en,true)
  const width=long?12:7.5,l=long?.85:0,r=long?11.15:6
  layer('SLAB')
  rect(15,205,286,7,'url(#diag)',0);line(15,205,301,205,.43)
  block(0,-.15,width,.15)
  if(long)block(-.25,2.81,12.5,.25)
  else{block(0,2.81,.2,.25);block(3.44,2.81,4.56,.25)}
  block(l,5.87,r-l,.25)
  for(let a of [l,r-.18])block(a,6.12,.18,.45)
  layer('WALL')
  if(long){
   for(const a of [0,11.8]){block(a,0,.2,.65);block(a,2.44,.2,.37);path(a+.1,.65,a+.1,2.44,.55,accent)}
   for(let a of [l,r-.2])block(a,3.06,.2,2.81)
   for(let a of [profile-.1,profile+3.8])block(a,3.06,.1,2.81)
   for(let a of [-.25,12.25])block(a-.025,3.06,.05,1.1,metal)
   label((l+profile)/2,4.29,'خواب چپ','LEFT BED')
   label((r+profile+3.8)/2,4.29,'خواب راست','RIGHT BED')
   label(profile+1.9,4.29,'نشیمن خصوصی','LOUNGE')
   label(2,1.25,m===1?'پذیرایی':'غذاخوری',m===1?'LIVING':'DINING')
   label(10,1.25,m===1?'غذاخوری':'پذیرایی',m===1?'DINING':'LIVING')
   label(6,1.25,'فضای تقسیم','HALL')
   dim(xx(0),202,xx(12),202,18,'12.00')
   dim(xx(l),sy(6.57),xx(r),sy(6.57),-12,'10.30')
  }else{
   block(0,0,.2,5.87)
   for(const [x,z] of [[7.3,0],[5.8,3.06]]){
    const cutsDoor=z===0&&profile+.5>=6-door/2
    if(cutsDoor){
     block(x,z+2.44,.2,.37)
     path(x+.1,z,x+.1,z+2.44,.58,accent)
    }else block(x,z,.2,2.81)
   }
   if(m===1)block(6,5.73,.75,.14,metal)
   block(7.95,3.06,.05,1.1,metal)
   layer('STAIR')
   block(.2,1.38,1,.15)
   for(let i=0;i<9;i++){
    let j=3.44-i*.28,z=i*.17
    path(j,z,j,z+.17,.52)
    if(i<8)path(j,z+.17,j-.28,z+.17,.52)
    j=1.2+i*.28;z=1.53+i*.17
    path(j,z,j,z+.17,.26,grey)
    if(i<8)path(j,z+.17,j+.28,z+.17,.26,grey)
   }
   path(1.2,1.38,3.44,0,.52)
   path(1.2,1.38,3.44,2.81,.32,grey)
   path(1.2,2.58,3.44,3.94,.27,grey)
   for(let i=0;i<9;i++)path(1.2+i*.28,1.7+i*.17,1.2+i*.28,2.58+i*.17,.17,grey)
   label(1.1,2.05,'+1.53','+1.53')
   label(4.66,4.32,'نشیمن','LOUNGE');label(6.93,3.67,'تراس','TERRACE')
   label(5.5,1.27,'همکف','GROUND')
   dim(xx(0),202,xx(7.5),202,18,'7.50')
   dim(xx(0),sy(6.57),xx(6),sy(6.57),-12,'6.00')
   dim(xx(6),sy(6.57),xx(8),sy(6.57),-12,'2.00')
   dim(xx(.2),sy(3.06),xx(3.44),sy(3.06),-33,'3.24')
  }
 }else if(!vol){
  const span=v%2?12.5:8
  if(night){
   line(sx(-span/2),221,sx(span/2),221,.2,bg)
   text(159,216,num(span),3.5,bg)
  }else dim(sx(-span/2),sy(2.81),sx(span/2),sy(2.81),75,num(span))
 }
 layer('LEVELS')
 if(!vol){
  for(let [i,z] of [0,3.06,6.12,6.57].entries()){
   const row=sy(z)
   line(12,row,33,row,.19,bg)
   poly([[30,row],[27,row-2.4],[33,row-2.4]],bg,0)
   text(20,row-2.9,i?'+'+num(z):'0.00',3.08,bg)
  }
  for(const z of [0,3.06]){
   line(288,sy(z),298,sy(z),.17,bg)
   line(298,sy(z),298,sy(z+3.06),.17,bg)
   text(302,sy(z+1.53),'3.06',3.2,bg,-90)
  }
  line(288,sy(6.12),298,sy(6.12),.17,bg)
  for(let i=0;i<2;i++)rect(21+i*20,239,20,1.6,i?'none':bg,.18,bg)
  text(41,235,'۲ متر',3.2,bg,0,'2 m')
 }
 text(158,22,exTitles[v],5.3,bg,0,exIDs[v].toUpperCase(),true)
 text(158,33,vol?'دید موازی از زاویهٔ انتخابی':cut?(v===5?'برش موازی جبههٔ باغ، نگاه به پشت بنا':'برش از بازوی اول پله، نگاه به بازوی برگشت'):'تراز مبنا، کف تمام‌شدهٔ همکف',3.5,bg,0,vol?'AXONOMETRIC':cut?'SCHEMATIC SECTION':'LEVELS FROM GROUND FFL')
 text(166,240,cut?'سیاه، اجزای برش‌خورده  ·  خاکستری، اجزای پشت برش':night?'روشنایی پیشنهادی گرم  ·  ۲۷۰۰ تا ۳۰۰۰ کلوین':'سنگ روشن  /  چوب  /  فلز تیره  /  شیشه',3.45,bg,0,cut?'SECTION / PROJECTION':night?'WARM LIGHT 2700 - 3000 K':'STONE / TIMBER / METAL / GLASS')
 layer('NOTES')
 function heading(y,t,en){rect(309.3,y,102.4,11,'#e1ece9',0);text(360.5,y+5.5,t,3.9,accent,0,en,true)}
 heading(8.5,'ترازهای پیشنهادی  /  متر','DESIGN LEVELS / m')
 ;[['زمین مجاور','GRADE','-0.15'],['کف همکف','GROUND','0.00'],['پاگرد','LANDING','+1.53'],['کف بالا و تراس','UPPER','+3.06'],['لبهٔ نرده','GUARD','+4.16'],['بام','ROOF','+6.12'],['لبهٔ جان‌پناه','PARAPET','+6.57']].forEach(([t,en,n],i)=>{
  let yy=25+i*8.4
  text(377,yy,t,3.2,ink,0,en);text(326,yy,n,3.24)
  line(309,yy+4,412,yy+4,.14,grey)
 })
 line(343,19.5,343,79.4,.15)
 heading(81,'مصالح و جزئیات پیشنهادی','FINISH SCHEDULE')
 const finishNames=['تراورتن روشن','چوب فضای باز','آلومینیوم تیره','شیشهٔ شفاف']
 finishes[m].forEach((col,i)=>{
  rect(318,96+9*i,15,5,col,.18)
  text(374,98.5+i*9,finishNames[i],3.24,ink,0,['TRAVERTINE','EXTERIOR WOOD','ALUMINIUM','GLASS'][i])
 })
 const notes=[
  [['قاب چوبی در مرکز و نردهٔ فلزی','TIMBER BAY / METAL GUARD'],['سایه‌بان ۷۵ سانتی‌متری و نردهٔ شیشه‌ای','0.75 m CANOPY / GLASS GUARD'],['پره‌های چوبی سمت کوچه و نردهٔ فلزی','STREET SCREEN / METAL GUARD']][m],
  ['بام تخت با شیب‌بندی داخلی پیشنهادی','FLAT ROOF / INTERNAL FALL'],
  ['نوار نور زیر لبه و چراغ دیواری','LINEAR LIGHT / WALL LIGHT'],
  ['ارتفاع آزاد فرضی ۲٫۸۱ متر','CLEAR HEIGHT 2.81 m'],
  ['ضخامت فرضی سقف با کف‌سازی ۲۵ سانتی‌متر','SLAB AND FINISH 0.25 m']
 ]
 notes.forEach(([t,en],i)=>text(360.5,137+i*8,t,3.1,ink,0,en))
 heading(177,'راهنمای جهت و برش‌ها','SECTION KEY')
 layer('KEY')
 rect(329,198,62,38.75,'none',.46)
 const tx=329+5.16667*(profile+.5)
 line(tx,197,tx,242,.38,rust,'2 1')
 line(323,224.35,397,224.35,.38,accent,'2 1')
 text(tx,194,'T',3.3,rust);text(320,224,'L',3.3,accent)
 text(386,194,'AB',3.1);text(399,216,'BD',3.1);text(383,241,'CD',3.1)
 text(360.5,248,'L = 5.10 m   /   T = '+num(profile+.5)+' m',3.05,grey,0,'L: Y=5.10 / T: X='+num(profile+.5))
 layer('FRAME')
 for(let j of [83,176,309])line(j,253,j,289,.35)
 let code='EL-'+('ABC'[m])+'-'+v
 text(45,264,code,5.6,accent,0,code,true)
 text(45,278,vol?'A3 / NTS':'A3 / 1:50',4)
 text(129,264,'پیش‌نویس معماری',4.2,rust,0,'DESIGN REVIEW',true)
 text(129,278,'فاقد تأیید رسمی و مجوز اجرا',3.4,rust,0,'NOT FOR CONSTRUCTION')
 text(242,264,exTitles[v],5,ink,0,exIDs[v].toUpperCase(),true)
 text(242,278,cut?'مقطع شماتیک معماری':night?'مطالعهٔ نور شب':'مطالعهٔ نور روز',3.6,grey,0,cut?'SCHEMATIC':night?'NIGHT':'DAY')
 text(360,264,modes[m],4.6,accent,0,'ABC'[m],true)
 text(360,278,'گزینهٔ '+'ABC'[m],3.9,ink,0,'OPTION '+'ABC'[m])
}
const exSettings=()=>({ex:true,view:viewIndex,night:evening,angle:+$('#rotation').value})
const exName=()=>'elevation-'+'ABC'[mode]+'-'+exIDs[viewIndex]+(evening&&viewIndex<5?'-night':'')
function showExterior(){
 const model=exSettings(),id=exName()+model.angle+exBig
 if(shownEx===id)return
 shownEx=id
 $('#exPaper').innerHTML=sheet(plans[mode],mode,false,model)
 $('#exPaper svg').style.width=exBig?'1600px':'100%'
 $('#exIdea').textContent=strategies[mode]
 $('#palette').innerHTML=finishes[mode].map((c,i)=>'<span><span class="swatch" style="background:'+c+'"></span>'+['سنگ','چوب','فلز','شیشه'][i]+'</span>').join('')
 $('#exStatus').textContent='ABC'[mode]+' · '+exTitles[viewIndex]+(viewIndex?' · ۱ به ۵۰':' · بدون مقیاس')
 $('#light').hidden=viewIndex>4;$('#light').textContent=evening?'نور روز':'نور شب'
 $('#spin').hidden=viewIndex!==0
 $('#exCad').hidden=!viewIndex
 document.querySelectorAll('#exOptions button').forEach((e,i)=>e.setAttribute('aria-pressed',mode===i))
 document.querySelectorAll('#exTabs button').forEach((e,i)=>e.setAttribute('aria-pressed',viewIndex===i))
}
$('#exOptions').innerHTML=modes.map((n,i)=>'<button data-plan="'+i+'">'+'ABC'[i]+' · '+n+'</button>').join('')
$('#exTabs').innerHTML=exViews.map(n=>'<button>'+n+'</button>').join('')
document.querySelectorAll('#exTabs button').forEach((el,i)=>el.onclick=()=>{viewIndex=i;showExterior()})
$('#rotation').oninput=showExterior
$('#light').onclick=()=>{evening=!evening;showExterior()}
$('#exZoom').onclick=()=>{exBig=!exBig;$('#exZoom').textContent=exBig?'نمای کامل':'بزرگ‌نمایی';showExterior()}
$('#exPrint').onclick=()=>{document.body.classList.add('exPrint');window.print()}
window.addEventListener('afterprint',()=>document.body.classList.remove('exPrint'))
$('#exCad').onclick=()=>download(new Blob([sheet(plans[mode],mode,true,exSettings())],{type:'application/dxf'}),exName()+'.dxf')
$('#exPdf').onclick=()=>saveDrawing($('#exPdf'),sheet(plans[mode],mode,false,exSettings()),exName())
