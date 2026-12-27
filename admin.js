(function(){
'use strict';
var G=window.GPS,W=(window.ADMIN_WORKER||'').replace(/\/+$/,'');
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var S={pw:'',repo:'',tab:'texts',br:'main',q:'',pg:0,demo:false,pick:''},D=null,pend={},dirty=false;
var SOC=[['facebook','فيسبوك'],['instagram','إنستجرام'],['tiktok','تيك توك'],['youtube','يوتيوب'],['telegram','تيليجرام']];
var TABS=[['texts','النصوص'],['images','الصور والفيديو'],['sections','الأقسام'],['items','الأصناف والأسعار'],['pricing','نسب الكميات'],['best','الأكثر مبيعًا'],['branches','الوكلاء والتواصل']];
function toast(m,ms){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},ms||2800)}
function derive(){if(window.ADMIN_REPO)return window.ADMIN_REPO;var h=location.hostname,p=location.pathname.split('/').filter(Boolean)[0];if(/\.github\.io$/.test(h)&&p&&!/\.html?$/.test(p))return h.split('.')[0]+'/'+p;try{return localStorage.getItem('gps_repo')||''}catch(e){return''}}
function api(path,body){return fetch(W+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({password:S.pw,repo:S.repo},body||{}))}).then(function(r){return r.json()}).catch(function(){return{ok:false,error:'تعذّر الاتصال بالـ Worker — تأكد من الرابط في admin-config.js'}})}
function setPath(o,p,v){var a=p.split('.');for(var i=0;i<a.length-1;i++){if(o[a[i]]==null)o[a[i]]={};o=o[a[i]]}var k=a[a.length-1];if(k==='off'&&v===false)delete o[k];else o[k]=v}
function touch(){dirty=true;$('#savebar').hidden=false}
function fld(l,p,v,type,t){return(l?'<label>'+l+'</label>':'')+'<input data-b="'+p+'" '+(t?'data-t="'+t+'" ':'')+'type="'+(type||'text')+'" value="'+esc(v)+'"'+(type==='tel'||type==='number'?' dir="ltr" inputmode="'+(type==='number'?'decimal':'tel')+'"':'')+'>'}
function area(l,p,v,rows,t){return(l?'<label>'+l+'</label>':'')+'<textarea data-b="'+p+'" '+(t?'data-t="'+t+'" ':'')+'rows="'+(rows||3)+'">'+esc(v)+'</textarea>'}
function mainBranch(){return D.branches[0]}
function curBr(){return D.branches.filter(function(x){return x.id===S.br&&!x.same})[0]||D.branches.filter(function(x){return!x.same})[0]}
/* ---------- login ---------- */
function loginView(){S.repo=derive();$('#savebar').hidden=true;
 $('#app').innerHTML='<div class="login card"><h2>لوحة التحكم</h2><div class="hint">جي بي إس للزيوت العطرية</div>'+(S.repo?'':'<label>الريبو (owner/repo)</label><input id="lr" dir="ltr" placeholder="MyDigital-ID/gps-oils">')+'<label>كلمة المرور</label><input id="lp" type="password" autocomplete="current-password"><div class="err" id="le"></div><button class="btn" id="lg" type="button">دخول</button><button class="btn alt" id="ld" type="button" style="margin-top:8px">تجربة محلية (بدون نشر)</button></div>';
 $('#lg').onclick=function(){S.pw=$('#lp').value;if(!S.repo){S.repo=($('#lr').value||'').trim();try{localStorage.setItem('gps_repo',S.repo)}catch(e){}}
  $('#le').textContent='';$('#lg').disabled=true;
  api('/auth').then(function(r){$('#lg').disabled=false;if(!r.ok){$('#le').textContent=r.error||'تعذّر الدخول';return}try{sessionStorage.setItem('gps_pw',S.pw)}catch(e){}load()})};
 $('#lp').onkeydown=function(e){if(e.key==='Enter')$('#lg').click()};
 $('#ld').onclick=function(){S.demo=true;load()}}
function load(){$('#app').innerHTML='<div class="card">جاري التحميل…</div>';
 var p=S.demo?fetch('site-data.json?v='+Date.now()).then(function(r){return r.json()}).then(function(j){return{ok:true,text:JSON.stringify(j)}}):api('/get',{path:'site-data.json'});
 p.then(function(r){if(!r.ok)throw new Error(r.error||'تعذّر تحميل البيانات');D=JSON.parse(r.text);fix();pend={};dirty=false;S.tab='texts';render()}).catch(function(e){$('#app').innerHTML='<div class="card err">'+esc(e.message)+'</div><button class="btn" onclick="location.reload()">رجوع</button>'})}
function fix(){D.settings=D.settings||{};D.settings.social=D.settings.social||{};D.settings.pricing=D.settings.pricing||{};D.texts=D.texts||{};D.images=D.images||{};D.sections=D.sections||[];D.best=D.best||[];D.governorates=D.governorates||[];D.branches.forEach(function(b){b.social=b.social||{};b.items=b.items||[]})}
/* ---------- shell ---------- */
/* كل وكيل له قائمة مستقلة، تبدأ بنسخة من قائمة الفرع الرئيسي */
function copyMain(){return JSON.parse(JSON.stringify(mainBranch().items))}
function ownLists(){var n=0;D.branches.forEach(function(b){if(b.same){b.items=copyMain();delete b.same;n++}});return n}
function render(){if(ownLists())setTimeout(touch,0);$('#app').innerHTML='<header class="top"><b>لوحة التحكم'+(S.demo?' — تجربة محلية':'')+'</b><button type="button" id="out">خروج</button></header><nav class="tabs">'+TABS.map(function(t){return'<button type="button" data-tab="'+t[0]+'" class="'+(S.tab===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</nav><main id="main"></main>';
 $('#out').onclick=function(){if(dirty&&!confirm('في تغييرات لم تُحفظ. تخرج؟'))return;try{sessionStorage.removeItem('gps_pw')}catch(e){}dirty=false;D=null;S.pw='';loginView()};
 var v={texts:vTexts,images:vImages,sections:vSections,items:vItems,pricing:vPricing,best:vBest,branches:vBranches}[S.tab];$('#main').innerHTML=v();
 if(S.tab==='items'){rList()}if(S.tab==='best'){rBest()}if(S.tab==='pricing'){rSpecial()}if(S.tab==='sections'){D.sections.forEach(function(x,i){prev(i)})}window.scrollTo(0,0)}
/* ---------- texts ---------- */
function vTexts(){var s=D.settings,h='<div class="card"><h3>معلومات عامة</h3>'+fld('اسم الموقع (عنوان الصفحة)','settings.title',s.title)+fld('رقم الدعم الفني (الشريط العلوي)','settings.support',s.support,'tel')+area('أرقام صفحة اتصل بنا (سطر لكل رقم بصيغة: الاسم | الرقم)','settings.contacts',(s.contacts||[]).map(function(x){return x.l+' | '+x.p}).join('\n'),5,'contacts')+fld('أقل كمية (جرام)','settings.min',s.min,'number','num')+fld('أحجام الاختيار السريع (جرام) — افصل بفاصلة','settings.sizes',(s.sizes||[]).join(','),'text','nums')+fld('أحجام الكحول (لتر)','settings.lsizes',(s.lsizes||[]).join(','),'text','nums')+'</div>';
 h+='<div class="card"><h3>نص "من نحن"</h3>'+area('','settings.about',s.about,10)+'</div>';
 var g='';G.TEXTS.forEach(function(x){if(x.g!==g){if(g)h+='</div>';g=x.g;h+='<div class="card"><h3>'+x.g+'</h3>'}h+=fld(x.l,'texts.'+x.k,D.texts[x.k]!=null?D.texts[x.k]:x.d)});return h+'</div>'}
/* ---------- images ---------- */
function vImages(){var h='<div class="card hint">الصور بتتصغّر تلقائيًا قبل الرفع. بعد "حفظ ونشر" وتحديث الموقع مرتين بتظهر.</div>';
 G.IMAGES.forEach(function(x){var cur=D.images[x[0]]||x[2],pv=pend[cur]?pend[cur].url:cur;h+='<div class="card imgrow"><img src="'+esc(pv)+'" alt=""><div><b>'+x[1]+'</b><button class="btn alt sm" type="button" data-pick="img:'+x[0]+'">تغيير الصورة</button></div></div>'});
 h+='<div class="card imgrow"><img src="'+(pend['assets/images/share.jpg']?pend['assets/images/share.jpg'].url:'assets/images/share.jpg')+'" alt=""><div><b>صورة المشاركة (واتساب / فيسبوك)</b><button class="btn alt sm" type="button" data-pick="share">تغيير الصورة</button></div></div>';
 h+='<div class="card imgrow"><img src="'+(pend['assets/icons/icon-192.png']?pend['assets/icons/icon-192.png'].url:'assets/icons/icon-192.png')+'" alt=""><div><b>أيقونة التطبيق</b><div class="hint">تتولد منها أيقونات 192 و512 و180 (آيفون)</div><button class="btn alt sm" type="button" data-pick="app">تغيير الأيقونة</button></div></div>';
 var sv=D.images.splash||'assets/video/splash.mp4',sp=pend[sv]?pend[sv].url:sv;
 h+='<div class="card"><h3>فيديو السبلاش</h3><video src="'+esc(sp)+'" muted controls playsinline style="width:100%;max-height:260px;border-radius:10px;background:#000"></video><label class="chk"><input type="checkbox" data-b="settings.splash" data-t="on" '+(D.settings.splash===false?'':'checked')+'> تشغيل السبلاش عند فتح الموقع</label><button class="btn alt sm" type="button" data-pick="video" style="margin-top:8px">رفع فيديو جديد (MP4)</button><div class="hint">يفضّل أقل من 8 ميجا، وطولي 9:16 يملأ الشاشة.</div></div>';
 return h}
function resize(file,w,h,type){return new Promise(function(ok,no){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var cw=w,ch=h;if(!h){var r=Math.min(1,w/im.width);cw=Math.round(im.width*r);ch=Math.round(im.height*r)}var c=document.createElement('canvas');c.width=cw;c.height=ch;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cw,ch);if(h){var sc=Math.max(cw/im.width,ch/im.height),dw=im.width*sc,dh=im.height*sc;x.drawImage(im,(cw-dw)/2,(ch-dh)/2,dw,dh)}else x.drawImage(im,0,0,cw,ch);var u=c.toDataURL(type,.88);ok({url:u,b64:u.split(',')[1]})};im.onerror=no;im.src=fr.result};fr.onerror=no;fr.readAsDataURL(file)})}
function onFile(file){var k=S.pick,ts=Date.now().toString(36),sz={logo:600,hero:1400,features:1400,banner2:1400,bottle:600};
 if(!file)return;
 if(k==='video'){if(file.size>15*1024*1024){toast('الفيديو أكبر من 15 ميجا');return}var fr=new FileReader();fr.onload=function(){var p='assets/video/splash-'+ts+'.mp4';pend[p]={url:fr.result,b64:fr.result.split(',')[1]};D.images.splash=p;touch();render();S.tab='images';render()};fr.readAsDataURL(file);return}
 var job;
 if(k.indexOf('img:')===0){var id=k.slice(4);job=resize(file,sz[id]||1000,0,'image/jpeg').then(function(r){var p='assets/uploads/'+id+'-'+ts+'.jpg';pend[p]=r;D.images[id]=p})}
 else if(k==='share')job=resize(file,1200,0,'image/jpeg').then(function(r){pend['assets/images/share.jpg']=r});
 else if(k==='app')job=Promise.all([192,512,180].map(function(n){return resize(file,n,n,'image/png').then(function(r){return[n,r]})})).then(function(a){a.forEach(function(x){pend[x[0]===180?'assets/apple-touch-icon.png':'assets/icons/icon-'+x[0]+'.png']=x[1]})});
 else if(k.indexOf('sec:')===0){var i=+k.slice(4);job=resize(file,504,334,'image/jpeg').then(function(r){var p='assets/uploads/sec-'+D.sections[i].id+'-'+ts+'.jpg';pend[p]=r;D.sections[i].img=p})}
 else return;
 job.then(function(){touch();var t=S.tab;render();toast('تم اختيار الصورة — اضغط حفظ ونشر')}).catch(function(){toast('تعذّر قراءة الصورة')})}
/* ---------- sections ---------- */
function vSections(){var h='<div class="card"><button class="btn" type="button" data-act="sec-add">+ إضافة قسم</button><div class="hint">كل قسم = مربع في الصفحة الرئيسية. اكتب الكلمة (أو أكثر مفصولة بفاصلة عربية ،) وهتظهر الزيوت المطابقة تحتها.</div></div>';
 D.sections.forEach(function(x,i){var pv=pend[x.img]?pend[x.img].url:x.img;h+='<div class="card"><div class="secrow"><img src="'+esc(pv)+'" alt=""><div>'+fld('','sections.'+i+'.title',x.title)+'<button class="btn alt sm" type="button" data-pick="sec:'+i+'" style="margin-top:6px">تغيير الصورة</button></div></div><label>الكلمات المفتاحية</label><input data-b="sections.'+i+'.kw" data-prev="'+i+'" value="'+esc(x.kw)+'"><div class="prev" id="prev'+i+'"></div><label class="chk"><input type="checkbox" data-b="sections.'+i+'.off" data-inv="1" '+(x.off?'':'checked')+'> يظهر في الرئيسية</label><div class="mv"><button type="button" data-act="sec-up:'+i+'">▲ فوق</button><button type="button" data-act="sec-down:'+i+'">▼ تحت</button></div><button class="del" type="button" data-act="sec-del:'+i+'">حذف القسم</button></div>'});return h}
function prev(i){var s=D.sections[i],el=$('#prev'+i);if(!el)return;var k=G.kwList(s.kw);if(!k.length){el.textContent='اكتب كلمة لتظهر الزيوت المطابقة';return}var it=mainBranch().items.filter(function(x){return!x.off&&G.match(x,k)});el.innerHTML='<b>'+it.length+' زيت</b>'+(it.length?': '+it.slice(0,14).map(function(x){return esc(x.n)}).join(' • ')+(it.length>14?' …':''):' — لا يوجد تطابق')}
/* ---------- items ---------- */
function vItems(){var bs=D.branches.filter(function(b){return!b.same}),b=curBr();S.br=b.id;
 return'<div class="card"><label>القائمة</label><select id="brsel">'+bs.map(function(x){return'<option value="'+x.id+'"'+(x.id===b.id?' selected':'')+'>'+esc(x.id==='main'?'الفرع الرئيسي':x.name)+' ('+x.items.length+')</option>'}).join('')+'</select><label>بحث</label><input id="iq" placeholder="الاسم أو الكود" value="'+esc(S.q)+'"><div class="row2"><button class="btn sm" type="button" data-act="item-add">+ إضافة صنف</button><button class="btn alt sm" type="button" data-act="imp">استيراد Excel / CSV</button></div><label class="chk"><input type="checkbox" data-b="settings.naMain" data-t="on"'+(D.settings.naMain===false?'':' checked')+'> عند «غير متوفر» في فرع، اعرض «اطلبه من الفرع الرئيسي»</label><label>تغيير سعر الكيلو الأصلي</label><div class="row2"><select id="pdir"><option value="up">زيادة</option><option value="down">تخفيض</option></select><div style="display:flex;align-items:center;gap:6px" dir="ltr"><b>%</b><input id="pct" type="number" min="0" inputmode="decimal" placeholder="مثال 5" dir="ltr"></div></div><div class="row2"><button class="btn alt sm" type="button" data-act="pct-all">على الكل</button><button class="btn alt sm" type="button" data-act="pct-res">على النتائج</button></div></div><div id="ilist"></div>'}

/* ---------- تطبيق العمليات على الفروع المختارة ---------- */
function ikey(x){return String(x.c||'').trim()+'|'+G.norm(x.n||'').trim()}
function twins(b,x,cur,i){if(b===cur)return[b.items[i]];var k=ikey(x);return b.items.filter(function(y){return ikey(y)===k})}
function ask(title,extra,has,onOk,onNo){var cur=curBr(),o=document.createElement('div');o.id='askbox';o.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px';
 o.innerHTML='<div class="card" style="width:100%;max-width:420px;max-height:88vh;overflow:auto;margin:0"><h3>'+title+'</h3>'+(extra||'')+'<label class="chk"><input type="checkbox" id="akall"> <b>كل الفروع</b></label>'+D.branches.map(function(b,bi){var ok=has(b);return'<label class="chk"><input type="checkbox" class="akb" value="'+bi+'"'+(ok?(b===cur?' checked':''):' disabled')+'> '+esc(listName(b))+(ok?'':' — غير موجود')+'</label>'}).join('')+'<div class="row2"><button type="button" class="btn sm" id="akok">تأكيد</button><button type="button" class="btn alt sm" id="akno">إلغاء</button></div></div>';
 document.body.appendChild(o);var boxes=$$('.akb',o).filter(function(c){return!c.disabled});
 $('#akall',o).onchange=function(){var v=this.checked;boxes.forEach(function(c){c.checked=v})};
 $('#akno',o).onclick=function(){o.remove();if(onNo)onNo()};
 $('#akok',o).onclick=function(){var sel=boxes.filter(function(c){return c.checked}).map(function(c){return D.branches[+c.value]});if(!sel.length){toast('اختر فرعًا واحدًا على الأقل');return}if(onOk(sel,o)!==false)o.remove()}}
function askItem(i,title,apply){var cur=curBr(),x=cur.items[i];ask(title,'<div class="hint">'+esc(x.n)+' — <bdi>'+esc(x.c)+'</bdi></div>',function(b){return twins(b,x,cur,i).length>0},function(sel){var n=0;sel.map(function(b){return{b:b,l:twins(b,x,cur,i)}}).forEach(function(s){apply(s.b,s.l);n++});touch();rList();toast('تم التنفيذ على '+n+' فرع')},rList)}
function addItem(){var extra='<label>اسم الزيت</label><input id="nn"><label>الكود</label><input id="nc" dir="ltr"><label>سعر الكيلو</label><input id="nk" type="number" inputmode="decimal" dir="ltr">';
 ask('إضافة صنف جديد',extra,function(){return true},function(sel,o){var x={c:$('#nc',o).value.trim(),n:$('#nn',o).value.trim(),k:parseFloat($('#nk',o).value)||0};if(!x.n||!x.c||!(x.k>0)){toast('اكتب الاسم والكود والسعر');return false}
  var n=0;sel.forEach(function(b){if(b.items.some(function(y){return ikey(y)===ikey(x)}))return;b.items.unshift({c:x.c,n:x.n,k:x.k});n++});S.q=x.c;touch();render();toast('تمت الإضافة في '+n+' فرع')})}
function filt(){var b=curBr(),k=G.norm(S.q).trim().split(/\s+/).filter(Boolean),o=[];b.items.forEach(function(x,i){var t=G.norm((x.n||'')+' '+(x.c||'')+' '+(x.h||''));if(k.every(function(w){return t.indexOf(w)>-1}))o.push(i)});return o}
function rList(){var b=curBr(),bi=D.branches.indexOf(b),ids=filt(),per=25,pages=Math.max(1,Math.ceil(ids.length/per));if(S.pg>=pages)S.pg=pages-1;var h='<div class="hint">'+ids.length+' صنف — صفحة '+(S.pg+1)+' من '+pages+'</div>';
 ids.slice(S.pg*per,S.pg*per+per).forEach(function(i){var x=b.items[i],p='branches.'+bi+'.items.'+i;h+='<div class="card"><input data-b="'+p+'.n" value="'+esc(x.n)+'" placeholder="الاسم"><div class="row3"><input data-b="'+p+'.c" value="'+esc(x.c)+'" placeholder="الكود" dir="ltr"><input data-price="'+i+'" type="number" inputmode="decimal" dir="ltr" value="'+esc(x.k)+'" placeholder="'+(x.u==='L'?'سعر اللتر':'سعر الكيلو')+'">'+(b.id!=='main'?'<input data-b="'+p+'.h" value="'+esc(x.h||'')+'" placeholder="بيت العطر">':'<span></span>')+'</div><label class="chk"><input type="checkbox" data-b="'+p+'.off" data-inv="1" '+(x.off?'':'checked')+'> يظهر في الموقع</label><label class="chk"><input type="checkbox" data-na="'+i+'"'+(x.na?' checked':'')+'> غير متوفر حالياً</label><button class="del" type="button" data-act="item-del:'+i+'">حذف</button></div>'});
 h+='<div class="pager"><button type="button" data-act="pg:-1">السابق</button><button type="button" data-act="pg:1">التالي</button></div>';$('#ilist').innerHTML=h}
function applyPct(res){var p=Math.abs(parseFloat($('#pct').value)),down=$('#pdir').value==='down';if(!p){toast('اكتب النسبة');return}if(down&&p>=100){toast('نسبة التخفيض لازم تكون أقل من 100');return}var word=down?'تخفيض':'زيادة';if(down)p=-p;var cur=curBr(),keys=null;if(res){keys={};filt().forEach(function(i){keys[ikey(cur.items[i])]=1})}
 function hit(b){return b.items.filter(function(x){return!keys||keys[ikey(x)]})}
 ask(word+' '+Math.abs(p)+'% — تغيير سعر الكيلو الأصلي','<div class="hint">'+(res?'على أصناف نتائج البحث':'على كل الأصناف')+'</div>',function(b){return hit(b).length>0},function(sel){var n=0;sel.forEach(function(b){hit(b).forEach(function(x){x.k=Math.round(x.k*(1+p/100));n++})});touch();rList();toast('تم تعديل '+n+' سعر')})}
/* import */
function parseCSV(t){var d=t.indexOf('\t')>-1?'\t':(t.split(';').length>t.split(',').length?';':','),rows=[],r=[],c='',q=false;for(var i=0;i<t.length;i++){var ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==d){r.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;r.push(c);rows.push(r);r=[];c=''}else c+=ch}if(c!==''||r.length){r.push(c);rows.push(r)}return rows}
function mapRows(rows){var ci=-1,ni=1,pi=2,hs=-1,hi=-1;for(var r=0;r<Math.min(6,rows.length);r++){var row=rows[r].map(function(x){return String(x==null?'':x).trim()}),n=row.findIndex(function(x){return/صنف|اسم|name|item/i.test(x)}),p=row.findIndex(function(x){return/سعر|price|كجم|كغ|kg|جرام|gram/i.test(x)});if(n>-1&&p>-1){hi=r;ni=n;pi=p;ci=row.findIndex(function(x){return/كود|code/i.test(x)});hs=row.findIndex(function(x){return/بيت|house|brand|شركة/i.test(x)});break}}
 if(hi<0){ci=0;ni=1;pi=2}
 var out=[];rows.slice(hi+1).forEach(function(r){var n=String(r[ni]==null?'':r[ni]).trim(),p=parseFloat(String(r[pi]==null?'':r[pi]).replace(/[^\d.]/g,''));if(!n||!(p>0))return;out.push({c:ci>-1?String(r[ci]||'').trim():'',n:n,k:p,h:hs>-1?String(r[hs]||'').trim():''})});return out}
function importFile(file){var name=file.name.toLowerCase();var go=function(rows){var it=mapRows(rows);if(!it.length){toast('ما لقيتش أصناف في الملف — تأكد من الأعمدة: الكود / الاسم / السعر');return}importUI(it)};
 if(/\.(xlsx|xls)$/.test(name)){var load=window.XLSX?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  load.then(function(){var fr=new FileReader();fr.onload=function(){var wb=XLSX.read(new Uint8Array(fr.result),{type:'array'});go(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}))};fr.readAsArrayBuffer(file)}).catch(function(){toast('تعذّر تحميل قارئ Excel — احفظ الملف CSV وجرّب')})}
 else{var fr=new FileReader();fr.onload=function(){go(parseCSV(String(fr.result).replace(/^\uFEFF/,'')))};fr.readAsText(file,'utf-8')}}
function importUI(items){var mx=Math.max.apply(null,items.map(function(x){return x.k})),o=document.createElement('div');o.className='ov';
 o.innerHTML='<div class="box"><h3>استيراد '+items.length+' صنف</h3><label>طريقة الاستيراد</label><select id="im"><option value="merge">إضافة وتحديث (بالكود أو الاسم)</option><option value="replace">استبدال القائمة بالكامل</option></select><label>السعر في الملف</label><select id="iu"><option value="auto"'+'>تلقائي ('+(mx<100?'للجرام':'للكيلو')+')</option><option value="kg">للكيلو</option><option value="g">للجرام</option></select><div class="hint">مثال: '+esc(items[0].n)+' — '+items[0].k+'</div><div class="row2" style="margin-top:12px"><button class="btn" id="iok" type="button">تنفيذ</button><button class="btn alt" id="ino" type="button">إلغاء</button></div></div>';document.body.appendChild(o);
 $('#ino',o).onclick=function(){o.remove()};
 $('#iok',o).onclick=function(){var u=$('#iu',o).value,mul=u==='g'||(u==='auto'&&mx<100)?1000:1,b=curBr(),mode=$('#im',o).value,pre=b.id==='main'?'GPS':'N'+b.id.toUpperCase().slice(0,3);
  items.forEach(function(x){x.k=Math.round(x.k*mul)});
  if(mode==='replace'){var was=b.items;b.items=items.map(function(x,i){var r={c:x.c||pre+String(i+1).padStart(3,'0'),n:x.n,k:x.k};if(x.h)r.h=x.h;var old=was.filter(function(y){return y.pr&&y.c===r.c&&y.n===r.n})[0];if(old)r.pr=old.pr;return r})}
  else{items.forEach(function(x){var f=b.items.filter(function(y){return x.c?y.c===x.c:y.n===x.n})[0];if(f){f.k=x.k;if(x.h)f.h=x.h}else{var r={c:x.c||pre+String(b.items.length+1).padStart(3,'0'),n:x.n,k:x.k};if(x.h)r.h=x.h;b.items.push(r)}})}
  o.remove();touch();S.q='';S.pg=0;render();toast('تم الاستيراد — اضغط حفظ ونشر')}}
/* ---------- quantity percentages ---------- */
var TIERS=[['disc1000','كيلو فأكثر — خصم %'],['m500','من نصف لأقل من كيلو — زيادة %'],['m250','من ربع لأقل من نصف — زيادة %'],['m30','من 30 جم لأقل من ربع — زيادة %']];
function tierFields(path,v){return TIERS.map(function(t){return'<label>'+t[1]+'</label><input type="number" min="0" step="0.1" inputmode="decimal" dir="ltr" placeholder="فارغة = بدون" data-b="'+path+'.'+t[0]+'" data-t="opt" value="'+esc(v[t[0]]==null?'':v[t[0]])+'">'}).join('')}
function example(it){return'على هذا الصنف: '+[[1000,'كيلو'],[500,'نصف'],[250,'ربع'],[50,'50 جم']].map(function(x){return x[1]+' '+G.price(it,x[0],D.settings)}).join(' • ')+' ج.م'}
function listName(b){return b.id==='main'?'الفرع الرئيسي':b.name}
function vPricing(){return'<div class="card"><h3>١- نسب عامة لكل الزيوت</h3><div class="hint">كل الخانات اختيارية. لا تنطبق على الأصناف المباعة باللتر.</div>'+tierFields('settings.pricing',D.settings.pricing)+'</div><div class="card"><h3>٢- أصناف لها إعداد خاص</h3><label>ابحث عن صنف لإضافته</label><input id="sq" placeholder="الاسم أو الكود"><div class="res" id="sres"></div></div><div id="splist"></div>'}
function rSpecial(){var h='',n=0;D.branches.forEach(function(b,bi){if(b.same)return;b.items.forEach(function(x,i){if(!x.pr)return;n++;var p='branches.'+bi+'.items.'+i+'.pr';
  h+='<div class="card"><b>'+esc(x.n)+'</b> <small dir="ltr">'+esc(x.c)+'</small><div class="hint">'+esc(listName(b))+'</div><select data-prmode="'+bi+':'+i+'"><option value="custom"'+(x.pr.mode==='custom'?' selected':'')+'>نسب خاصة بدل العامة</option><option value="exempt"'+(x.pr.mode==='exempt'?' selected':'')+'>مستثنى من الزيادة (بسعر الكيلو)</option></select>'+(x.pr.mode==='custom'?tierFields(p,x.pr):'')+'<div class="prev" data-ex="'+bi+':'+i+'">'+example(x)+'</div><button type="button" class="del" data-act="sp-del:'+bi+':'+i+'">إلغاء (يرجع للنسب العامة)</button></div>'})});
 $('#splist').innerHTML='<div class="hint">الأصناف المعدلة: '+n+'</div>'+h}
function sSearch(){var k=G.norm($('#sq').value).trim().split(/\s+/).filter(Boolean),o=[];if(k.length)D.branches.forEach(function(b,bi){if(b.same)return;b.items.forEach(function(x,i){if(x.pr||x.u==='L')return;var t=G.norm(x.n+' '+x.c);if(k.every(function(w){return t.indexOf(w)>-1}))o.push('<button type="button" data-act="sp-add:'+bi+':'+i+'"><span>'+esc(x.n)+'<br><small>'+esc(listName(b))+'</small></span><small dir="ltr">'+esc(x.c)+'</small></button>')})});$('#sres').innerHTML=o.slice(0,12).join('')}
function examples(){$$('[data-ex]').forEach(function(e){var a=e.dataset.ex.split(':');e.textContent=example(D.branches[+a[0]].items[+a[1]])})}
/* ---------- best sellers ---------- */
function vBest(){return'<div class="card"><h3>الأكثر مبيعًا (الصفحة الرئيسية للمنتجات)</h3><div id="blist"></div><label>أضف صنفًا</label><input id="bq" placeholder="ابحث بالاسم أو الكود"><div class="res" id="bres"></div></div>'}
function rBest(){var h='';D.best.forEach(function(x,i){h+='<div class="brow"><span>'+esc(x.n)+' <small dir="ltr">'+esc(x.c)+'</small></span><button type="button" data-act="b-up:'+i+'">▲</button><button type="button" data-act="b-down:'+i+'">▼</button><button type="button" data-act="b-del:'+i+'">✕</button></div>'});$('#blist').innerHTML=h||'<div class="hint">لا يوجد — أضف أصناف من الأسفل</div>'}
function bSearch(){var k=G.norm($('#bq').value).trim().split(/\s+/).filter(Boolean),h='';if(k.length){mainBranch().items.filter(function(x){var t=G.norm(x.n+' '+x.c);return k.every(function(w){return t.indexOf(w)>-1})}).slice(0,12).forEach(function(x){h+='<button type="button" data-act="b-add:'+esc(x.c)+'|'+esc(x.n)+'"><span>'+esc(x.n)+'</span><small dir="ltr">'+esc(x.c)+'</small></button>'})}$('#bres').innerHTML=h}
/* ---------- branches ---------- */
function vBranches(){var h='<div class="card"><button class="btn" type="button" data-act="br-add">+ إضافة وكيل جديد</button></div>';
 D.branches.forEach(function(b,i){var main=b.id==='main',p='branches.'+i,so=main?'settings.social':p+'.social',go=D.governorates.slice();if(b.gov&&go.indexOf(b.gov)<0)go.push(b.gov);
  h+='<div class="card"><h3>'+(main?'الفرع الرئيسي — التواصل والسوشيال':esc(b.name))+'</h3>'+(main?'':'<label>المحافظة</label><select data-b="'+p+'.gov">'+go.map(function(g){return'<option'+(g===b.gov?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select>')+fld('الاسم',p+'.name',b.name)+fld('العنوان',p+'.address',b.address)+fld('رقم واتساب الطلبات (بالصيغة الدولية مثل 201012345678)',p+'.wa',b.wa,'tel');
  SOC.forEach(function(s){h+=fld(s[1],so+'.'+s[0],(main?D.settings.social:b.social)[s[0]]||'','url')});
  if(!main){h+='<label>قائمة الأصناف ('+b.items.length+' صنف)</label><button class="btn alt sm" type="button" data-act="br-list:'+b.id+'" style="margin-top:8px">تعديل أصناف وأسعار هذا الوكيل</button><button class="btn alt sm" type="button" data-act="br-copy:'+i+'" style="margin-top:8px">استبدالها بنسخة من الفرع الرئيسي</button>'+'<button class="del" type="button" data-act="br-del:'+i+'">حذف الوكيل</button>'}
  h+='</div>'});return h}
/* ---------- save ---------- */
function dl(name,data,b64){var a=document.createElement('a');a.href=b64?'data:application/octet-stream;base64,'+data:URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
function save(){var btn=$('#sv');btn.disabled=true;btn.textContent='جاري الحفظ…';var data=JSON.stringify(D);
 var fin=function(){btn.disabled=false;btn.textContent='حفظ ونشر التغييرات'};
 if(S.demo){dl('site-data.json',data);Object.keys(pend).forEach(function(p){dl(p.split('/').pop(),pend[p].b64,true)});fin();toast('تجربة محلية: نزّلت الملفات بدل النشر');return}
 var files=Object.keys(pend).map(function(p){return{path:p,content:pend[p].b64,enc:'base64'}}),ch=[];while(files.length)ch.push(files.splice(0,20));ch.push([{path:'site-data.json',content:data,enc:'utf-8'}]);
 (function next(i){if(i>=ch.length){pend={};dirty=false;$('#savebar').hidden=true;fin();toast('تم النشر ✔ — التغييرات تظهر على الموقع خلال دقيقة تقريبًا',5000);return}
  api('/commit',{files:ch[i],message:'تحديث من لوحة التحكم'}).then(function(r){if(!r.ok){fin();toast('فشل الحفظ: '+(r.error||''),6000);return}next(i+1)})})(0)}
/* ---------- events ---------- */
document.addEventListener('input',function(e){var el=e.target,p=el.dataset&&el.dataset.b;
 if(p){var v;if(el.type==='checkbox')v=el.dataset.inv?!el.checked:el.checked;else if(el.dataset.t==='lines')v=el.value.split('\n').map(function(x){return x.trim()}).filter(Boolean);else if(el.dataset.t==='contacts')v=el.value.split('\n').map(function(x){var q=x.split('|');return{l:(q[0]||'').trim(),p:(q.slice(1).join('|')||'').trim()}}).filter(function(x){return x.l||x.p});else if(el.dataset.t==='nums')v=el.value.split(/[,،\s]+/).map(Number).filter(function(x){return x>0});else if(el.dataset.t==='num')v=parseFloat(el.value)||0;else if(el.dataset.t==='on')v=el.checked;else if(el.dataset.t==='opt')v=el.value===''?undefined:Math.max(0,parseFloat(el.value)||0);else v=el.value;
  setPath(D,p,v);touch();if(el.dataset.prev!=null)prev(+el.dataset.prev);if(S.tab==='pricing')examples();return}
 if(el.id==='iq'){S.q=el.value;S.pg=0;rList()}else if(el.id==='bq')bSearch();else if(el.id==='sq')sSearch()});
document.addEventListener('change',function(e){var el=e.target;if(el.id==='brsel'){S.br=el.value;S.pg=0;S.q='';render()}else if(el.dataset&&el.dataset.prmode!=null){var q=el.dataset.prmode.split(':');D.branches[+q[0]].items[+q[1]].pr.mode=el.value;touch();rSpecial()}else if(el.dataset&&el.dataset.mode!=null){var b=D.branches[+el.dataset.mode];if(el.value==='same')b.same='main';else delete b.same;touch();render()}else if(el.dataset&&el.dataset.price!=null){var i=+el.dataset.price,v=parseFloat(el.value);if(!(v>0)){rList();return}askItem(i,'السعر الجديد: '+v,function(b,l){l.forEach(function(x){x.k=v})})}else if(el.dataset&&el.dataset.na!=null){var na=el.checked;askItem(+el.dataset.na,na?'تحديده «غير متوفر»':'إرجاعه «متوفر»',function(b,l){l.forEach(function(x){if(na)x.na=true;else delete x.na})})}else if(el.id==='file'){var f=el.files[0];el.value='';if(S.pick==='import')importFile(f);else onFile(f)}});
document.addEventListener('click',function(e){var t=e.target,a;
 if(a=t.closest('[data-tab]')){S.tab=a.dataset.tab;S.pg=0;render();return}
 if(a=t.closest('[data-pick]')){S.pick=a.dataset.pick;var f=$('#file');f.accept=S.pick==='video'?'video/mp4,video/*':'image/*';f.click();return}
 if(!(a=t.closest('[data-act]')))return;var ac=a.dataset.act.split(':'),k=ac[0],arg=ac.slice(1).join(':'),n=+arg;
 var mv=function(arr,i,d){var j=i+d;if(j<0||j>=arr.length)return;var x=arr[i];arr[i]=arr[j];arr[j]=x;touch();render()};
 if(k==='sec-add'){D.sections.push({id:'s'+Date.now().toString(36),title:'قسم جديد',kw:'',img:D.images.bottle||'assets/images/bottle-sm.jpg'});touch();render()}
 else if(k==='sec-up')mv(D.sections,n,-1);else if(k==='sec-down')mv(D.sections,n,1);
 else if(k==='sec-del'){if(confirm('حذف القسم؟')){D.sections.splice(n,1);touch();render()}}
 else if(k==='item-add'){addItem()}
 else if(k==='item-del'){askItem(n,'حذف الصنف',function(b,l){b.items=b.items.filter(function(y){return l.indexOf(y)<0})})}
 else if(k==='pg'){S.pg=Math.max(0,S.pg+n);rList();window.scrollTo(0,$('#ilist').offsetTop-60)}
 else if(k==='pct-all')applyPct(false);else if(k==='pct-res')applyPct(true);
 else if(k==='imp'){S.pick='import';var f=$('#file');f.accept='.xlsx,.xls,.csv,.txt';f.click()}
 else if(k==='br-copy'){if(confirm('استبدال قائمة هذا الوكيل بنسخة من الرئيسي؟ تعديلاته الخاصة هتتمسح.')){D.branches[n].items=copyMain();touch();render()}}
 else if(k==='sp-add'){D.branches[+ac[1]].items[+ac[2]].pr={mode:'custom'};touch();$('#sq').value='';$('#sres').innerHTML='';rSpecial()}
 else if(k==='sp-del'){delete D.branches[+ac[1]].items[+ac[2]].pr;touch();rSpecial()}
 else if(k==='b-up')mv(D.best,n,-1);else if(k==='b-down')mv(D.best,n,1);
 else if(k==='b-del'){D.best.splice(n,1);touch();rBest()}
 else if(k==='b-add'){var pr=arg.split('|'),c=pr[0],nm=pr.slice(1).join('|');if(!D.best.some(function(x){return x.c===c&&x.n===nm})){D.best.push({b:'main',c:c,n:nm});touch();rBest();toast('تمت الإضافة')}else toast('مضاف بالفعل')}
 else if(k==='br-add'){D.branches.push({id:'b'+Date.now().toString(36),gov:'القاهرة',name:'وكيل جديد',address:'',wa:'',social:{},same:'main',items:[]});touch();render();window.scrollTo(0,document.body.scrollHeight)}
 else if(k==='br-del'){if(confirm('حذف الوكيل؟')){D.branches.splice(n,1);touch();render()}}
 else if(k==='br-list'){S.br=arg;S.tab='items';S.q='';S.pg=0;render()}});
$('#file').addEventListener('click',function(e){e.stopPropagation()});
$('#sv').onclick=save;$('#rv').onclick=function(){if(confirm('إلغاء كل التغييرات غير المحفوظة؟')){dirty=false;pend={};$('#savebar').hidden=true;load()}};
window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue=''}});
try{S.pw=sessionStorage.getItem('gps_pw')||''}catch(e){}
if(S.pw){S.repo=derive();if(S.repo){api('/auth').then(function(r){if(r.ok)load();else loginView()})}else loginView()}else loginView();
})();
