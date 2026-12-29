'use strict';

/* ============ Shapes games 1-3: diagonals, completing a quadrilateral, parallel and perpendicular ============ */

const geoYesNo = (truth, yes, no) => [{ html: yes || '✔ כן', ok: truth }, { html: no || '✖ לא', ok: !truth }];
const geoVertexDots = (pts, cls) => pts.map(p => ({ p, cls: cls || 'vertex' }));
const geoRegular = (n, r, turn) => Array.from({ length: n }, (_, i) => {
  const a = -Math.PI / 2 + i * 2 * Math.PI / n + (turn || 0);
  return [r + r * Math.cos(a), r + r * Math.sin(a)];
});

/* ---- 1. is it a diagonal? ---- */
const GEO_CONVEX_SMALL = [
  [[0, 0], [5, 1], [6, 4], [1, 4]],
  [[0, 0], [6, 0], [6, 3], [0, 3]],
  [[3, 0], [6, 2], [5, 5], [1, 5], [0, 2]],
  [[0, 1], [4, 0], [6, 3], [4, 5], [1, 5]],
];
const GEO_CONVEX_BIG = [
  [[2, 0], [5, 0], [7, 3], [5, 6], [2, 6], [0, 3]],
  [[2, 0], [5, 0], [7, 2], [6, 5], [4, 6], [1, 5], [0, 2]],
  [[2, 0], [5, 0], [7, 2], [7, 5], [5, 7], [2, 7], [0, 5], [0, 2]],
];
const GEO_CONCAVE = [
  [[0, 0], [7, 3], [0, 6], [3, 3]],
  [[0, 0], [3, 2], [6, 0], [6, 5], [0, 5]],
  [[0, 0], [3, 0], [3, 3], [6, 3], [6, 6], [0, 6]],
  [[0, 0], [2, 3], [4, 1], [6, 4], [6, 6], [0, 6]],
  [[0, 0], [7, 1], [3, 2], [2, 6]],
];

// a dashed line that looks tempting but is not a diagonal
function geoNotDiagonal(pts){
  const n = pts.length, sides = geoSides(pts), mids = sides.map(([a, b]) => geoMid(a, b));
  const out = [];
  pts.forEach((p, i) => mids.forEach((m, j) => { if (j !== i && (j + 1) % n !== i) out.push([p, m]); }));
  mids.forEach((m, i) => mids.forEach((o, j) => { if (i < j && !geoAdjacent(i, j, n)) out.push([m, o]); }));
  return pickOne(out);
}

function geoDiagonalYesNo(shapes, yesWanted, preferFlat){
  const pts = geoTurnGrid(pickOne(shapes), randInt(0, 7));
  const truth = Math.random() < yesWanted;
  let seg, kind = '', flat = false, isSide = false;
  if (truth){
    let list = geoDiagonals(pts.length);
    // lying or standing diagonals: many children think a diagonal must be slanted
    const straight = list.filter(([i, j]) => pts[i][0] === pts[j][0] || pts[i][1] === pts[j][1]);
    const out = list.filter(([i, j]) => geoDiagonalKind(pts, i, j) !== 'inside');
    if (preferFlat && straight.length && Math.random() < 0.6) list = straight;
    else if (out.length && Math.random() < 0.7) list = out;
    const [i, j] = pickOne(list);
    seg = [pts[i], pts[j]];
    kind = geoDiagonalKind(pts, i, j);
    flat = pts[i][0] === pts[j][0] || pts[i][1] === pts[j][1];
  } else if (Math.random() < 0.2){
    seg = pickOne(geoSides(pts)); isSide = true;
  } else seg = geoNotDiagonal(pts);
  const why = truth
    ? 'כן: הקו מחבר שני קדקודים שאינם שכנים.' + (kind === 'outside' ? ' אלכסון יכול להיות גם <b>מחוץ</b> לצורה.' : kind === 'mixed' ? ' אלכסון יכול לעבור חלק בתוך הצורה וחלק מחוצה לה.' : flat ? ' אלכסון יכול להיות גם שוכב או עומד, לא רק נטוי.' : '')
    : isSide ? 'לא: הקו מחבר שני קדקודים שכנים, ולכן הוא צלע.' : 'לא: הקו לא מתחיל ומסתיים בקדקודים. אלכסון חייב להגיע מקדקוד לקדקוד.';
  return {
    id: 'yn' + JSON.stringify([pts, seg]), type: 'choice', keepOrder: true, truth, seg,
    prompt: 'האם הקו המקווקו הוא <b>אלכסון</b>?',
    view: geoFit(pts, { segs: [{ a: seg[0], b: seg[1], cls: isSide ? 'dashed side' : 'dashed' }] }),
    options: geoYesNo(truth, '✔ כן, אלכסון', '✖ לא אלכסון'),
    hint: 'אלכסון מחבר שני קדקודים (פינות) שאינם שכנים. בדקו איפה הקו מתחיל ואיפה הוא נגמר.',
    explain: why,
    solved: { dots: geoVertexDots(pts) },
  };
}

registerGeoGame({
  key: 'diag', icon: '📐', color: 'm1', title: 'אלכסון או לא?', subtitle: 'מזהים ומסרטטים אלכסונים',
  levels: ['מרובעים ומחומשים', 'גם אלכסון שוכב או עומד', 'אלכסון מחוץ לצורה', 'מסרטטים את כל האלכסונים', 'כמה אלכסונים?'],
  make(level){
    if (level === 1) return geoDiagonalYesNo(GEO_CONVEX_SMALL, 0.55, false);
    if (level === 2) return geoDiagonalYesNo(GEO_CONVEX_BIG, 0.6, true);
    if (level === 3) return geoDiagonalYesNo(GEO_CONCAVE, 0.65, false);
    if (level === 4){
      const pts = geoTurnGrid(pickOne(GEO_CONVEX_SMALL.concat(GEO_CONCAVE.slice(0, 2), GEO_CONCAVE.slice(4))), randInt(0, 7));
      const list = geoDiagonals(pts.length);
      return {
        id: 'draw' + JSON.stringify(pts), type: 'joins',
        prompt: 'סרטטו את <b>כל</b> האלכסונים: לחצו על קדקוד אחד ואז על קדקוד שני. כשסיימתם, לחצו "בדוק".',
        view: geoFit(pts),
        answer: list.map(d => d.join('-')),
        hint: 'עברו קדקוד אחרי קדקוד, וחברו אותו לכל קדקוד שאינו שכן שלו. אל תשכחו קווים שעוברים מחוץ לצורה.',
        explain: 'לצורה הזו ' + list.length + ' אלכסונים.',
        solved: { segs: list.map(([i, j]) => ({ a: pts[i], b: pts[j], cls: 'solution' })) },
      };
    }
    const total = Math.random() < 0.5, n = total ? randInt(5, 8) : randInt(6, 12);
    const pts = geoRegular(n, 3.5), list = geoDiagonals(n), from = list.filter(d => d[0] === 0);
    const shown = total ? list : from;
    return {
      id: 'count' + total + n, type: 'number', n, total,
      prompt: total
        ? 'לצורה יש ' + n + ' קדקודים. <b>כמה אלכסונים</b> יש לה בסך הכול?'
        : 'לצורה יש ' + n + ' קדקודים. <b>כמה אלכסונים יוצאים</b> מהקדקוד המסומן?',
      view: { w: 7, h: 7, polys: [{ pts }], dots: total ? geoVertexDots(pts) : [{ p: pts[0], cls: 'picked', r: 11 }] },
      answer: shown.length, unit: 'אלכסונים',
      hint: total
        ? 'מצאו כמה יוצאים מקדקוד אחד, כפלו במספר הקדקודים, וזכרו שכל אלכסון נספר כך פעמיים.'
        : 'מקדקוד אחד אפשר להגיע לכל הקדקודים, חוץ מעצמו ומשני השכנים שלו.',
      explain: total
        ? 'מכל קדקוד יוצאים ' + (n - 3) + ' אלכסונים. <span dir="ltr">' + n + ' × ' + (n - 3) + ' : 2 = ' + list.length + '</span> (כל אלכסון נספר פעמיים).'
        : '<span dir="ltr">' + n + ' − 3 = ' + (n - 3) + '</span>: לא מחברים את הקדקוד לעצמו ולא לשני השכנים.',
      solved: { segs: shown.map(([i, j]) => ({ a: pts[i], b: pts[j], cls: 'solution' })) },
    };
  },
});

/* ---- 2. complete the quadrilateral on the squared paper ---- */
const GEO_NAMES = { square: 'ריבוע', rectangle: 'מלבן', rhombus: 'מעוין', parallelogram: 'מקבילית', trapezoid: 'טרפז', kite: 'דלתון', quad: 'מרובע כללי' };
const GEO_FACTS = {
  square: 'בריבוע כל 4 הזוויות ישרות וכל 4 הצלעות שוות.',
  rectangle: 'במלבן כל 4 הזוויות ישרות, והצלעות הנגדיות שוות.',
  rhombus: 'במעוין כל 4 הצלעות שוות.',
  parallelogram: 'במקבילית שני זוגות של צלעות נגדיות מקבילות.',
  trapezoid: 'בטרפז יש זוג אחד בלבד של צלעות מקבילות.',
  kite: 'בדלתון שני זוגות של צלעות סמוכות שוות.',
};
const GEO_W = 10, GEO_H = 8;

// a random example of the wanted shape, small enough for the paper
function geoExample(type, tilted){
  const a = randInt(1, 3);
  if (type === 'square'){
    if (tilted){ const [p, q] = pickOne([[2, 1], [3, 1], [2, 2], [1, 2], [3, 2]]); return [[0, 0], [p, q], [p - q, q + p], [-q, p]]; }
    const s = randInt(2, 5); return [[0, 0], [s, 0], [s, s], [0, s]];
  }
  if (type === 'rectangle'){
    if (tilted){
      const [p, q, k] = pickOne([[2, 1, 2], [1, 1, 2], [1, 1, 3], [2, 2, 2], [3, 1, 2], [1, 2, 2]]);
      return [[0, 0], [p, q], [p - q * k, q + p * k], [-q * k, p * k]];
    }
    const w = randInt(3, 7), h = pickOne([2, 3, 4, 5].filter(x => x !== w)); return [[0, 0], [w, 0], [w, h], [0, h]];
  }
  if (type === 'parallelogram'){ const b = randInt(3, 5), h = randInt(2, 5); return [[a, 0], [a + b, 0], [b, h], [0, h]]; }
  if (type === 'rhombus'){ const x = randInt(1, 3), y = pickOne([1, 2, 3, 4].filter(v => v !== x)); return [[x, 0], [2 * x, y], [x, 2 * y], [0, y]]; }
  if (type === 'trapezoid'){
    const top = randInt(2, 4), h = randInt(2, 5);
    return Math.random() < 0.5 ? [[a, 0], [a + top, 0], [top + 2 * a, h], [0, h]] : [[0, 0], [top, 0], [top + a, h], [0, h]];
  }
  const x = randInt(2, 3), up = randInt(1, 2), down = randInt(up + 1, 5);
  return [[x, 0], [2 * x, up], [x, up + down], [0, up]];                 // kite
}

function geoCompleteRound(type, given, tilted, notSquare){
  let pts;
  do {
    pts = geoNormalize(geoExample(type, tilted));
    if (!tilted) pts = geoTurnGrid(pts, randInt(0, 7));
  } while (geoWidth(pts) > GEO_W || geoHeight(pts) > GEO_H);
  const dx = randInt(0, GEO_W - geoWidth(pts)), dy = randInt(0, GEO_H - geoHeight(pts));
  pts = pts.map(p => [p[0] + dx, p[1] + dy]);
  const start = randInt(0, 3), turned = pts.map((p, i) => pts[(i + start) % 4]);
  const known = turned.slice(0, given), need = 4 - given;
  const orders = points => (points.length === 2 ? [[points[0], points[1]], [points[1], points[0]]] : [points]).map(c => known.concat(c));
  const fits = q => geoQuadIs(q, type) && !(notSquare && geoQuadIs(q, 'square'));
  return {
    id: 'comp' + type + JSON.stringify(known), type: 'points', shape: type, given: known, need, solution: turned.slice(given),
    prompt: 'השלימו ל<b>' + GEO_NAMES[type] + (notSquare ? ' שאינו ריבוע' : '') + '</b>: לחצו על ' + (need === 1 ? 'הנקודה החסרה' : 'שתי הנקודות החסרות') + ', ואז "בדוק".',
    view: {
      w: GEO_W, h: GEO_H, grid: true,
      segs: known.slice(1).map((p, i) => ({ a: known[i], b: p, cls: 'given' })),
      dots: geoVertexDots(known, 'given'),
    },
    order: points => orders(points).find(fits) || orders(points).find(geoIsSimple) || orders(points)[0],
    check(points){
      if (orders(points).some(fits)) return '';
      const made = orders(points).find(geoIsSimple);
      if (!made) return 'לא יצא מרובע: צלעות חוצות זו את זו, או ששלוש נקודות על קו ישר. ' + GEO_FACTS[type];
      const name = geoQuadName(made);
      return 'יצא ' + GEO_NAMES[name] + (name === 'square' && notSquare ? ', ואנחנו מחפשים מלבן שאינו ריבוע. ' : '. ') + GEO_FACTS[type];
    },
    extra(points){
      const name = geoQuadName(orders(points).find(fits));
      return name !== type ? ' יצא לכם ' + GEO_NAMES[name] + ', וגם הוא ' + GEO_NAMES[type] + '.' : '';
    },
    hint: GEO_FACTS[type] + ' ספרו משבצות: כמה ימינה וכמה למטה הולכת כל צלע?',
    explain: GEO_FACTS[type],
    solved: { polys: [{ pts: turned, cls: 'solution' }] },
  };
}

registerGeoGame({
  key: 'complete', icon: '✏️', color: 'm2', title: 'השלימו את המרובע', subtitle: 'על דף משבצות',
  levels: ['ריבוע ומלבן, חסרה נקודה', 'מקבילית', 'נתונה רק צלע אחת', 'מעוין, טרפז ודלתון', 'ריבוע ומלבן נטויים'],
  make(level){
    if (level === 1) return geoCompleteRound(pickOne(['square', 'rectangle']), 3);
    if (level === 2) return geoCompleteRound('parallelogram', 3);
    if (level === 3){
      const type = pickOne(['square', 'rectangle']);
      return geoCompleteRound(type, 2, false, type === 'rectangle');
    }
    if (level === 4) return geoCompleteRound(pickOne(['rhombus', 'trapezoid', 'kite']), 3);
    return geoCompleteRound(pickOne(['square', 'rectangle']), 2, true);
  },
});

/* ---- 3. parallel and perpendicular sides ---- */
const GEO_STRAIGHT = [
  [[0, 0], [6, 0], [6, 3], [0, 3]],
  [[0, 0], [3, 0], [3, 3], [6, 3], [6, 5], [0, 5]],
  [[0, 0], [7, 0], [7, 2], [5, 2], [5, 5], [2, 5], [2, 2], [0, 2]],
  [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [6, 4], [6, 6], [0, 6]],
  [[0, 0], [2, 0], [2, 3], [4, 3], [4, 0], [6, 0], [6, 5], [0, 5]],
];
const GEO_PAR_TILTED = [
  [[2, 0], [7, 0], [5, 4], [0, 4]],
  [[2, 0], [5, 0], [7, 4], [0, 4]],
  [[2, 0], [8, 3], [6, 7], [0, 4]],
  [[2, 0], [5, 0], [7, 3], [5, 6], [2, 6], [0, 3]],
];
const GEO_PERP_TILTED = [
  [[2, 0], [8, 3], [6, 7], [0, 4]],
  [[1, 0], [5, 1], [4, 5], [0, 4]],
  [[1, 0], [5, 2], [3, 6], [1, 5]],
  [[3, 0], [6, 3], [6, 7], [0, 7], [0, 3]],
];
const GEO_ANY = GEO_PAR_TILTED.concat(GEO_PERP_TILTED, GEO_STRAIGHT.slice(2), [[[0, 0], [6, 1], [2, 5]], [[0, 0], [5, 0], [0, 4]]]);

registerGeoGame({
  key: 'sides', icon: '🛤️', color: 'm4', title: 'מקבילים ומאונכים', subtitle: 'מוצאים את הצלעות המתאימות',
  levels: ['מקבילות, קווים ישרים', 'מאונכות, קווים ישרים', 'מקבילות נטויות', 'מאונכות נטויות', 'צורות מורכבות (לפעמים אין)'],
  make(level){
    const rel = level === 1 || level === 3 ? 'par' : level === 2 || level === 4 ? 'perp' : pickOne(['par', 'perp']);
    const shapes = level <= 2 ? GEO_STRAIGHT : level === 3 ? GEO_PAR_TILTED : level === 4 ? GEO_PERP_TILTED : GEO_ANY;
    let pts, marked, answer;
    do {
      pts = geoTurnGrid(pickOne(shapes), randInt(0, 7));
      marked = randInt(0, pts.length - 1);
      answer = geoRelatedSides(pts, marked, rel);
    } while (level < 5 && !answer.length);
    const word = rel === 'par' ? 'המקבילות' : 'המאונכות';
    const sides = geoSides(pts);
    return {
      id: 'sides' + rel + marked + JSON.stringify(pts), type: 'sides', rel, marked, answer,
      prompt: 'לחצו על כל הצלעות <b>' + word + '</b> לצלע האדומה, גם כאלה שלא נוגעות בה. ואז "בדוק".' + (level === 5 ? ' אם אין כאלה, לחצו ישר על "בדוק".' : ''),
      view: geoFit(pts, { grid: true, segs: [{ a: sides[marked][0], b: sides[marked][1], cls: 'marked' }] }),
      hint: rel === 'par'
        ? 'צלעות מקבילות הולכות באותו כיוון בדיוק, ולא ייפגשו גם אם נאריך אותן. ספרו משבצות: כמה הצידה וכמה למטה.'
        : 'צלעות מאונכות יוצרות זווית ישרה (כמו פינה של דף), גם אם צריך להאריך אותן כדי שייפגשו.',
      explain: answer.length ? 'הצלעות ' + word + ' מסומנות בירוק.' : 'אין בצורה הזו צלע ' + (rel === 'par' ? 'מקבילה' : 'מאונכת') + ' לצלע האדומה.',
      solved: { segs: answer.map(i => ({ a: sides[i][0], b: sides[i][1], cls: 'solution' })) },
    };
  },
});
