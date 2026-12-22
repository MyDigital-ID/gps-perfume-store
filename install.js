(function(){
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  var TX=(window.SITE_DATA&&window.SITE_DATA.texts)||{},T=function(k,d){return TX[k]!=null?TX[k]:d};var ev=null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  function show(){
    if(document.getElementById('instcard'))return;
    var d=document.createElement('div');d.id='instcard';d.className='instcard';
    d.innerHTML=ios&&!ev
      ?'<b>ثبّت التطبيق على جهازك</b><span>اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».</span><div><button class="later" type="button">حسنًا</button></div>'
      :'<b>'+T('inst_title','ثبّت التطبيق الآن')+'</b><span>'+T('inst_text','افتح الأسعار والأصناف بسرعة حتى بدون إنترنت.')+'</span><div><button class="go" type="button">'+T('inst_now','الآن')+'</button><button class="later" type="button">'+T('inst_later','لاحقًا')+'</button></div>';
    document.body.appendChild(d);
    var g=d.querySelector('.go');if(g)g.onclick=function(){d.remove();if(ev){ev.prompt();ev.userChoice.finally(function(){ev=null;});}};
    d.querySelector('.later').onclick=function(){d.remove();};
  }
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;setTimeout(show,1500);});
  window.addEventListener('appinstalled',function(){var c=document.getElementById('instcard');if(c)c.remove();ev=null;});
  if(ios)setTimeout(show,2500);
})();
