// deals.json → 검색에 읽히는 정적 페이지. node build_web.mjs <deals.json> <나올폴더>
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {catOf,metric} from './units.mjs'; import {PAGES} from './cats.mjs';
const [,,SRC,OUT]=process.argv; const HERE=path.dirname(fileURLToPath(import.meta.url));
const SITE='https://dndncalc.com', BASE='/gaedang/', NAME='개당얼마';
const COL=JSON.parse(fs.readFileSync(path.join(HERE,'colors.json'),'utf8'));
const ORDER='tissue water500 kitchen wipes capsule soda egg water2l battery rice coffee mask cup soymilk zipper'.split(' '); // 이웃한 색이 겹치지 않는 순서
const LIGHT=new Set(['coffee']);
const d=JSON.parse(fs.readFileSync(SRC,'utf8')); const nowMs=Date.parse(d.updatedAt);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const js=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const won=n=>(n<100&&n%1?n.toFixed(1):Math.round(n).toLocaleString('ko-KR'))+'원';
const kst=iso=>{const p=Object.fromEntries(new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'numeric',hour12:true}).formatToParts(new Date(iso)).map(x=>[x.type,x.value]));return `${p.month}월 ${p.day}일 ${p.dayPeriod} ${p.hour}시`;};
const time=iso=>`<time datetime="${e(iso)}">${kst(iso)}</time>`;
const href=u=>{const x=new URL(u); if(x.protocol!=='https:'||!/(^|\.)coupang\.com$/.test(x.hostname)) throw new Error('쿠팡이 아닌 주소'); return e(x.href);};
const split=n=>{const i=n.indexOf(','); return i<0?[n,'']:[n.slice(0,i),n.slice(i+1).split(',').map(s=>s.trim()).filter(Boolean).join(' · ')];};
const DISC='이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

const cats=d.unit.filter(u=>PAGES[u.id]).map(u=>{const c=catOf(u.id),p=PAGES[u.id];
  const items=u.items.filter(i=>metric(c,i)!=null).sort((a,b)=>metric(c,a)-metric(c,b)||a.price-b.price);
  return {...u,c,p,items,url:BASE+p.slug+'/'};}).filter(u=>u.items.length).sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const tone=u=>`--c:${COL[u.id]}${LIGHT.has(u.id)?';--on:#fff':''}`;
const img=(u,w)=>`${BASE}img/${u.id}${w?'-wide':''}.webp`;
const word=u=>u.p.one.replace('1','');
const baseTxt=(u,i)=>u.c.base?`${u.c.base.label} ${won(i.base)}`:'';
const calcData=u=>{const i=u.items[0],m=u.items.reduce((a,b)=>a.perUnit<=b.perUnit?a:b); const s=x=>({name:split(x.name)[0],per:x.perUnit,base:x.base,price:x.price,count:x.count,url:x.url,at:x.at});
  return {id:u.id,name:u.name,one:u.p.one,url:u.url,countAsk:u.p.countAsk,ph:u.p.ph,sizeAsk:u.p.sizeAsk,sizePh:u.p.sizePh,basePer:u.c.base?.per,baseLabel:u.c.base?.label,low:s(i),lowPer:s(m),word:word(u),of:{m:'m',매:'장',ml:'ml'}[u.c.base?.of],tone:COL[u.id]};};

function page({title,desc,pathName,body,hero='',ld=[],data,cls='',og='share.jpg'}){
  const url=SITE+BASE+pathName;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE+BASE}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff"><link rel="icon" href="${BASE}icon.png" type="image/png"><link rel="apple-touch-icon" href="${BASE}icon.png"><link rel="stylesheet" href="${BASE}style.css">
${ld.map(x=>`<script type="application/ld+json">${js(x)}</script>`).join('')}
</head><body><a class="skip" href="#main">본문으로 가기</a>
<p class="disc"><span class="wrap">광고 · ${DISC}</span></p>
<header><div class="wrap bar"><a class="logo" href="${BASE}">개당얼마</a><nav aria-label="메뉴"><a href="${BASE}#calc">마트랑 비교</a><a href="${BASE}about/">계산 방법</a></nav></div></header>
${hero}<main id="main"${cls?` class="${cls}"`:''}>${body}</main>
<footer><div class="wrap"><p>가격은 표시된 시각에 확인한 값이에요. 지금 값과 배송비는 쿠팡에서 다시 확인하세요. 쿠팡 검색 결과 중 일부를 비교한 것이라 전체 최저가는 아닐 수 있어요. 색 배경의 물건 그림은 AI로 만든 예시이고, 파는 상품의 사진이 아니에요.</p>
<nav aria-label="안내"><a href="${BASE}about/">계산 방법</a><a href="${SITE}/contact/">틀린 가격 알리기</a><a href="${SITE}/privacy/">개인정보처리방침</a><a href="${SITE}/">든든 생활계산기</a></nav></div></footer>
${data?`<script type="application/json" id="data">${js(data)}</script>`:''}<script src="${BASE}app.js" defer></script>
</body></html>`;
}
const crumbs=n=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:NAME,item:SITE+BASE},...(n?[{'@type':'ListItem',position:2,name:n}]:[])]});
const calc=u=>`<section id="calc" class="calc" aria-labelledby="calc-h"><div class="wrap in one"><div><h2 id="calc-h">지금 마트에 있나요?</h2><p>눈앞의 가격을 넣어 보세요. 여기 가장 싼 값과 바로 비교해 드려요.</p>
<form novalidate><p class="say">${u?`<span>${e(u.name)}</span>`:`<label class="vh" for="c">물건</label><select id="c" name="c">${cats.map(x=>`<option value="${x.id}">${e(x.name)}</option>`).join('')}</select>`}
<label class="vh" for="n">수량</label><input id="n" name="n" inputmode="decimal" autocomplete="off" aria-describedby="err"><span id="nu"></span>
<label class="vh" for="p">총 가격</label><input id="p" name="p" inputmode="numeric" autocomplete="off" placeholder="12,900" aria-describedby="err"><span>원</span></p>
<p class="say opt" id="sf" hidden><label for="s"></label><input id="s" name="s" inputmode="decimal" autocomplete="off" aria-describedby="err hint"><span id="su"></span><small id="hint">몰라도 돼요</small></p>
<p id="err" class="err" role="alert"></p><button class="go" type="submit">비교하기</button></form></div><div id="res" class="res" aria-live="polite" hidden></div></div></section>`;
const row=(u,i,n)=>{const [nm,opt]=split(i.name); return `<li data-price="${i.price}" data-rocket="${i.rocket?1:0}"><a href="${href(i.url)}" target="_blank" rel="sponsored nofollow noopener"><span class="rank">${n+1}</span><img onerror="this.dataset.e=1" src="${e(i.img)}" data-fb="${img(u)}" alt="" width="128" height="128" loading="lazy" decoding="async" referrerpolicy="no-referrer">
<span class="what"><span class="nm">${e(nm)}</span><span>${e(opt)}</span><span class="sum">총 ${won(i.price)}${i.rocket?', 로켓배송':i.free?', 무료배송':''}</span>${i.drop?`<span class="down">지난 확인 ${won(i.prev)}에서 ${i.drop}% 내림</span>`:''}<span class="seen">${time(i.at)} 확인</span></span>
<span class="unit"><b>${won(i.perUnit)}</b><span>${u.p.one}</span>${u.c.base?`<span>${baseTxt(u,i)}</span>`:''}</span></a></li>`;};

fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const put=(p,s)=>{const f=path.join(OUT,p); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,s);};

// 첫 화면
const tile=(u,k)=>{const i=u.items[0]; const pic=`<img src="${img(u)}" alt="" width="640" height="800" ${k<5?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
 return `<li><a href="${u.url}" style="${tone(u)}">${k?pic:`<picture><source media="(max-width:640px)" srcset="${img(u,1)}">${pic}</picture>`}<span class="t"><span class="n">${e(u.name)} ${u.p.one}</span><span class="p">${won(i.perUnit)}</span></span><span class="d">${baseTxt(u,i)||`${i.count.toLocaleString('ko-KR')}${word(u)} ${won(i.price)}`}</span></a></li>`;};
const seen=new Set(); const drops=[...cats.flatMap(u=>u.items),...d.today,...d.best.flatMap(b=>b.items)].filter(i=>{const k=i.url.match(/vendorItemId=(\d+)/)?.[1]; if(!k||seen.has(k)) return false; seen.add(k); return i.drop>=5&&i.drop<=60&&nowMs-Date.parse(i.at)<36*3600e3&&nowMs-Date.parse(i.prevAt)<72*3600e3;}).sort((a,b)=>b.drop-a.drop).slice(0,8);
put('index.html',page({title:'생필품 1개당 가격 비교 | 휴지 1롤, 생수 1병 얼마? - 개당얼마',desc:'휴지 1롤, 생수 1병, 물티슈 10장 값으로 바꿔 싼 순서로 비교해요. 마트에서 본 가격을 넣으면 온라인보다 비싼지 바로 알 수 있어요.',pathName:'',data:{cats:cats.map(calcData)},
 ld:[{'@context':'https://schema.org','@type':'WebSite',name:NAME,url:SITE+BASE,inLanguage:'ko'},{'@context':'https://schema.org','@type':'ItemList',itemListElement:cats.map((u,k)=>({'@type':'ListItem',position:k+1,name:u.p.title,url:SITE+u.url}))}],
 body:`<div class="wrap intro"><h1>이거 하나에 얼마?</h1><p>휴지 한 롤, 생수 한 병, 계란 한 알. 묶음 크기가 달라도 딱 하나 값으로 바꿔 싼 것부터 보여 드려요.</p></div>
<h2 class="vh">물건별 가장 싼 1개값</h2><ul class="wall">${cats.map(tile).join('')}</ul>
${calc()}
${drops.length?`<section class="wrap" aria-labelledby="drop-h"><h2 id="drop-h">방금 내렸어요</h2><p>같은 물건, 같은 용량을 지난번에 확인한 값과 비교했어요.</p><ul class="drops">${drops.map(i=>{const [nm,opt]=split(i.name);return `<li><a href="${href(i.url)}" target="_blank" rel="sponsored nofollow noopener"><img onerror="this.dataset.e=1" src="${e(i.img)}" alt="" width="300" height="300" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="nm">${e(nm)}${opt?' '+e(opt):''}</span><span class="pr"><em>${i.drop}%</em>${won(i.price)}</span><span class="was">지난 확인 ${won(i.prev)}</span><span class="was">${time(i.at)} 확인</span></a></li>`}).join('')}</ul></section>`:''}`}));

// 분류 화면
for(const u of cats){const i=u.items[0],[nm,opt]=split(i.name),bs=u.c.base;
 const ans=`${kst(i.at)}에 확인한 ${u.name} 중 가장 싼 것은 ${nm}(${opt})이고, ${u.p.one}에 ${won(i.perUnit)}${bs?`, ${baseTxt(u,i)}`:''}이에요.`;
 const b=u.best,bv=metric(u.c,i),label=bs?bs.label:u.p.one;
 put(u.p.slug+'/index.html',page({title:`${u.p.title} | ${u.p.one} ${won(i.perUnit)}부터 - 개당얼마`,desc:`${ans} 상품 ${u.items.length}개를 같은 기준으로 비교했어요.`,pathName:u.p.slug+'/',data:{cats:[calcData(u)]},
 ld:[crumbs(u.p.title),{'@context':'https://schema.org','@type':'ItemList',name:u.p.title,itemListElement:u.items.map((x,k)=>({'@type':'ListItem',position:k+1,name:x.name}))}],
 hero:`<div class="hero" style="${tone(u)}"><picture><source media="(max-width:640px)" srcset="${img(u)}"><img src="${img(u,1)}" alt="" width="1930" height="720" fetchpriority="high"></picture><div class="wrap"><h1>${e(u.p.title)}</h1><p class="p">${won(i.perUnit)}</p><p class="d">${u.p.one}${bs?', '+baseTxt(u,i):`, ${i.count.toLocaleString('ko-KR')}${word(u)} ${won(i.price)}`}</p></div></div>`,
 body:`<div class="wrap"><p class="lead">${e(ans)} ${b?(b.v<bv?`12월 15일부터 본 가장 싼 값은 ${label} ${won(b.v)}(${kst(b.at)})이라, 급하지 않으면 기다려 볼 만해요.`:'<b>12월 15일부터 확인한 값 중 가장 싸요.</b>'):''}</p></div>
<section class="wrap" aria-labelledby="list-h"><h2 id="list-h">${label} 싼 순서</h2><div class="chips" role="group" aria-label="골라 보기"><button type="button" data-f="all" aria-pressed="true">전체</button><button type="button" data-f="20000" aria-pressed="false">2만원 이하</button><button type="button" data-f="rocket" aria-pressed="false">로켓배송</button></div>
<ol class="list">${u.items.map((x,k)=>row(u,x,k)).join('')}</ol><p class="none" hidden>조건에 맞는 상품이 없어요. ‘전체’를 눌러 보세요.</p></section>
${calc(u)}
<section class="wrap" aria-labelledby="note-h"><h2 id="note-h">고를 때 볼 것</h2><ul class="notes">${u.p.notes.map(n=>`<li>${e(n)}</li>`).join('')}</ul></section>
<div class="more"><div class="wrap"><h2>다른 물건도 하나 값으로</h2></div><ul class="strip">${cats.filter(x=>x!==u).map(x=>`<li><a href="${x.url}" style="${tone(x)}"><img src="${img(x)}" alt="" width="640" height="800" loading="lazy" decoding="async"><span>${e(x.name)}<br>${won(x.items[0].perUnit)}</span></a></li>`).join('')}</ul></div>`}));}

put('about/index.html',page({title:'계산 방법과 수수료 안내 - 개당얼마',desc:'개당얼마가 1개값을 어떻게 계산하고, 무엇을 빼고, 수수료를 어떻게 받는지 설명해요.',pathName:'about/',cls:'wrap doc',ld:[crumbs('계산 방법')],
 body:`<h1>이렇게 계산해요</h1>
<h2>1개값</h2><p>총 가격을 모두 몇 개인지로 나눠요. “24개입, 15개”는 24개들이가 15묶음이라 360개로 봐요. 소수점 둘째 자리에서 반올림해요.</p>
<h2>크기가 다른 물건</h2><p>휴지는 10m, 물티슈와 키친타월은 10장, 탄산수와 두유는 100ml 값으로 순서를 매겨요. 1롤값이 싸도 길이가 짧은 휴지가 1등이 되지 않게 하려는 거예요.</p>
<h2>빼는 물건</h2><p>몇 개인지 상품 이름에서 확실히 알 수 없거나, 다른 상품보다 지나치게 싸거나 비싸서 수량을 잘못 읽었을 수 있는 것은 뺐어요. 총 10만원이 넘는 업소용 대량 묶음도 뺐어요.</p>
<h2>“내림” 표시</h2><p>같은 물건의 같은 용량, 같은 묶음을 지난번에 확인한 값과 비교해요. 판매자가 적은 정가나 할인율은 쓰지 않아요. 기록은 2026년 12월 15일부터 있어요.</p>
<h2>가격이 다를 때</h2><p>쿠팡에서 받은 값이지만 확인한 뒤에 바뀔 수 있어요. 쿠폰, 회원 할인, 배송비는 넣지 않았어요. 사기 전에 쿠팡 화면의 값을 확인하세요.</p>
<h2>수수료</h2><p>${DISC} 순서는 수수료와 상관없이 1개값으로만 매겨요.</p>
<h2>넣은 숫자</h2><p>계산기에 넣은 숫자는 쓰는 기기에만 저장하고 보내지 않아요. ‘결과 보내기’를 누르면 공유 주소에 그 숫자가 들어가요.</p>`}));
const urls=['',...cats.map(u=>u.p.slug+'/'),'about/'];
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${SITE+BASE+u}</loc>${u==='about/'?'':`<lastmod>${d.updatedAt.slice(0,10)}</lastmod>`}</url>`).join('')}</urlset>\n`);
fs.cpSync(path.join(HERE,'static','img'),path.join(OUT,'img'),{recursive:true});
for(const f of ['style.css','app.js','icon.png','share.jpg']) if(fs.existsSync(path.join(HERE,'static',f))) fs.copyFileSync(path.join(HERE,'static',f),path.join(OUT,f));
console.log('페이지',urls.length,'상품',cats.reduce((a,u)=>a+u.items.length,0),'내린 물건',drops.length);
for(const i of drops) console.log(i.drop+'%',i.prev,'→',i.price,i.name.slice(0,40));
