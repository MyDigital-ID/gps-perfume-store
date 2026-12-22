(function(){
  var KEY='gps_site_data';
  function add(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s);});}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}return d;}
  function saved(){try{return JSON.parse(localStorage.getItem(KEY));}catch(e){return null;}}
  fetch('site-data.json?v='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(save)
  .catch(function(){return fetch('site-data.json').then(function(r){return r.json();}).catch(saved);})
  .then(function(d){
    if(!d){document.body.insertAdjacentHTML('afterbegin','<p style="padding:24px;text-align:center">تعذّر تحميل البيانات. افتح الموقع مرة واحدة وأنت متصل بالإنترنت.</p>');return;}
    window.SITE_DATA=d;
    return add('shared.js').then(function(){return add('script.js')}).then(function(){return add('install.js');});
  });
})();
