// Trace the supplied reference into colored vector contours (no embedded bitmap).
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');
const root = path.resolve(__dirname, '..');
const png = PNG.sync.read(fs.readFileSync(path.join(root, 'assets/images/welcome-logo.png')));
const { width: w, height: h, data } = png;
const count = w * h;
const colors = [];
// Deterministic farthest-point initialization retains small gold and red details.
colors.push([data[0], data[1], data[2]]);
const distance = (a, b) => (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
const pixels = Array.from({length: count}, (_, i) => [data[i*4], data[i*4+1], data[i*4+2]]);
// Separate the green backdrop before tracing; preserve dark mascot outlines.
const foreground = pixels.map(([r,g,b]) => !(g > r + 5 && g > b * 1.12));
const visited = new Uint8Array(count);
const components = [];
for (let i = 0; i < count; i++) {
  if (!foreground[i] || visited[i]) continue;
  const component = [i];
  visited[i] = 1;
  for (let j = 0; j < component.length; j++) {
    const p = component[j], x = p % w, y = Math.floor(p / w);
    const neighbors = [];
    if (x) neighbors.push(p-1);
    if (x<w-1) neighbors.push(p+1);
    if (y) neighbors.push(p-w);
    if (y<h-1) neighbors.push(p+w);
    for (const n of neighbors) if (foreground[n] && !visited[n]) {
      visited[n] = 1;
      component.push(n);
    }
  }
  components.push(component);
}
components.sort((a,b) => b.length-a.length);
const visible = new Uint8Array(count);
for (const component of components) {
  const isSparkle = component.length > 5 && component.every(i => i%w > 185 && Math.floor(i/w) < 50);
  if (component === components[0] || isSparkle) component.forEach(i => { visible[i] = 1; });
}
const nearest = new Float64Array(count).fill(Infinity);
for (let k = 1; k < 48; k++) {
  let best = 0;
  for (let i = 0; i < count; i++) {
    nearest[i] = Math.min(nearest[i], distance(pixels[i], colors[k-1]));
    if (nearest[i] > nearest[best]) best = i;
  }
  colors.push([...pixels[best]]);
}
const labels = new Uint8Array(count);
for (let pass = 0; pass < 10; pass++) {
  const sums = colors.map(() => [0,0,0,0]);
  for (let i = 0; i < count; i++) {
    let best = 0, min = Infinity;
    for (let k = 0; k < colors.length; k++) {
      const d = distance(pixels[i], colors[k]);
      if (d < min) { min = d; best = k; }
    }
    labels[i] = best;
    const sum = sums[best];
    for (let c = 0; c < 3; c++) sum[c] += pixels[i][c];
    sum[3]++;
  }
  sums.forEach((s,k) => { if (s[3]) colors[k] = s.slice(0,3).map(v => v/s[3]); });
}
const key = (x,y) => y*(w+1)+x;
for (let i = 0; i < count; i++) if (!visible[i]) labels[i] = 255;
const point = n => [n%(w+1), Math.floor(n/(w+1))];
const paths = [];
for (let k = 0; k < colors.length; k++) {
  const edges = new Map();
  const add = (a,b) => { if (!edges.has(a)) edges.set(a,[]); edges.get(a).push(b); };
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    if (labels[y*w+x] !== k) continue;
    if (y===0 || labels[(y-1)*w+x]!==k) add(key(x,y),key(x+1,y));
    if (x===w-1 || labels[y*w+x+1]!==k) add(key(x+1,y),key(x+1,y+1));
    if (y===h-1 || labels[(y+1)*w+x]!==k) add(key(x+1,y+1),key(x,y+1));
    if (x===0 || labels[y*w+x-1]!==k) add(key(x,y+1),key(x,y));
  }
  const contours = [];
  while (edges.size) {
    const start = edges.keys().next().value;
    let current = start;
    const loop = [];
    do {
      loop.push(point(current));
      const next = edges.get(current);
      const dest = next.pop();
      if (!next.length) edges.delete(current);
      current = dest;
    } while (current !== start);
    // Remove collinear vertices, keeping the exact silhouettes and all holes.
    const simple = loop.filter((p,i) => {
      const a=loop[(i+loop.length-1)%loop.length], b=loop[(i+1)%loop.length];
      return (p[0]-a[0])*(b[1]-p[1]) !== (p[1]-a[1])*(b[0]-p[0]);
    });
    if (simple.length >= 3) contours.push('M'+simple.map(p=>p.join(',')).join('L')+'Z');
  }
  const fill = '#'+colors[k].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  if (contours.length) paths.push(`  <path fill="${fill}" stroke="${fill}" stroke-width="0.25" stroke-linejoin="round" fill-rule="evenodd" d="${contours.join('')}"/>`);
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n  <title>PennyWise reference mascot</title>\n  <desc>Vector color tracing of the original red-haired clown with a gold coin. All artwork consists of paths.</desc>\n${paths.join('\n')}\n</svg>\n`;
fs.writeFileSync(path.join(root,'assets/images/pennywise-logo.svg'),svg);
console.log(`Created ${w} x ${h} SVG with ${paths.length} vector color layers.`);
