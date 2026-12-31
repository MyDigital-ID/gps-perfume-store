(function(){
'use strict';
var D=window.SITE_DATA,ST=D.settings,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var fmt=function(n){return Number(n).toLocaleString('en-US')};
var GP=window.GPS,norm=GP.norm;
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function sget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function sset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var TX={};GP.TEXTS.forEach(function(x){TX[x.k]=D.texts&&D.texts[x.k]!=null?D.texts[x.k]:x.d});
function T(k){return TX[k]}
var IM=D.images||{},BOTTLE=IM.bottle||'assets/images/bottle-sm.jpg';
var carts=sget('gps_carts',{}),cust=sget('gps_cust',{}),cur='main',barOn=false,openCard=null;
var BR={};D.branches.forEach(function(b){b.items=(b.items||[]).filter(function(i){return!i.off});BR[b.id]=b});D.branches.forEach(function(b){if(b.same&&BR[b.same])b.items=BR[b.same].items});
var ICON={home:'<svg viewBox="0 0 24 24"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z" fill="currentColor"/></svg>',cart:'<svg viewBox="0 0 24 24"><path d="M3 4h3l2.5 11h9.500l2-8H7.500M9.500 20a1.500 1.500 0 100-3 1.500 1.500 0 000 3zm8 0a1.500 1.500 0 100-3 1.500 1.500 0 000 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',search:'<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M15.500 15.500L21 21" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>',fp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"><path d="M5 11a7 7 0 0114 0v2M8 20c0-2 .5-3 .5-5.500a3.500 3.500 0 017 0c0 3 1 5 2 6M12 12v3c0 2 .5 4 1.500 5.500M5.500 16c-.3 1.500-.8 2.500-1.500 3.500M19 15c0 2 .3 3.500 1 5"/></svg>'};
var strip=GP.strip,kwList=GP.kwList,match=GP.match;
var secIdx=null,cardImg='';
var SNAME={facebook:'فيسبوك',instagram:'إنستجرام',tiktok:'تيك توك',youtube:'يوتيوب',telegram:'تيليجرام',whatsapp:'واتساب'};
function socials(o){var k=Object.keys(o||{}).filter(function(x){return o[x]});return k.length?'<div class="soc">'+k.map(function(x){return'<a href="'+esc(o[x])+'" target="_blank" rel="noopener">'+(SNAME[x]||x)+'</a>'}).join('')+'</div>':''}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},2600)}
function cart(b){return carts[b||cur]||(carts[b||cur]=[])}
function save(){sset('gps_carts',carts)}
function total(b){return cart(b).reduce(function(s,i){return s+(i.sp?0:i.t)},0)}
function ownItems(){var o=[];(D.sections||[]).forEach(function(s){(s.items||[]).forEach(function(x){o.push({c:x.c,n:x.n,k:+x.k||0,u:'U',un:s.unit||'قطعة',mn:+s.min||1,pk:String(s.packs||'').split(/[,،]/).map(Number).filter(Boolean),img:x.img||s.img,na:x.na,s:s.id})})});return o}
function findItem(b,c,n){return(BR[b]?BR[b].items:[]).concat(ownItems()).filter(function(y){return y.c===c&&y.n===n})[0]}
/* يحدّث أسعار السلة المحفوظة حسب الأسعار والنسب الحالية */
function reprice(){Object.keys(carts).forEach(function(b){carts[b].forEach(function(i){if(i.sp)return;var it=findItem(b,i.c,i.n);if(it&&it.na){i.gone=1}else if(it){i.k=it.k;i.t=GP.price(it,i.q,ST)}else i.t=GP.price(i,i.q,ST)});carts[b]=carts[b].filter(function(i){return!i.gone})});save()}
function qtyText(i){if(i.u==='U')return i.q+' '+i.un;if(i.u==='L')return i.q+' لتر';var q=i.q;return q===1000?'1 كيلو':q===500?'نصف كيلو':q===250?'ربع كيلو':q>1000&&q%500===0?(q/1000)+' كيلو':q+' جم'}
function b64(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function invoiceLink(b,c,o){var items=c.map(function(i){var same=(BR[b].items||[]).filter(function(y){return y.c===i.c});var r=[i.sp?'':i.c,i.q,i.sp?0:i.t,i.u==='U'?i.un:i.u==='L'?1:0];if(i.u==='U'||i.sp||same.length!==1||same[0].n!==i.n)r.push(i.n);return r});
 var d={b:b,o:o,i:items,d:new Date().toISOString().slice(0,10)};return location.origin+location.pathname.replace(/[^\/]*$/,'')+'invoice.html#'+b64(JSON.stringify(d))}
function footer(){return'<footer class="foot"><span>'+T('rights')+'</span><a href="https://mydigital-id.github.io" target="_blank" rel="noopener" aria-label="MyDigital-ID">'+ICON.fp+'</a></footer>'}
/* sheets */
function sheet(html,cls,acts){var o=document.createElement('div');o.className='ov';o.innerHTML='<div class="sh '+(cls||'')+'"><div class="shbar"><button class="x" type="button" aria-label="إغلاق">×</button>'+(acts||'')+'</div><div class="shbody">'+html+'</div></div>';document.body.appendChild(o);function close(){o.remove()}
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()});o.close=close;return o}
function sheetAbout(){sheet('<h3>'+T('nav_about')+'</h3><p>'+esc(ST.about)+'</p>')}
function sheetContact(){var h='<h3>'+T('nav_contact')+'</h3><div class="lines">';
 (ST.contacts||[]).forEach(function(c){var d=String(c.p||'').replace(/\D/g,''),w=d.charAt(0)==='0'?'2'+d:d;h+='<div class="cn"><div class="cl">'+esc(c.l)+'</div><div class="cp"><bdi dir="ltr">'+esc(c.p)+'</bdi></div><div class="ca"><a href="https://wa.me/'+w+'" target="_blank" rel="noopener">واتساب</a><a href="tel:'+d+'">اتصال</a></div></div>'});
 var nm={facebook:'فيسبوك',instagram:'إنستجرام',tiktok:'تيك توك',youtube:'يوتيوب',telegram:'تيليجرام'};
 Object.keys(ST.social||{}).forEach(function(k){if(ST.social[k])h+='<a href="'+esc(ST.social[k])+'" target="_blank" rel="noopener"><span>'+nm[k]+'</span><b>فتح</b></a>'});
 h+='</div>';var ad='';D.branches.forEach(function(b){if(b.address)ad+='<p>📍 <b>'+esc(b.name)+'</b><br>'+esc(b.address)+'</p>'});
 if(ad)h+='<h3 class="subh">العناوين</h3>'+ad;h+='<p>المعاملات عبر واتساب وليس ماسنجر.</p>';sheet(h)}
function sheetAgents(){var h='<h3>'+T('nav_agents')+'</h3><div class="lines">';
 D.branches.forEach(function(b){h+='<button class="ln" data-b="'+b.id+'"><span>'+esc(b.gov)+'</span><b>'+esc(b.name)+'</b></button>'});h+='</div>';
 var o=sheet(h);$$('[data-b]',o).forEach(function(x){x.onclick=function(){o.close();location.hash=x.dataset.b==='main'?'#shop':'#b/'+x.dataset.b}})}
function openSheet(n){({about:sheetAbout,contact:sheetContact,agents:sheetAgents})[n]()}
/* home */
function showHome(){clearTimeout(rT);closePanel();var sh=$('#shop');sh.hidden=true;setTimeout(function(){if(sh.hidden)sh.innerHTML=''},500);$('#home').hidden=false;$('#cartbar').hidden=true;$('#up').hidden=true;window.scrollTo(0,0);
 $('#supportTop').textContent=ST.support?'☎ '+ST.support:'';
 if(!$('#tiles').children.length)$('#tiles').innerHTML=(D.sections||[]).filter(function(x){return!x.off}).map(function(x){return'<button type="button" class="tile" data-sec="'+esc(x.id)+'"><img src="'+esc(x.img)+'" alt="" loading="lazy"><span>'+esc(x.title)+'</span></button>'}).join('');
 if(!$('#homefoot').children.length)$('#homefoot').innerHTML=footer();
 $('#enter').classList.add('press')}
/* chooser */
/* نفس الصنف المتاح في الفرع الرئيسي: بالكود والاسم، وإلا بالاسم */
function inMain(it){var n=norm(it.n),l=(BR.main?BR.main.items:[]).filter(function(y){return!y.na&&norm(y.n)===n});return l.filter(function(y){return y.c===it.c})[0]||l[0]}
function naBox(it,b){var w=document.createElement('div'),m=b!=='main'&&ST.naMain!==false?inMain(it):null;
 w.innerHTML='<div class="meta"><span>'+T('lbl_code')+': <b><bdi>'+esc(it.c)+'</bdi></b></span></div><p class="namsg">غير متوفر حالياً'+(m?'، برجاء طلبه من الفرع الرئيسي':'')+'</p>'+(m?'<button type="button" class="btn">اطلبه من الفرع الرئيسي</button>':'');
 if(m)$('.btn',w).onclick=function(){orderFromMain(m)};return w}
function orderFromMain(m){$$('.ov').forEach(function(x){x.remove()});
 try{history.pushState({n:depth()+1},'','#shop')}catch(e){}route();
 barOn=false;updBar();var o=sheet('<h3>'+esc(m.n)+' — الفرع الرئيسي</h3>');o.querySelector('.sh').appendChild(chooser(m,'main',function(v,t){addToCart(m,'main',v,t);o.close()}))}
function chooser(it,b,onAdd){
 if(it.na)return naBox(it,b);
 var U=it.u==='U',L=it.u==='L',sizes=U?(it.pk.length?it.pk:[it.mn]):L?ST.lsizes:ST.sizes,min=U?it.mn:L?1:ST.min,unit=U?it.un:L?'لتر':'جم',q=Math.max(sizes[0],min);
 var w=document.createElement('div');
 w.innerHTML='<div class="meta"><span>'+T('lbl_code')+': <b><bdi>'+esc(it.c)+'</bdi></b></span>'+(it.h?'<span>'+T('lbl_house')+': <b>'+esc(it.h)+'</b></span>':'')+'<span>'+(U?'سعر '+esc(unit):L?T('lbl_pl'):T('lbl_pkg'))+': <b>'+(it.k?fmt(it.k)+' ج.م':'يحدد عند التأكيد')+'</b></span></div>'
 +'<div class="chips">'+sizes.map(function(s){return'<button type="button" class="chip" data-s="'+s+'">'+(U?(s===6?'نصف دستة':s===12?'دستة':s+' '+esc(unit)):L?s+' لتر':(s===1000?'1 كجم':s+' جم'))+'</button>'}).join('')+'</div>'
 +'<div class="qrow"><label>'+T('lbl_qty')+' ('+unit+')</label><input type="number" inputmode="numeric" min="'+min+'" step="1"></div><div class="hint">'+T('min_hint')+' '+min+' '+unit+'</div>'
 +'<div class="total"></div><div class="err"></div><button type="button" class="btn">'+T('add_cart')+'</button>';
 var inp=$('input',w),tot=$('.total',w),err=$('.err',w);
 function upd(){var v=parseFloat(inp.value);$$('.chip',w).forEach(function(c){c.classList.toggle('sel',+c.dataset.s===v)});
  tot.textContent=v>0&&!(U&&!it.k)?''+T('lbl_total')+': '+fmt(GP.price(it,v,ST))+' ج.م':''}
 $$('.chip',w).forEach(function(c){c.onclick=function(){inp.value=c.dataset.s;err.textContent='';upd()}});
 inp.oninput=function(){err.textContent='';upd()};
 $('.btn',w).onclick=function(){var v=parseFloat(inp.value);if(!(v>=min)){err.textContent=''+T('min_hint')+' '+min+' '+unit;return}
  onAdd(v,GP.price(it,v,ST))};
 inp.value=q;upd();return w}
function addToCart(it,b,v,t){var c=cart(b),dup=c.some(function(x){return x.c===it.c&&x.n===it.n&&!x.sp});
 c.push({c:it.c,n:it.n,k:it.k,u:it.u||'g',un:it.un,m:it.mn,q:v,t:t});save();barOn=true;updBar();
 toast(dup?''+T('toast_dup')+'':''+T('toast_added')+'');
 if(openCard){closePanel()}}
/* shop */
var panelEl=null;
function closePanel(){if(panelEl){panelEl.remove();panelEl=null}if(openCard){openCard.classList.remove('on');openCard=null}}
function showShop(bid,sid){if(!BR[bid])bid='main';cur=bid;var B=BR[bid],items=B.items,sec=sid?(D.sections||[]).filter(function(x){return x.id===sid})[0]:null;secIdx=[];cardImg=sec&&sec.card||'';var kws=sec?kwList(sec.kw):null;items.forEach(function(it,i){if(!sec||match(it,kws))secIdx.push(i)});
 if(sec&&sec.items)return showOwn(sec);
 $('#home').hidden=true;var S=$('#shop');S.hidden=false;window.scrollTo(0,0);closePanel();
 var h='<header class="shophead"><button class="iconbtn" data-act="home" aria-label="الرئيسية">'+ICON.home+'</button><button class="iconbtn" data-act="back" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ttl">'+esc(sec?sec.title:(bid==='main'?ST.title:B.name))+'</div><button class="iconbtn" data-act="cart" aria-label="السلة">'+ICON.cart+'<span class="badge" id="cnt">0</span></button></header>';
 if(bid!=='main')h+='<div class="branchinfo"><b>'+esc(B.name)+'</b>'+esc(B.gov)+' — '+esc(B.address)+socials(B.social)+'</div>';
 h+='<div class="searchwrap"><div class="searchbox"><input id="q" type="search" placeholder="'+T('search_ph')+'" autocomplete="off"><span>'+ICON.search+'</span></div><div class="sugg" id="sugg" hidden></div></div><button class="agentsbtn" data-sheet="agents">'+T('nav_agents')+'</button>';
 if(sec&&sec.head)h+='<img class="sechead" src="'+esc(sec.head)+'" alt="">';
 if(!sec)h+=ownBtns();
 var best=sec?[]:bestList(bid);
 if(best.length){h+='<h2 class="sec">'+T('best_title')+'</h2><div class="cover" id="cover">'+best.map(function(x,i){return'<div class="slide"><button type="button" data-best="'+i+'"><img src="'+BOTTLE+'" alt=""><span>'+esc(x.n)+'</span></button></div>'}).join('')+'</div>'}
 if(sec)h+='<button class="agentsbtn" data-go="shop">'+T('show_all')+'</button>';
 h+='<h2 class="sec">'+(sec?esc(sec.title)+' ('+secIdx.length+')':''+T('list_title')+'')+'</h2><div class="grid" id="grid"></div><div class="noresult" id="nores"'+(secIdx.length?' hidden':'')+'>'+(secIdx.length?''+T('no_results')+'':''+T('empty_section')+'')+'</div>';
 if(bid!=='main'&&!sec)h+='<div class="reqbox"><b>'+T('req_title')+'</b><div class="qrow"><input type="text" id="rq" placeholder="'+T('req_ph')+'"><input type="number" id="rqq" inputmode="numeric" placeholder="جم" style="width:84px"></div><button class="btn alt" id="rqb">'+T('req_btn')+'</button><div class="hint" id="rqm"></div></div>';
 h+=footer();S.innerHTML=h;renderGrid(secIdx);
 updBar();var cv=$('#cover');if(cv)coverflow(cv)}
function ownBtns(){return'<div class="own">'+(D.sections||[]).filter(function(s){return s.items&&!s.off}).map(function(s){return'<button type="button" class="agentsbtn" data-sec="'+esc(s.id)+'" data-bid="'+cur+'">'+esc(s.title)+'</button>'}).join('')+'</div>'}
function showOwn(s){closePanel();secIdx=[];$('#home').hidden=true;var S=$('#shop');S.hidden=false;window.scrollTo(0,0);var l=ownItems().filter(function(x){return x.s===s.id});
 S.innerHTML='<header class="shophead"><button class="iconbtn" data-act="home" aria-label="الرئيسية">'+ICON.home+'</button><button class="iconbtn" data-act="back" aria-label="رجوع">→</button><div class="ttl">'+esc(s.title)+'</div><button class="iconbtn" data-act="cart" aria-label="السلة">'+ICON.cart+'<span class="badge" id="cnt">0</span></button></header>'+(cur==='main'?'':'<div class="branchinfo"><b>'+esc(BR[cur].name)+'</b></div>')+(s.head?'<img class="sechead" src="'+esc(s.head)+'" alt="">':'')+'<div class="grid">'+l.map(function(x,i){return'<button type="button" class="card'+(x.na?' na':'')+'" data-own="'+i+'"><img src="'+esc(x.img)+'" alt=""><span class="nm">'+esc(x.n)+'</span></button>'}).join('')+'</div>'+(l.length?'':'<div class="noresult">'+T('empty_section')+'</div>')+footer();
 $$('[data-own]',S).forEach(function(b){b.onclick=function(e){e.stopPropagation();var it=l[+b.dataset.own];if(it.na){toast('غير متوفر حالياً');return}barOn=false;updBar();var o=sheet('<h3>'+esc(it.n)+'</h3><img class="sechead" src="'+esc(it.img)+'" alt="">');o.querySelector('.sh').appendChild(chooser(it,cur,function(v,t){addToCart(it,cur,v,t);o.close()}))}});updBar()}
function coverflow(el){var s=$$('.slide',el),raf=0;function u(){raf=0;var c=el.scrollLeft+el.clientWidth/2;s.forEach(function(x){var w=x.offsetWidth-32,d=(x.offsetLeft+x.offsetWidth/2-c)/(w*.8),a=Math.min(Math.abs(d),2.5),r=Math.max(-1.4,Math.min(1.4,d));x.style.transform='rotateY('+(-r*34)+'deg) scale('+(1-a*.12)+')';x.style.opacity=1-a*.18;x.style.zIndex=20-Math.round(a*4)})}
 el.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(u)},{passive:true});u();window.addEventListener('resize',u)}
function suggest(v){var s=$('#sugg');if(!s)return;v=norm(v).trim();if(!v){s.hidden=true;s.innerHTML='';return}
 var k=v.split(/\s+/),it=BR[cur].items,o=[];
 for(var q=0;q<secIdx.length&&o.length<60;q++){var i=secIdx[q],t=sk(it[i]);if(k.every(function(w){return t.indexOf(w)>-1}))o.push(i)}
 o.sort(function(x,y){return(norm(it[x].n).indexOf(v)===0?0:1)-(norm(it[y].n).indexOf(v)===0?0:1)});o=o.slice(0,8);
 s.hidden=!o.length;s.innerHTML=o.map(function(i){return'<button type="button" data-sg="'+i+'"><span>'+esc(it[i].n)+'</span><small>'+esc(it[i].c)+'</small></button>'}).join('')}
function togglePanel(card){var i=+card.dataset.i,it=BR[cur].items[i];if(openCard===card){closePanel();return}closePanel();
 openCard=card;card.classList.add('on');barOn=false;updBar();
 var p=document.createElement('div');p.className='panel';p.innerHTML='<button class="pclose" aria-label="إغلاق">×</button><h3>'+esc(it.n)+'</h3>';
 p.appendChild(chooser(it,cur,function(v,t){addToCart(it,cur,v,t)}));
 var vis=$$('.card',$('#grid')).filter(function(c){return!c.hidden}),ix=vis.indexOf(card),cols=getComputedStyle($('#grid')).gridTemplateColumns.split(' ').length,end=Math.min(vis.length-1,(Math.floor(ix/cols)+1)*cols-1);
 vis[end].after(p);panelEl=p;$('.pclose',p).onclick=closePanel;setTimeout(function(){p.scrollIntoView({behavior:'smooth',block:'center'})},50)}
function bestList(bid){var base=BR[bid].same||bid;function pick(from){return(D.best||[]).filter(function(x){return x.b===from&&BR[base]&&BR[base].items.some(function(i){return i.c===x.c&&i.n===x.n})})}var l=pick(base);return l.length?l:pick('main')}
function bestSheet(i){var x=bestList(cur)[i],it=BR[cur].items.filter(function(y){return y.c===x.c&&y.n===x.n})[0]||x;
 barOn=false;updBar();var o=sheet('<h3>'+esc(it.n)+'</h3>');o.querySelector('.sh').appendChild(chooser(it,cur,function(v,t){addToCart(it,cur,v,t);o.close()}))}
function sk(it){return it._s||(it._s=norm(it.n+' '+it.c+' '+(it.h||'')))}
function cardHTML(i){var it=BR[cur].items[i];return'<button type="button" class="card'+(it.na?' na':'')+'" data-i="'+i+'"><img src="'+esc((D.pics||{})[it.c]||cardImg||BOTTLE)+'" loading="lazy" decoding="async" alt=""><span class="nm">'+esc(it.n)+'</span></button>'}
var rT=0;
function renderGrid(ids){var g=$('#grid');if(!g)return;clearTimeout(rT);closePanel();g.innerHTML='';var p=0;
 (function step(){var e=Math.min(ids.length,p+(p?120:48)),h='';for(;p<e;p++)h+=cardHTML(ids[p]);g.insertAdjacentHTML('beforeend',h);if(p<ids.length)rT=setTimeout(step,30)})()}
function filter(v){v=norm(v).trim();var it=BR[cur].items,k=v.split(/\s+/),ids=!v?secIdx:secIdx.filter(function(i){var t=sk(it[i]);return k.every(function(w){return t.indexOf(w)>-1})});renderGrid(ids);$('#nores').hidden=ids.length>0}
/* cart */
function updBar(){var c=cart(),n=c.length,cnt=$('#cnt');if(cnt)cnt.textContent=n;var b=$('#cartbar');
 if(!n||!barOn||$('#shop').hidden){b.hidden=true;b.innerHTML='';return}
 b.hidden=false;b.innerHTML='<div class="in"><div>السلة: '+n+' صنف<br>'+T('lbl_total')+': '+fmt(total())+' ج.م</div><button type="button" data-act="cart">'+T('cart_view')+'</button></div>'}
function cartSheet(){var c=cart(),B=BR[cur];
 if(!c.length){sheet('<h3>'+T('cart_title')+'</h3><p>السلة فارغة. اختر زيتًا وحدد الكمية ثم اضغط '+T('add_cart')+'.</p>');return}
 var h='<h3>'+T('cart_title')+'</h3>'+(cur==='main'?'':'<div class="hint" style="margin:-6px 0 8px">'+esc(B.name)+'</div>')+'<div id="ci"></div><div class="sum"><span>'+T('lbl_total')+'</span><span id="gt"></span></div><div class="form"><label>'+T('lbl_name')+'</label><input id="fn" value="'+esc(cust.n||'')+'"><label>'+T('lbl_mobile')+'</label><input id="fm" type="tel" inputmode="tel" value="'+esc(cust.m||'')+'"><label>'+T('lbl_gov')+'</label><select id="fg">'+D.governorates.map(function(g){return'<option'+((cust.g||B.gov)===g?' selected':'')+'>'+g+'</option>'}).join('')+'</select><label>'+T('lbl_addr')+'</label><input id="fa" value="'+esc(cust.a||'')+'"><label>'+T('lbl_notes')+'</label><textarea id="fx" rows="2" placeholder="'+T('notes_ph')+'"></textarea></div><div class="err" id="fe"></div><button class="btn" id="go" style="margin-top:8px">'+T('btn_confirm')+'</button><button class="btn alt" id="clr" style="margin-top:8px">'+T('btn_clear')+'</button>';
 var o=sheet(h,'','<button type="button" class="btn alt sm" data-more>'+T('btn_more')+'</button><button type="button" class="btn sm" data-exec>'+T('btn_exec')+'</button>');$('[data-more]',o).onclick=function(){o.close()};$('[data-exec]',o).onclick=function(){$('#go',o).click()};
 function draw(){var box=$('#ci',o);box.innerHTML=c.map(function(i,ix){return'<div class="ci"><div class="t">'+esc(i.n)+'</div><div class="s">'+(i.sp?'<span>طلب خاص — غير موجود بالقائمة</span>':'<span>'+T('lbl_code')+': <bdi>'+esc(i.c)+'</bdi></span><span>سعر '+(i.u==='U'?esc(i.un):i.u==='L'?'اللتر':'الكيلو')+': <bdi>'+fmt(i.k)+'</bdi> ج.م</span>')+'</div><div class="r"><input type="number" inputmode="numeric" data-q="'+ix+'" value="'+i.q+'"><span>'+(i.u==='U'?esc(i.un):i.u==='L'?'لتر':'جم')+'</span>'+(i.sp?'':'<b data-t="'+ix+'">'+fmt(i.t)+' ج.م</b>')+'<button class="del" data-d="'+ix+'">حذف</button></div></div>'}).join('');$('#gt',o).textContent=fmt(total())+' ج.م';
  $$('[data-d]',box).forEach(function(b){b.onclick=function(){c.splice(+b.dataset.d,1);save();updBar();if(!c.length){o.close();return}draw()}});
  $$('[data-q]',box).forEach(function(inp){inp.onchange=function(){var i=c[+inp.dataset.q],v=parseFloat(inp.value),min=i.u==='U'?i.m:i.u==='L'?1:ST.min;if(!(v>=min)){toast(''+T('min_hint')+' '+min);inp.value=i.q;return}i.q=v;if(!i.sp)i.t=GP.price(findItem(cur,i.c,i.n)||i,v,ST);save();updBar();draw()}})}
 draw();
 $('#clr',o).onclick=function(){carts[cur]=[];save();updBar();o.close()};
 $('#go',o).onclick=function(){var n=$('#fn',o).value.trim(),m=$('#fm',o).value.trim(),g=$('#fg',o).value,a=$('#fa',o).value.trim(),x=$('#fx',o).value.trim(),e=$('#fe',o);
  if(!n||!/^\d[\d\s+]{8,}$/.test(m)||!a){e.textContent='اكتب الاسم ورقم موبايل صحيح والعنوان';e.scrollIntoView({behavior:'smooth',block:'center'});return}e.textContent='';
  cust={n:n,m:m,g:g,a:a};sset('gps_cust',cust);
  var d=document.createElement('div');d.className='ov';d.style.alignItems='center';d.innerHTML='<div class="dlg"><b>'+T('review_msg')+'</b><div class="row"><button class="btn alt" data-r>'+T('btn_review')+'</button><button class="btn" data-s>'+T('btn_send')+'</button></div></div>';document.body.appendChild(d);
  $('[data-r]',d).onclick=function(){d.remove()};
  $('[data-s]',d).onclick=function(){d.remove();var sep='________________',L=['*طلب جديد — '+B.name+'*','الاسم: '+n,'الموبايل: '+m,'المحافظة: '+g,'العنوان: '+a,sep];
   c.forEach(function(i,ix){L.push((ix+1)+'- '+qtyText(i)+' من صنف '+i.n);if(i.sp)L.push('(طلب خاص — غير موجود بالقائمة)');else L.push('كود: '+i.c,'السعر: '+fmt(i.t)+' ج.م');L.push(sep)});
   L.push('*'+T('lbl_total')+': '+fmt(total())+' ج.م*');if(x)L.push('ملاحظات: '+x);
   L.push('','🧾 فاتورة للطباعة:',invoiceLink(cur,c,{n:n,m:m,g:g,a:a,x:x}));
   window.open('https://wa.me/'+B.wa+'?text='+encodeURIComponent(L.join('\n')),'_blank');toast('تم تجهيز الطلب في واتساب')}}}
/* events */
document.addEventListener('click',function(e){var t=e.target,a;
 if(a=t.closest('[data-sec]')){location.hash='#s/'+a.dataset.sec+(a.dataset.bid?'/'+a.dataset.bid:'');return}
 if(a=t.closest('[data-go]')){location.hash='#shop';return}
 if(a=t.closest('[data-sheet]')){openSheet(a.dataset.sheet);return}
 if(a=t.closest('[data-act]')){if(a.dataset.act==='home')goHome();else if(a.dataset.act==='back')goBack();else if(a.dataset.act==='cart')cartSheet();return}
 if(a=t.closest('.card')){togglePanel(a);return}
 if(a=t.closest('[data-best]')){bestSheet(+a.dataset.best);return}
 if(a=t.closest('[data-sg]')){var ix=+a.dataset.sg,it=BR[cur].items[ix];$('#q').value=it.n;$('#q').blur();filter(it.n);suggest('');var cd=$('.card[data-i="'+ix+'"]',$('#grid'));if(cd)togglePanel(cd);return}
 if(!t.closest('.searchwrap')){var sg=$('#sugg');if(sg)sg.hidden=true}
 if(t.id==='enter'||t.closest('#enter')){location.hash='#shop';return}
 if(t.id==='rqb'){var n=$('#rq').value.trim(),q=parseFloat($('#rqq').value);if(!n){$('#rqm').textContent=''+T('req_ph')+'';return}if(!(q>=ST.min)){$('#rqm').textContent=''+T('min_hint')+' '+ST.min+' جم';return}
  cart().push({c:'-',n:n,k:0,u:'g',q:q,t:0,sp:1});save();barOn=true;updBar();$('#rq').value='';$('#rqq').value='';$('#rqm').textContent=''+T('req_msg')+'';toast('تمت إضافة الطلب الخاص')}});
document.addEventListener('input',function(e){if(e.target.id==='q'){filter(e.target.value);suggest(e.target.value)}});
window.addEventListener('scroll',function(){$('#up').hidden=$('#shop').hidden||window.scrollY<700});
$('#up').onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
function goHome(){if(location.hash&&location.hash!=='#'){try{history.pushState({n:depth()+1},'',location.pathname+location.search)}catch(e){location.hash=''}}route()}
function route(){var h=location.hash.replace('#','');if(h.indexOf('b/')===0)showShop(h.slice(2));else if(h.indexOf('s/')===0)showShop(h.split('/')[2]||'main',h.split('/')[1]);else if(h==='shop')showShop('main');else showHome()}
function applyStatic(){$$('[data-t]').forEach(function(e){e.textContent=T(e.dataset.t)});$$('[data-img]').forEach(function(e){var k=e.dataset.img;if(IM[k])e.src=IM[k]});if(D.settings.title)document.title=D.settings.title}
function splash(){var sp=$('#splash'),v=$('#sv');if(!sp||!v||D.settings.splash===false||location.hash)return;var done=false;
 function end(){if(done)return;done=true;try{v.pause()}catch(e){}sp.classList.add('out');setTimeout(function(){sp.hidden=true;sp.classList.remove('out')},650)}
 v.src=IM.splash||'assets/video/splash.mp4';sp.hidden=false;
 v.addEventListener('ended',function(){setTimeout(end,800)});v.addEventListener('error',end);sp.addEventListener('click',end);
 var p=v.play();if(p&&p.catch)p.catch(end);
 setTimeout(function(){if(!done&&v.currentTime===0)end()},3500)}
/* الرجوع: يقفل الصنف أو النافذة المفتوحة أولاً، وبعدها يرجع صفحة */
function depth(){return(history.state&&history.state.n)||0}
var lastN=depth();
function layered(){return!!(panelEl&&panelEl.isConnected||document.querySelector('.ov'))}
function closeTop(){var o=$$('.ov');if(o.length)o[o.length-1].remove();else closePanel()}
function syncLayer(){var s=history.state||{};if(layered()){if(!s.ly)history.pushState({ly:1,n:depth()},'')}else if(s.ly)history.back()}
function goBack(){if(layered())closeTop();else if(depth()>0)history.back();else goHome()}
var syncT;new MutationObserver(function(){clearTimeout(syncT);syncT=setTimeout(syncLayer,30)}).observe(document.body,{childList:true,subtree:true});
try{history.scrollRestoration='manual';history.replaceState({n:lastN},'')}catch(e){}
window.addEventListener('popstate',function(e){var s=e.state;if(layered()&&!(s&&s.ly))closeTop();else if(s&&s.ly&&!layered())history.back();if(s)lastN=s.n||0});
window.addEventListener('hashchange',function(){if(!history.state){lastN++;history.replaceState({n:lastN},'')}else lastN=history.state.n||0});
window.addEventListener('hashchange',route);reprice();applyStatic();route();splash();
if('serviceWorker'in navigator){var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('service-worker.js').catch(function(){});navigator.serviceWorker.addEventListener('controllerchange',function(){if(had&&!window.__rl){window.__rl=1;location.reload()}})}
})();
