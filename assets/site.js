(function(){
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // First screen: a sticker or a sentence fills the form, then the case joins the logbook.
  var bench=$('#bench'),entry=$('#entry'),timers=[],total=72;
  var CASES={
    scan:{role:'PS',hospital:'University Heart Centre',when:'',v:{proc:'Aortic valve replacement',date:'18 Dec 2026',dur:'',sup:'',age:'68',sex:'Male',hosp:'University Heart Centre'},steps:[[450,'hosp'],[750,'age'],[850,'sex'],[1150,'proc'],[1900,'role']]},
    voice:{role:'A1',hospital:'Dr. Smith',when:'1 h 30',v:{proc:'Laparoscopic cholecystectomy',date:'18 Dec 2026',dur:'90 min',sup:'Dr. Smith',age:'',sex:'',hosp:''},steps:[[500,'proc',0],[1300,'role',1],[2100,'sup',2],[2900,'dur',3]]}
  };
  function field(k){ return $('[data-f="'+k+'"]',bench); }
  function role(r){ $$('.seg i',bench).forEach(function(i){ i.classList.toggle('on',i.textContent===r); }); }
  function file(c,n){
    var st=$('.stamp',entry),p=$('.proc',entry),w=$('.when',entry);
    st.className='stamp '+c.role; st.textContent=c.role;
    p.innerHTML='<b></b>'; p.firstChild.textContent=c.v.proc; p.appendChild(document.createTextNode(c.hospital));
    w.innerHTML='<b>'+(c.day||'18 Dec')+'</b>'; if(c.when){ w.appendChild(document.createElement('br')); w.appendChild(document.createTextNode(c.when)); }
    $('.count b',entry).textContent=n||total+1;
    entry.classList.remove('in'); void entry.offsetWidth; entry.classList.add('in');
  }
  function play(mode,still){
    var c=CASES[mode],words=$$('.speech span',bench); timers.forEach(clearTimeout); timers=[];
    bench.dataset.mode=mode; bench.classList.remove('scan');
    $$('.modes button',bench).forEach(function(b){ b.setAttribute('aria-pressed',String(b.dataset.mode===mode)); });
    Object.keys(c.v).forEach(function(k){ var f=field(k); f.classList.remove('new'); $('span',f).textContent=c.v[k]; f.classList.toggle('wait',!still&&k!=='date'); });
    words.forEach(function(w){ w.classList.toggle('wait',!still); });
    if(still){ role(c.role); file(c); return; }
    file({role:'A1',hospital:'Dr. Chen',when:'3 h 50',day:'15 Dec',v:{proc:'Aortic valve replacement'}},total); entry.classList.remove('in');
    role(''); void bench.offsetWidth; if(mode==='scan') bench.classList.add('scan');
    var at=function(ms,fn){ timers.push(setTimeout(fn,ms)); },last=0;
    c.steps.forEach(function(s){ last=Math.max(last,s[0]);
      if(s[2]!=null) at(s[0]-260,function(){ words[s[2]].classList.remove('wait'); });
      at(s[0],function(){ if(s[1]==='role'){ role(c.role); return; } var f=field(s[1]); f.classList.remove('wait'); f.classList.add('new'); at(900,function(){ f.classList.remove('new'); }); });
    });
    var save=$('.save',bench);
    at(last+800,function(){ save.classList.add('press'); }); at(last+1000,function(){ save.classList.remove('press'); file(c); });
  }
  if(bench){
    $$('.modes button',bench).forEach(function(b){ b.addEventListener('click',function(){ play(b.dataset.mode,calm); }); });
    if(!calm) play('scan'); else play('scan',true);
  }

  // Sample logbook: the same 72 cases as the sample PDF.
  var ROLES={P:['as primary surgeon',11,[['CABG, on-pump','Khalid','12 Oct',275,1],['Aortic valve replacement','Chen','14 Oct',215,0],['Mitral valve repair','Khalid','2 Oct',275,1],['Aortic valve replacement','Khalid','19 Sep',230,0],['Mitral valve repair (redo)','Khalid','16 Aug',215,1],['CABG, on-pump','Khalid','8 Aug',255,1]]],
    PS:['as primary, supervised',16,[['CABG, on-pump','Chen','3 Dec',275,1],['Aortic valve replacement','Khalid','1 Dec',215,1],['CABG, on-pump','Khalid','20 Nov',255,1],['ASD closure','Khalid','10 Nov',145,0],['ASD closure','Khalid','28 Oct',175,0],['Aortic valve repair','Chen','26 Sep',265,0]]],
    T:['teaching a trainee',1,[['CABG, off-pump','Chen','28 Aug',190,0]]],
    A1:['as first assistant',34,[['CABG, on-pump','Khalid','18 Dec',235,1],['Aortic valve replacement','Chen','15 Dec',230,1],['ASD closure','Khalid','10 Dec',150,1],['Aortic valve repair','Morgan','26 Nov',260,1],['ASD closure','Chen','13 Nov',150,1],['Mitral valve repair (redo)','Khalid','3 Nov',260,1]]],
    A2:['as second assistant',10,[['Ascending aorta replacement','Chen','31 Aug',305,0],['Transcatheter aortic valve implantation','Khalid','20 Aug',95,1],['Mitral valve repair','Chen','12 Aug',220,0],['Mitral valve replacement','Morgan','17 Jun',230,0],['Mitral valve repair','Morgan','5 Jun',235,1],['CABG, on-pump','Chen','30 May',260,1]]],
    O:['as observer',0,[]]};
  var rows=$('#rows');
  function hm(m){ return m<60?m+' min':Math.floor(m/60)+' h '+('0'+m%60).slice(-2); }
  function show(r){
    var x=ROLES[r]; $('#n').textContent=x[1]; $('#of').innerHTML='of 72 cases<br>'+x[0];
    $$('#pick button').forEach(function(b){ b.setAttribute('aria-pressed',String(b.dataset.r===r)); });
    rows.innerHTML=x[2].length?x[2].map(function(c){ return '<li><span class="stamp '+r+'">'+r+'</span><div><b>'+c[0]+'</b><p>Dr. '+c[1]+(c[4]?'<span class="signed">Signed</span>':'')+'</p></div><div class="r"><b>'+c[2]+'</b>'+hm(c[3])+'</div></li>'; }).join(''):'<li class="none">This surgeon has not logged a case as an observer.</li>';
  }
  if(rows){ $$('#pick button').forEach(function(b){ b.addEventListener('click',function(){ show(b.dataset.r); }); }); show('PS'); }

  // Chapters under the video.
  var film=$('#tour'),chap=$$('.chapters button');
  if(film){ chap.forEach(function(b){ b.addEventListener('click',function(){ var t=+b.dataset.t,go=function(){ film.currentTime=t; }; if(film.readyState) go(); else film.addEventListener('loadedmetadata',go,{once:true}); var p=film.play(); if(p&&p.catch) p.catch(function(){}); film.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'}); }); });
    film.addEventListener('timeupdate',function(){ var now=-1; chap.forEach(function(b,i){ if(film.currentTime>=+b.dataset.t-.05) now=i; }); chap.forEach(function(b,i){ if(i===now) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); }); }); }

  // Menu on phones: closes after a choice, on Escape and on a tap outside.
  var menu=$('.menu');
  if(menu){ menu.addEventListener('click',function(e){ if(e.target.closest('a')) menu.open=false; });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&menu.open){ menu.open=false; $('summary',menu).focus(); } });
    document.addEventListener('click',function(e){ if(menu.open&&!menu.contains(e.target)) menu.open=false; }); }
  // The top links show which part of the page is on screen.
  var links=$$('.top nav a[href^="#"]');
  if(links.length&&window.IntersectionObserver){ var seen={},ob=new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.target.id]=e.isIntersecting; }); links.forEach(function(a){ if(seen[a.hash.slice(1)]) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); }); },{rootMargin:'-45% 0px -54% 0px'});
    $$('main section[id]').forEach(function(x){ ob.observe(x); }); }
})();
