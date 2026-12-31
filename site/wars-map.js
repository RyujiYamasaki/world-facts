// <wars-map data="data/wars/" pages="#"></wars-map>
// A map of the wars. Choosing one shows what each side says. It needs only this file and the data folder.
// data: folder with index.json, land.json and one file per war. pages: start of the link to a war's full page (leave out for no link).
{
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const link = (url, text) => /^https?:\/\//.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
// History dates can be a decade (1980s), a year, a month or a day.
const when = d => d.length > 8 ? day(d) : d.length === 7 ? new Date(d + '-15T12:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : d;
const VIA = { x: 'Post on X', telegram: 'Post on Telegram', truth: 'Post on Truth Social', max: 'Post on Max', social: 'Social media post', speech: 'Speech', statement: 'Statement', interview: 'Interview' };
const seam = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 600' preserveAspectRatio='none'%3E%3Cpath d='M0 0h14l8 38-12 30 20 26-6 44 14 22-22 40 4 36-16 24 26 34 8 40-18 22 6 46-20 28 14 34 18 18-8 42-20 30 10 46H0z'/%3E%3C/svg%3E\") 0/100% 100%";
const CSS = `:host{display:block;--a:#74325f;--b:#17655d;--c:#76560c;--ink:light-dark(#1f2529,#eef1f0);--mute:light-dark(#566067,#aeb8bb);--bg:light-dark(#fff,#1c2125);--sea:light-dark(#c5dadb,#263b42);--land:light-dark(#fbfbf7,#4a5c61);--head:var(--wars-head,"Sofia Sans Extra Condensed","Arial Narrow",sans-serif);--said:var(--wars-said,"Source Serif 4",Georgia,serif);--edge:var(--wars-edge,max(18px,3.5vw,calc(50vw - 640px + 3.5vw)));color:var(--ink)}
*{box-sizing:border-box;min-width:0}.map{overflow-x:auto;background:var(--sea);overscroll-behavior-x:contain}svg{display:block;width:100%;min-width:860px}svg>path{fill:var(--land)}
.pin{cursor:pointer;outline:0}.pin .hit{fill:transparent}.pin .l{fill:light-dark(#74325f,#e6a9d2)}.pin .r{fill:light-dark(#17655d,#86d3c7)}.pin text{fill:var(--ink);font:700 var(--wars-label,21px) var(--head);paint-order:stroke;stroke:light-dark(#fbfbf7,#263b42);stroke-width:5px;stroke-linejoin:round}.pin:hover text{text-decoration:underline}
.pin .ring{fill:none;stroke:transparent;stroke-width:3.5}.pin:focus-visible .ring,.pin[aria-pressed=true] .ring{stroke:var(--ink)}.pin[aria-pressed=true] text{font-size:calc(var(--wars-label,21px)*1.2);font-weight:800}
.names{display:flex;flex-wrap:wrap;gap:0 22px;padding:12px var(--edge)}.names button{min-height:44px;padding:0;border:0;border-bottom:4px solid transparent;background:none;color:var(--mute);font:700 23px/1 var(--head);cursor:pointer}.names button:hover{color:var(--ink)}.names [aria-pressed=true]{color:var(--ink);border-color:var(--ink)}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}p{margin:0;max-width:66ch;overflow-wrap:anywhere}a{color:inherit;text-underline-offset:3px}
.intro{padding:26px var(--edge) 28px}h2,h3{margin:0;font-family:var(--head);font-weight:800;line-height:.95;text-wrap:balance}h2{font-size:clamp(38px,4.6vw,64px);margin-bottom:12px}h3{font-size:clamp(34px,3.4vw,48px)}h4{margin:24px 0 5px;font:700 23px/1 var(--head)}
.sides{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));color:#fff}.side{position:relative;padding:32px max(18px,3.5vw) 38px calc(max(18px,3.5vw) + 30px);background:var(--a);z-index:3}.side:first-child{padding-left:var(--edge)}.side:last-child{padding-right:var(--edge)}.side:nth-child(2){background:var(--b);z-index:2}.side:nth-child(3){background:var(--c);z-index:1}
.side:not(:last-child)::after{content:"";position:absolute;inset:0 -39px 0 auto;width:40px;background:inherit;-webkit-mask:${seam};mask:${seam}}
blockquote{margin:22px 0 10px;font:400 clamp(23px,2.1vw,31px)/1.28 var(--said);text-wrap:pretty}.by{font-size:16px;line-height:1.4}.by b{display:block;font:800 26px/1.1 var(--head)}ul{margin:0;padding-left:20px}
.acts{display:flex;flex-wrap:wrap;gap:12px;padding:26px var(--edge) 0}.more{display:inline-flex;align-items:center;min-height:48px;padding:6px 20px;border:2px solid;background:none;color:var(--ink);font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.more[aria-expanded=true]{background:var(--ink);color:var(--bg)}
.past{padding:34px var(--edge) 8px}.past[hidden]{display:none}.past h3{margin-bottom:18px}.past:focus{outline:0}ol{list-style:none;margin:0;padding:0}ol li{display:grid;grid-template-columns:210px minmax(0,1fr);gap:2px 24px;align-items:baseline;padding:14px 0;border-top:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}ol b{font:800 26px/1.05 var(--head)}.more:hover{background:var(--ink);color:var(--bg)}
@media(max-width:760px){.sides{grid-template-columns:minmax(0,1fr)}.side,.side:first-child{padding:26px 18px 30px}.side::after{display:none}ol li{grid-template-columns:minmax(0,1fr)}}`;

customElements.define('wars-map', class extends HTMLElement {
  async connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' }), base = this.getAttribute('data') || 'data/wars/';
    const load = f => fetch(base + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
    root.innerHTML = `<style>${CSS}</style><p class="intro">Loading the map</p>`;
    try {
      const [{ wars }, land] = await Promise.all([load('index.json'), load('land.json')]);
      this.wars = await Promise.all(wars.map(async w => ({ ...await load(w.slug + '.json'), facing: w.facing, label: w.label })));
      this.draw(land);
    } catch (e) {
      console.error(e);
      root.querySelector('.intro').textContent = 'The map could not be loaded. Check your connection and reload the page.';
    }
  }
  draw({ d, width, height, west, east, north }) {
    const root = this.shadowRoot, k = width / ((east - west) * Math.PI / 180), my = l => Math.log(Math.tan(Math.PI / 4 + l * Math.PI / 360));
    const pins = this.wars.map(w => {
      const x = (w.lon - west) * Math.PI / 180 * k, y = (my(north) - my(w.lat)) * k;
      const [tx, ty, at] = { l: [-21, 7, 'end'], b: [0, 36, 'middle'] }[w.label] || [21, 7, 'start'];
      return `<g class="pin" role="button" tabindex="0" aria-pressed="false" aria-label="${esc(w.title)}" data-war="${esc(w.slug)}" transform="translate(${x} ${y})"><circle class="hit" r="17"/><path class="l" d="M1-12v24a12 12 0 0 1 0-24"/><path class="r" d="M1-12v24a12 12 0 0 0 0-24"/><circle class="ring" r="16"/><text x="${tx}" y="${ty}" text-anchor="${at}">${esc(w.map)}</text></g>`;
    }).join('');
    root.innerHTML = `<style>${CSS}</style><div class="map"><svg viewBox="0 0 ${width} ${height}" role="group" aria-label="Map of the wars"><path d="${esc(d)}"/>${pins}</svg></div>
      <div class="names" role="group" aria-label="Wars on the map">${this.wars.map(w => `<button type="button" aria-pressed="false" data-war="${esc(w.slug)}">${esc(w.map)}</button>`).join('')}</div><div class="panel" aria-live="polite"></div>`;
    root.addEventListener('click', e => { const b = e.target.closest('[data-war]'); if (b) this.choose(b.dataset.war); });
    root.addEventListener('keydown', e => { const b = e.target.closest('.pin'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.choose(b.dataset.war); } });
    // On a phone the map is wider than the screen, so start where most of the pins are.
    const map = root.querySelector('.map'), centre = () => { map.scrollLeft = map.scrollWidth * .62 - map.clientWidth / 2; };
    new ResizeObserver((_, o) => { if (map.clientWidth) { centre(); o.disconnect(); } }).observe(map);
  }
  choose(slug) {
    const root = this.shadowRoot, w = this.wars.find(x => x.slug === slug), sides = w.sides.filter(s => s.id !== 'others'), pages = this.getAttribute('pages');
    for (const b of root.querySelectorAll('[data-war]')) b.setAttribute('aria-pressed', b.dataset.war === slug);
    const said = s => {
      const people = w.people.filter(p => p.side === s.id), f = w.facing.find(x => people.some(p => p.id === x.person));
      if (f) { const p = people.find(x => x.id === f.person); return { p, q: p.quotes[f.quote] }; }
      return people.flatMap(p => p.quotes.map(q => ({ p, q }))).sort((a, b) => b.q.date.localeCompare(a.q.date))[0];
    };
    root.querySelector('.panel').innerHTML = `<div class="intro"><h2>${esc(w.title)}</h2><p>${esc(w.line)}</p></div><div class="sides" style="--n:${sides.length}">${sides.map(s => {
      const m = said(s), src = m && w.sources[m.q.source];
      return `<section class="side"><h3>${esc(s.name)}</h3>${m ? `<blockquote>“${esc(m.q.text)}”</blockquote><p class="by"><b>${esc(m.p.name)}</b>${esc(m.p.role)}<br>${VIA[m.q.via]}, ${day(m.q.date)}. ${m.q.where ? `${esc(m.q.where)}. ` : ''}${link(m.q.post || src.url, m.q.post ? 'Original post' : src.name)}</p>` : '<p class="by" style="margin-top:22px">No recent quote with a source we could check.</p>'}<h4>Their case</h4><p>${esc(s.case)}</p><h4>What they want</h4><ul>${s.wants.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
    }).join('')}</div><div class="acts"><button type="button" class="more" id="more" aria-expanded="false" aria-controls="past">Show more: the full history</button>${pages === null ? '' : `<a class="more" href="${esc(pages + slug)}">People and disputed facts</a>`}</div>
      <section class="past" id="past" aria-live="off" hidden><h3>The full history, oldest first</h3><ol>${[...w.history, ...[...w.timeline].sort((a, b) => a.date.localeCompare(b.date))].map(t => `<li><b>${when(t.date)}</b><p>${esc(t.text)} ${link(w.sources[t.source].url, 'Source')}</p></li>`).join('')}</ol></section>`;
    const more = root.querySelector('#more');
    more.onclick = () => {
      const open = root.querySelector('#past').hidden;
      root.querySelector('#past').hidden = !open;
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? 'Show less' : 'Show more: the full history';
    };
    // Bring the answer into view while keeping part of the map on screen.
    const top = root.querySelector('.panel').getBoundingClientRect().top, want = innerHeight * .4;
    if (top > want) scrollBy({ top: top - want, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    this.dispatchEvent(new CustomEvent('warchange', { detail: slug, bubbles: true }));
  }
});
}
