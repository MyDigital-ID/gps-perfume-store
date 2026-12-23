(function(){
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  var TX=(window.SITE_DATA&&window.SITE_DATA.texts)||{},T=function(k,d){return TX[k]!=null?TX[k]:d};
  var ev=window.__bip||null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  function show(mode){
    if(document.getElementById('instcard'))return;
    var d=document.createElement('div');d.id='instcard';d.className='instcard';
    d.innerHTML=mode==='native'
      ?'<b>'+T('inst_title','ثبّت التطبيق الآن')+'</b><span>'+T('inst_text','افتح الأسعار والأصناف بسرعة حتى بدون إنترنت.')+'</span><div><button class="go" type="button">'+T('inst_now','الآن')+'</button><button class="later" type="button">'+T('inst_later','لاحقًا')+'</button></div>'
      :'<b>'+T('inst_title','ثبّت التطبيق الآن')+'</b><span>'+T('inst_manual','لتثبيت التطبيق: من قائمة المتصفح (أو زر المشاركة في الآيفون) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».')+'</span><div><button class="later" type="button">حسنًا</button></div>';
    document.body.appendChild(d);
    var g=d.querySelector('.go');if(g)g.onclick=function(){d.remove();var e=window.__bip||ev;if(e){e.prompt();e.userChoice.finally(function(){window.__bip=null;ev=null;});}};
    d.querySelector('.later').onclick=function(){d.remove();};
  }
  window.addEventListener('gps-bip',function(){ev=window.__bip;setTimeout(function(){show('native')},800);});
  window.addEventListener('appinstalled',function(){var c=document.getElementById('instcard');if(c)c.remove();ev=null;window.__bip=null;});
  if(ev)setTimeout(function(){show('native')},1200);
  setTimeout(function(){if(!ev&&!document.getElementById('instcard'))show('manual');},ios?2500:4500);
})();
