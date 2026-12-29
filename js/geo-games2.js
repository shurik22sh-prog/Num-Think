'use strict';

/* ============ Shapes games 4-7: names and properties, perimeter and area, symmetry, boxes ============ */

/* ---- 4. who am I? ---- */
const GEO_TRIANGLES = {
  equal: [[[0, 3.464], [4, 3.464], [2, 0]], [[0, 5.196], [6, 5.196], [3, 0]]],
  two: [[[0, 5], [4, 5], [2, 0]], [[0, 0], [4, 0], [0, 4]], [[0, 3], [8, 3], [4, 0]]],
  none: [[[0, 0], [6, 1], [2, 5]], [[0, 0], [7, 0], [2, 4]], [[0, 0], [6, 0], [0, 3]]],
};
const GEO_ANGLES = {
  acute: [[[0, 4], [5, 4], [2, 0]], [[0, 5], [6, 4], [3, 0]], [[0, 5], [6, 5], [4, 0]]],
  right: [[[0, 0], [5, 0], [0, 3]], [[0, 2], [4, 0], [6, 4]], [[0, 0], [6, 0], [0, 6]]],
  obtuse: [[[0, 3], [8, 3], [2, 1]], [[0, 0], [3, 0], [7, 4]], [[0, 0], [7, 0], [9, 3]]],
};
const GEO_RIDDLES = [
  ['יש לי 4 צלעות שוות ו־4 זוויות ישרות.', 'ריבוע', ['מלבן', 'מעוין', 'טרפז']],
  ['4 זוויות ישרות, אבל לא כל הצלעות שלי שוות.', 'מלבן', ['ריבוע', 'מקבילית', 'דלתון']],
  ['4 צלעות שוות, אבל אין לי אף זווית ישרה.', 'מעוין', ['ריבוע', 'מלבן', 'טרפז']],
  ['יש לי זוג אחד בלבד של צלעות מקבילות.', 'טרפז', ['מקבילית', 'מעוין', 'מלבן']],
  ['שני זוגות של צלעות סמוכות שוות, אבל לא כל ארבע הצלעות שוות.', 'דלתון', ['מעוין', 'מקבילית', 'ריבוע']],
  ['הצלעות הנגדיות שלי מקבילות, אין לי זווית ישרה, ולא כל הצלעות שוות.', 'מקבילית', ['מעוין', 'מלבן', 'טרפז']],
  ['אני משולש. שתיים מהצלעות שלי שוות, ויש לי זווית ישרה.', 'ישר זווית ושווה שוקיים', ['ישר זווית ושונה צלעות', 'שווה צלעות', 'קהה זווית ושווה שוקיים']],
  ['אני משולש, ושלוש הזוויות שלי שוות זו לזו.', 'שווה צלעות', ['ישר זווית', 'קהה זווית', 'שונה צלעות']],
];
const GEO_CLAIMS = [
  ['כל ריבוע הוא מלבן.', true, 'למלבן יש 4 זוויות ישרות, וגם לריבוע. ריבוע הוא מלבן מיוחד.'],
  ['כל מלבן הוא ריבוע.', false, 'במלבן לא חייבות כל הצלעות להיות שוות.'],
  ['כל ריבוע הוא מעוין.', true, 'למעוין 4 צלעות שוות, וגם לריבוע.'],
  ['כל מעוין הוא ריבוע.', false, 'במעוין לא חייבות להיות זוויות ישרות.'],
  ['כל מלבן הוא מקבילית.', true, 'במלבן שני זוגות של צלעות מקבילות.'],
  ['כל מקבילית היא מלבן.', false, 'במקבילית לא חייבות להיות זוויות ישרות.'],
  ['כל משולש שווה צלעות הוא גם שווה שוקיים.', true, 'אם שלוש הצלעות שוות, אז בוודאי יש שתיים שוות.'],
  ['כל משולש שווה שוקיים הוא גם שווה צלעות.', false, 'ייתכן שרק שתי צלעות שוות.'],
  ['משולש ישר זווית יכול להיות שווה שוקיים.', true, 'למשל חצי ריבוע שנחתך לאורך האלכסון.'],
  ['משולש ישר זווית יכול להיות שווה צלעות.', false, 'בשווה צלעות כל הזוויות חדות.'],
  ['במשולש יכולות להיות שתי זוויות קהות.', false, 'שתי זוויות קהות ביחד כבר גדולות מדי למשולש.'],
  ['במשולש אין אלכסונים.', true, 'כל שני קדקודים במשולש הם שכנים.'],
  ['כל ריבוע הוא דלתון.', true, 'יש בו שני זוגות של צלעות סמוכות שוות.'],
  ['בטרפז יכולות להיות שתי זוויות ישרות.', true, 'טרפז ישר זווית: צלע אחת מאונכת לשתי המקבילות.'],
];

const geoNameOptions = (right, others, noteFor) => [{ html: right, ok: true }].concat(others.map(o => ({ html: o, ok: false, note: noteFor && noteFor(o) })));

registerGeoGame({
  key: 'who', icon: '🕵️', color: 'm5', title: 'מי אני?', subtitle: 'מרובעים, משולשים ותכונות',
  levels: ['שמות המרובעים', 'משולשים לפי צלעות', 'משולשים לפי זוויות', 'חידות תכונות', 'נכון או לא נכון'],
  make(level){
    if (level === 1){
      const type = pickOne(['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid', 'kite']);
      let pts;
      do { pts = geoNormalize(geoExample(type, Math.random() < 0.3 && (type === 'square' || type === 'rectangle'))); }
      while (geoWidth(pts) > 8 || geoHeight(pts) > 8 || geoQuadName(pts) !== type);
      pts = geoTurnGrid(pts, randInt(0, 7));
      const others = shuffle(Object.keys(GEO_FACTS).filter(t => t !== type)).slice(0, 3);
      const broader = others.map(t => GEO_NAMES[t]).filter((n, i) => geoQuadIs(pts, others[i]));
      return {
        id: 'name' + JSON.stringify(pts), type: 'choice', shape: type,
        prompt: 'מהו <b>השם המדויק ביותר</b> של הצורה?',
        view: geoFit(pts, { grid: true, marks: true }),
        options: geoNameOptions(GEO_NAMES[type], others.map(t => GEO_NAMES[t]), o => (broader.includes(o) ? 'גם זה נכון, אבל יש שם מדויק יותר.' : '')),
        hint: 'בדקו שלושה דברים: אילו צלעות שוות (לפי הסימנים), אילו מקבילות, והאם יש זוויות ישרות.',
        explain: 'זה ' + GEO_NAMES[type] + '. ' + GEO_FACTS[type],
      };
    }
    if (level === 2 || level === 3){
      const bySides = level === 2;
      const names = bySides ? { equal: 'שווה צלעות', two: 'שווה שוקיים', none: 'שונה צלעות' } : { acute: 'חד זווית', right: 'ישר זווית', obtuse: 'קהה זווית' };
      const source = bySides ? GEO_TRIANGLES : GEO_ANGLES;
      const kind = pickOne(Object.keys(names));
      const pts = geoTurnGrid(pickOne(source[kind]), randInt(0, 7));
      return {
        id: 'tri' + JSON.stringify(pts), type: 'choice', keepOrder: true, kind, bySides,
        prompt: bySides ? 'איזה משולש זה <b>לפי הצלעות</b>? (סימנים זהים = צלעות שוות)' : 'איזה משולש זה <b>לפי הזוויות</b>?',
        view: geoFit(pts, { grid: kind !== 'equal' && !bySides, marks: bySides }),
        options: Object.keys(names).map(k => ({ html: names[k], ok: k === kind, note: kind === 'equal' && k === 'two' ? 'גם זה נכון, אבל יש שם מדויק יותר: כאן שלוש הצלעות שוות.' : '' })),
        hint: bySides ? 'ספרו כמה צלעות מסומנות באותו סימן: שלוש, שתיים, או אף אחת.' : 'חפשו את הזווית הגדולה ביותר. האם היא קטנה מפינה של דף, שווה לה, או גדולה ממנה?',
        explain: 'זה משולש ' + names[kind] + '.',
      };
    }
    if (level === 4){
      const [text, right, others] = pickOne(GEO_RIDDLES);
      return {
        id: 'riddle' + text, type: 'choice', view: null,
        prompt: '<span class="geo-riddle">' + text + '</span><b>מי אני?</b>',
        options: geoNameOptions(right, others),
        hint: 'בדקו כל תשובה מול כל משפט בחידה. מספיק משפט אחד שלא מתאים כדי לפסול אותה.',
        explain: 'התשובה: ' + right + '.',
      };
    }
    const [text, truth, why] = pickOne(GEO_CLAIMS);
    return {
      id: 'claim' + text, type: 'choice', keepOrder: true, view: null,
      prompt: '<span class="geo-riddle">' + text + '</span>',
      options: geoYesNo(truth, '✔ נכון', '✖ לא נכון'),
      hint: 'נסו לדמיין דוגמה שמפריכה את המשפט.',
      explain: why,
    };
  },
});

/* ---- 5. perimeter and area ---- */
const geoArea = pts => Math.abs(geoSides(pts).reduce((s, [a, b]) => s + a[0] * b[1] - b[0] * a[1], 0)) / 2;
const geoPerimeter = pts => geoSides(pts).reduce((s, [a, b]) => s + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
const geoRect = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
const CM = 'ס״מ', CM2 = 'סמ״ר';

function geoStepShape(){
  const a = randInt(2, 3), b = randInt(2, 3), c = a + randInt(2, 4), d = b + randInt(2, 3);
  if (Math.random() < 0.5) return [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]];
  const g = randInt(1, 3), w = 2 * a + g;
  return [[0, 0], [a, 0], [a, b], [a + g, b], [a + g, 0], [w, 0], [w, d], [0, d]];
}

// a drawing that is not to scale, with the lengths written beside the sides
function geoLabelled(w, h, bottom, side){
  const k = Math.min(8 / w, 5 / h), x = Math.max(3, w * k), y = Math.max(2, h * k);
  return { w: x + 2.4, h: y + 0.8, polys: [{ pts: geoRect(x, y) }], texts: [{ p: [x / 2, y + 0.6], text: bottom }, { p: [x + 1.35, y / 2], text: side }] };
}

registerGeoGame({
  key: 'measure', icon: '📏', color: 'm6', title: 'היקף ושטח', subtitle: 'סופרים, מחשבים ובונים',
  levels: ['היקף על משבצות', 'שטח על משבצות', 'חישוב לפי מידות', 'מוצאים צלע חסרה', 'בונים מלבן'],
  make(level){
    const number = (id, prompt, view, answer, unit, hint, explain, extra) => Object.assign({ id, type: 'number', prompt, view, answer, unit, hint, explain }, extra || {});
    const ltr = s => '<span dir="ltr">' + s + '</span>';
    const around = 'היקף הוא אורך כל הדרך סביב הצורה. עברו צלע צלע וחברו את כל האורכים.';
    if (level === 1){
      const w = randInt(3, 8), h = randInt(2, 6), p = 2 * (w + h);
      return number('p' + w + 'x' + h, 'כל משבצת היא 1 ס״מ. מה <b>ההיקף</b> של המלבן?', geoFit(geoRect(w, h), { grid: true }), p, CM, around,
        ltr(w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + p), { kind: 'perimeter' });
    }
    if (level === 2){
      const pts = geoTurnGrid(geoStepShape(), randInt(0, 7)), area = geoArea(pts);
      return number('a' + JSON.stringify(pts), 'כל משבצת היא 1 סמ״ר. מה <b>השטח</b> של הצורה?', geoFit(pts, { grid: true }), area, CM2,
        'שטח הוא מספר המשבצות שבתוך הצורה. אפשר לחלק את הצורה למלבנים ולחבר.', 'בתוך הצורה יש ' + area + ' משבצות.', { kind: 'area' });
    }
    if (level === 3){
      const w = randInt(8, 25), h = randInt(3, 12), area = Math.random() < 0.5;
      return number('c' + area + w + 'x' + h, 'מה <b>' + (area ? 'השטח' : 'ההיקף') + '</b> של המלבן?',
        geoLabelled(w, h, w + ' ' + CM, h + ' ' + CM), area ? w * h : 2 * (w + h), area ? CM2 : CM,
        area ? 'שטח מלבן: אורך כפול רוחב.' : around,
        area ? ltr(w + ' × ' + h + ' = ' + w * h) : ltr('2 × (' + w + ' + ' + h + ') = ' + 2 * (w + h)), { kind: area ? 'area' : 'perimeter', w, h });
    }
    if (level === 4){
      const w = randInt(6, 15), h = randInt(3, 9), byArea = Math.random() < 0.5, total = byArea ? w * h : 2 * (w + h);
      return number('m' + byArea + w + 'x' + h,
        (byArea ? 'שטח המלבן ' + total + ' ' + CM2 : 'היקף המלבן ' + total + ' ' + CM) + '. מה אורך <b>הצלע החסרה</b>?',
        geoLabelled(w, h, w + ' ' + CM, '?'), h, CM,
        byArea ? 'איזה מספר כפול ' + w + ' נותן ' + total + '?' : 'בהיקף יש פעמיים כל צלע. התחילו מחצי ההיקף.',
        byArea ? ltr(total + ' : ' + w + ' = ' + h) : ltr(total + ' : 2 − ' + w + ' = ' + h), { kind: 'missing', w, total, byArea });
    }
    const biggest = Math.random() < 0.4;
    const s = randInt(3, 6), w = biggest ? s : randInt(2, 9), h = biggest ? s : randInt(1, 7);
    const p = 2 * (w + h), a = w * h;
    const size = points => [Math.abs(points[0][0] - points[1][0]), Math.abs(points[0][1] - points[1][1])];
    const corners = ([[x1, y1], [x2, y2]]) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
    return {
      id: 'b' + biggest + p + '-' + a, type: 'points', given: [], need: 2, p, a, biggest, solution: [[0, 0], [w, h]],
      prompt: (biggest
        ? 'בנו מלבן שההיקף שלו ' + p + ' ' + CM + ' <b>והשטח שלו הגדול ביותר</b>.'
        : 'בנו מלבן <b>שהיקפו ' + p + ' ' + CM + ' ושטחו ' + a + ' ' + CM2 + '</b>.') + ' לחצו על שתי פינות נגדיות.',
      view: { w: GEO_W, h: GEO_H, grid: true },
      order: points => (points.length === 2 ? corners(points) : points),
      check(points){
        const [x, y] = size(points), per = 2 * (x + y), ar = x * y;
        if (!x || !y) return 'שתי הפינות על אותו קו, ולכן לא נוצר מלבן.';
        if (per === p && ar === a) return '';
        return 'בניתם ' + x + ' על ' + y + ': היקף ' + per + ', שטח ' + ar + '. ' + (per !== p ? 'ההיקף עוד לא מתאים.' : biggest ? 'ההיקף נכון, אבל אפשר שטח גדול יותר.' : 'ההיקף נכון, אבל השטח עוד לא.');
      },
      hint: 'שתי צלעות סמוכות ביחד הן חצי מההיקף: ' + p / 2 + '.',
      explain: (biggest ? 'מכל המלבנים עם היקף ' + p + ', לריבוע השטח הגדול ביותר: ' : 'המלבן המתאים: ') + ltr(w + ' × ' + h) + '.',
      solved: { polys: [{ pts: corners([[0, 0], [w, h]]), cls: 'solution' }] },
    };
  },
});

/* ---- 6. symmetry ---- */
const GEO_FIGURES = [
  [[0, 0], [6, 0], [6, 3], [0, 3]],
  [[0, 0], [4, 0], [4, 4], [0, 4]],
  [[3, 0], [6, 2], [3, 4], [0, 2]],
  [[2, 0], [7, 0], [5, 4], [0, 4]],
  [[2, 0], [5, 0], [7, 4], [0, 4]],
  [[2, 0], [4, 2], [2, 6], [0, 2]],
  [[0, 5], [4, 5], [2, 0]],
  [[0, 0], [6, 1], [2, 5]],
  [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]],
  [[0, 0], [4, 0], [4, 4], [6, 4], [6, 6], [2, 6], [2, 2], [0, 2]],
  [[0, 0], [3, 0], [6, 4], [0, 4]],
  [[0, 2], [3, 2], [3, 0], [7, 3], [3, 6], [3, 4], [0, 4]],
  geoRegular(3, 3), geoRegular(5, 3), geoRegular(6, 3),
];

// a long line through a and b, for drawing an axis
function geoLongLine(a, b, reach){
  const d = geoSub(b, a), l = Math.hypot(d[0], d[1]), u = [d[0] / l * reach, d[1] / l * reach];
  return { a: [a[0] - u[0], a[1] - u[1]], b: [a[0] + u[0], a[1] + u[1]] };
}
const geoAxisLines = pts => geoAxes(pts).map(([a, b]) => Object.assign(geoLongLine(a, b, 4.2), { cls: 'axis' }));

// a few joined squares on one side of the mirror line
function geoBlob(count, allowed){
  const cells = [pickOne(allowed)];
  while (cells.length < count){
    const near = allowed.filter(([x, y]) => !cells.some(c => c[0] === x && c[1] === y) && cells.some(c => Math.abs(c[0] - x) + Math.abs(c[1] - y) === 1));
    cells.push(pickOne(near));
  }
  return cells;
}

function geoMirrorRound(axis){
  const w = axis === 'diagonal' ? 7 : 8, h = axis === 'diagonal' ? 7 : axis === 'horizontal' ? 8 : 6, allowed = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++){
    if (axis === 'vertical' ? x < w / 2 : axis === 'horizontal' ? y < h / 2 && x < 7 : x > y) allowed.push([x, y]);
  }
  const cells = geoBlob(axis === 'vertical' ? randInt(4, 5) : randInt(6, 8), allowed);
  const mirror = ([x, y]) => (axis === 'vertical' ? [w - 1 - x, y] : axis === 'horizontal' ? [x, h - 1 - y] : [y, x]);
  const answer = cells.map(c => mirror(c).join(','));
  const line = axis === 'vertical' ? [[w / 2, -0.4], [w / 2, h + 0.4]] : axis === 'horizontal' ? [[-0.4, h / 2], [w + 0.4, h / 2]] : [[-0.4, -0.4], [w + 0.4, h + 0.4]];
  return {
    id: 'mirror' + axis + JSON.stringify(cells), type: 'cells', answer, cellsGiven: cells, axis,
    prompt: 'צבעו את <b>תמונת המראה</b> מעבר לקו האדום: לחצו על המשבצות ואז "בדוק".',
    view: { w, h, grid: true, cells: cells.map(([x, y]) => ({ x, y, cls: 'given' })), segs: [{ a: line[0], b: line[1], cls: 'axis' }] },
    hint: 'כל משבצת ותמונת המראה שלה נמצאות באותו מרחק מהקו, משני צדדיו. התחילו מהמשבצות שצמודות לקו.',
    explain: 'כשמקפלים לאורך הקו, שני הצדדים מכסים זה את זה בדיוק.',
    solved: { cells: cells.map(mirror).map(([x, y]) => ({ x, y, cls: 'solution' })) },
  };
}

registerGeoGame({
  key: 'symmetry', icon: '🦋', color: 'g-green', title: 'סימטריה', subtitle: 'קווי סימטריה, מראה וסיבוב',
  levels: ['ציר סימטריה או לא?', 'כמה צירים?', 'תמונת מראה', 'מראה מאתגרת', 'שיקופית או סיבובית?'],
  make(level){
    if (level === 3) return geoMirrorRound('vertical');
    if (level === 4) return geoMirrorRound(pickOne(['horizontal', 'diagonal']));
    const pts = geoTurnGrid(pickOne(GEO_FIGURES), randInt(0, 7)), axes = geoAxes(pts);
    const view = geoFit(pts);
    if (level === 1){
      const c = geoCentre(pts), W = view.w, H = view.h;
      const tempting = [[[W / 2, 0], [W / 2, H]], [[0, H / 2], [W, H / 2]]]
        .concat(geoDiagonals(pts.length).map(([i, j]) => [pts[i], pts[j]]))
        .filter(([a, b]) => !geoIsAxis(pts, a, b));
      const truth = axes.length > 0 && (Math.random() < 0.5 || !tempting.length);
      const [a, b] = truth ? pickOne(axes) : tempting.length ? pickOne(tempting) : [c, [c[0] + 1, c[1] + 0.4]];
      return {
        id: 'axis' + JSON.stringify([pts, a, b]), type: 'choice', keepOrder: true, truth, line: [a, b],
        prompt: 'האם הקו המקווקו הוא <b>ציר סימטריה</b>?',
        view: Object.assign(view, { segs: [Object.assign(geoLongLine(a, b, Math.max(W, H) * 0.8), { cls: 'dashed' })] }),
        options: geoYesNo(truth),
        hint: 'דמיינו שמקפלים את הדף לאורך הקו. האם שני החלקים מכסים זה את זה בדיוק?',
        explain: truth ? 'כן: בקיפול לאורך הקו שני החלקים מכסים זה את זה.' : 'לא: בקיפול לאורך הקו שני החלקים לא מתאימים זה לזה.',
        solved: { segs: geoAxisLines(pts) },
      };
    }
    if (level === 2){
      return {
        id: 'many' + JSON.stringify(pts), type: 'choice', keepOrder: true, count: axes.length,
        prompt: '<b>כמה צירי סימטריה</b> יש לצורה?',
        view,
        options: [0, 1, 2, 3, 4, 5, 6].map(n => ({ html: String(n), ok: n === axes.length })),
        hint: 'בדקו קווים עומדים, שוכבים ואלכסוניים, וגם קווים שעוברים דרך קדקודים.',
        explain: 'יש ' + axes.length + ' צירי סימטריה.',
        solved: { segs: geoAxisLines(pts) },
      };
    }
    const mirror = axes.length > 0, turn = geoTurnOrder(pts) > 1;
    const kind = mirror && turn ? 'both' : mirror ? 'mirror' : turn ? 'turn' : 'none';
    const names = { mirror: 'רק שיקופית', turn: 'רק סיבובית', both: 'גם וגם', none: 'אף אחת' };
    return {
      id: 'kind' + JSON.stringify(pts), type: 'choice', keepOrder: true, kind,
      prompt: 'איזו <b>סימטריה</b> יש לצורה?',
      view,
      options: Object.keys(names).map(k => ({ html: names[k], ok: k === kind })),
      hint: 'שיקופית: יש קו קיפול. סיבובית: מסובבים פחות מסיבוב שלם, והצורה נראית בדיוק כמו קודם.',
      explain: (mirror ? 'יש ' + axes.length + ' צירי סימטריה. ' : 'אין ציר סימטריה. ') + (turn ? 'בסיבוב של ' + 360 / geoTurnOrder(pts) + '° הצורה חוזרת על עצמה.' : 'רק סיבוב שלם מחזיר אותה למקומה.'),
      solved: { segs: geoAxisLines(pts), dots: turn ? [{ p: geoCentre(pts), cls: 'picked' }] : [] },
    };
  },
});

/* ---- 7. boxes ---- */
// corners 0-3: front (top left, top right, bottom right, bottom left); 4-7: the same at the back
function geoBox(a, b, c){
  const dx = 0.5 * c, dy = 0.4 * c;
  const front = [[0, dy], [a, dy], [a, dy + b], [0, dy + b]];
  const v = front.concat(front.map(([x, y]) => [x + dx, y - dy]));
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [1, 2, 6, 5], [0, 3, 7, 4]];
  const view = { w: a + dx, h: b + dy, polys: [], segs: edges.map(([i, j]) => ({ a: v[i], b: v[j], cls: i === 7 || j === 7 ? 'edge hidden-edge' : 'edge' })) };
  return { v, edges, faces, view };
}
const geoCellsView = (cells, cls, texts) => ({
  w: Math.max(...cells.map(c => c[0])) + 1, h: Math.max(...cells.map(c => c[1])) + 1,
  cells: cells.map(([x, y]) => ({ x, y, cls })), texts,
});

let GEO_NET_CACHE = null;
function geoNets(){
  if (!GEO_NET_CACHE){
    const all = geoHexominoes();
    GEO_NET_CACHE = { yes: all.filter(geoIsCubeNet), no: all.filter(c => !geoIsCubeNet(c)) };
  }
  return GEO_NET_CACHE;
}

registerGeoGame({
  key: 'box', icon: '📦', color: 'm7', title: 'תיבות', subtitle: 'פאות, פריסות, שטח ונפח',
  levels: ['פאה, מקצוע, קדקוד', 'פריסה של קובייה?', 'פאות נגדיות', 'שטח הפנים', 'נפח ואלכסונים'],
  make(level){
    if (level === 1){
      const [a, b, c] = [randInt(3, 6), randInt(2, 4), randInt(2, 4)], box = geoBox(a, b, c);
      const what = pickOne(['face', 'edge', 'vertex']);
      const names = { face: 'פאה', edge: 'מקצוע', vertex: 'קדקוד' }, counts = { face: 6, edge: 12, vertex: 8 };
      if (Math.random() < 0.5){
        const plural = { face: 'פאות', edge: 'מקצועות', vertex: 'קדקודים' };
        return {
          id: 'count' + what, type: 'choice', keepOrder: true, what, ask: 'count',
          prompt: '<b>כמה ' + plural[what] + '</b> יש לתיבה?',
          view: box.view,
          options: [4, 6, 8, 12].map(n => ({ html: String(n), ok: n === counts[what] })),
          hint: 'אל תשכחו את החלקים שמאחור (הקווים המקווקווים).',
          explain: 'לתיבה 6 פאות, 12 מקצועות ו־8 קדקודים.',
        };
      }
      const view = box.view;
      if (what === 'face'){ const f = pickOne([box.faces[0], box.faces[2], box.faces[4]]); view.polys = [{ pts: f.map(i => box.v[i]), cls: 'red' }]; }
      if (what === 'edge'){ const e = pickOne(box.edges); view.segs = view.segs.concat([{ a: box.v[e[0]], b: box.v[e[1]], cls: 'marked' }]); }
      if (what === 'vertex') view.dots = [{ p: pickOne(box.v), cls: 'red', r: 10 }];
      return {
        id: 'part' + what + JSON.stringify(view), type: 'choice', keepOrder: true, what, ask: 'name',
        prompt: 'איך קוראים לחלק <b>המסומן באדום</b>?',
        view,
        options: Object.keys(names).map(k => ({ html: names[k], ok: k === what })),
        hint: 'פאה היא משטח, מקצוע הוא קו שבו נפגשות שתי פאות, וקדקוד הוא פינה.',
        explain: 'זה ' + names[what] + '.',
      };
    }
    if (level === 2){
      const nets = geoNets(), truth = Math.random() < 0.5;
      const cells = geoTurnGrid(pickOne(truth ? nets.yes : nets.no), randInt(0, 7));
      return {
        id: 'net' + JSON.stringify(cells), type: 'choice', keepOrder: true, truth, net: cells,
        prompt: 'אפשר <b>לקפל מזה קובייה</b>?',
        view: geoCellsView(cells, 'face'),
        options: geoYesNo(truth, '✔ כן, קובייה', '✖ לא'),
        hint: 'בחרו ריבוע אחד שיהיה הרצפה, וקפלו את שאר הריבועים בדמיון. האם שניים נופלים על אותו מקום?',
        explain: truth ? 'כן: כל ריבוע הופך לפאה אחרת של הקובייה.' : 'לא: בקיפול שני ריבועים נופלים על אותה פאה, ופאה אחרת נשארת פתוחה.',
      };
    }
    if (level === 3){
      const cells = geoTurnGrid(pickOne(geoNets().yes), randInt(0, 7)), normals = geoFold(cells);
      const letters = shuffle(['א', 'ב', 'ג', 'ד', 'ה', 'ו']), ask = randInt(0, 5);
      const other = normals.findIndex(n => n.every((x, i) => x === -normals[ask][i]));
      const wrongs = shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== ask && i !== other)).slice(0, 3);
      return {
        id: 'opp' + JSON.stringify([cells, ask]), type: 'choice', net: cells, asked: ask, other,
        prompt: 'אם מקפלים לקובייה, איזו פאה תהיה <b>מול</b> הפאה <b>' + letters[ask] + '</b>?',
        view: geoCellsView(cells, 'face', cells.map(([x, y], i) => ({ p: [x + 0.5, y + 0.5], text: letters[i] }))),
        options: [{ html: letters[other], ok: true }].concat(wrongs.map(i => ({ html: letters[i], ok: false }))),
        hint: 'פאות נגדיות אף פעם לא נוגעות זו בזו. בשורה ישרה של שלושה ריבועים, הראשון והשלישי נמצאים זה מול זה.',
        explain: 'מול ' + letters[ask] + ' נמצאת ' + letters[other] + '.',
      };
    }
    const [a, b, c] = [randInt(3, 8), randInt(2, 6), randInt(2, 6)], box = geoBox(a > 6 ? 6 : a, Math.min(b, 4), Math.min(c, 4));
    const labelled = () => Object.assign(box.view, {
      h: box.view.h + 0.7,
      w: box.view.w + 1.8,
      texts: [
        { p: [box.v[3][0] + (box.v[2][0] - box.v[3][0]) / 2, box.v[3][1] + 0.6], text: a + ' ' + CM },
        { p: [box.v[3][0] + 1, (box.v[0][1] + box.v[3][1]) / 2], text: b + ' ' + CM },
        { p: [(box.v[2][0] + box.v[6][0]) / 2 + 1.25, (box.v[2][1] + box.v[6][1]) / 2 + 0.35], text: c + ' ' + CM },
      ],
    });
    if (level === 4){
      const area = 2 * (a * b + a * c + b * c);
      return {
        id: 'surf' + [a, b, c], type: 'number', size: [a, b, c],
        prompt: 'מה <b>שטח הפנים</b> של התיבה? (השטח של כל 6 הפאות ביחד)',
        view: labelled(), answer: area, unit: CM2,
        hint: 'יש שלושה זוגות של פאות זהות. חשבו פאה אחת מכל זוג, חברו, והכפילו ב־2.',
        explain: '<span dir="ltr">2 × (' + a * b + ' + ' + a * c + ' + ' + b * c + ') = ' + area + '</span>',
      };
    }
    if (Math.random() < 0.6){
      return {
        id: 'vol' + [a, b, c], type: 'number', size: [a, b, c],
        prompt: 'כמה קוביות של 1 ס״מ ממלאות את התיבה? (<b>הנפח</b>)',
        view: labelled(), answer: a * b * c, unit: 'סמ״ק',
        hint: 'כמה קוביות יש בשכבה אחת, על הרצפה? וכמה שכבות יש?',
        explain: 'בשכבה אחת ' + a * c + ' קוביות, ויש ' + b + ' שכבות: <span dir="ltr">' + a * c + ' × ' + b + ' = ' + a * b * c + '</span>',
      };
    }
    const kind = pickOne(['face', 'space', 'edge']), v = box.v;
    const line = kind === 'face' ? pickOne([[0, 2], [1, 3], [0, 5], [1, 6]]) : kind === 'space' ? pickOne([[0, 6], [1, 7], [2, 4], [3, 5]]) : pickOne(box.edges);
    const names = { face: 'אלכסון של פאה', space: 'אלכסון של התיבה', edge: 'מקצוע' };
    box.view.segs = box.view.segs.concat([{ a: v[line[0]], b: v[line[1]], cls: 'marked' }]);
    box.view.dots = [{ p: v[line[0]], cls: 'red' }, { p: v[line[1]], cls: 'red' }];
    return {
      id: 'diag' + kind + JSON.stringify([line, a, b, c]), type: 'choice', keepOrder: true, kind, line,
      prompt: 'מהו <b>הקו האדום</b>?',
      view: box.view,
      options: Object.keys(names).map(k => ({ html: names[k], ok: k === kind })),
      hint: 'בדקו אם שני הקצוות נמצאים על אותה פאה. אם לא, הקו עובר דרך תוך התיבה.',
      explain: 'זה ' + names[kind] + (kind === 'space' ? ': הוא עובר בתוך התיבה, והוא הקטע הארוך ביותר בה.' : '.'),
    };
  },
});
