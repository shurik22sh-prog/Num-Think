'use strict';
// The shapes section: generate many questions from every game and level, and
// check each answer with code written here (not with the section's own maths).

const H = require('../harness');

const results = [];
function test(name, fn){
  try {
    const r = fn() || {};
    results.push({ name, pass: r.pass !== false, info: r.info || null });
  } catch (e){
    results.push({ name, pass: false, info: 'THREW: ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e) });
  }
}

const P = H.loadProject();
P.seed(2026);
const games = P.evalIn('GEO_GAMES');
const game = key => games.find(g => g.key === key);
const many = (key, level, n) => Array.from({ length: n || 600 }, () => game(key).make(level));
const plain = x => JSON.parse(JSON.stringify(x));

// ---------- independent geometry ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
const same = (a, b) => dist(a, b) < 0.02;
const dirDeg = (a, b) => ((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) % 180 + 180) % 180;
const gap = (x, y) => { const d = Math.abs(x - y) % 180; return Math.min(d, 180 - d); };
const angleAt = (p, a, b) => Math.acos(((a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1])) / dist(p, a) / dist(p, b)) * 180 / Math.PI;
function crosses(a, b, c, d){
  const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return s(a, b, c) * s(a, b, d) <= 0 && s(c, d, a) * s(c, d, b) <= 0 &&
    Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])) <= Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) &&
    Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])) <= Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1]));
}
function simple(p){
  const n = p.length;
  for (let i = 0; i < n; i++){
    if (gap(dirDeg(p[i], p[(i + 1) % n]), dirDeg(p[(i + 1) % n], p[(i + 2) % n])) < 0.5) return false;
    for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1) && crosses(p[i], p[i + 1], p[j], p[(j + 1) % n])) return false;
  }
  return true;
}
function quadKinds(q){
  if (!simple(q)) return [];
  const L = q.map((p, i) => dist(p, q[(i + 1) % 4])), D = q.map((p, i) => dirDeg(p, q[(i + 1) % 4]));
  const par1 = gap(D[0], D[2]) < 0.01, par2 = gap(D[1], D[3]) < 0.01;
  const right = [0, 1, 2, 3].every(i => near(gap(D[i], D[(i + 1) % 4]), 90, 0.01));
  const eq = L.every(l => near(l, L[0]));
  const out = [];
  if (right && eq) out.push('square');
  if (right) out.push('rectangle');
  if (eq) out.push('rhombus');
  if (par1 && par2) out.push('parallelogram');
  if (par1 !== par2) out.push('trapezoid');
  if ((near(L[0], L[1]) && near(L[2], L[3])) || (near(L[1], L[2]) && near(L[3], L[0]))) out.push('kite');
  return out;
}
const vertexIndex = (pts, p) => pts.findIndex(v => same(v, p));
const neighbours = (i, j, n) => (i + 1) % n === j || (j + 1) % n === i;
// is the outline taken onto itself?
function keeps(pts, move){
  const n = pts.length, map = pts.map(p => vertexIndex(pts, move(p)));
  return map.every(i => i >= 0) && map.every((i, k) => neighbours(i, map[(k + 1) % n], n));
}
const reflect = (c, deg) => p => {
  const t = 2 * deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(t) + y * Math.sin(t), c[1] + x * Math.sin(t) - y * Math.cos(t)];
};
const centre = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
function axisCount(pts){
  let n = 0;
  for (let deg = 0; deg < 180; deg += 0.5) if (keeps(pts, reflect(centre(pts), deg))) n++;
  return n;
}
function turnCount(pts){
  const c = centre(pts);
  let n = 0;
  for (let deg = 0; deg < 360; deg += 0.5){
    const t = deg * Math.PI / 180;
    if (keeps(pts, p => [c[0] + (p[0] - c[0]) * Math.cos(t) - (p[1] - c[1]) * Math.sin(t), c[1] + (p[0] - c[0]) * Math.sin(t) + (p[1] - c[1]) * Math.cos(t)])) n++;
  }
  return n;
}
function inside(p, pts){
  let w = false;
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (p[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0])) w = !w; });
  return w;
}
function need(cond, what){ if (!cond) throw new Error(what); }

// ---------- every question ----------
test('G1 seven games, five levels each; every question is well formed and draws without NaN', () => {
  let n = 0;
  need(games.length === 7, 'games: ' + games.length);
  for (const g of games){
    need(g.levels.length === 5, g.key + ' levels');
    for (let level = 1; level <= 5; level++) for (const q of many(g.key, level, 300)){
      const at = g.key + ' L' + level + ' ' + q.id;
      need(q.id && q.prompt && q.hint && q.explain && q.type, at + ' fields');
      if (q.type === 'choice'){
        need(q.options.filter(o => o.ok).length === 1, at + ' one right option');
        need(new Set(q.options.map(o => o.html)).size === q.options.length, at + ' repeated options');
      }
      if (q.type === 'number') need(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 10000, at + ' number ' + q.answer);
      if (q.view){
        const v = plain(q.view);
        for (const poly of v.polys || []) need(poly.pts.every(p => p[0] >= -0.01 && p[1] >= -0.01 && p[0] <= v.w + 0.01 && p[1] <= v.h + 0.01), at + ' shape outside the drawing');
        for (const extra of [q.view, Object.assign({}, q.view, q.solved || {})]) need(!/NaN|undefined|Infinity/.test(P.ctx.geoSvg(extra)), at + ' bad svg');
      }
      n++;
    }
  }
  return { info: n + ' questions' };
});

test('D1 diagonals: yes/no, all diagonals, and counting', () => {
  let outside = 0, flat = 0, yes = 0, total = 0;
  for (let level = 1; level <= 3; level++) for (const q of many('diag', level, 900)){
    const pts = plain(q.view.polys[0].pts), [a, b] = plain(q.seg), i = vertexIndex(pts, a), j = vertexIndex(pts, b);
    need(simple(pts), 'not a polygon ' + q.id);
    const truth = i >= 0 && j >= 0 && i !== j && !neighbours(i, j, pts.length);
    need(truth === q.options[0].ok, 'wrong answer ' + q.id);
    total++; if (truth){ yes++; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (level === 3 && !inside(m, pts)) outside++; if (a[0] === b[0] || a[1] === b[1]) flat++; }
  }
  need(outside > 150 && flat > 150, 'too few outside (' + outside + ') or flat (' + flat + ') diagonals');
  for (const q of many('diag', 4)){
    const pts = plain(q.view.polys[0].pts), n = pts.length;
    need(simple(pts) && q.answer.length === n * (n - 3) / 2 && new Set(q.answer).size === q.answer.length, 'count ' + q.id);
    for (const k of q.answer){ const [i, j] = k.split('-').map(Number); need(i < j && !neighbours(i, j, n), 'pair ' + k); }
  }
  for (const q of many('diag', 5)) need(q.answer === (q.total ? q.n * (q.n - 3) / 2 : q.n - 3), 'number ' + q.id);
  return { info: 'yes ' + yes + '/' + total + ', outside ' + outside + ', lying or standing ' + flat };
});

test('C1 completing: there is a solution on the paper, every accepted point is right and every rejected one is wrong', () => {
  let accepted = 0, tried = 0;
  for (let level = 1; level <= 5; level++) for (const q of many('complete', level, level <= 2 || level === 4 ? 150 : 40)){
    const known = plain(q.given), sol = plain(q.solution);
    const orders = pts => (pts.length === 2 ? [[pts[0], pts[1]], [pts[1], pts[0]]] : [pts]).map(c => known.concat(c));
    const right = pts => orders(pts).some(o => { const k = quadKinds(o); return k.includes(q.shape) && !(q.prompt.includes('שאינו ריבוע') && k.includes('square')); });
    need(right(sol) && q.check(sol) === '', 'the solution itself fails ' + q.id);
    need(known.concat(sol).every(p => p[0] >= 0 && p[1] >= 0 && p[0] <= 10 && p[1] <= 8), 'off the paper ' + q.id);
    const all = [];
    for (let x = 0; x <= 10; x++) for (let y = 0; y <= 8; y++) if (!known.some(k => k[0] === x && k[1] === y)) all.push([x, y]);
    const tries = q.need === 1 ? all.map(p => [p]) : Array.from({ length: 400 }, (_, i) => [all[(i * 37) % all.length], all[(i * 53 + 11) % all.length]]).filter(([a, b]) => a !== b);
    for (const t of tries){
      need(right(t) === (q.check(t) === ''), 'check disagrees ' + q.id + ' ' + JSON.stringify(t));
      tried++; if (right(t)) accepted++;
    }
  }
  return { info: tried + ' point choices tried, ' + accepted + ' of them right' };
});

test('S1 parallel and perpendicular sides', () => {
  let empty = 0;
  for (let level = 1; level <= 5; level++) for (const q of many('sides', level)){
    const pts = plain(q.view.polys[0].pts), D = pts.map((p, i) => dirDeg(p, pts[(i + 1) % pts.length]));
    need(simple(pts), 'not a polygon ' + q.id);
    const want = D.map((d, i) => i).filter(i => i !== q.marked && near(gap(D[i], D[q.marked]), q.rel === 'par' ? 0 : 90, 0.01));
    need(JSON.stringify(want) === JSON.stringify(plain(q.answer)), 'sides ' + q.id + ' ' + want + ' vs ' + q.answer);
    if (!want.length){ need(level === 5, 'no answer below level 5 ' + q.id); empty++; }
  }
  return { info: 'questions with no such side (level 5): ' + empty };
});

test('W1 names and triangles', () => {
  for (const q of many('who', 1, 900)){
    const pts = plain(q.view.polys[0].pts), kinds = quadKinds(pts);
    const heb = { square: 'ריבוע', rectangle: 'מלבן', rhombus: 'מעוין', parallelogram: 'מקבילית', trapezoid: 'טרפז', kite: 'דלתון' };
    const best = ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid', 'kite'].find(k => kinds.includes(k));
    need(q.options.find(o => o.ok).html === heb[best], 'name ' + q.id + ' ' + best);
    for (const o of q.options) if (!o.ok) need(kinds.some(k => heb[k] === o.html) === !!o.note, 'note for a broader name ' + q.id);
  }
  for (let level = 2; level <= 3; level++) for (const q of many('who', level)){
    const p = plain(q.view.polys[0].pts), L = [dist(p[0], p[1]), dist(p[1], p[2]), dist(p[2], p[0])];
    const equal = [[0, 1], [1, 2], [2, 0]].filter(([i, j]) => near(L[i], L[j], 0.01)).length;
    const big = Math.max(angleAt(p[0], p[1], p[2]), angleAt(p[1], p[0], p[2]), angleAt(p[2], p[0], p[1]));
    const want = level === 2 ? (equal === 3 ? 'שווה צלעות' : equal === 1 ? 'שווה שוקיים' : 'שונה צלעות') : (near(big, 90, 0.01) ? 'ישר זווית' : big > 90 ? 'קהה זווית' : 'חד זווית');
    need(q.options.find(o => o.ok).html === want, 'triangle ' + q.id + ' ' + want);
    if (level === 3) need(near(big, 90, 0.01) || Math.abs(big - 90) > 8, 'angle too close to 90 to judge by eye: ' + big);
  }
});

test('M1 perimeter and area', () => {
  for (const q of many('measure', 1)){ const p = plain(q.view.polys[0].pts); need(q.answer === Math.round(p.reduce((s, a, i) => s + dist(a, p[(i + 1) % p.length]), 0)), 'perimeter ' + q.id); }
  for (const q of many('measure', 2)){
    const p = plain(q.view.polys[0].pts);
    let n = 0;
    for (let x = 0; x < q.view.w; x++) for (let y = 0; y < q.view.h; y++) if (inside([x + 0.5, y + 0.5], p)) n++;
    need(simple(p) && q.answer === n, 'area ' + q.id + ' ' + n);
  }
  for (const q of many('measure', 3)){
    const [w, h] = q.view.texts.map(t => parseInt(t.text, 10));
    need(q.answer === (q.prompt.includes('השטח') ? w * h : 2 * (w + h)), 'labelled ' + q.id);
  }
  for (const q of many('measure', 4)){
    const w = parseInt(q.view.texts[0].text, 10), total = Number(/\d+/.exec(q.prompt)[0]);
    need(q.prompt.includes('שטח המלבן') ? w * q.answer === total : 2 * (w + q.answer) === total, 'missing side ' + q.id);
  }
  let biggest = 0;
  for (const q of many('measure', 5)){
    need(q.check(plain(q.solution)) === '', 'solution fails ' + q.id);
    let best = 0, found = 0;
    for (let x = 1; x <= 10; x++) for (let y = 1; y <= 8; y++){
      const ok = q.check([[0, 0], [x, y]]) === '';
      if (2 * (x + y) === q.p) best = Math.max(best, x * y);
      need(ok === (2 * (x + y) === q.p && x * y === q.a), 'check ' + q.id + ' ' + x + 'x' + y);
      if (ok) found++;
    }
    need(found > 0, 'no rectangle ' + q.id);
    if (q.biggest){ biggest++; need(best === q.a, 'not the biggest area ' + q.id); }
  }
  return { info: 'biggest-area questions: ' + biggest };
});

test('Y1 symmetry: the figures have the textbook number of axes and turns', () => {
  const figures = plain(P.evalIn('GEO_FIGURES'));
  const axes = figures.map(axisCount), turns = figures.map(turnCount);
  const wantAxes = [2, 4, 2, 0, 1, 1, 1, 0, 4, 0, 0, 1, 3, 5, 6], wantTurns = [2, 4, 2, 2, 1, 1, 1, 1, 4, 2, 1, 1, 3, 5, 6];
  return { pass: JSON.stringify(axes) === JSON.stringify(wantAxes) && JSON.stringify(turns) === JSON.stringify(wantTurns), info: 'axes ' + axes.join(' ') + ' | turns ' + turns.join(' ') };
});

test('Y2 symmetry questions', () => {
  for (const q of many('symmetry', 1)){
    const pts = plain(q.view.polys[0].pts), [a, b] = plain(q.line), c = centre(pts);
    const onLine = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / dist(a, b) < 0.02;
    const truth = onLine && keeps(pts, reflect(c, dirDeg(a, b)));
    const byMirror = keeps(pts, p => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [2 * (a[0] + d[0] * t) - p[0], 2 * (a[1] + d[1] * t) - p[1]]; });
    need(truth === byMirror && q.options[0].ok === truth, 'axis ' + q.id);
  }
  for (const q of many('symmetry', 2)) need(q.options.find(o => o.ok).html === String(axisCount(plain(q.view.polys[0].pts))), 'count ' + q.id);
  for (let level = 3; level <= 4; level++) for (const q of many('symmetry', level)){
    const given = plain(q.cellsGiven).map(c => c.join(',')), ans = plain(q.answer);
    const [s, e] = plain([q.view.segs[0].a, q.view.segs[0].b]), m = reflect(s, dirDeg(s, e));
    const want = plain(q.cellsGiven).map(([x, y]) => { const p = m([x + 0.5, y + 0.5]); return Math.round(p[0] - 0.5) + ',' + Math.round(p[1] - 0.5); });
    need(JSON.stringify(want.slice().sort()) === JSON.stringify(ans.slice().sort()), 'mirror ' + q.id);
    need(ans.every(k => { const [x, y] = k.split(',').map(Number); return x >= 0 && y >= 0 && x < q.view.w && y < q.view.h && !given.includes(k); }), 'mirror off the paper or on the given cells ' + q.id);
  }
  for (const q of many('symmetry', 5)){
    const pts = plain(q.view.polys[0].pts), m = axisCount(pts) > 0, t = turnCount(pts) > 1;
    need(q.options.find(o => o.ok).html === (m && t ? 'גם וגם' : m ? 'רק שיקופית' : t ? 'רק סיבובית' : 'אף אחת'), 'kind ' + q.id);
  }
});

test('B1 boxes: 11 cube nets out of 35 shapes, opposite faces, surface area and volume', () => {
  const nets = plain(P.ctx.geoNets());
  need(nets.yes.length === 11 && nets.no.length === 24, 'nets ' + nets.yes.length + '/' + nets.no.length);
  need(P.ctx.geoIsCubeNet([[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]]), 'the cross is a net');
  need(!P.ctx.geoIsCubeNet([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]), 'a 2 by 3 block is not');
  need(!P.ctx.geoIsCubeNet([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]), 'six in a row is not');
  for (const q of many('box', 2)) need(q.options[0].ok === P.ctx.geoIsCubeNet(q.net), 'net ' + q.id);
  for (const q of many('box', 3)){
    const cells = plain(q.net), a = cells[q.asked], b = cells[q.other], d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    need(q.asked !== q.other && d > 1, 'opposite faces touch ' + q.id);
  }
  for (const level of [4, 5]) for (const q of many('box', level)){
    if (q.type !== 'number') continue;
    const [a, b, c] = plain(q.size);
    need(q.answer === (level === 4 ? 2 * (a * b + a * c + b * c) : a * b * c), 'box ' + q.id);
  }
});

module.exports = results;
