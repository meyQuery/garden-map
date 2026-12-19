(()=>{
 const tags=['pool','aerial','garden','entry','terrace','living','kitchen','bedroom','sunset','night']
 const titles=['کنار استخر','دید هوایی','نمای اصلی از باغ','ورودی','تراس','پذیرایی','آشپزخانه','خواب اصلی','غروب','شب']
 const plansRow=$('#renderPlans'), strip=$('#renderThumbs'), stage=$('#renderImage'),before=$('#beforePhoto'),after=$('#afterPhoto'),split=$('#splitRange'),toggle=$('#splitToggle')
 let active=0,displayed=-1
 const path=i=>'renders/'+'ABC'[mode]+'-'+tags[i]+'.jpg'
 function display(i){
  active=(i+tags.length)%tags.length
  const src=path(active)
  $('#renderHeading').textContent='ABC'[mode]+' · '+titles[active]
  $('#renderNum').textContent=fa(active+1)+' از ۱۰'
  if(after.getAttribute('src')!==src)after.src=src
  after.alt=titles[active]+'، طرح '+'ABC'[mode]
  $('#saveRender').href=$('#openRender').href=src
  if(!split.hidden)before.src='gallery/'+'ABC'[mode]+'-'+(active===8?'pool':tags[active])+'.jpg'
  Array.from(strip.children).forEach((el,j)=>el.setAttribute('aria-pressed',j===active))
 }
 plansRow.innerHTML=modes.map((n,i)=>'<button data-plan="'+i+'">'+'ABC'[i]+' · '+n+'</button>').join('')
 $('#prevRender').onclick=()=>display(active-1)
 $('#nextRender').onclick=()=>display(active+1)
 split.oninput=()=>stage.style.setProperty('--split',split.value+'%')
 toggle.onclick=()=>{
  const enabled=stage.classList.toggle('split')
  toggle.setAttribute('aria-pressed',enabled)
  before.hidden=split.hidden=!enabled
  toggle.textContent=enabled?'نمایش رندر':'مقایسه با مدل اولیه'
  display(active)
 }
 window.updateRenders=()=>{
  if(displayed===mode)return
  displayed=mode
  Array.from(plansRow.children).forEach((el,i)=>el.setAttribute('aria-pressed',mode===i))
  strip.innerHTML=titles.map((name,i)=>'<button><img loading="lazy" alt="" src="'+path(i)+'">'+name+'</button>').join('')
  Array.from(strip.children).forEach((el,i)=>el.onclick=()=>{display(i);if(stage.getBoundingClientRect().top<0)$('#renderHeading').scrollIntoView({block:'start'})})
  display(active)
 }
 window.updateRenders()
})()
