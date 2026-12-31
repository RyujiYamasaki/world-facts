# World Facts

A public data website about every country, in English. It has a home page, topic pages, one page for each of 24 questions, and one page for each of 217 countries and territories. It is not a government site.

## Run it

It is a plain static site with no build step:

```sh
python3 -m http.server --directory site 8000
```

Then open http://localhost:8000. To host it, serve only the `site` folder.

## What is here

| File | Contents |
|---|---|
| `site/facts.csv` | The numbers: one row per measure and place, one column per year from 2000 to 2025. GDP is in millions of US dollars |
| `site/facts.js` | The questions, text, sources, ratings and the list of numbers left out. Add a question to `FACTS` and its rows to `facts.csv` |
| `site/places.js`, `site/map.js` | Country names, and the map outlines |
| `site/offices.js`, `site/offices.css` | The national statistics office of each place, with its website, and the look of that list. A 0 after a link means it did not open when checked |
| `site/app.js`, `site/style.css`, `site/art.js` | Layout, charts, colors and drawings |
| `site/national/`, `site/national.css` | Numbers straight from each country's own statistics office: one file per place, and `index.js` with the latest ones. Shown apart from the World Bank's |
| `data/national/` | Those numbers as downloaded, with each office's definition, link and terms |
| `scripts/build_national.py` | Makes `site/national/` from `data/national/` |
| `site/wars-map.js`, `site/wars/` | The Wars tab: the map, and one file per war with each side's case, quotes, history and sources. Both are copied from the war news project, so change them there first |
| `data/wdi.json` | The World Bank numbers as downloaded, already rounded for display |
| `scripts/build_data.py` | Makes `facts.csv` and `places.js` from `data/wdi.json`, and drops the numbers that look wrong |
| `scripts/build_map.js` | Makes `map.js`. Needs the npm packages `d3-geo`, `topojson-client`, `i18n-iso-countries` and `world-atlas` |
| `scripts/test_pages.js` | Opens every page at phone and desktop widths and fails on broken pages. Needs Playwright. It does not check the numbers |

Run the scripts from the top folder, for example `python3 scripts/build_data.py`.

## Where the numbers come from

The Wars tab is separate: it is based on news reports and official statements, each linked on the page.

The maps, rankings and comparisons use the World Bank's [World Development Indicators](https://datacatalog.worldbank.org/search/dataset/0037712), release of December 16, 2026, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The World Bank gathers them from UN agencies, the IMF and national statistics offices, and does not endorse this site. We rounded the numbers, shortened some country names, worked out ranks and changes, and left out a few values that look wrong. Those are listed on the site's sources page.

Map outlines come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain.

Some country pages also show numbers from the country's own statistics office. Each one carries that office's license and credit line, and they are not used in rankings.

The numbers do not update by themselves yet.
