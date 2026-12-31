// Opens every kind of page and fails if one is broken. It does not check that the numbers are right.
// Usage: serve this folder (python3 -m http.server 8000), then: node scripts/test_pages.js http://127.0.0.1:8000/
// Needs Playwright, installed outside this folder.
const {chromium}=require('playwright'), base=process.argv[2]||'http://127.0.0.1:8000/', some=['BRA','USA','SSD','PRK','XKX','CUW','NIC','LSO','MAF'];
(async()=>{const b=await chromium.launch();let bad=0,n=0;const fail=(w,h,t)=>{bad++;console.log(w+'px',h,t)};
for(const w of [390,1280]){const p=await b.newPage({viewport:{width:w,height:844}});let at='';p.on('pageerror',e=>fail(w,at,'script error: '+e.message));
 p.on('response',r=>{if(r.status()>399&&r.url().startsWith(base))fail(w,at,'missing file: '+r.url())});await p.route(/fonts\.g/,r=>r.abort());
 await p.goto(base);await p.waitForSelector('#hmap');
 const pages=await p.evaluate(some=>{const F=Object.keys(FACTS),C=PLACES.map(x=>x[0].toLowerCase());return ['home','sources','countries','wars',...Object.keys(TOPICS),...F,...F.flatMap(k=>some.map(c=>k+'-'+c.toLowerCase())),...C]},some);
 for(const h of pages){at='#'+h;n++;const r=await p.evaluate(async h=>{location.hash=h;await new Promise(r=>setTimeout(r,60));const m=document.querySelector('#main'),t=m.innerText,o=[];
  if(/undefined|NaN|Infinity|\[object/.test(t))o.push('broken text');if(t.length<100)o.push('almost empty');if(document.documentElement.scrollWidth>innerWidth)o.push('wider than the screen');
  if(h!=='home'&&!location.hash.endsWith(h))o.push('address became '+location.hash);if(h!=='home'&&m.querySelector('.hero'))o.push('opened the home page');
  for(const s of m.querySelectorAll('.plot svg'))if(s.clientWidth&&!s.querySelector('path,circle'))o.push('empty chart');return o},h);r.forEach(t=>fail(w,at,t))}
 // every place with national numbers shows all its cards, each with a drawn line, and no broken text
 for(const c of await p.evaluate(()=>Object.keys(NATIONAL))){at='#'+c.toLowerCase()+' (national)';n++;const r=await p.evaluate(async c=>{location.hash=c.toLowerCase();const want=Object.keys(NATIONAL[c][1]).length;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,50));if(document.querySelectorAll('#nat [data-nat] svg path').length===want)break}
  const o=[],g=document.querySelectorAll('#nat [data-nat]'),t=document.querySelector('#nat').textContent;if(g.length!==want)o.push(g.length+' cards, not '+want);if(/undefined|NaN|Infinity|\[object/.test(t+document.querySelector('#nat').innerHTML))o.push('broken text');if(document.documentElement.scrollWidth>innerWidth)o.push('wider than the screen');for(const x of g)if(!x.querySelector('svg path')&&x.querySelectorAll('tbody tr').length!==1)o.push('empty chart');return o},c);r.forEach(t=>fail(w,at,t))}
 // links in the old form still open the same page
 for(const h of ['homicides','child-deaths','gdp']){at='#'+h+'/bra';const r=await p.evaluate(async h=>{location.hash=h+'/bra';await new Promise(r=>setTimeout(r,80));return location.hash+' '+document.querySelector('#place')?.value},h);if(r!==`#${h}-bra BRA`)fail(w,at,'old link gave '+r)}
 await p.close()}
await b.close();console.log(n+' pages opened, '+bad+' problems');process.exit(bad?1:0)})()
