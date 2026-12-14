// Shared: theme (auto / light / dark) and language (en / zh) switches in the top bar.
(function(){
  const root=document.documentElement;
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const qs=new URLSearchParams(location.search);
  let mode=qs.get('theme')||get('theme');if(mode!=='light'&&mode!=='dark')mode=null;                       // 'light' | 'dark' | null (follow system)
  let lang='en'; // Chinese version turned off at Lois's request (2026-12-14)
  if(lang!=='zh')lang='en';
  if(mode)root.dataset.mode=mode;
  root.lang=lang==='zh'?'zh-Hant':'en';
  root.dataset.lang=lang;

  const UI={
    en:{work:'Work',about:'About',contact:'Contact',toggleLang:'中文',langLabel:'切換為中文',themeLabel:'Switch light or dark mode'},
    zh:{work:'作品',about:'關於',contact:'聯絡',toggleLang:'EN',langLabel:'Switch to English',themeLabel:'切換深淺色'}
  };
  window.SITE={
    get lang(){return lang},
    t(obj){return obj[lang]??obj.en},
    ui(k){return UI[lang][k]},
    onLang:[]
  };
  window.SITE.nohy=function(root){
    const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>/\S-\S/.test(n.nodeValue)&&!(n.parentNode.closest&&n.parentNode.closest('.nw,script,style,a.chip'))?1:3});
    const ns=[];while(w.nextNode())ns.push(w.currentNode);
    ns.forEach(n=>{const f=document.createDocumentFragment();n.nodeValue.split(/(\S+-\S+)/).forEach((t,i)=>{if(!t)return;if(i%2){const s=document.createElement('span');s.className='nw';s.style.whiteSpace='nowrap';s.textContent=t;f.appendChild(s)}else f.appendChild(document.createTextNode(t))});n.parentNode.replaceChild(f,n)});
  };


  const dark=()=>mode?mode==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  const sun='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const moon='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z"/></svg>';

  function paintNav(){
    document.querySelectorAll('[data-ui]').forEach(el=>{el.textContent=UI[lang][el.dataset.ui]});
    const lb=document.getElementById('langBtn'),tb=document.getElementById('themeBtn');
    if(lb){lb.textContent=UI[lang].toggleLang;lb.setAttribute('aria-label',UI[lang].langLabel)}
    if(tb){tb.innerHTML=dark()?sun:moon;tb.setAttribute('aria-label',UI[lang].themeLabel);tb.title=UI[lang].themeLabel}
  }
  window.SITE.paintNav=paintNav;

  document.addEventListener('DOMContentLoaded',()=>{
    const lb=document.getElementById('langBtn'),tb=document.getElementById('themeBtn');
    lb&&lb.addEventListener('click',()=>{
      lang=lang==='en'?'zh':'en';set('lang',lang);
      root.lang=lang==='zh'?'zh-Hant':'en';root.dataset.lang=lang;
      paintNav();window.SITE.onLang.forEach(f=>f());
    });
    tb&&tb.addEventListener('click',()=>{
      mode=dark()?'light':'dark';set('theme',mode);root.dataset.mode=mode;paintNav();
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change',paintNav);
    // carry language and theme across pages even where storage is blocked
    document.addEventListener('click',e=>{
      const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
      const h=a.getAttribute('href');if(!/^(index|case)\.html/.test(h))return;
      const u=new URL(h,location.href);
      if(lang==='zh')u.searchParams.set('lang','zh');else u.searchParams.delete('lang');
      if(mode)u.searchParams.set('theme',mode);
      a.href=u.pathname.split('/').pop()+u.search+u.hash;
    },true);
    paintNav();
  });
})();
