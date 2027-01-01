const sheets=[
 ['ground','همکف','پذیرایی رو به باغ','۹۰ مترمربع زیربنای بسته',[
 ['ابعاد بنا','۱۲ × ۷٫۵ متر'],['آشپزخانهٔ باز','۱۰٫۸ مترمربع'],['گرمایش پیشنهادی','از کف با کنترل هوشمند'],['تراس سه‌طرفه','۴۷٫۶۴ مترمربع'],['تراز کف','۱٫۳۰ متر بالای باغ']],
 'از سمت درِ پارکینگ، هشت پله به تراس می‌رسد. ورودی در ضلع راست بناست و پلهٔ داخلی کنار سرویس به طبقهٔ بالا می‌رود.'],
 ['upper','طبقهٔ بالا','دو خواب با دسترسی به تراس','۱۰۰ مترمربع با تراس',[
 ['فضای بسته','۶۱٫۸ مترمربع'],['تراس سه‌طرفه','۳۸٫۲ مترمربع'],['آشپزخانهٔ باز','۷٫۶ مترمربع'],['پلهٔ داخلی','۱۸ ارتفاع ۱۷ سانتی‌متری'],['تراز کف','۴٫۳۶ متر بالای باغ']],
 'دو اتاق خواب در دو سوی پله قرار دارند. فضای باز آشپزخانه با مسیر عبور مشترک است و پنجرهٔ بالای پیشخوان به باغ دید دارد.'],
 ['parking','پارکینگ و ستون‌ها','دو جای پارک مستقل','۹ محل پیشنهادی ستون',[
 ['فضای هر خودرو','۵ × ۲٫۶۵ متر'],['فاصلهٔ محورهای عرضی','۳٫۵۵ متر'],['فاصلهٔ محورهای طولی','۶٫۱۰ و ۵٫۵۰ متر'],['دهانهٔ آزاد فرضی','۳٫۱۵ متر']],
 'مربع‌ها فقط برای بررسی تداخل با خودرو، ۴۰ × ۴۰ سانتی‌متر فرض شده‌اند. خط‌چین‌ها محورهای پیشنهادی اتصال‌اند. تعیین مقاطع، پی، شناژ و ادامهٔ ستون‌ها در طبقات به محاسبات مهندس سازه نیاز دارد.'],
 ['section','برش و رمپ','اختلاف تراز باغ و پارکینگ','۲٫۶۰ متر از کف تا کف',[
 ['کف پارکینگ','۱٫۳۰ متر زیر باغ'],['ارتفاع آزاد هدف','۲٫۲۰ متر'],['طول افقی رمپ','۱۱ متر'],['شیب میانگین','۱۱٫۸ درصد']],
 'برای مجموعهٔ سقف و کف‌سازی ۴۰ سانتی‌متر فرض شده است. ارتفاع آزاد، گردش خودرو، شیب ابتدا و انتهای رمپ، دفع آب و سطح آب زیرزمینی باید بررسی شوند.'],
 ['site','جانمایی باغ','استقرار روی ضلع AB','ورودی از سمت کوچه',[
 ['دیوار پشت بنا','بدون پنجره'],['فاصله از AB','صفر، پیشنهادی'],['استخر','۸ × ۴ متر'],['محور بنا','۲۲ متر از A']],
 'موقعیت استخر و آلاچیق بر اساس طرح A است. مسیر پیاده از کنار رمپ به پله می‌رسد. مرزها نسبی‌اند و ساخت روی مرز به کنترل برداشت زمین و ضوابط محلی نیاز دارد.']
]
const tabs=document.querySelector('#tabs'), deck=document.querySelector('#sheets')
for(const [i,[id,label,title,lead,rows,note]] of sheets.entries()){
 const n=digits('0'+(i+1))
 tabs.insertAdjacentHTML('beforeend','<button data-plan="'+id+'">'+label+'</button>')
 deck.insertAdjacentHTML('beforeend',`<article data-page="${id}">
 <aside><div class="number">باغ‌ویلا ‌ / ‌ دوبلکس ‌ ‌ ‌ • ‌ ‌ ‌ ${n}</div><h2>${title}</h2><strong>${lead}</strong>
 <dl>${rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
 <p>${note}</p><small>پیش‌طرح برای بررسی ‌ · ‌ فاقد تأیید اجرایی</small></aside>
 <div class="pane"><div class="legend"><span>${label} ‌ / ‌ ابعاد به متر</span><button class="zoom" aria-pressed="false">بزرگ‌نمایی ＋</button></div>
 <div class="scroll"><div class="plan" role="img" aria-label="${title}">${drawing(id)}</div></div></div>
 </article>`)
}
function show(id){
 if(!sheets.some(row=>row[0]===id))id='ground'
 for(const el of deck.children)el.hidden=el.dataset.page!==id
 for(const el of tabs.children)el.setAttribute('aria-pressed',el.dataset.plan===id)
}
tabs.onclick=e=>{
 if(!e.target.dataset.plan)return
 show(e.target.dataset.plan)
 history.replaceState(null,'','#'+e.target.dataset.plan)
}
for(const btn of document.querySelectorAll('.zoom'))btn.onclick=()=>{
 const active=btn.closest('.pane').classList.toggle('zoomed')
 btn.setAttribute('aria-pressed',active)
 btn.textContent=active?'نمای کامل −':'بزرگ‌نمایی ＋'
}
show(location.hash.slice(1))
window.addEventListener('hashchange',()=>show(location.hash.slice(1)))
