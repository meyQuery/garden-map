// A3 sheet in millimetres. Geometry is shared by the SVG and model-space DXF.
const paper=$('#paper'),num=v=>v.toFixed(2),X=x=>30+x*5,Y=y=>58+y*5
let enlarged=false
function sheet(p,m,cad=false,floor=null){
const key='ABC'[m], ink='#142f38',grey='#527078',accent='#176760',rust='#984327'
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" font-family="Vazirmatn,sans-serif" direction="ltr" aria-label="پلان جانمایی '+key+'"><defs><pattern id="diag" width="2.6" height="2.6" patternUnits="userSpaceOnUse"><path d="M0 2.6L2.6 0" stroke="#93aaa8" stroke-width=".15"/></pattern></defs>'
const entities=[],layers=new Set(['0'])
let layer='FRAME'
function entity(kind,...args){if(cad){layers.add(layer);entities.push(0,kind,8,layer,...args)}}
const pt=(x,y,n=0)=>floor?.ex?[10+n,((x-159)/20).toFixed(6),20+n,((202-y)/20).toFixed(6)]:floor?[10+n,((x-39)/20).toFixed(6),20+n,((62-y)/20).toFixed(6)]:[10+n,((x-30)/5).toFixed(6),20+n,((58-y)/5).toFixed(6)]
function line(x,y,a,b,w=.2,color=ink,dash=''){
 svg+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>'
 if(cad&&dash){
  const len=Math.hypot(a-x,b-y)
  for(let i=0;i<len;i+=3){
   const f=t=>pt(x+(a-x)*t/len,y+(b-y)*t/len,t===i?0:1)
   entity('LINE',...f(i),...f(Math.min(i+2,len)))
  }
 }else entity('LINE',...pt(x,y),...pt(a,b,1))
}
function poly(points,fill='none',w=.22,color=ink,dash=''){
 svg+='<polygon points="'+points.map(t=>t.join(',')).join(' ')+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>'
 if(cad&&w)points.forEach(([x,y],i)=>line(x,y,...points[(i+1)%points.length],w,color,dash))
 if(cad&&fill==='url(#diag)'){
  const sums=points.map(([x,y])=>x+y)
  for(let t=Math.min(...sums)+2.6;t<Math.max(...sums);t+=2.6){
   let hits=[]
   points.forEach(([x,y],i)=>{
    let j=(i+1)%points.length
    if((sums[i]<t)!==(sums[j]<t)){
     const a=x+(points[j][0]-x)*(t-sums[i])/(sums[j]-sums[i])
     hits.push([a,t-a])
    }
   })
   if(hits.length===2)line(...hits[0],...hits[1])
  }
 }
}
function rect(x,y,w,h,...style){poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],...style)}
function text(x,y,t,size=3.1,color=ink,angle=0,en=t,bold=false){
 svg+='<text transform="translate('+x+' '+y+') rotate('+angle+')" text-anchor="middle" y=".31em" font-size="'+size+'" fill="'+color+'" font-weight="'+(bold?700:400)+'">'+t+'</text>'
 if(cad)entity('TEXT',...pt(x,y),40,size*(floor?.0375:.15),1,String(en),50,-angle,72,1,73,2,...pt(x,y,1))
}
function dim(x,y,a,b,off,value){
 const l=Math.hypot(a-x,b-y),u=(a-x)/l,v=(b-y)/l
 const shift=(i,j,d)=>[i-v*d,j+u*d]
 const P=shift(x,y,off),Q=shift(a,b,off)
 line(...P,...Q,.18,grey)
 for(let [i,j] of [[x,y],[a,b]]){
  line(...shift(i,j,Math.sign(off)*.8),...shift(i,j,off+Math.sign(off)*2),.13,grey)
  let [r,t]=shift(i,j,off);line(r-1,t+1,r+1,t-1,.35)
 }
 let rot=Math.atan2(v,u)*180/Math.PI
 if(rot>90)rot-=180
 if(rot< -90)rot+=180
 text(...shift((x+a)/2,(y+b)/2,off+Math.sign(off)*2.65),value,3.15,ink,rot)
}
rect(8,8,404,281,'white',.55)
line(309,8,309,253,.45)
line(8,253,412,253,.5)
if(floor){
 const drawDetail=floor.ex?exteriorDrawing:floorDrawing
 drawDetail(m,floor,{line,rect,poly,dim,text,layer:name=>layer=name,ink,grey,accent,rust})
}else{
let [[x,y],[a,b],[u,v],[g,h]]=p,rs=boxes(p),{deck,walk}=geometry(p)
function box([l,t,w,h],...style){rect(X(l-w/2),Y(t-h/2),w*5,h*5,...style)}
function plot(points,...args){poly(points.map(([l,t])=>[X(l),Y(t)]),...args)}
layer='ROAD'
plot([land[1],land[2],[55.2,30.86],[46.4,0]],'#f0f3f2',.16,grey)
text(273,136,'کوچه',3.6,grey,74,'ROAD')
layer='PATHS'
for(let r of walk)box(r,'#dfe8e4',.14,grey)
plot([[u+3,v-1.75],[gate(4.6),4.6],[gate(8.1),8.1],[u+3,v+1.75]],'url(#diag)',.22)
layer='SITE'
plot(land,'none',.65)
let G=Y(6.35)
line(X(gate(4.6)),Y(4.6),X(gate(8.1)),Y(8.1),1.1,accent)
text(X(gate(6.35))+9,G,'ورود',3,accent,74,'ENTRY')
layer='DIMENSIONS'
let corners=land.map(([l,t])=>[X(l),Y(t)])
corners.forEach(([l,t],i)=>{
 let [r,j]=corners[(i+1)%4]
 dim(l,t,r,j,[-21,-20.3,-13,-11][i],num(sides[i][4]))
 text(l+[-4,4,4,-4][i],t+[-4,-4,4,4][i],'ABDC'[i],4,ink,0,'ABDC'[i],true)
})
text(136,26,'باغ مجاور  ·  بالادست',3.5,grey,0,'ADJOINING GARDEN / HIGH SIDE')
text(177,240,'باغ مجاور  ·  پایین‌دست',3.5,grey,0,'ADJOINING GARDEN / LOW SIDE')
text(29,148,'باغ مجاور',3.4,grey,76,'GARDEN')
layer='TERRACE'
box([x,y+.25,12.5,8],'none',.35,rust,'2 1')
text(X(x),Y(y+5.35),'تراس طبقهٔ بالا',3.1,rust,0,'UPPER TERRACE')
layer='DECK'
if(cad){
 box(deck,'none',.25)
 for(let sign of [-1,1]){
  box([a,b+sign*2.5,10,1],'url(#diag)',0)
  box([a+sign*4.5,b,1,4],'url(#diag)',0)
 }
}else box(deck,'url(#diag)',.25)
const codes=['VILLA','POOL','PARKING','GAZEBO']
rs.forEach((r,i)=>{
 layer=codes[i]
 box(r,['#e2eeeb','#dceff5','#f2f3ef','url(#diag)'][i],i===0?.65:.42)
 let l=X(r[0]),t=Y(r[1])
 if(i===2)line(l-15,t,l+15,t,.2,grey,'2 1')
 if(i===1)for(let k=1;k<=3;k++)line(l-20+1.35*k,t-10,l-20+1.35*k,t+10,.16,grey)
 text(l,t-(i===2?5:2.1),names[i],3.7,ink,0,codes[i],true)
 text(l,t+(i===2?5:3.2),num(r[2])+' × '+num(r[3]),2.8,ink,0,num(r[2])+' x '+num(r[3]))
})
layer='AXES'
let L=X(x-6),R=X(x+6),T=Y(y-3.75),B=Y(y+3.75)
function axis(l,t,r,j,id){
 line(l,t,r,j,.18,grey,'4 1 .6 1')
 svg+='<circle cx="'+l+'" cy="'+t+'" r="2.6" fill="white" stroke="'+grey+'" stroke-width=".23"/>'
 entity('CIRCLE',...pt(l,t),40,.52);text(l,t,id,2.85)
}
axis(L,54,L,B+3,'1');axis(R,54,R,B+3,'2')
axis(L-11,T,R+3,T,'X');axis(L-11,B,R+3,B,'Y')
layer='DIMENSIONS'
dim(30,58,L,58,-11,num(x-6))
dim(L,58,R,58,-11,'12.00')
dim(R,58,X(land[1][0]),58,-11,num(land[1][0]-x-6))
dim(L,T,L,B,3.8,'7.50')
layer='SYMBOLS'
text(34,20,'شمال شبکه',3.4,ink,0,'GRID NORTH')
line(48,28,21,32.58,.44)
poly([[18,33.08],[28,28.7],[26.5,31.64],[29,34]],ink)
text(15,33,'N',3.4)
text(267,22,'جهت دید و افت زمین',3.3,accent,0,'VIEW / FALL')
line(267,27,267,43,.4,accent);line(264,39,267,43,.4,accent);line(270,39,267,43,.4,accent)
for(let i=0;i<4;i++)rect(16+i*12.5,238,12.5,1.8,i%2?'white':ink)
for(let i of [0,5,10])text(16+i*5,244,i+'',3)
text(75,244,'متر',3,ink,0,'m')
layer='SCHEDULE'
function heading(y,t,en){rect(309.3,y,102.4,10,'#e1ece9',0);text(360.5,y+5,t,3.8,accent,0,en,true)}
heading(8.4,'جدول سطوح  /  مترمربع','AREA SCHEDULE / m2')
let green=stats(p)[0]
const rows=[['مساحت زمین','SITE','1358.54'],['سطح اشغال ویلا','VILLA','90.00'],['استخر','POOL','32.00'],['پارکینگ روباز','PARKING','33.00'],['آلاچیق','GAZEBO','16.00'],['فضای سبز تقریبی','GREEN APPROX.',green]]
rows.forEach(([t,en,n],i)=>{let j=23+i*8;text(377,j,t,3.2,ink,0,en);text(326,j,n,3.25);line(309,j+4,412,j+4,.14,grey)})
line(343,18.4,343,67)
heading(68,'فاصله تا خطوط مرزی  /  متر','CLEARANCE TO BOUNDARY LINES / m')
heading(122,'مرکز عناصر نسبت به A  /  متر','CENTRES FROM A / m')
function table(y0,heads,data){
 let w=72/heads.length
 ;['عنصر',...heads].forEach((t,i)=>text(i?309+w*(i-.5):396,y0,t,3,grey,0,i?t:'ITEM'))
 data.forEach((row,i)=>{
  let t=y0+(i+1)*8.5
  text(396,t,names[i],3,ink,0,codes[i])
  row.forEach((n,j)=>text(309+w*(j+.5),t,num(n),3.12))
 })
 for(let i=0;i<5;i++)line(309,y0+4.25+i*8.5,412,y0+4.25+i*8.5,.15,grey)
 for(let i=1;i<=heads.length;i++)line(309+i*w,y0-4,309+i*w,y0+38.25,.15,grey)
}
table(82.5,['AB','BD','CD','AC'],rs.map(margins))
table(136.5,['X','Y'],p.map(([x,y])=>[x,-y]))
heading(176,'راهنما و مبنای ترسیم','LEGEND / ASSUMPTIONS')
;[
['خط‌چین آجری، لبهٔ تراس پیشنهادی','DASHED / TERRACE 2 m FRONT + 1.1 m SIDES'],
['هاشور، کف‌سازی و سقف آلاچیق','HATCH / PAVING AND GAZEBO'],
['آکس‌ها بر لبهٔ بنا و صرفاً برای جانمایی‌اند','SETTING-OUT AXES ONLY'],
['عرض پیاده‌رو ۱٫۵ و مسیر خودرو ۳٫۵ متر','WALK 1.50 m / DRIVE 3.50 m'],
['مبدأ تراز فرضی در بالادست، صفر متر','AB DATUM 0.00 m ASSUMED'],
['پایین‌دست حدود ۵۰ تا ۶۰ سانتی‌متر پایین‌تر','CD APPROX. -0.50 TO -0.60 m'],
['ارتفاع‌ها و مرزها نیاز به برداشت میدانی دارند','VERIFY LEVELS AND BOUNDARIES ON SITE'],
['محور افقی موازی AB و محور قائم رو به بالاست','X PARALLEL TO AB / Y UP']
].forEach(([t,en],i)=>text(360.5,191+i*7.9,t,3.07,ink,0,en))
layer='FRAME'
for(let x of [83,176,309])line(x,253,x,289,.35)
text(45,264,'SP–0'+(m+1),6,accent,0,'SP-0'+(m+1),true)
text(45,278,'A3   /   1:200',4)
text(129,264,'پیش‌نویس برای بررسی',4.2,rust,0,'FOR REVIEW ONLY',true)
text(129,278,'فاقد تأیید رسمی و مجوز اجرا',3.4,rust,0,'NOT APPROVED FOR CONSTRUCTION')
text(242,264,'پلان جانمایی باغ‌ویلا',5.1,ink,0,'GARDEN VILLA / SITE PLAN',true)
text(242,278,'مبنای ترسیم، عکس نقشه و توضیحات مالک',3.25,grey,0,'SOURCE / SURVEY PHOTO AND VOICE NOTE')
text(360,264,modes[m],5,accent,0,['ORIGINAL','VIEW','PRIVACY'][m],true)
text(360,278,'گزینهٔ '+key,3.8,ink,0,'OPTION '+key)
}
if(!cad)return svg+'</svg>'
const dxf=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$EXTMIN',10,-5,20,-47,9,'$EXTMAX',10,77,20,11,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,layers.size]
for(let name of layers)dxf.push(0,'LAYER',2,name,70,0,62,7,6,'CONTINUOUS')
return [...dxf,0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES',...entities,0,'ENDSEC',0,'EOF',''].join('\r\n')
}
function updateSheet(){
 $('#sheetTitle').textContent='شیت فنی جانمایی  /  '+modes[mode]+'  ·  '+'ABC'[mode]
 paper.innerHTML=sheet(plans[mode],mode)
 paper.firstChild.style.width=enlarged?'1650px':'100%'
}
$('#zoom').onclick=()=>{enlarged=!enlarged;$('#zoom').textContent=enlarged?'نمای کامل':'بزرگ‌نمایی';updateSheet()}
function download(data,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(data);link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#cad').onclick=()=>download(new Blob([sheet(plans[mode],mode,true)],{type:'application/dxf'}),'site-'+'ABC'[mode]+'.dxf')
// Single-page A3 PDF containing a 300 dpi rendering. Browser print keeps vectors.
function a3jpeg(jpeg,w,h){
 const pw=420*72/25.4,ph=297*72/25.4
 const stream='q '+pw+' 0 0 '+ph+' 0 0 cm /Sheet Do Q'
 let parts=['%PDF-1.4\n'],offsets=[]
 function obj(...body){offsets.push(new Blob(parts).size);parts.push(offsets.length+' 0 obj\n',...body,'\nendobj\n')}
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>')
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>')
 obj('<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.size+' >>\nstream\n',jpeg,'\nendstream')
 obj('<< /Length '+stream.length+' >>\nstream\n',stream,'\nendstream')
 let start=new Blob(parts).size
 parts.push('xref\n0 6\n0000000000 65535 f \n',...offsets.map(i=>String(i).padStart(10,'0')+' 00000 n \n'),'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
$('#pdf').onclick=()=>saveDrawing($('#pdf'),sheet(plans[mode],mode),'site-'+'ABC'[mode])
async function saveDrawing(button,source,name){
 const w=4960,h=3508
 button.disabled=true
 try{
 const img=new Image()
 let font=$('#vazirmatn').textContent.replaceAll('&','&amp;')
 let markup=source.replace('<svg ','<svg width="'+w+'" height="'+h+'" ').replace('<defs>',()=>'<defs><style>'+font+'</style>')
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)
 await img.decode()
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 let ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0)
 let jpeg=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.98))
 download(a3jpeg(jpeg,w,h),name+'.pdf')
 }catch(e){$(button.id==='pdf'?'#statusTech':button.id==='exPdf'?'#exStatus':'#floorStatus').textContent='ساخت PDF انجام نشد. از چاپ A3 و ذخیره به صورت PDF استفاده کنید.'}
 finally{button.disabled=false}
}
