// Builds index.html from game.html + UK county outlines + real place rows (checked in OpenStreetMap).
import fs from 'node:fs';
import assert from 'node:assert';

// equirectangular around the UK's middle, in quarter-kilometres; same constants as in game.html
const D = Math.PI / 180, K = 4 * 6371, LAT0 = 54.5, LON0 = -3.5, C = Math.cos(LAT0 * D);
const fwd = (lat, lon) => [K * (lon - LON0) * D * C, -K * (lat - LAT0) * D];

const area = r => r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0) / 2;
const gj = JSON.parse(fs.readFileSync(new URL('./united-kingdom.geojson', import.meta.url)));
let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
const areas = gj.features.map(f => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    const pts = ring.map(([lo, la]) => fwd(la, lo));
    if (Math.abs(area(pts)) < 16) continue; // drops islets under ~1 km²; Muck (~6 km²) stays
    const out = [];
    for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 8) out.push(p); }
    if (out.length < 4) continue;
    for (const [x, y] of out) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    d += 'M' + out.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L') + 'Z';
  }
  return d && `<path d="${d}"><title>${f.properties.name}</title></path>`;
});

const places = JSON.parse('[' + fs.readFileSync(new URL('./uk.rows', import.meta.url), 'utf8').trim().replace(/,$/, '') + ']');
assert(places.length >= 40, 'place rows');
assert(new Set(places.map(p => p[1])).size === places.length, 'duplicate real names');
for (const [id, name, where, la, lo] of places) {
  assert(/^(node|way|relation)\/\d+$/.test(id) && name && /, (England|Scotland|Wales|Northern Ireland)$/.test(where) && la > 49.8 && la < 61 && lo > -8.7 && lo < 2, 'bad row ' + name);
  const [x, y] = fwd(la, lo); assert(x >= minX && x <= maxX && y >= minY && y <= maxY, 'place off map ' + name);
}

const fakes = fs.readFileSync(new URL('./fakes.txt', import.meta.url), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
assert(fakes.length >= 10 && new Set(fakes).size === fakes.length, 'fakes: need 10+ unique (a game can draw 10 fakes)');
for (const f of fakes) assert(!places.some(l => l[1].toLowerCase() === f.toLowerCase()), 'fake is also a real place: ' + f);

const pad = 60, vb = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad].map(Math.round).join(' ');
const html = fs.readFileSync(new URL('./game.html', import.meta.url), 'utf8')
  .replace('__VIEWBOX__', vb).replace('__PROVS__', areas.join('')).replace('__LAKES__', JSON.stringify(places)).replace('__FAKES__', JSON.stringify(fakes));
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('ok', places.length, 'places', fakes.length, 'fakes', (html.length / 1024).toFixed(0) + ' KB', 'viewBox', vb);
