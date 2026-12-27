'use strict';

/* ============ Number line: the games (grade 7, signed numbers) ============ */

const nlBig = a => nlN(a, 'dec', 'nl-big');
const nlInt = n => nlN(nlNum(n));
const nlDistinct = (make, n, key) => { const out = [], seen = new Set(); for (let i = 0; i < 500 && out.length < n; i++){ const v = make(); if (!seen.has(key(v))){ seen.add(key(v)); out.push(v); } } return out; };
const nlNonZero = (lo, hi) => { let v = 0; while (!v) v = randInt(lo, hi); return v; };
const nlSide = k => (k > 0 ? 'ימינה מ-0' : 'שמאלה מ-0');
const nlSteps = n => (n === 1 ? 'צעד אחד' : n + ' צעדים');
const nlUnitValue = spec => nlNum((spec.mult || 1) * (spec.step || 1), spec.den);
const nlAt = (spec, k) => nlNum(k * (spec.mult || 1), spec.den);
const nlSpec = o => Object.assign({ den: 1, mult: 1, step: 1 }, o);
const nlEvery = (spec, every) => Object.assign(spec, { label: k => (k % every === 0 ? nlText(nlAt(spec, k)) : '') });
const nlOnly = (spec, list) => Object.assign(spec, { label: k => (list.includes(k) ? nlText(nlAt(spec, k)) : '') });

// a narrow screen has no room for a number under every tick of -10..10: every second one is written
const nlDense = () => (nlAxisWidth({}) < 600 ? 2 : 1);

/* ---- 1. the explorer: point at a number and see its opposite and its distance from 0 ---- */
const NL_EXPLORE = nlSpec({ min: -10, max: 10 });
function nlExploreView(k){
  const opposite = -k;
  const spec = Object.assign({}, nlWalkAxis(), {
    marks: (k ? [{ k: opposite, kind: 'ghost', text: nlText(nlNum(opposite)) }] : []).concat([{ k, kind: 'chosen', text: nlText(nlNum(k)) }]),
    brace: k ? { from: 0, to: k, text: String(Math.abs(k)) } : null
  });
  const fact = (title, value) => '<div class="nl-fact"><div class="nl-fact-label">' + title + '</div><div class="nl-fact-value">' + value + '</div></div>';
  const facts = fact('איפה המספר?', k ? nlSteps(Math.abs(k)) + ' ' + nlSide(k) : 'בנקודת ההתחלה (הראשית)') +
    fact('המספר הנגדי', nlInt(opposite)) +
    fact('ערך מוחלט (מרחק מ-0)', nlMath('|' + nlText(nlNum(k)) + '| = ' + Math.abs(k))) +
    fact('שלילי או חיובי?', k > 0 ? 'חיובי' : k < 0 ? 'שלילי' : 'אפס: לא חיובי ולא שלילי');
  return { spec, facts };
}
registerNlGame({
  key: 'explore', kind: 'custom', icon: '📖', title: 'הכירו את ציר המספרים', subtitle: 'חיוביים, שליליים, נגדיים ומרחק מ-0',
  build(section, game){
    section.innerHTML = nlTopbar(game) +
      '<ul class="nl-tips">' +
        '<li>0 הוא <b>הראשית</b>. מימין לו המספרים <b class="nl-pos-word">החיוביים</b>, משמאלו <b class="nl-neg-word">השליליים</b>.</li>' +
        '<li>ככל שמספר נמצא <b>יותר ימינה</b> — הוא <b>גדול יותר</b>. לכן ' + nlMath(NL_MINUS + '2 &gt; ' + NL_MINUS + '7') + '.</li>' +
        '<li>מספרים <b>נגדיים</b> נמצאים באותו מרחק מ-0, משני הצדדים.</li>' +
      '</ul>' +
      '<div class="nl-prompt">לחצו או גררו על הציר, וראו מה קורה:</div>' +
      '<div class="nl-stage nl-stage-pick" id="nl-explore-stage"></div>' +
      '<div class="nl-facts" id="nl-explore-facts"></div>';
  },
  init(){
    const stage = document.getElementById('nl-explore-stage'), facts = document.getElementById('nl-explore-facts');
    const show = k => { const v = nlExploreView(k); stage.innerHTML = nlAxisSvg(v.spec); facts.innerHTML = v.facts; };
    let dragging = false;
    const pick = e => {
      const box = stage.querySelector('svg').getBoundingClientRect();
      show(nlSnap(NL_EXPLORE, (e.clientX - box.left) / box.width * nlAxisWidth(NL_EXPLORE)));
    };
    stage.onpointerdown = e => { dragging = true; pick(e); e.preventDefault(); };
    stage.onpointermove = e => { if (dragging) pick(e); };
    stage.onpointerup = stage.onpointerleave = stage.onpointercancel = () => { dragging = false; };
    show(-3);
  }
});

/* ---- the axes of "place" and "read": each level asks for more ---- */
// 1 whole numbers, only 0 and 1 written (count the steps)   2 -10..10, every fifth number written
// 3 every tick is 2, 5 or 10                                4 halves and quarters
// 5 tenths (decimals)                                       6 thirds and fifths
function nlLevelAxis(tier){
  let spec, pool = [];
  if (tier === 1) spec = nlOnly(nlSpec({ min: -6, max: 6 }), [0, 1]);
  else if (tier === 2) spec = nlEvery(nlSpec({ min: -10, max: 10 }), 5);
  else if (tier === 3) spec = nlOnly(nlSpec({ min: -6, max: 6, mult: pickOne([2, 5, 10]) }), [0, 1]);
  else if (tier === 4){ const den = pickOne([2, 4]); spec = nlEvery(nlSpec({ min: -3 * den, max: 3 * den, den }), den); }
  else if (tier === 5){ const start = pickOne([-20, -10]); spec = nlEvery(nlSpec({ min: start, max: start + 30, den: 10 }), 10); }
  else { const den = pickOne([3, 5]); spec = nlEvery(nlSpec({ min: -2 * den, max: 2 * den, den }), den); }
  for (let k = spec.min; k <= spec.max; k++) if (spec.label(k) === '') pool.push(k);
  return { spec, target: pickOne(pool), style: tier === 6 ? 'frac' : 'dec' };
}
function nlScaleRule(tier){
  return ['בציר מסומנים רק 0 ו-1. ספרו צעדים: ימינה למספרים חיוביים, שמאלה לשליליים.',
    'כל שנת היא 1. המספרים הכתובים עוזרים: ספרו מהמספר הקרוב.',
    '<b>שימו לב:</b> כאן כל שנת שווה יותר מ-1. בדקו כמה שווה שנת אחת לפני שסופרים.',
    'בין שני מספרים שלמים יש כמה חלקים שווים: חצאים או רבעים.',
    'בין שני מספרים שלמים יש 10 חלקים שווים: עשיריות.',
    'בין שני מספרים שלמים יש 3 או 5 חלקים שווים: שלישים או חמישיות.'][tier - 1];
}

/* ---- 2. put the number on the line ---- */
registerNlGame({
  key: 'place', icon: '📍', title: 'שימו את המספר על הציר', subtitle: 'מצאו את המקום הנכון',
  rule: nlScaleRule,
  makeQuestion(tier){
    const { spec, target, style } = nlLevelAxis(tier);
    const value = nlAt(spec, target);
    const good = { k: target, kind: 'good', text: nlText(value, style) };
    return {
      id: 'place-' + tier + '-' + nlKey(value), type: 'place', target,
      prompt: 'שימו על הציר את המספר ' + nlN(value, style, 'nl-big'),
      axis: spec, after: Object.assign({}, spec, { marks: [good] }),
      explain: 'נכון! ' + nlN(value, style) + ' נמצא ' + nlSide(value.n) + (spec.mult > 1 ? ' (כל שנת כאן היא ' + spec.mult + ')' : '') + '.',
      say: k => {
        const mine = nlAt(spec, k);
        const lead = 'סימנתם את ' + nlN(mine, style) + '. ';
        if (nlCompare(mine, nlOpposite(value)) === 0) return lead + 'זה המספר הנגדי: ' + (value.n < 0 ? 'מספר שלילי נמצא משמאל ל-0.' : 'מספר חיובי נמצא מימין ל-0.');
        return lead + nlN(value, style) + (nlCompare(value, mine) < 0 ? ' קטן יותר, לכן הוא שמאלה יותר.' : ' גדול יותר, לכן הוא ימינה יותר.');
      }
    };
  }
});

/* ---- 3. order the numbers ---- */
function nlOrderItems(tier){
  const plain = a => ({ num: a, html: nlN(a) });
  const ints = (count, range, negatives) => {
    const neg = nlDistinct(() => nlNum(-randInt(1, range)), negatives, nlKey);
    const used = new Set(neg.map(nlKey));
    const rest = nlDistinct(() => nlNum(randInt(-range, range)), count + negatives, nlKey).filter(a => !used.has(nlKey(a))).slice(0, count - negatives);
    return neg.concat(rest).map(plain);
  };
  if (tier === 1) return ints(4, 8, 2);
  if (tier === 2) return ints(5, 12, 3);
  if (tier === 3) return ints(6, 20, 3);
  if (tier === 4 || tier === 5){
    const dens = tier === 4 ? [2, 10, 10] : [2, 4, 10];
    const make = () => { const d = pickOne(dens); return nlNum(randInt(-2 * d, 2 * d), d); };
    for (;;){
      const set = nlDistinct(make, 5, nlKey);
      if (set.filter(a => a.n < 0).length >= 3 && set.some(a => a.d > 1)){
        return set.map(a => ({ num: a, html: nlN(a, tier === 5 && a.d === 4 ? 'frac' : 'dec') }));
      }
    }
  }
  // 6: expressions with opposites and absolute values
  const forms = [
    v => ({ num: nlNum(v), html: nlInt(v) }),
    v => ({ num: nlNum(Math.abs(v)), html: nlMath('|' + nlText(nlNum(v)) + '|') }),
    v => ({ num: nlNum(-v), html: nlMath(NL_MINUS + '(' + nlText(nlNum(v)) + ')') }),
    v => ({ num: nlNum(-Math.abs(v)), html: nlMath(NL_MINUS + '|' + nlText(nlNum(v)) + '|') })
  ];
  let which = 0;
  return nlDistinct(() => forms[which++ % forms.length](nlNonZero(-9, 9)), 5, i => nlKey(i.num));
}
// the answer shown on a line: whole numbers written, each of the numbers marked (names alternate in height)
function nlPointsAxis(nums, styles){
  const den = nums.reduce((l, a) => l * a.d / nlGcd(l, a.d), 1);
  const lo = Math.floor(Math.min(0, ...nums.map(nlValue))), hi = Math.ceil(Math.max(0, ...nums.map(nlValue)));
  const spec = nlSpec({ min: (lo - 1) * den, max: (hi + 1) * den, den, step: den });
  const units = spec.max - spec.min, whole = units / den;
  nlEvery(spec, den * (whole > 24 ? 5 : whole > 12 ? 2 : 1));
  spec.min = Math.floor(spec.min / den) * den;
  spec.marks = nums.slice().sort(nlCompare).map((a, i) => ({ k: a.n * den / a.d, kind: 'good', text: nlText(a, styles), lift: i % 2 ? 20 : 0 }));
  return spec;
}
registerNlGame({
  key: 'order', icon: '📶', title: 'סדרו את המספרים', subtitle: 'מהקטן לגדול ומהגדול לקטן',
  rule: tier => 'לחצו על המספרים <b>לפי הסדר</b>. הם יסתדרו במשבצות משמאל לימין. על הציר: ככל שמספר שמאלה יותר — הוא קטן יותר.' +
    (tier >= 6 ? ' קודם חשבו כמה שווה כל ביטוי.' : ''),
  makeQuestion(tier){
    const items = nlOrderItems(tier);
    const descending = tier >= 3 && Math.random() < 0.4;
    const sorted = items.slice().sort((a, b) => nlCompare(a.num, b.num) * (descending ? -1 : 1));
    return {
      id: 'order-' + tier + '-' + items.map(i => nlKey(i.num)).join(','), type: 'order', items, descending,
      prompt: 'סדרו <b>' + (descending ? 'מהגדול לקטן' : 'מהקטן לגדול') + '</b> ' + nlMath(descending ? '&gt;' : '&lt;', 'nl-sign-hint'),
      after: nlPointsAxis(items.map(i => i.num)),
      explain: 'כל הכבוד! ' + nlMath(sorted.map(i => nlText(i.num)).join(descending ? ' &gt; ' : ' &lt; '))
    };
  }
});

/* ---- 4. which number is marked? ---- */
registerNlGame({
  key: 'read', icon: '🔎', title: 'איזה מספר מסומן?', subtitle: 'קראו את המספר מהציר',
  rule: nlScaleRule,
  makeQuestion(tier){
    const { spec, target, style } = nlLevelAxis(tier);
    const value = nlAt(spec, target);
    // the usual mistakes: the wrong side of 0, one tick off, counting ticks as ones
    const wrong = [nlOpposite(value), nlAt(spec, target + 1), nlAt(spec, target - 1), nlNum(target), nlAt(spec, -target + 1), nlAt(spec, target + 2)];
    const options = [value];
    for (const w of wrong) if (options.length < 4 && !options.some(o => nlCompare(o, w) === 0)) options.push(w);
    return {
      id: 'read-' + tier + '-' + nlKey(value), type: 'choice',
      prompt: 'איזה מספר מסומן בציר?',
      axis: Object.assign({}, spec, { marks: [{ k: target, kind: 'target', text: '?' }] }),
      after: Object.assign({}, spec, { marks: [{ k: target, kind: 'good', text: nlText(value, style) }] }),
      options: options.map((v, i) => ({ html: nlN(v, style), correct: i === 0, key: nlKey(v) })),
      explain: 'נכון! המספר המסומן הוא ' + nlN(value, style) + '. שנת אחת כאן שווה ' + nlN(nlUnitValue(spec), style) + '.'
    };
  }
});

/* ---- 5. which is bigger? ---- */
function nlComparePair(tier){
  const plain = a => ({ num: a, html: nlN(a) });
  if (tier === 1){ const a = randInt(-10, 10); let b = randInt(-10, 10); while (b === a) b = randInt(-10, 10); return [plain(nlNum(a)), plain(nlNum(b))]; }
  if (tier === 2){ const a = -randInt(1, 30); let b = -randInt(1, 30); while (b === a) b = -randInt(1, 30); return [plain(nlNum(a)), plain(nlNum(b))]; }
  if (tier === 3){ const a = randInt(-40, -1); const b = a + pickOne([-10, -3, -1, 1, 3, 10]); return [plain(nlNum(a, 10)), plain(nlNum(b, 10))]; }
  if (tier === 4){
    const d = pickOne([2, 4, 5]), a = nlNum(-randInt(1, 2 * d), d);
    const same = Math.random() < 0.2;                                     // the same number written two ways
    const e = pickOne([2, 4, 5]), b = same ? a : nlNum(-randInt(1, 2 * e), e);
    return [{ num: a, html: nlN(a, 'frac') }, { num: b, html: nlN(b, same ? 'dec' : 'frac') }];
  }
  const v = nlNonZero(-9, 9), w = Math.random() < 0.5 ? (Math.random() < 0.5 ? v : -v) : nlNonZero(-9, 9);
  const forms = [
    x => ({ num: nlNum(Math.abs(x)), html: nlMath('|' + nlText(nlNum(x)) + '|') }),
    x => ({ num: nlNum(-x), html: nlMath(NL_MINUS + '(' + nlText(nlNum(x)) + ')') }),
    x => ({ num: nlNum(-Math.abs(x)), html: nlMath(NL_MINUS + '|' + nlText(nlNum(x)) + '|') })
  ];
  return [pickOne(forms)(v), plain(nlNum(w))];
}
registerNlGame({
  key: 'compare', icon: '⚖️', title: 'מי גדול יותר?', subtitle: 'השוואה, גם עם טמפרטורות',
  rule: tier => tier === 6 ? 'טמפרטורה נמוכה יותר = קר יותר. על הציר היא שמאלה יותר.' : 'המספר שנמצא ימינה יותר על הציר הוא הגדול.',
  makeQuestion(tier){
    if (tier === 6){
      const places = shuffle(['בחרמון', 'בירושלים', 'בצפת', 'במצפה רמון', 'בגולן', 'במוסקבה']).slice(0, 3);
      const temps = nlDistinct(() => randInt(-15, 4), 3, String);
      const coldest = Math.random() < 0.6, best = coldest ? Math.min(...temps) : Math.max(...temps);
      return {
        id: 'compare-6-' + temps.join(','), type: 'choice',
        prompt: 'בלילה נמדדו: ' + places.map((p, i) => p + ' ' + nlInt(temps[i]) + '°').join(' · ') + '<br>איפה היה <b>' + (coldest ? 'קר' : 'חם') + ' יותר</b>?',
        options: places.map((p, i) => ({ html: p, correct: temps[i] === best, key: p })),
        after: nlPointsAxis(temps.map(t => nlNum(t))),
        explain: 'נכון! ' + nlInt(best) + '° היא הטמפרטורה ה' + (coldest ? 'נמוכה' : 'גבוהה') + ' ביותר.'
      };
    }
    const [a, b] = nlComparePair(tier);
    const sign = nlCompare(a.num, b.num);
    return {
      id: 'compare-' + tier + '-' + nlKey(a.num) + '?' + nlKey(b.num), type: 'choice', keepOrder: true,
      prompt: 'איזה סימן מתאים? ' + nlMath('<span>' + a.html + '</span> <span class="nl-box">?</span> <span>' + b.html + '</span>', 'nl-compare'),
      options: [['&lt;', -1], ['=', 0], ['&gt;', 1]].map(([s, v]) => ({ html: nlMath(s), correct: v === sign, key: s })),
      after: nlPointsAxis(sign ? [a.num, b.num] : [a.num], tier === 4 ? 'frac' : 'dec'),
      explain: 'נכון! ' + nlMath(a.html + ' ' + (sign < 0 ? '&lt;' : sign > 0 ? '&gt;' : '=') + ' ' + b.html)
    };
  }
});

/* ---- 6. opposite numbers and absolute value ---- */
function nlOppositeQuestion(tier){
  const x = tier === 1 ? randInt(1, 9) : nlNonZero(-9, 9), ax = Math.abs(x);
  const opts = list => { const out = []; for (const v of list) if (out.length < 4 && !out.includes(v)) out.push(v); return out.map((v, i) => ({ html: nlInt(v), correct: i === 0, key: String(v) })); };
  const xt = nlText(nlNum(x));
  if (tier <= 2) return { x, prompt: 'מה המספר <b>הנגדי</b> של ' + nlBig(nlNum(x)) + '?', options: opts([-x, x, -x + 1, -x - 1, 0]),
    explain: 'נכון! ' + nlInt(x) + ' ו-' + nlInt(-x) + ' נגדיים: שניהם במרחק ' + ax + ' מ-0, משני צדדיו.' };
  if (tier === 3) return { x, prompt: 'כמה צעדים יש מ-0 עד ' + nlBig(nlNum(x)) + '? (הערך המוחלט ' + nlMath('|' + xt + '|') + ')', options: opts([ax, -ax, 2 * ax, ax + 1, ax - 1]),
    explain: 'נכון! ' + nlMath('|' + xt + '| = ' + ax) + '. מרחק אף פעם לא שלילי.' };
  if (tier === 4) return { x: ax, prompt: 'לאילו מספרים הערך המוחלט הוא ' + nlBig(nlNum(ax)) + '?',
    options: [[ax + ' ו-' + NL_MINUS + ax, true], ['רק ' + ax, false], ['רק ' + NL_MINUS + ax, false], ['0 ו-' + ax, false]]
      .map(([t, ok]) => ({ html: t.replace(new RegExp(NL_MINUS + '\\d+', 'g'), m => nlMath(m)), correct: ok, key: t })),
    explain: 'נכון! יש שני מספרים במרחק ' + ax + ' מ-0: ' + nlInt(ax) + ' ו-' + nlInt(-ax) + '.' };
  if (tier === 5){
    const inside = pickOne(['minus', 'minusAbs', 'absMinus']);
    const expr = inside === 'minus' ? NL_MINUS + '(' + xt + ')' : inside === 'minusAbs' ? NL_MINUS + '|' + xt + '|' : '|' + NL_MINUS + '(' + xt + ')|';
    const result = inside === 'minus' ? -x : inside === 'minusAbs' ? -ax : ax;
    return { x, id: inside, prompt: 'כמה שווה ' + nlMath(expr, 'nl-big') + '?', options: opts([result, -result, 0, result + 1, result - 1]),
      explain: 'נכון! ' + nlMath(expr + ' = ' + nlText(nlNum(result))) };
  }
  const d = pickOne([2, 4, 5]), v = nlNum(nlNonZero(-3 * d, 3 * d), d), wantAbs = Math.random() < 0.5;
  const right = wantAbs ? nlAbs(v) : nlOpposite(v);
  const values = [right];
  for (const w of [v, nlOpposite(right), nlNum(right.n + right.d, right.d), nlNum(right.d, Math.abs(right.n) || 1), nlNum(right.n * 2, right.d)])
    if (values.length < 4 && !values.some(o => nlCompare(o, w) === 0)) values.push(w);
  return { x: null, value: v, id: (wantAbs ? 'abs' : 'opp') + nlKey(v),
    prompt: wantAbs ? 'כמה שווה ' + nlMath('|' + nlHtmlBody(v) + '|', 'nl-big') + '?' : 'מה הנגדי של ' + nlBig(v) + '?',
    options: values.map((o, i) => ({ html: nlN(o), correct: i === 0, key: nlKey(o) })),
    explain: wantAbs ? 'נכון! המרחק של ' + nlN(v) + ' מ-0 הוא ' + nlN(right) + '.' : 'נכון! ' + nlN(v) + ' ו-' + nlN(right) + ' נגדיים.' };
}
registerNlGame({
  key: 'opposite', icon: '🪞', title: 'נגדיים וערך מוחלט', subtitle: 'אותו מרחק מ-0',
  rule: () => '<b>נגדי</b>: אותו מרחק מ-0, בצד השני. <b>ערך מוחלט</b> ' + nlMath('|x|') + ': המרחק מ-0, ולכן אינו שלילי.',
  makeQuestion(tier){
    const q = nlOppositeQuestion(tier);
    // the picture: before the answer, the number on the line; after it, the number, its opposite and the distance
    let axis = null, after = null;
    if (q.x !== null && tier !== 4){
      const base = nlWalkAxis();
      axis = Object.assign({}, base, { marks: [{ k: q.x, kind: 'target', text: nlText(nlNum(q.x)) }] });
    }
    if (q.x !== null){
      const base = nlWalkAxis();
      after = Object.assign({}, base, { marks: [{ k: q.x, kind: 'good', text: nlText(nlNum(q.x)) }, { k: -q.x, kind: 'good', text: nlText(nlNum(-q.x)) }], brace: { from: 0, to: q.x, text: String(Math.abs(q.x)) } });
    } else after = nlPointsAxis([q.value, nlOpposite(q.value)]);
    return { id: 'opp-' + tier + '-' + (q.id || '') + q.x, type: 'choice', prompt: q.prompt, axis, after, options: q.options, explain: q.explain };
  }
});

/* ---- 7. jumps on the line (the way to adding and subtracting signed numbers) ---- */
// lo / hi: the heights or amounts that make sense for the story (a submarine never flies above the sea)
const NL_STORIES = [
  { lo: -10, hi: 10, up: (a, n) => 'הטמפרטורה הייתה ' + a + '° ו<b>עלתה</b> ב-' + n + ' מעלות.', down: (a, n) => 'הטמפרטורה הייתה ' + a + '° ו<b>ירדה</b> ב-' + n + ' מעלות.', ask: 'מה הטמפרטורה עכשיו?' },
  { lo: -5, hi: 10, up: (a, n) => 'המעלית בקומה ' + a + ' ו<b>עולה</b> ' + n + ' קומות.', down: (a, n) => 'המעלית בקומה ' + a + ' ו<b>יורדת</b> ' + n + ' קומות.', ask: 'באיזו קומה היא עכשיו?' },
  { lo: -10, hi: 0, up: (a, n) => 'צוללת נמצאת בגובה ' + a + ' מטרים ביחס לפני הים ו<b>עולה</b> ' + n + ' מטרים.', down: (a, n) => 'צוללת נמצאת בגובה ' + a + ' מטרים ביחס לפני הים ו<b>צוללת</b> עוד ' + n + ' מטרים.', ask: 'באיזה גובה היא עכשיו?' },
  { lo: -10, hi: 10, up: (a, n) => 'בחשבון יש ' + a + ' שקלים ו<b>הפקידו</b> ' + n + ' שקלים.', down: (a, n) => 'בחשבון יש ' + a + ' שקלים ו<b>משכו</b> ' + n + ' שקלים.', ask: 'כמה יש בחשבון עכשיו?' }
];
function nlWalkAxis(){ return nlEvery(nlSpec({ min: -10, max: 10 }), nlDense()); }
function nlPlaceJump(id, prompt, start, jumps){
  const base = nlWalkAxis(), end = jumps[jumps.length - 1].to;
  const way = jumps.map(j => (j.to > j.from ? 'ימינה ' : 'שמאלה ') + nlSteps(Math.abs(j.to - j.from))).join(', ואז ');
  const startMark = { k: start, kind: 'start', text: nlText(nlNum(start)) };
  return {
    id, type: 'place', target: end, start, jumps, prompt,
    axis: Object.assign({}, base, { marks: [startMark] }),
    after: Object.assign({}, base, { jumps, marks: [startMark, { k: end, kind: 'good', text: nlText(nlNum(end)) }] }),
    explain: 'נכון! מ-' + nlInt(start) + ' קופצים ' + way + ', ומגיעים אל ' + nlInt(end) + '.',
    say: k => 'הגעתם אל ' + nlInt(k) + '. ספרו שוב: מתחילים ב-' + nlInt(start) + ' וקופצים ' + way + '.'
  };
}
function nlJumpQuestion(tier){
  const n = randInt(2, 7);
  if (tier === 1 || tier === 2){
    const dir = tier === 1 ? 1 : -1;
    const start = tier === 1 ? randInt(-9, 10 - n) : randInt(Math.max(-10 + n, 0), Math.min(10, n - 1) );
    return nlPlaceJump('jump-' + tier + '-' + start + '-' + n,
      'מתחילים ב-' + nlBig(nlNum(start)) + ' וקופצים <b>' + n + ' צעדים ' + (dir > 0 ? 'ימינה' : 'שמאלה') + '</b>. לאן מגיעים?',
      start, [{ from: start, to: start + dir * n }]);
  }
  if (tier === 3){
    const story = pickOne(NL_STORIES), dir = pickOne([1, -1]);
    const start = dir > 0 ? randInt(story.lo, story.hi - n) : randInt(story.lo + n, story.hi);
    return nlPlaceJump('jump-3-' + start + '-' + dir * n,
      (dir > 0 ? story.up : story.down)(nlInt(start), n) + ' <b>' + story.ask + '</b>', start, [{ from: start, to: start + dir * n }]);
  }
  if (tier === 4){
    const start = randInt(-5, 5), up = randInt(2, 10 - start > 7 ? 7 : 10 - start), down = randInt(2, Math.min(9, start + up + 10));
    return nlPlaceJump('jump-4-' + start + '-' + up + '-' + down,
      'מתחילים ב-' + nlBig(nlNum(start)) + ', קופצים <b>' + up + ' ימינה</b> ואז <b>' + down + ' שמאלה</b>. לאן מגיעים?',
      start, [{ from: start, to: start + up }, { from: start + up, to: start + up - down }]);
  }
  const a = -randInt(1, 9), b = tier === 5 ? nlNonZero(-9, 9) : pickOne([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].filter(v => (v - a) % 2 === 0));
  if (b === undefined || a === b) return nlJumpQuestion(tier);
  const dist = Math.abs(b - a), right = b > a;
  const base = nlWalkAxis(), marks = [{ k: a, kind: 'start', text: nlText(nlNum(a)) }, { k: b, kind: 'target', text: nlText(nlNum(b)) }];
  const uniq = list => { const out = []; for (const o of list) if (out.length < 4 && !out.some(x => x.key === o.key)) out.push(o); return out; };
  if (tier === 5){
    const way = (d, r) => ({ html: nlSteps(d) + ' ' + (r ? 'ימינה' : 'שמאלה'), key: d + (r ? 'R' : 'L') });
    const options = uniq([way(dist, right), way(dist, !right), way(Math.abs(Math.abs(b) - Math.abs(a)) || dist + 2, right), way(dist + 1, right), way(dist - 1 || dist + 3, right)]);
    return { id: 'jump-5-' + a + ',' + b, type: 'choice', start: a, end: b,
      prompt: 'היינו ב-' + nlBig(nlNum(a)) + ' ועכשיו אנחנו ב-' + nlBig(nlNum(b)) + '. איך הגענו?',
      axis: Object.assign({}, base, { marks }), after: Object.assign({}, base, { marks, jumps: [{ from: a, to: b }] }),
      options: options.map((o, i) => ({ html: o.html, key: o.key, correct: i === 0 })),
      explain: 'נכון! ' + nlSteps(dist) + ' ' + (right ? 'ימינה' : 'שמאלה') + '.' };
  }
  const middle = Math.random() < 0.5, answer = middle ? (a + b) / 2 : dist;
  const wrong = middle ? [answer + 1, -answer, dist / 2, answer - 1, answer + 2] : [Math.abs(Math.abs(b) - Math.abs(a)), -dist, dist + 1, dist - 1, dist + 2];
  const options = uniq([answer].concat(wrong).map(v => ({ html: nlInt(v), key: String(v) })));
  return { id: 'jump-6-' + (middle ? 'mid' : 'dist') + a + ',' + b, type: 'choice', start: a, end: b, middle,
    prompt: (middle ? 'איזה מספר נמצא <b>בדיוק באמצע</b> בין ' : 'מה <b>המרחק</b> בין ') + nlBig(nlNum(a)) + ' לבין ' + nlBig(nlNum(b)) + '?',
    axis: Object.assign({}, base, { marks }),
    after: Object.assign({}, base, middle ? { marks: marks.concat([{ k: answer, kind: 'good', text: nlText(nlNum(answer)), lift: 20 }]) } : { marks, brace: { from: a, to: b, text: String(dist) } }),
    options: options.map((o, i) => ({ html: o.html, key: o.key, correct: i === 0 })),
    explain: middle ? 'נכון! ' + nlInt(answer) + ' נמצא במרחק ' + dist / 2 + ' משני המספרים.' : 'נכון! בין ' + nlInt(a) + ' לבין ' + nlInt(b) + ' יש ' + nlSteps(dist) + '.' };
}
registerNlGame({
  key: 'jump', icon: '🦘', title: 'קפיצות על הציר', subtitle: 'טמפרטורות, מעלית, מרחק ואמצע',
  rule: () => 'קפיצה <b>ימינה</b> (או עלייה) מגדילה את המספר, קפיצה <b>שמאלה</b> (או ירידה) מקטינה אותו.',
  makeQuestion: nlJumpQuestion
});
