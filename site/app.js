{
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const T=Object.keys(TOPICS), F=Object.keys(FACTS), col=t=>`--c:var(--${TOPICS[t].c});--c2:var(--${TOPICS[t].c}2)`, B='--b:light-dark(var(--c),var(--c2))';
const link=s=>`<a href="${s[1]}">${s[0]}</a>`, wdi=f=>['World Bank, '+f.id,'https://data.worldbank.org/indicator/'+f.id];
const pic=(i,c='pic')=>`<svg class="${c}" viewBox="0 0 132 120" aria-hidden="true">${ART[i]}</svg>`;
const wave=f=>`<svg class="wave" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${f?'M0 100C40 100 45 40 65 45S90 45 100 0V100z':'M0 62C35 55 45 8 70 12S92 40 100 38V100H0z'}" fill="var(--c${f?'2':''})"/></svg>`;

// ---------- Data ----------
const D={}, NAME=Object.fromEntries(PLACES.map(p=>[p[0],p[1]])), CODES=PLACES.map(p=>p[0]);
const THE=new Set('USA GBR ARE NLD PHL DOM BHS GMB CAF COM MDV MHL SLB SYC CYM TCA VGB VIR FRO MNP COG COD CHI IMN'.split(' '));
const inn=c=>c==='WLD'?'the world':(THE.has(c)?'the ':'')+NAME[c], cap=s=>s[0].toUpperCase()+s.slice(1);
const nm=(k,c)=>c==='WLD'&&FACTS[k].w==='med'?'median country':inn(c);
const P=c=>({in:inn(c),the:cap(inn(c)),loc:c==='WLD'?'worldwide':'in '+inn(c),econ:c==='WLD'?'The world economy':'The economy of '+inn(c)});
function load(txt){const L=txt.trim().split('\n');L.shift();for(const l of L){const a=l.split(','),s=[];for(let i=2;i<a.length;i++)if(a[i]!=='')s.push([1998+i,+a[i]]);((D[a[0]]??={})[a[1]])=s}
 // No world figure in the source, or one we do not show: world() uses the median country
 for(const k of F){const f=FACTS[k];if(!f.w)D[f.id].WLD=[]}}
const ser=(k,c)=>D[FACTS[k].id][c]||[], last=(k,c)=>ser(k,c).at(-1), at=(k,c,y)=>ser(k,c).find(r=>r[0]===y)?.[1];
const since=k=>FACTS[k].since||RECENT, old=y=>y<OLD?', old':'';
const recent=k=>CODES.map(c=>[c,last(k,c)]).filter(r=>r[1]&&r[1][0]>=since(k)).map(r=>[r[0],r[1][1],r[1][0]]).sort((a,b)=>b[1]-a[1]);
const memo={}, rec=k=>memo[k]??=recent(k);
const median=k=>{const v=rec(k),m=(v.length-1)/2;return (v[Math.floor(m)][1]+v[Math.ceil(m)][1])/2};
const world=k=>{const l=last(k,'WLD');return l?{v:l[1],y:l[0],n:CODES.filter(c=>at(k,c,l[0])!==undefined).length}:{v:median(k),y:null,n:rec(k).length}};
const sentence=(k,c)=>{const f=FACTS[k];if(c==='WLD'){const w=world(k),v=f.f(w.v);return f.ws?f.ws(v,w.n,w.y):f.s(P(c),v,w.v)+` in ${w.y}.`}
 const l=last(k,c);return l?f.s(P(c),f.f(l[1]),l[1])+` in ${l[0]}.`:`There is no number for ${inn(c)} in this source.`};
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const rank=(k,c)=>{const r=rec(k),me=r.find(x=>x[0]===c);if(!me)return null;const f=FACTS[k].f,t=f(me[1]),hi=r.filter(x=>x[1]>me[1]&&f(x[1])!==t).length+1,tie=r.filter(x=>f(x[1])===t).length;return {n:hi,tie,of:r.length}};
const rankText=r=>`${r.tie>1?'tied for ':''}${r.n===1?'the highest':r.n+r.tie-1===r.of?'the lowest':ord(r.n)+' highest'}`;
// Percentages of tiny whole numbers are noise, so those pages show both numbers
const tiny=(k,a,b)=>FACTS[k].whole&&a!==b&&Math.min(a,b)<=10;
const change=(k,a,b)=>{const f=FACTS[k];if(f.f(a)===f.f(b))return 'no change';const x=b-a;if(f.d==='pct'&&a>0){const p=x/a*100;return p>=200?nf(b/a,1)+' times as much':`${nf(Math.abs(p),Math.abs(p)<10?1:0)}% ${x>0?'higher':'lower'}`}
 const r=v=>parseFloat(f.f(v).replace('−','-').replace(/,/g,'')),n=Math.abs(r(b)-r(a)),dp=(f.f(a).split('.')[1]||'').replace(/\D/g,'').length;return nf(n,dp)+(f.d==='pp'?' points':k==='life-expectancy'?' years':'')+(x>0?' higher':' lower')};

// ---------- Shared pieces ----------
let place='WLD', other={}, year=2015, homeMeasure='gdp-per-person', small=false, obs=[];
const opts=(sel,first=[['WLD','the world']],f=inn)=>[...first,...PLACES.map(p=>[p[0],f(p[0])])].map(([c,n])=>`<option value="${c}" ${c===sel?'selected':''}>${esc(n)}</option>`).join('');
const to=k=>'#'+k+(place==='WLD'?'':'-'+place.toLowerCase());
const span=k=>`Each country’s latest number since ${since(k)}`, marked=k=>rec(k).some(r=>r[2]<OLD)?` Numbers from before ${OLD} are marked old.`:'';
const card=k=>{const f=FACTS[k],w=world(k),l=last(k,place);return `<a class="fact" href="${to(k)}" style="${col(f.t)}"><span>${f.short}</span><b>${place==='WLD'?f.f(w.v):l?f.f(l[1]):'No number'}</b><p>${esc(sentence(k,place))}</p><small>Source: ${SRC[f.src][0]}${place==='WLD'&&!w.y?', latest number for each country':''}</small></a>`};
const table=(head,rows)=>`<details><summary>Show as a table</summary><div class="scroll"><table><thead><tr>${head.map(h=>`<th>${h}`).join('')}</thead>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}`).join('')}`).join('')}</table></div></details>`;
const cap2=(f,t)=>`<figcaption><span>Source: ${link(SRC[f.src])}, through ${link(wdi(f))}</span><button data-copy>Copy data</button>${t}</figcaption>`;
const tipAt=(el,x,y,h)=>{const b=el.querySelector('.tip');b.hidden=false;b.innerHTML=h;const W=el.clientWidth;b.style.left=Math.max(0,Math.min(W-b.offsetWidth,x-b.offsetWidth/2))+'px';b.style.top=(y-b.offsetHeight-12<0?y+18:y-b.offsetHeight-12)+'px'};
const watch=(el,fn)=>{let w;const r=new ResizeObserver(()=>{if(el.clientWidth&&el.clientWidth!==w){w=el.clientWidth;fn()}});r.observe(el);obs.push(r)};
const wireCopy=()=>all('[data-copy]').forEach(b=>b.onclick=async()=>{const t=[...b.closest('figure').querySelectorAll('tr')].map(r=>[...r.cells].map(c=>'"'+c.textContent.replace(/"/g,'""')+'"').join(',')).join('\n');try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent='Copy blocked: use the table'}});

// ---------- Map ----------
const mapHTML=(k,home)=>{const r=rec(k),f=FACTS[k],v=r.map(x=>x[1]).sort((a,b)=>a-b),n=v.length,cut=[1,2,3,4].map(i=>v[Math.round(i*n/5)]),bin=x=>cut.filter(c=>x>=c).length,m=Object.fromEntries(r.map(x=>[x[0],bin(x[1])]));
 const cls=c=>(m[c]===undefined?'na':'f'+m[c])+(c===place?' sel':'');
 const lim=[0,1,2,3,4].map(i=>{const g=v.filter(x=>bin(x)===i);return g.length?[f.f(g[0]),f.f(g.at(-1))]:null});
 return `<div class="plot map"><svg viewBox="0 0 1000 470" role="img" aria-label="World map of ${f.short.toLowerCase()}. ${home?'To open a country, use the search or the list of all countries.':'The values are in the table below.'}">${NODATA.map(d=>`<path class="ld" d="${d}"/>`).join('')}${SHAPES.map(([c,d])=>`<path class="uf ${cls(c)}" data-c="${c}" d="${d}"/>`).join('')}${DOTS.map(([c,x,y])=>`<circle class="dot ${cls(c)}" data-c="${c}" cx="${x}" cy="${y}" r="4"/>`).join('')}</svg><div class="tip" hidden></div></div>
 <ul class="faixas">${lim.map((l,i)=>l?`<li><i class="f${i}"></i>${l[0]===l[1]?l[0]:l[0]+' to '+l[1]}</li>`:'').join('')}<li><i class="na"></i>No number since ${since(k)}</li></ul>`};
// hash: true when a pick opens the country page, so a tap offers a link; otherwise it offers a button
function wireMap(root,k,pick,hash){const el=root.querySelector('.plot.map'),f=FACTS[k];el.querySelectorAll('[data-c]').forEach(p=>{const c=p.dataset.c,l=last(k,c),show=e=>{el.querySelector('.on')?.classList.remove('on');p.classList.add('on');const b=el.getBoundingClientRect();tipAt(el,e.clientX-b.left,e.clientY-b.top,`<b>${esc(NAME[c])}</b><br>${l&&l[0]>=since(k)?`${f.f(l[1])} (${l[0]}${old(l[0])})`:l?`No number since ${since(k)}<br>Last one: ${f.f(l[1])} (${l[0]})`:'Not in this source'}${e.pointerType!=='touch'?'':hash?`<a href="#${c.toLowerCase()}">See ${esc(inn(c))}</a>`:`<button>Show ${esc(inn(c))}</button>`}`);const b2=el.querySelector('.tip button');if(b2)b2.onclick=()=>pick(c,1)};
 p.onpointermove=p.onpointerdown=show;p.onpointerleave=e=>{if(e.pointerType==='mouse'){p.classList.remove('on');el.querySelector('.tip').hidden=true}};p.onclick=e=>{if(e.pointerType!=='touch')pick(c)}})}
const mapTable=k=>table(['Country or territory','Value','Year'],rec(k).map(r=>[NAME[r[0]],FACTS[k].f(r[1]),r[2]]));

// ---------- Trend line ----------
function ticks(lo,hi){const r=(hi-lo)/4||1,p=10**Math.floor(Math.log10(r)),s=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=r*.999),t=[];for(let v=Math.floor(lo/s)*s;v<hi+s*.999;v+=s)t.push(+v.toFixed(6));return t}
function drawLine(el,k,a,b){const f=FACTS[k],svg=el.querySelector('svg'),W=svg.clientWidth,H=310,S=[[b,ser(k,b),'var(--soft)'],[a,ser(k,a),'var(--b)']].filter(s=>s[0]&&s[1].length);if(!W||!S.length)return;
 const vs=S.flatMap(s=>s[1].map(r=>r[1]));let lo=Math.min(...vs),hi=Math.max(...vs);if(lo>0&&lo<(hi-lo)*.9)lo=0;const pctMax=f.f(1).includes('%')&&!f.signed&&hi<=100;let tk=ticks(lo,hi);if(pctMax)tk=tk.filter(t=>t<=100);if(lo>=0)tk=tk.filter(t=>t>=0);lo=tk[0];hi=tk.at(-1);
 const ax=v=>k==='gdp'?(v?usd(v).replace(' trillion','T').replace(' billion','B').replace(' million','M'):'$0'):k==='population'?(v?people(v).replace(' billion','B').replace(' million','M'):'0'):(k==='gdp-per-person'?'$':'')+nf(v,Number.isInteger(v)?0:Math.abs(v*10%1)>.01?2:1)+(f.f(1).includes('%')?'%':'');
 const L=Math.max(...tk.map(t=>ax(t).length))*8+14,R=16,Tp=14,Bt=28,x0=2000,x1=2025,X=y=>L+(y-x0)/(x1-x0)*(W-L-R),Y=v=>Tp+(hi-v)/((hi-lo)||1)*(H-Tp-Bt);
 let g=tk.map(t=>`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--${t===0?'soft':'line'})"/><text x="${L-8}" y="${Y(t)+4}" text-anchor="end">${ax(t)}</text>`).join('');
 for(let y=2000;y<=2025;y+=X(2005)-X(2000)<70?10:5)if(X(2025)-X(y)>54)g+=`<text x="${X(y)}" y="${H-6}" text-anchor="${y===2000?'start':'middle'}">${y}</text>`;
 g+=`<text x="${X(2025)}" y="${H-6}" text-anchor="end">2025</text>`;
 for(const [c,s,co] of S){let d='',dash='';s.forEach((r,i)=>{const p=s[i-1],q=`${X(r[0]).toFixed(1)} ${Y(r[1]).toFixed(1)}`;if(p&&r[0]-p[0]===1)d+='L'+q;else{d+='M'+q;if(p)dash+=`M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}L${q}`}});
  g+=`<path d="${d}" fill="none" stroke="${co}" stroke-width="2.5" stroke-linejoin="round"/>${dash?`<path d="${dash}" fill="none" stroke="${co}" stroke-width="1.5" stroke-dasharray="3 5"/>`:''}`+s.map((r,i)=>i===s.length-1||(dash&&(s[i-1]?.[0]!==r[0]-1||s[i+1]?.[0]!==r[0]+1))?`<circle cx="${X(r[0])}" cy="${Y(r[1])}" r="${i===s.length-1?5:3.5}" fill="${co}" stroke="var(--bg)" stroke-width="2"/>`:'').join('')}
 svg.innerHTML=g+'<g class="cur"></g>';const cur=svg.querySelector('.cur'),tip=el.querySelector('.tip');
 svg.onpointermove=svg.onpointerdown=e=>{const y=Math.max(x0,Math.min(x1,Math.round(x0+(e.clientX-svg.getBoundingClientRect().left-L)/(W-L-R)*(x1-x0))));cur.innerHTML=`<line x1="${X(y)}" x2="${X(y)}" y1="${Tp}" y2="${H-Bt}" stroke="var(--soft)"/>`+S.map(([c,s,co])=>{const r=s.find(r=>r[0]===y);return r?`<circle cx="${X(y)}" cy="${Y(r[1])}" r="5" fill="${co}" stroke="var(--bg)" stroke-width="2"/>`:''}).join('');
  tipAt(el,X(y),Tp+6,`<b>${y}</b>`+[...S].reverse().map(([c,s])=>{const r=s.find(r=>r[0]===y);return `<br>${esc(cap(nm(k,c)))}: ${r?f.f(r[1]):'no number'}`}).join(''))};
 svg.onpointerleave=()=>{cur.innerHTML='';tip.hidden=true}}
function trend(k){const f=FACTS[k],hasW=ser(k,'WLD').length;let a=place,b=other[k]||(place==='WLD'?'':'WLD');if(a==='WLD'&&!hasW)return '';if(b==='WLD'&&!hasW)b='';if(b===a||(b&&!ser(k,b).length))b='';if(!ser(k,a).length)return '';
 const sa=ser(k,a),sb=b?ser(k,b):[],ys=[];for(let y=2025;y>=2000;y--)if(at(k,a,y)!==undefined||b&&at(k,b,y)!==undefined)ys.push(y);const v=(c,y)=>at(k,c,y)===undefined?'no number':f.f(at(k,c,y));
 const one=sa.length<2;
 return `<figure id="trend" data-a="${a}" data-b="${b}"><h2>${esc(cap(nm(k,a)))} over time</h2><p>${f.unit}. ${one?'The source has only one year.':`${sa[0][0]} to ${sa.at(-1)[0]}.`}${sa.some((r,i)=>i&&r[0]-sa[i-1][0]>1)?' Dotted lines cross years without a number.':''}</p>
 <p class="pick"><label for="vs">Compare with</label> <select id="vs">${opts(b,[['','no one'],...(hasW&&a!=='WLD'?[['WLD',nm(k,'WLD')]]:[])])}</select></p>
 <div class="key" style="margin-top:14px"><span><i></i>${esc(cap(nm(k,a)))}</span>${b?`<span><i class="ref"></i>${esc(cap(nm(k,b)))}</span>`:''}</div>
 <div class="plot"><svg role="img" aria-label="Line chart. The values are in the table below."></svg><div class="tip" hidden></div></div>${cap2(f,table(['Year',cap(nm(k,a)),...(b?[cap(nm(k,b))]:[])],ys.map(y=>[y,v(a,y),...(b?[v(b,y)]:[])])))}</figure>`}
function wireTrend(k){const e=$('#trend');if(!e)return;watch(e.querySelector('.plot'),()=>drawLine(e.querySelector('.plot'),k,e.dataset.a,e.dataset.b));
 $('#vs').onchange=x=>{other[k]=x.target.value||'none';$('#trend').outerHTML=trend(k);wireTrend(k);wireCopy();$('#vs').focus({preventScroll:true})}}

// ---------- Ranking and regions ----------
const bars=(rows,f,on)=>{const m=Math.max(...rows.map(r=>Math.abs(r[1])))||1;return rows.map(r=>`<div class="row ${r[3]===on&&on?'on':''}"><span>${r[3]&&NAME[r[3]]?`<a href="#${r[3].toLowerCase()}">${esc(r[0])}</a>`:esc(r[0])}</span><span><i style="width:calc((100% - 11.5em)*${(Math.abs(r[1])/m).toFixed(4)});${r[1]<0?'opacity:.4':''}"></i>${f(r[1])} <small>${r[2]}${old(r[2])}</small></span></div>`).join('')};
const pop=c=>last('population',c)?.[1]||0;
function ranking(k){const f=FACTS[k],r=rec(k).filter(x=>small||pop(x[0])>=1e6||x[0]===place),row=x=>[NAME[x[0]],x[1],x[2],x[0]],top=r.slice(0,10),bot=r.slice(-10),me=r.find(x=>x[0]===place);
 const ties=v=>r.filter(x=>f.f(x[1])===f.f(v)).length,tt=ties(r[0][1]),tb=ties(r.at(-1)[1]);
 return `<figure id="rank"><h2>Highest and lowest</h2><p>${f.unit}. ${span(k)}, with its year.${marked(k)}</p><label class="chk"><input type="checkbox" id="small" ${small?'checked':''}>Include places with fewer than 1 million people</label>
 <h3 style="margin:14px 0 6px">Highest 10${tt>10?` (${tt} are tied at ${f.f(r[0][1])})`:''}</h3>${bars(top.map(row),f.f,place)}
 ${me&&!top.includes(me)&&!bot.includes(me)?`<h3 style="margin:20px 0 6px">${esc(cap(inn(place)))}</h3>${bars([row(me)],f.f,place).replace(/\*[\d.]+\)/,`*${(Math.abs(me[1])/Math.max(...r.map(x=>Math.abs(x[1])))).toFixed(4)})`)}`:''}
 <h3 style="margin:20px 0 6px">Lowest 10${tb>10?` (${tb} are tied at ${f.f(r.at(-1)[1])})`:''}</h3>${bars(bot.map(row),f.f,place).replace(/\*([\d.]+)\)/g,(_,x)=>`*${(x*Math.max(...bot.map(q=>Math.abs(q[1])))/Math.max(...r.map(q=>Math.abs(q[1])))).toFixed(4)})`)}
 ${cap2(f,table(['Country or territory','Value','Year'],r.map(x=>[NAME[x[0]],f.f(x[1]),x[2]])))}</figure>`}
function wireRank(k){$('#small').onchange=e=>{small=e.target.checked;$('#rank').outerHTML=ranking(k);wireRank(k);wireCopy();$('#small').focus({preventScroll:true})}}
let regOpen=innerWidth>760;
function regions(k){const f=FACTS[k],r=Object.keys(REGIONS).map(c=>[REGIONS[c],last(k,c)]).filter(x=>x[1]&&x[1][0]>=2020).map(x=>[x[0],x[1][1],x[1][0]]).sort((a,b)=>b[1]-a[1]);if(r.length<5)return '';
 return `<figure class="reg"><details ${regOpen?'open':''}><summary><h2>By region</h2></summary><p>${f.unit}. Regions as the World Bank groups them.</p>${bars(r,f.f)}${cap2(f,table(['Region','Value','Year'],r.map(x=>[x[0],f.f(x[1]),x[2]])))}</details></figure>`}

// ---------- Compare years ----------
function compare(k){const f=FACTS[k],c=place,s=ser(k,c);if(s.length<2)return '';const [Y,v]=s.at(-1),old=s.slice(0,-1),pickd=old.reduce((a,r)=>Math.abs(r[0]-year)<Math.abs(a[0]-year)?r:a),[y,u]=pickd,m=Math.max(Math.abs(u),Math.abs(v))||1,t=change(k,u,v),few=tiny(k,u,v),flip=u*v<0;
 const bar=(y,x,n)=>`<div class="${n?'n':''}"><span>${y}</span><b>${f.f(x)}</b>${flip?'':`<i style="width:${Math.max(1,Math.abs(x)/m*100).toFixed(1)}%"></i>`}</div>`;
 return `<section class="cmp" id="compare"><h2>${esc(cap(nm(k,c)))}: compare ${Y} with another year</h2><p class="pick"><label for="yr">Compare with</label> <select id="yr">${[...old].reverse().map(r=>`<option ${r[0]===y?'selected':''}>${r[0]}</option>`).join('')}</select></p>
 <div aria-live="polite"><div class="two">${bar(y,u)}${bar(Y,v,1)}</div><p class="res"><b>${few?`It went from ${f.f(u)} in ${y} to ${f.f(v)} in ${Y}`:t==='no change'?`${Y} is the same as ${y}`:`${Y} is ${t}${/times/.test(t)?' as':' than'} ${y}`}.</b></p></div><p class="lab">${f.prices?`This difference mixes in price changes. See <a href="${to('growth')}">economic growth</a> for the change without inflation.`:f.jump===c?'The numbers jump suddenly between some years. The way of measuring may have changed.':'The list shows only years with a number in the source.'}</p></section>`}
function wireYears(k){const e=$('#yr');if(e)e.onchange=()=>{year=+e.value;$('#compare').outerHTML=compare(k);wireYears(k);$('#yr').focus({preventScroll:true})}}

// ---------- Pages ----------
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
const HOMEMAP=['gdp-per-person','life-expectancy','extreme-poverty','homicides','births','co2','internet','inequality','inflation'];
const homeMap=()=>`<figure class="home" id="hmap"><p class="pick" style="margin:0 0 10px"><label for="hm">Show on the map</label> <select id="hm">${HOMEMAP.map(k=>`<option value="${k}" ${k===homeMeasure?'selected':''}>${FACTS[k].short}</option>`).join('')}</select></p>${mapHTML(homeMeasure,1)}<p style="margin:12px 0 0;color:var(--soft);font-size:15px">${FACTS[homeMeasure].unit}. ${span(homeMeasure)}. Stronger color means a higher number. <a href="#${homeMeasure}">See the numbers and the source</a></p></figure>`;
function wireHome(){wireMap($('#hmap'),homeMeasure,c=>location.hash=c.toLowerCase(),1);$('#hm').onchange=e=>{homeMeasure=e.target.value;$('#hmap').outerHTML=homeMap();wireHome();$('#hm').focus({preventScroll:true})}}
function home(){place='WLD';
 const w=(k,y)=>FACTS[k].f(at(k,'WLD',y)),l=k=>last(k,'WLD');
 $('#main').innerHTML=`<div class="wrap"><div class="hero" style="padding-block:clamp(28px,4.5vw,56px)"><h1><span>The whole world</span><br><span>in public numbers</span></h1><p>${F.length} questions answered for up to ${PLACES.length} countries and territories, each with its year and source.</p>
 <div class="search"><input id="q" type="search" placeholder="Search “Brazil” or “poverty”" aria-label="Search countries and questions" autocomplete="off"><div class="hits" id="hits"></div></div></div>
 ${homeMap()}
 <section><div class="head"><h2>What changed since 2000</h2></div><div class="grid">${[['extreme-poverty',`Extreme poverty fell from ${w('extreme-poverty',2000)} of people in 2000 to ${l('extreme-poverty')&&FACTS['extreme-poverty'].f(l('extreme-poverty')[1])} in ${l('extreme-poverty')[0]}.`],['child-deaths',`Child deaths fell from ${w('child-deaths',2000)} to ${dec(1)(l('child-deaths')[1])} for every 1,000 births by ${l('child-deaths')[0]}.`],['births',`Women now have ${dec(2)(l('births')[1])} children on average, down from ${w('births',2000)}.`],['internet',`Internet users went from ${w('internet',2005)} of people in 2005 to ${pct(1)(l('internet')[1])} in ${l('internet')[0]}.`]].map(([k,t],i)=>`<a class="new" href="#${k}"><i>${i+1}</i><span>${t}<small>${FACTS[k].short}</small></span></a>`).join('')}</div></section>
 <section style="padding-top:0"><div class="head"><h2>Start here</h2></div><div class="grid three">${[['extreme-poverty','Where the poorest people live','See which countries still have most people below $3.00 a day.'],['life-expectancy','How long people live','Pick two countries and compare them year by year.'],['homicides','How uneven violence is','See the rate in each country and how old each number is.']].map(([k,h,p])=>{const t=FACTS[k].t;return `<a class="feat" href="#${k}" style="${col(t)}"><div class="art">${wave()}${pic(TOPICS[t].i)}</div><div><small>${TOPICS[t].n}</small><h3>${h}</h3><p>${p}</p></div></a>`}).join('')}</div></section>
 <section style="padding-top:0"><div class="head"><h2>Fast facts</h2></div><div class="grid three">${['population','gdp','inflation','unemployment','life-expectancy','co2','literacy','electricity','health-spending'].map(card).join('')}</div></section>
 <section style="padding-top:0"><div class="head"><h2>All topics</h2></div><div class="grid three topics">${T.map(t=>`<a href="#${t}">${TOPICS[t].n}${pic(TOPICS[t].i,'')}</a>`).join('')}<a href="#countries">All countries${pic('people','')}</a></div></section>
 <section id="planned" style="padding-top:0"><div class="head"><h2>What is coming</h2><p>Not ready yet</p></div><div class="grid three">${PLANNED.map(p=>`<div class="plan"><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}</div></section></div>`;
 wireHome();const q=$('#q'),hits=$('#hits');
 const text=Object.fromEntries(F.map(k=>[k,norm([FACTS[k].q,FACTS[k].short,FACTS[k].unit,TOPICS[FACTS[k].t].n,FACTS[k].words||''].join(' '))]));
 const plain=s=>norm(s).split(/\s+/).filter(x=>!/^(in|the|of|and|rates?|)$/.test(x)).join(' '), called=PLACES.map(p=>[p[0],[p[1],...(ALIAS[p[0]]||'').split('|')].map(plain).filter(Boolean)]);
 q.oninput=()=>{const v=norm(q.value.trim()),w=v.split(/\s+/),ok=s=>w.every(x=>s.includes(x));if(!v){hits.innerHTML='';return}
  if(v.includes('taiwan')){hits.innerHTML='<p>Taiwan is not in the World Bank’s country list, so it has no numbers here.</p>';return}
  const also=p=>(ALIAS[p[0]]||'').split('|').some(a=>v.length>2&&a.startsWith(v)),top=p=>norm(p[1]).startsWith(w[0]);
  // questions: first the exact question, then a match in the short name, then the words in the same order
  const has=(k,s)=>s.every(x=>text[k].includes(x)),fit=(k,s)=>{const t=s.join(' '),q=plain(FACTS[k].q);return q===t?3:s.every(x=>norm(FACTS[k].short+' '+(FACTS[k].words||'')).includes(x))?2:q.includes(t)?1:0};
  const ws=(plain(v)||v).split(' '),exact=PLACES.filter(p=>(ALIAS[p[0]]||'').split('|').includes(v)),c=exact.length?exact:PLACES.filter(p=>ok(norm(p[1]))||also(p)).sort((a,b)=>top(b)-top(a)).slice(0,5);
  const k=exact.length?[]:F.filter(k=>has(k,ws)).sort((a,b)=>fit(b,ws)-fit(a,ws)).slice(0,6-Math.min(c.length,3));
  // "india inflation" or "poverty in brazil": a country's full name plus words from a question
  const both=[];if(!c.length&&!k.length)for(let i=1;i<ws.length;i++)for(const [a,b] of [[ws.slice(0,i),ws.slice(i)],[ws.slice(i),ws.slice(0,i)]]){const p=called.find(p=>p[1].includes(a.join(' ')));if(p)for(const k of F)if(has(k,b))both.push([k,p[0],fit(k,b)])}
  both.sort((a,b)=>b[2]-a[2]).splice(5);
  hits.innerHTML=c.map(p=>`<a href="#${p[0].toLowerCase()}">${esc(p[1])} <small>country page</small></a>`).join('')+k.map(k=>`<a href="#${k}">${FACTS[k].q}?</a>`).join('')+both.map(([k,p])=>`<a href="#${k}-${p.toLowerCase()}">${FACTS[k].q} in ${esc(inn(p))}?</a>`).join('')||'<p>Nothing found. These are the topics:</p><div>'+T.map(t=>`<a href="#${t}">${TOPICS[t].n}</a>`).join('')+'</div>'};
 q.onkeydown=e=>{const a=$('#hits>a');if(e.key==='Enter'&&a)location.hash=a.hash;if(e.key==='Escape'){q.value='';hits.innerHTML=''}}}
const topic=t=>{const x=TOPICS[t];$('#main').innerHTML=`<div class="top" style="${col(t)}"><div class="wrap"><div><h1>${x.n}</h1><p>${x.d}</p></div>${pic(x.i,'')}</div></div><section class="wrap"><div class="grid three">${F.filter(k=>FACTS[k].t===t).map(card).join('')}</div></section>`};
function fact(k){const f=FACTS[k],c=place,l=last(k,c),w=world(k),r=c==='WLD'?null:rank(k,c),s=ser(k,c),n=rec(k).length;
 let more='';if(c==='WLD'){const big=rec(k).filter(x=>pop(x[0])>=1e6),h=big[0],v=f.f(h[1]),m=big.filter(x=>f.f(x[1])===v).length;more=(m>1?`${m} countries share the highest number, ${v}`:`The highest number is in ${inn(h[0])} (${v} in ${h[2]})`)+', among countries with more than 1 million people.'}
 else if(l&&l[0]<since(k))more=`That number is old, so it is left out of the map and the ranking.`;
 else if(r)more=`That is ${rankText(r)} of ${r.of} countries and territories. ${w.y?f.w==='med'?`The median country had ${f.f(w.v)} in ${w.y}.`:`The world figure was ${f.f(w.v)} in ${w.y}.`:`The median country has ${f.f(w.v)}.`}`;
 if(r&&l[0]<OLD)more+=` This number is from ${l[0]}, so compare with care.`;if(f.gloss)more=f.gloss+' '+more;
 const st=[];if(l){st.push([f.f(l[1]),`${cap(nm(k,c))}, ${l[0]}`]);if(c!=='WLD')st.push([f.f(w.v),w.y?`${f.w==='med'?'Median country':'World'}, ${w.y}`:'Median country, latest numbers']);if(s.length>1&&!f.prices&&f.jump!==c){const t=change(k,s[0][1],l[1]);st.push(tiny(k,s[0][1],l[1])?[`From ${f.f(s[0][1])} to ${f.f(l[1])}`,`${s[0][0]} to ${l[0]}`]:[cap(t).replace(/^\S+ times.*/,x=>x.replace(' as much','')),`${/times/.test(t)?'as much as in':'compared with'} ${s[0][0]}`])}}
 $('#main').innerHTML=`<div class="ask" style="${col(f.t)}">${wave(1)}<div class="wrap"><div><a href="#${f.t}">${TOPICS[f.t].n}</a><h1>${f.q} in <select id="place" aria-label="Choose the world or a country">${opts(c)}</select>?</h1></div>${pic(TOPICS[f.t].i)}</div></div>
 <section class="wrap body" style="${col(f.t)};${B}"><p class="when">Source: <a href="#page-source" data-src>${SRC[f.src][0]}</a>${l?', '+l[0]:c==='WLD'?', latest number for each country':''}</p>
 <div><p class="lead"><mark>${esc(sentence(k,c))}</mark> ${esc(more)}</p>${f.care?`<p class="care"><span class="tag">${GRADE[f.g][0]}</span> ${f.care}</p>`:''}${st.length>1?`<div class="stats">${st.map(x=>`<div><b>${esc(x[0])}</b>${esc(x[1])}</div>`).join('')}</div>`:''}
 <figure id="fmap"><h2>Country by country</h2><p>${f.unit}. ${span(k)}. Stronger color means a higher number.</p>${mapHTML(k)}${cap2(f,mapTable(k))}</figure>
 ${trend(k)}${compare(k)}${ranking(k)}${regions(k)}
 ${c!=='WLD'?`<a class="go" href="#${c.toLowerCase()}">See every number for ${esc(inn(c))}</a>`:''}
 <div class="note"><b>Before you use this.</b> ${f.note}</div>
 <div class="src" id="page-source"><h2>Where this comes from</h2><p><span class="tag">${GRADE[f.g][0]}</span> ${GRADE[f.g][1]}.</p><p style="margin-top:8px">${f.how} ${f.nw||WORLD[f.w||0]}</p><p style="margin-top:8px">Coverage: ${n} of ${PLACES.length} countries and territories since ${since(k)}. Release used: ${RELEASE}.</p><ul><li>${link(SRC[f.src])}<li>${link(wdi(f))}<li><a href="#sources">How we checked the sources</a></ul></div></div></section>
 <section class="wrap" style="padding-top:0"><div class="head"><h2>See also</h2></div><div class="grid three">${[...F.filter(x=>x!==k&&FACTS[x].t===f.t),...F.filter(x=>FACTS[x].t!==f.t)].slice(0,3).map(card).join('')}</div></section>`;
 const go=(c,up)=>{place=c;clear();const y=scrollY;fact(k);shown=to(k);history.replaceState({y},'',shown);title(k);scrollTo(0,up?0:y);if(up)$('#main').focus({preventScroll:true})};
 $('#place').onchange=e=>{go(e.target.value);$('#place').focus({preventScroll:true})};wireMap($('#fmap'),k,go);
 wireTrend(k);wireYears(k);wireRank(k);wireCopy();$('[data-src]').onclick=e=>{e.preventDefault();$('#page-source').scrollIntoView()}}
let versus='WLD';
function country(c){place=c;if(versus===c)versus='WLD';const b=versus,cell=(k,p)=>{if(p==='WLD'){const w=world(k);return `<b>${FACTS[k].f(w.v)}</b><small>${w.y?(FACTS[k].w==='med'?'median country, ':'')+w.y:'median country'}</small>`}const l=last(k,p);return l?`<b>${FACTS[k].f(l[1])}</b><small>${l[0]}${old(l[0])}</small>`:'<small>No number</small>'};
 const miss=F.filter(k=>!last(k,c)).length;
 $('#main').innerHTML=`<div class="top" style="--c:var(--economy);--c2:var(--economy2)"><div class="wrap"><div><h1 style="font-size:clamp(36px,6.5vw,72px)">${esc(NAME[c])}</h1><p>${esc(sentence('population',c))} ${last('gdp-per-person',c)?esc(sentence('gdp-per-person',c)):''}</p></div>${pic('people','')}</div></div>
 <section class="wrap"><p class="pick pair"><label for="c1">Country</label> <select id="c1">${opts(c,[],p=>NAME[p])}</select><label for="c2">Compare with</label> <select id="c2">${opts(b,[['WLD','the world']],p=>NAME[p])}</select></p>
 <table class="cty" style="margin-top:20px"><thead><tr><th>Measure<th>${esc(NAME[c])}<th>${b==='WLD'?'World':esc(NAME[b])}<th class="rk">Rank</thead><tbody>${T.map(t=>`<tr class="g"><td colspan="4">${TOPICS[t].n}</td></tr>`+F.filter(k=>FACTS[k].t===t).map(k=>{const r=rank(k,c);return `<tr><th scope="row"><a href="${to(k)}">${FACTS[k].short}</a><small>${FACTS[k].unit}</small><td>${cell(k,c)}<td>${cell(k,b)}<td class="rk">${r?`${r.tie>1?'tied ':''}${ord(r.n)}<small>of ${r.of}</small>`:'<small>None</small>'}`}).join('')).join('')}</tbody></table>
 <div class="note"><span class="rkn">Rank 1 is the highest number, which is not always the best. </span>${miss?`${miss} of ${F.length} measures have no number for ${esc(inn(c))}. We leave them empty instead of guessing.`:''} Open a measure to see its chart, its source and its weak spots.</div>
 <div class="note offn"><b>National statistics office</b>${officeOf(c)}<br><a href="#sources" data-off>See the list for every country</a></div></section>`;
 $('[data-off]').onclick=e=>{e.preventDefault();location.hash='sources';setTimeout(()=>$('#offices')?.scrollIntoView(),80)};$('#c1').onchange=e=>location.hash=e.target.value.toLowerCase();$('#c2').onchange=e=>{versus=e.target.value;country(c);$('#c2').focus({preventScroll:true})}}
const page=h=>$('#main').innerHTML=`<section class="wrap about">${h}</section>`;
// each place's own statistics office, from offices.js
const officeOf=c=>OFFICES[c].map(([n,u,ok])=>`<span>${u?`<a href="${u}">${esc(n)}</a>`:esc(n)}${u?ok===0?'<small>Did not open when we checked</small>':'':'<small>No website we could confirm</small>'}</span>`).join('');
const officeList=()=>{const v=Object.values(OFFICES).flat(),shut=v.filter(o=>o[1]&&o[2]===0).length,none=v.filter(o=>!o[1]).length;return `<h2 id="offices" style="margin:44px 0 14px">National sources, country by country</h2><p>This is the main national statistics office of each country and territory, where you can look for its own numbers. Our numbers come from the World Bank, not straight from these offices, so the two can differ. The World Bank and the groups it relies on often start from what countries report, but they adjust some numbers so that countries can be compared, and estimate others.</p><p>Some numbers start elsewhere in a government, such as the police, the health ministry, the finance ministry or the central bank. This list has only the statistics offices.</p><p>We checked each link on ${OFFICES_CHECKED}. ${shut} sites did not open for us and are marked. Some block automatic checks or visitors from abroad, so they may open for you. For ${none} places we could not confirm a website.</p><label for="oq"><b>Find a country</b></label><input id="oq" type="search" autocomplete="off"><p id="on" role="status"></p><ul class="offs">${PLACES.map(p=>`<li data-c="${p[0]}"><a href="#${p[0].toLowerCase()}">${esc(p[1])}</a><div>${officeOf(p[0])}</div>`).join('')}</ul>`};
function wireOffices(){const q=$('#oq'),li=[...all('.offs li')],t=li.map(e=>norm(e.textContent+' '+(ALIAS[e.dataset.c]||'')));q.oninput=()=>{const v=norm(q.value.trim());let n=0;li.forEach((e,i)=>{e.hidden=!t[i].includes(v);n+=!e.hidden});$('#on').textContent=v?n?`${n} found`:'Nothing found. Try a shorter name.':''}}
const sources=()=>page(`<h2>Sources and checks</h2><br><p>Every number comes from one release of the World Bank’s <a href="https://datacatalog.worldbank.org/search/dataset/0037712">World Development Indicators</a>, dated ${RELEASE}. The World Bank gathers it from UN agencies, the IMF and national statistics offices. All ${F.length} measures used here are published under the <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> license, which allows reuse with credit. We round the numbers, work out ranks and changes, and shorten some country names.</p>
 <h2 style="margin:36px 0 14px">How good is each measure?</h2><p>The rating is our own reading of what each source says about its limits.</p><div class="scroll" style="max-height:none"><table class="stack"><thead><tr><th>Measure<th>Our reading<th>Who measures it<th>Countries used<th>Latest year</thead>${F.map(k=>{const f=FACTS[k],r=rec(k);return `<tr><td><a href="${to(k)}">${f.short}</a><td>${GRADE[f.g][0]}<td>${SRC[f.src][0]}<td data-l="Countries used">${r.length}<td data-l="Latest year">${Math.max(...r.map(x=>x[2]))}`}).join('')}</table></div>
 <h2 style="margin:44px 0 14px">Checked against a second source</h2><p>We compared six measures with the IMF’s October 2026 outlook and the WHO’s own figures. Most countries match closely. The biggest gaps show where to be careful.</p><div class="scroll" style="max-height:none"><table class="stack"><thead><tr><th>Measure<th>Compared with<th>Countries<th>Typical gap<th>Biggest gaps</thead>${CROSS.map(r=>`<tr>${r.map((x,i)=>`<td${i?` data-l="${['','Compared with','Countries','Typical gap','Biggest gaps'][i]}"`:''}>${x}`).join('')}`).join('')}</table></div>
 <h2 style="margin:44px 0 14px">Numbers we left out</h2><p>These are in the source, but they look wrong or we could not confirm them, so they appear here as missing.</p><ul class="srcs">${LEFTOUT.map(r=>`<li><b>${r[0]}</b><br>${r[1]}`).join('')}</ul>
 <h2 style="margin:44px 0 14px">Changes to read with care</h2><ul class="srcs"><li><b>Sudden jumps in three places</b><br>${JUMPS} These may be changes in measurement, so we do not show the change at the top of the page. If you compare two years, a note reminds you.<li><b>Size of the economy, in total and per person</b><br>These amounts include inflation, so part of any rise is just higher prices. <a href="#growth">Economic growth</a> takes inflation out.</ul>
 <h2 style="margin:44px 0 14px">Measures we did not use yet</h2><ul class="srcs">${PLANNED.slice(0,3).map(r=>`<li><b>${r[0]}</b><br>${r[1]}.`).join('')}</ul>
 <h2 style="margin:44px 0 14px">How to read the site</h2><p>Countries measure things in different years, so each number shows its own year. The map and rankings use only numbers from ${RECENT} or later. Growth and inflation change fast, so they use only numbers from ${FACTS.growth.since} or later. Numbers from before ${OLD} are marked old. When a country has no number, it stays blank or says so. We never fill in a number ourselves, but some sources use estimates, and each page says when.</p><p>Taiwan is not in the World Bank’s country list, so it has no numbers here. The map’s outlines come from Natural Earth, which mostly draws who controls the land today. That is not a position on any border dispute.</p>
${officeList()}`);
const countries=()=>page(`<h2>All countries and territories</h2><br><p>${PLACES.length} places, as the World Bank lists them.</p><p id="jump">${Object.entries(REGIONS).map(([r,n])=>`<a href="#countries" data-r="${r}">${n}</a>`).join('')}</p>${Object.entries(REGIONS).map(([r,n])=>`<h3 id="r-${r}" tabindex="-1" style="margin:28px 0 8px;font-size:22px">${n}</h3><div style="columns:200px">${PLACES.filter(p=>p[2]===r).map(p=>`<a style="display:block;padding:5px 0" href="#${p[0].toLowerCase()}">${esc(p[1])}</a>`).join('')}</div>`).join('')}`);
// The map and its text come from wars-map.js and the wars folder, not from the World Bank
const wars=()=>$('#main').innerHTML=`<div class="wrap warhead"><h1>Wars</h1><p>Choose a war on the map to see what each side says. Show more opens its full history.</p></div><wars-map data="wars/"></wars-map><section class="wrap"><div class="note"><b>Where this comes from.</b> This page is separate from the World Bank numbers. It is based on news reports and official statements, and each quote and event links to its source. AI wrote the summaries from those sources. Each side’s case is that side’s own view, not ours. Last updated December 30, 2026. It does not update by itself. The map’s outlines are not a position on any border dispute.</div></section>`;
const clear=()=>{obs.forEach(x=>x.disconnect());obs=[]};
const title=h=>document.title=(FACTS[h]?`${FACTS[h].q} in ${inn(place)}? | `:TOPICS[h]?TOPICS[h].n+' | ':NAME[h.toUpperCase()]?NAME[h.toUpperCase()]+' | ':{sources:'Sources and checks | ',countries:'All countries | ',wars:'Wars | '}[h]||'')+SITE;
// Back returns to the same spot: each history entry keeps its scroll position
let shown='';history.scrollRestoration='manual';const keep=()=>{if(location.hash===shown)history.replaceState({y:scrollY},'')};
// "#homicides-bra". The old form "#homicides/bra" still works and is rewritten
function route(e){const raw=(location.hash.slice(1)||'home').replace(/\/|%2f/i,'-'),at2=!FACTS[raw]&&FACTS[raw.slice(0,-4)]?raw.slice(-3):'',h=at2?raw.slice(0,-4):raw,back=history.state?.y!==undefined,y=history.state?.y||0;if(location.hash&&raw!==location.hash.slice(1))history.replaceState(history.state,'','#'+raw);shown=location.hash;clear();if(FACTS[h])place=NAME[at2.toUpperCase()]?at2.toUpperCase():'WLD';const C=h.toUpperCase(),t=TOPICS[h]?h:FACTS[h]?.t;
 $('#nav').innerHTML=T.map(x=>`<a href="#${x}" ${x===t?'aria-current="page"':''}>${TOPICS[x].n}</a>`).join('')+`<a href="#countries" ${h==='countries'||NAME[C]?'aria-current="page"':''}>Countries</a><a href="#wars" ${h==='wars'?'aria-current="page"':''}>Wars</a>`;
 if(FACTS[h])fact(h);else if(TOPICS[h])topic(h);else if(h==='sources'){sources();wireOffices()}else if(h==='countries'){countries();all('[data-r]').forEach(a=>a.onclick=e=>{e.preventDefault();const t=$('#r-'+a.dataset.r);t.scrollIntoView();t.focus({preventScroll:true})})}else if(h==='wars')wars();else if(NAME[C])country(C);else home();
 title(h);if(h==='planned'&&!y)$('#planned').scrollIntoView();else scrollTo(0,y);
 // a new page is announced to screen readers; going back leaves the focus alone
 if(e&&!back)$('#main').focus({preventScroll:true})}
addEventListener('toggle',e=>{if(e.target.matches?.('.reg>details'))regOpen=e.target.open},true);
addEventListener('pointerdown',e=>{const t=$('.map .tip');if(t&&!e.target.closest('[data-c],.tip')){t.hidden=true;$('.map .on')?.classList.remove('on')}});
let wait;addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(keep,150)});addEventListener('click',keep,true);
$('.skip').onclick=e=>{e.preventDefault();$('#main').focus()};
$('#ftopics').innerHTML='<b>Topics</b>'+T.map(t=>`<a href="#${t}">${TOPICS[t].n}</a>`).join('');
$('#find').onclick=()=>setTimeout(()=>$('#q')?.focus(),60);
fetch('facts.csv').then(r=>{if(!r.ok)throw r.status;return r.text()}).then(t=>{load(t);addEventListener('hashchange',route);route()}).catch(e=>{console.error(e);$('#wait').textContent='The numbers did not load. Reload the page to try again.'});
}
