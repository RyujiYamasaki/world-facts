const g=require('d3-geo'),t=require('topojson-client'),iso=require('i18n-iso-countries'),fs=require('fs');
const a=require('world-atlas/countries-110m.json'),b=require('world-atlas/countries-50m.json');
const W=new Set(JSON.parse(fs.readFileSync('data/wdi.json')).cc.map(c=>c[0]));
const fa=t.feature(a,a.objects.countries).features.filter(f=>f.id!=='010'&&f.id!=='260'),code=f=>f.id?iso.numericToAlpha3(f.id):f.properties.name==='Kosovo'?'XKX':null;
const p=g.geoEqualEarth().fitSize([1000,470],{type:'FeatureCollection',features:fa}),path=g.geoPath(p).digits(1);
const shapes=[],none=[],have=new Set();
for(const f of fa){const c=code(f),d=path(f);if(!d)continue;if(c&&W.has(c)){shapes.push([c,d]);have.add(c)}else none.push(d)}
const dots=[];for(const f of t.feature(b,b.objects.countries).features){const c=code(f);if(c&&W.has(c)&&!have.has(c)){const q=p(g.geoCentroid(f));dots.push([c,+q[0].toFixed(1),+q[1].toFixed(1)]);have.add(c)}}
for(const [c,l] of [['TUV',[179.2,-8.5]],['GIB',[-5.35,36.1]],['CHI',[-2.3,49.4]]])if(!have.has(c)){const q=p(l);dots.push([c,+q[0].toFixed(1),+q[1].toFixed(1)]);have.add(c)}
console.log(shapes.length,dots.length,none.length,[...W].filter(c=>!have.has(c)));
fs.writeFileSync('site/map.js','// Outlines: Natural Earth (public domain), 1:110m, Equal Earth projection. Dots mark places too small to draw.\nconst SHAPES='+JSON.stringify(shapes).replace(/\],\[/g,'],\n[')+';\nconst DOTS='+JSON.stringify(dots)+';\nconst NODATA='+JSON.stringify(none)+';\n');
