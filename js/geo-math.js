'use strict';

/* ============ Shapes section: the geometry itself (no DOM) ============ */
// A polygon is a list of [x, y] points in grid units, y growing downwards.

const geoSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const geoCross = (u, v) => u[0] * v[1] - u[1] * v[0];
const geoDot = (u, v) => u[0] * v[0] + u[1] * v[1];
const geoLen2 = v => geoDot(v, v);
const geoMid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const geoZero = v => Math.abs(v) < 1e-6;
const geoSame = (a, b) => geoZero(a[0] - b[0]) && geoZero(a[1] - b[1]);
const geoSides = pts => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
const geoAdjacent = (i, j, n) => (i + 1) % n === j || (j + 1) % n === i;

function geoOnSegment(p, a, b){
  return geoZero(geoCross(geoSub(b, a), geoSub(p, a))) && geoDot(geoSub(p, a), geoSub(p, b)) <= 1e-9;
}

// do two segments share any point?
function geoTouch(a, b, c, d){
  const d1 = geoCross(geoSub(b, a), geoSub(c, a)), d2 = geoCross(geoSub(b, a), geoSub(d, a));
  const d3 = geoCross(geoSub(d, c), geoSub(a, c)), d4 = geoCross(geoSub(d, c), geoSub(b, c));
  if (((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) && ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9))) return true;
  return geoOnSegment(c, a, b) || geoOnSegment(d, a, b) || geoOnSegment(a, c, d) || geoOnSegment(b, c, d);
}

// a real polygon: no sides that cross or touch, and no "corner" of 180 degrees
function geoIsSimple(pts){
  const n = pts.length, sides = geoSides(pts);
  for (let i = 0; i < n; i++){
    const prev = pts[(i + n - 1) % n], here = pts[i], next = pts[(i + 1) % n];
    if (geoSame(here, next) || geoZero(geoCross(geoSub(here, prev), geoSub(next, here)))) return false;
    for (let j = i + 1; j < n; j++){
      if (!geoAdjacent(i, j, n) && geoTouch(sides[i][0], sides[i][1], sides[j][0], sides[j][1])) return false;
    }
  }
  return true;
}

// 1 inside, 0 on the outline, -1 outside
function geoWhere(p, pts){
  let inside = false;
  for (const [a, b] of geoSides(pts)){
    if (geoOnSegment(p, a, b)) return 0;
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (p[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0])) inside = !inside;
  }
  return inside ? 1 : -1;
}

// where the diagonal i-j runs: 'inside', 'outside', 'mixed' or 'edge' (along the outline)
function geoDiagonalKind(pts, i, j){
  const a = pts[i], b = pts[j], d = geoSub(b, a), cuts = [0, 1];
  for (const [c, e] of geoSides(pts)){
    const s = geoSub(e, c), den = geoCross(d, s);
    if (!geoZero(den)){
      const t = geoCross(geoSub(c, a), s) / den;
      if (t > 1e-9 && t < 1 - 1e-9 && geoOnSegment([a[0] + d[0] * t, a[1] + d[1] * t], c, e)) cuts.push(t);
    }
  }
  pts.forEach(p => { if (geoOnSegment(p, a, b)) cuts.push(geoDot(geoSub(p, a), d) / geoLen2(d)); });
  cuts.sort((x, y) => x - y);
  const seen = new Set();
  for (let k = 1; k < cuts.length; k++){
    if (cuts[k] - cuts[k - 1] < 1e-6) continue;
    const t = (cuts[k] + cuts[k - 1]) / 2;
    seen.add(geoWhere([a[0] + d[0] * t, a[1] + d[1] * t], pts));
  }
  if (seen.has(1) && seen.has(-1)) return 'mixed';
  return seen.has(1) ? 'inside' : seen.has(-1) ? 'outside' : 'edge';
}

function geoDiagonals(n){
  const out = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!geoAdjacent(i, j, n)) out.push([i, j]);
  return out;
}

/* ---- quadrilaterals ---- */
// The school definitions: a square is also a rectangle, a rhombus, a
// parallelogram and a kite; a trapezoid has exactly one pair of parallel sides.
function geoQuadIs(q, type){
  if (q.length !== 4 || !geoIsSimple(q)) return false;
  const s = q.map((p, i) => geoSub(q[(i + 1) % 4], p)), L = s.map(geoLen2);
  const par02 = geoZero(geoCross(s[0], s[2])), par13 = geoZero(geoCross(s[1], s[3]));
  const right = [0, 1, 2, 3].every(i => geoZero(geoDot(s[i], s[(i + 1) % 4])));
  const equal = L.every(l => geoZero(l - L[0]));
  switch (type){
    case 'square': return right && equal;
    case 'rectangle': return right;
    case 'rhombus': return equal;
    case 'parallelogram': return par02 && par13;
    case 'trapezoid': return par02 !== par13;
    case 'kite': return (geoZero(L[0] - L[1]) && geoZero(L[2] - L[3])) || (geoZero(L[1] - L[2]) && geoZero(L[3] - L[0]));
    default: return false;
  }
}

// the most precise name of a quadrilateral
function geoQuadName(q){
  return ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid', 'kite'].find(t => geoQuadIs(q, t)) || 'quad';
}

/* ---- parallel and perpendicular sides ---- */
function geoRelatedSides(pts, k, rel){
  const sides = geoSides(pts), u = geoSub(sides[k][1], sides[k][0]);
  return sides.map((s, j) => j).filter(j => {
    if (j === k) return false;
    const v = geoSub(sides[j][1], sides[j][0]);
    return geoZero(rel === 'par' ? geoCross(u, v) : geoDot(u, v));
  });
}

/* ---- symmetry ---- */
const geoCentre = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

function geoMirror(p, a, b){
  const d = geoSub(b, a), t = geoDot(geoSub(p, a), d) / geoLen2(d);
  return [2 * (a[0] + d[0] * t) - p[0], 2 * (a[1] + d[1] * t) - p[1]];
}

function geoRotate(p, c, angle){
  const v = geoSub(p, c), cos = Math.cos(angle), sin = Math.sin(angle);
  return [c[0] + v[0] * cos - v[1] * sin, c[1] + v[0] * sin + v[1] * cos];
}

// does the move take every side of the shape onto a side of the shape?
function geoKeeps(pts, move){
  const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02;
  const sides = geoSides(pts);
  return sides.every(([a, b]) => {
    const x = move(a), y = move(b);
    return sides.some(([c, d]) => (close(x, c) && close(y, d)) || (close(x, d) && close(y, c)));
  });
}

const geoIsAxis = (pts, a, b) => geoKeeps(pts, p => geoMirror(p, a, b));

// every line of symmetry, each as [centre, a second point on it]
function geoAxes(pts){
  const c = geoCentre(pts), found = [], angles = [];
  const candidates = pts.concat(geoSides(pts).map(([a, b]) => geoMid(a, b)));
  for (const p of candidates){
    if (geoSame(p, c)) continue;
    const angle = (Math.atan2(p[1] - c[1], p[0] - c[0]) + Math.PI * 2) % Math.PI;
    if (angles.some(x => Math.min(Math.abs(x - angle), Math.PI - Math.abs(x - angle)) < 0.02)) continue;
    if (geoIsAxis(pts, c, p)){ angles.push(angle); found.push([c, p]); }
  }
  return found;
}

// in how many turns (of less than a full circle, plus the full one) does the shape land on itself
function geoTurnOrder(pts){
  const c = geoCentre(pts), v = geoSub(pts[0], c);
  return pts.filter(p => geoKeeps(pts, q => geoRotate(q, c, Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(v[1], v[0])))).length;
}

/* ---- moving shapes around the grid ---- */
function geoNormalize(pts, pad){
  const x = Math.min(...pts.map(p => p[0])), y = Math.min(...pts.map(p => p[1]));
  return pts.map(p => [p[0] - x + (pad || 0), p[1] - y + (pad || 0)]);
}
// one of the 8 ways to turn or flip a shape so that grid points stay grid points
function geoTurnGrid(pts, how){
  return geoNormalize(pts.map(([x, y]) => {
    if (how & 1) x = -x;
    if (how & 2) y = -y;
    return how & 4 ? [y, x] : [x, y];
  }));
}
const geoWidth = pts => Math.max(...pts.map(p => p[0]));
const geoHeight = pts => Math.max(...pts.map(p => p[1]));

/* ---- cube nets ---- */
// Folds the squares and tells which way each one faces; null if they are not all joined.
function geoFold(cells){
  const key = (x, y) => x + ',' + y, at = new Map(cells.map(([x, y], i) => [key(x, y), i]));
  const neg = v => v.map(x => -x), face = new Array(cells.length).fill(null);
  face[0] = { n: [0, 0, 1], r: [1, 0, 0], d: [0, 1, 0] };
  const queue = [0];
  while (queue.length){
    const i = queue.shift(), [x, y] = cells[i], f = face[i];
    const steps = [
      [x + 1, y, { n: f.r, r: neg(f.n), d: f.d }], [x - 1, y, { n: neg(f.r), r: f.n, d: f.d }],
      [x, y + 1, { n: f.d, r: f.r, d: neg(f.n) }], [x, y - 1, { n: neg(f.d), r: f.r, d: f.n }],
    ];
    for (const [nx, ny, next] of steps){
      const j = at.get(key(nx, ny));
      if (j !== undefined && !face[j]){ face[j] = next; queue.push(j); }
    }
  }
  return face.every(Boolean) ? face.map(f => f.n) : null;
}
function geoIsCubeNet(cells){
  const normals = cells.length === 6 && geoFold(cells);
  return !!normals && new Set(normals.map(n => n.join())).size === 6;
}
// every shape made of six joined squares (turns and flips counted once)
function geoHexominoes(){
  const canon = cells => {
    const forms = [];
    for (let how = 0; how < 8; how++) forms.push(geoTurnGrid(cells, how).map(p => p.join()).sort().join(' '));
    return forms.sort()[0];
  };
  let shapes = [[[0, 0]]];
  for (let size = 1; size < 6; size++){
    const next = new Map();
    for (const shape of shapes) for (const [x, y] of shape) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
      if (shape.some(([a, b]) => a === x + dx && b === y + dy)) continue;
      const grown = geoNormalize(shape.concat([[x + dx, y + dy]]));
      next.set(canon(grown), grown);
    }
    shapes = [...next.values()];
  }
  return shapes;
}
