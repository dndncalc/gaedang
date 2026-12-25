// 계산기, 골라 보기, 확인한 지 얼마나 됐는지. 숫자는 기기에만 저장한다.
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  // 하루 넘게 지난 가격에는 며칠 전인지 붙인다
  function ages(){ $$('time[datetime]').forEach(function(t){ if(!t.dataset.t) t.dataset.t=t.textContent; var d=Math.floor((Date.now()-Date.parse(t.getAttribute('datetime')))/864e5); t.textContent=t.dataset.t+(d>=1?' ('+d+'일 전)':''); }); }
  ages(); document.addEventListener('visibilitychange',ages); window.addEventListener('pageshow',ages);

  $$('.list img,.drops img').forEach(function(i){ var f=function(){ if(i.dataset.fb){ i.className='fb'; i.src=i.dataset.fb; i.removeAttribute('data-fb'); } else i.closest('a').classList.add('noimg'); }; i.addEventListener('error',f); if(i.dataset.e) f(); });

  $$('.chips button').forEach(function(b){ b.addEventListener('click',function(){
    $$('.chips button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))}); var f=b.dataset.f,n=0;
    $$('.list li').forEach(function(li){ var ok=f==='all'||(f==='rocket'?li.dataset.rocket==='1':+li.dataset.price<=+f); li.hidden=!ok; if(ok) n++; });
    $('.none').hidden=n>0;
  }); });

  var box=$('#data'), form=$('.calc form'); if(!box||!form) return;
  var cats=JSON.parse(box.textContent).cats, sel=$('#c'), P=$('#p'), N=$('#n'), S=$('#s'), sf=$('#sf'), err=$('#err'), res=$('#res');
  var cur=function(){ return sel?cats.filter(function(c){return c.id===sel.value})[0]:cats[0]; };
  var won=function(n){ return (n<100&&Math.round(n*10)%10?n.toFixed(1):Math.round(n).toLocaleString('ko-KR'))+'원'; };
  var num=function(v){ v=String(v).replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/[,\s원]/g,''); return /^\d+(\.\d+)?$/.test(v)?+v:NaN; };
  var store={get:function(k){try{return JSON.parse(localStorage.getItem('gd:'+k))}catch(e){return null}},set:function(k,v){try{localStorage.setItem('gd:'+k,JSON.stringify(v))}catch(e){}}};
  function ask(){ var c=cur(); $('label[for=n]').textContent=c.countAsk; $('#nu').textContent=c.word+'에'; N.placeholder=c.ph; sf.hidden=!c.sizeAsk; if(c.sizeAsk){ $('label[for=s]').textContent=c.one+(c.of==='g'&&/개$/.test(c.one)?'는':/m|l|g/.test(c.of)?'은':'에'); S.setAttribute('aria-label',c.sizeAsk); $('#su').textContent=c.of; S.placeholder=c.sizePh; } }
  function fill(v){ P.value=v&&v.p||''; N.value=v&&v.n||''; S.value=v&&v.s||''; }
  function el(t,x,k){ var e=document.createElement(t); if(x) e.textContent=x; if(k) e.className=k; return e; }

  function shut(){ res.hidden=true; res.parentNode.classList.add('one'); }
  P.addEventListener('blur',function(){ var v=num(P.value); if(v>0) P.value=v.toLocaleString('ko-KR'); });

  function run(ev){
    if(ev) ev.preventDefault();
    var c=cur(), p=num(P.value), n=num(N.value), s=c.sizeAsk&&S.value.trim()?num(S.value):0, bad=null, msg='';
    [P,N,S].forEach(function(i){i.removeAttribute('aria-invalid')});
    if(!(p>0&&p<=1e8)){bad=P;msg='총 가격을 숫자로 넣어 주세요. 예: 12900';}
    else if(!(n>0&&n<=1e6)){bad=N;msg='수량을 숫자로 넣어 주세요. 예: '+c.ph;}
    else if(c.sizeAsk&&S.value.trim()&&!(s>0&&s<=1e5)){bad=S;msg='크기를 숫자로 넣거나 비워 두세요. 예: '+c.sizePh;}
    err.textContent=msg; if(bad){ bad.setAttribute('aria-invalid','true'); shut(); if(ev) bad.focus(); return; }
    var per=p/n, useBase=!!(s&&c.basePer), mine=useBase?per/s*c.basePer:per, low=useBase?c.low:c.lowPer, best=useBase?low.base:low.per, label=useBase?c.baseLabel:c.one+'에';
    var gap=mine-best, total=useBase?gap*n*s/c.basePer:gap*n, pct=Math.round(Math.abs(gap)/best*100);
    var big=pct<3?'비슷한 값이에요':gap>0?'여기 최저보다 '+pct+'% 비싸요':'여기 최저보다 '+pct+'% 싸요. 잘 사는 거예요';
    res.textContent=''; res.hidden=false; res.parentNode.classList.remove('one');
    res.appendChild(el('p',big,'big'));
    res.style.setProperty('--c',c.tone); var dl=el('dl','','cmp'), top=Math.max(mine,best);
    [['지금 보는 값',mine,''],['여기 가장 싼 값',best,'best']].forEach(function(r){ dl.appendChild(el('dt',r[0]+' ('+label.replace(/에$/,'')+')')); var dd=el('dd','',r[2]), bar=el('i'); bar.style.width=(r[1]/top*62)+'%'; dd.appendChild(bar); dd.appendChild(document.createTextNode(won(r[1]))); dl.appendChild(dd); });
    res.appendChild(dl);
    if(useBase) res.appendChild(el('p',c.one+' 값으로는 '+won(per)+'이에요.'));
    res.appendChild(el('p','가장 싼 상품: '+low.name+', 총 '+won(low.price)));
    if(pct>=3) res.appendChild(el('p','같은 양이면 약 '+won(Math.abs(total)<100?Math.abs(total):Math.round(Math.abs(total)/10)*10)+(gap>0?' 더 내는 셈이에요.':' 아끼는 셈이에요.')+' 배송비는 빼고 계산했어요.'));
    if(c.sizeAsk&&!useBase) res.appendChild(el('p','크기를 넣지 않아 '+c.one+' 값만 비교했어요. 크기가 다르면 결과가 바뀔 수 있어요.'));
    var act=el('div','','act'), a=el('a','쿠팡에서 보기 (광고)'), b=el('button','결과 보내기');
    a.href=low.url; a.target='_blank'; a.rel='sponsored nofollow noopener'; b.type='button';
    var url=location.origin+c.url+'?p='+p+'&n='+n+(useBase?'&s='+s:'')+'#calc', text=c.name+' '+c.one+'에 '+won(per)+'. '+big+' (개당얼마)';
    b.addEventListener('click',function(){
      var copy=function(){ var done=function(){b.textContent='주소를 복사했어요'}, no=function(){ window.prompt('아래 주소를 길게 눌러 복사하세요',url); };
        if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text+'\n'+url).then(done,no); else no(); };
      if(navigator.share) navigator.share({title:'개당얼마',text:text,url:url}).catch(function(e){ if(!e||e.name!=='AbortError') copy(); }); else copy();
    });
    act.appendChild(a); act.appendChild(b); res.appendChild(act);
    store.set(c.id,{p:P.value,n:N.value,s:S.value}); store.set('last',c.id);
    if(ev) res.scrollIntoView({block:'nearest'});
  }
  var q=new URLSearchParams(location.search), last=store.get('last');
  if(sel&&last&&cats.some(function(c){return c.id===last})) sel.value=last;
  ask();
  if(q.get('p')){ fill({p:num(q.get('p'))>0?num(q.get('p')).toLocaleString('ko-KR'):q.get('p'),n:q.get('n'),s:q.get('s')}); run(); }
  else { var v=store.get(cur().id); if(v){ fill(v); run(); } }
  if(sel) sel.addEventListener('change',function(){ ask(); err.textContent=''; shut(); var v=store.get(cur().id); fill(v); if(v) run(); });
  form.addEventListener('submit',run);
})();
