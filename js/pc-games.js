'use strict';

/* ============ Percentages: the games ============ */

const PC_SHEKEL = ' ₪';
function pcMoney(x){ return pcNum(x) + PC_SHEKEL; }
function pcQ(text){ return '<div class="pc-ask">' + text + '</div>'; }
function pcChoice(answer, wrong, render){
  return [{ html: render(answer), ok: true, value: answer }].concat(wrong.map(v => ({ html: render(v), ok: false, value: v })));
}

/* ---- 0. what is a percent? (an explorer, no score) ---- */
// one slider from 0% to 100%; the same amount shown at once as a 100-square board, a battery, "out of 100", a fraction and a
// decimal. The key facts and everyday examples under it move the slider when tapped.
function pcBatterySvg(p, opts){
  opts = opts || {};
  const w = opts.width || 200, h = opts.height || 84, pad = 7, bodyW = w - 18;
  const fillW = Math.max(0, (bodyW - 2 * pad) * p / 100);
  const color = p <= 20 ? '#EF476F' : p <= 50 ? '#FFB703' : '#06D6A0';
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" direction="ltr" class="pc-battery">' +
    '<rect x="2" y="2" width="' + (bodyW - 4) + '" height="' + (h - 4) + '" rx="14" fill="#fff" stroke="#3A3352" stroke-width="4"/>' +
    '<rect x="' + (bodyW - 1) + '" y="' + (h * 0.32) + '" width="14" height="' + (h * 0.36) + '" rx="4" fill="#3A3352"/>' +
    '<rect x="' + pad + '" y="' + pad + '" width="' + fillW.toFixed(1) + '" height="' + (h - 2 * pad) + '" rx="9" fill="' + color + '"/>' +
    '</svg>';
}
const PC_FACTS = [
  { p: 100, title: '100% = הכל', text: 'השלם כולו' },
  { p: 50, title: '50% = חצי', text: 'מחלקים ב-2' },
  { p: 25, title: '25% = רבע', text: 'מחלקים ב-4' },
  { p: 10, title: '10% = עשירית', text: 'מחלקים ב-10' },
  { p: 1, title: '1% = אחד מתוך מאה', text: 'חלק אחד מתוך 100' }
];
const PC_LIFE = [
  { p: 80, icon: '🔋', text: 'הסוללה טעונה ב-80%' },
  { p: 20, icon: '🏷️', text: '20% הנחה על משחק' },
  { p: 90, icon: '📝', text: 'במבחן קיבלתי 90 מתוך 100' },
  { p: 70, icon: '🌧️', text: '70% סיכוי לגשם מחר' },
  { p: 3, icon: '🥛', text: 'בחלב יש 3% שומן' },
  { p: 45, icon: '📲', text: 'ההורדה הגיעה ל-45%' }
];
function pcExploreView(p){
  const f = p > 0 && p < 100 ? pcSimplest(p, 100) : null;
  return {
    big: pcPct(p),
    grid: pcGridSvg(p, 100, 10),
    battery: pcBatterySvg(p),
    outOf: p + ' מתוך 100',
    fraction: f ? pcLtr(pcFrac(f.n, f.d, 30) + (f.d !== 100 ? ' = ' + pcFrac(p, 100, 30) : '')) : (p === 0 ? '0' : '1 (שלם)'),
    decimal: pcNum(p / 100)
  };
}
registerPcGame({
  key: 'learn', kind: 'custom', icon: '📘', title: 'מה זה אחוז?', subtitle: 'מתחילים כאן: לראות ולהבין',
  build(section, game){
    section.innerHTML =
      '<div class="activity-topbar">' +
        '<button class="btn back" data-back="pc-menu">➡ חזרה לאחוזים</button>' +
        '<span class="activity-title">' + game.icon + ' ' + game.title + '</span>' +
        '<span style="width:120px"></span>' +
      '</div>' +
      '<div class="pc-learn-intro"><b>אחוז</b> פירושו <b>חלק אחד מתוך 100</b>. הסימן % אומר "מתוך מאה": ' + pcLtr('35%') + ' זה 35 חלקים מתוך 100.</div>' +
      '<div class="pc-learn">' +
        '<div class="pc-learn-top">' +
          '<div class="pc-learn-big" id="pc-learn-big"></div>' +
          '<input type="range" min="0" max="100" step="1" value="35" id="pc-learn-range" dir="ltr" aria-label="אחוז">' +
        '</div>' +
        '<div class="pc-learn-views">' +
          '<div class="pc-learn-card"><div class="pc-learn-label">לוח של 100 משבצות</div><div id="pc-learn-grid"></div></div>' +
          '<div class="pc-learn-card"><div class="pc-learn-label">סוללה</div><div id="pc-learn-battery"></div></div>' +
          '<div class="pc-learn-card pc-learn-nums">' +
            '<div><span class="pc-learn-label">מתוך 100</span><b id="pc-learn-out"></b></div>' +
            '<div><span class="pc-learn-label">שבר</span><b id="pc-learn-frac"></b></div>' +
            '<div><span class="pc-learn-label">מספר עשרוני</span><b id="pc-learn-dec"></b></div>' +
          '</div>' +
        '</div>' +
        '<div class="pc-learn-label pc-learn-head">מה כדאי לזכור (לחצו כדי לראות)</div>' +
        '<div class="pc-learn-chips">' + PC_FACTS.map(x => '<button type="button" class="pc-chip pc-fact" data-p="' + x.p + '"><b>' + pcLtr(x.title.split(' = ')[0]) + ' = ' + x.title.split(' = ')[1] + '</b><span>' + x.text + '</span></button>').join('') + '</div>' +
        '<div class="pc-learn-label pc-learn-head">אחוזים בחיים</div>' +
        '<div class="pc-learn-chips">' + PC_LIFE.map(x => '<button type="button" class="pc-chip pc-life" data-p="' + x.p + '">' + x.icon + ' ' + x.text + '</button>').join('') + '</div>' +
      '</div>';
    const range = section.querySelector('#pc-learn-range');
    range.addEventListener('input', () => game.show(Number(range.value)));
    section.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { range.value = b.getAttribute('data-p'); game.show(Number(range.value)); }));
  },
  show(p){
    const v = pcExploreView(p), set = (id, html) => { document.getElementById(id).innerHTML = html; };
    set('pc-learn-big', v.big); set('pc-learn-grid', v.grid); set('pc-learn-battery', v.battery);
    set('pc-learn-out', v.outOf); set('pc-learn-frac', v.fraction); set('pc-learn-dec', v.decimal);
  },
  init(game){ game.show(Number(document.getElementById('pc-learn-range').value)); }
});

/* ---- 1. how much of the picture is coloured? ---- */
// pictures whose parts give whole percents: a pizza, a chocolate bar, a grid or a glass cut into 2, 4, 5, 10 or 20 parts
const PC_PICTURES = [
  { type: 'pizza', parts: [2, 4, 5, 10], draw: (n, d) => fracRenderPizzaSVG(n, d, { size: 150 }) },
  { type: 'bar', parts: [4, 5, 10, 20], draw: (n, d) => fracRenderBarSVG(n, d, { width: 220, height: 70 }) },
  { type: 'grid', parts: [4, 10], draw: (n, d) => fracRenderGridSVG(n, d, { size: 150 }) },
  { type: 'glass', parts: [4, 5, 10], draw: (n, d) => fracRenderGlassSVG(n, d, { width: 90, height: 150 }) }
];
function pcShadedQuestion(level){
  const notShaded = level === 5;
  const usePicture = level === 4 || (level === 5 && Math.random() < 0.5);
  let shadedPct, picture, explainParts;
  if (usePicture){
    const pic = pickOne(PC_PICTURES), d = pickOne(pic.parts), n = randInt(1, d - 1);
    shadedPct = n * 100 / d;
    picture = pic.draw(n, d);
    explainParts = { n, d };
  } else {
    shadedPct = level === 1 ? 10 * randInt(1, 9) : level === 2 ? 5 * randInt(1, 19) : randInt(1, 99);
    picture = pcGridSvg(shadedPct, 100, 10);
  }
  const answer = notShaded ? 100 - shadedPct : shadedPct;
  const step = explainParts ? 100 / explainParts.d : level === 1 ? 10 : level === 2 ? 5 : 1;
  const cands = [answer + step, answer - step, answer + 2 * step, answer - 2 * step, 100 - answer];
  if (explainParts) cands.push(explainParts.n * 10, explainParts.n, (explainParts.d - explainParts.n) * 100 / explainParts.d);
  else cands.push(answer + 10, answer - 10, answer + 1, answer - 1);
  const wrong = pcDistractors(answer, cands, 3, v => v > 0 && v < 100 && Number.isInteger(v), () => (step >= 5 ? 5 : 1) * randInt(1, step >= 5 ? 19 : 99));
  const shadedText = explainParts
    ? explainParts.n + ' חלקים מתוך ' + explainParts.d + ' צבועים: ' + pcLtr(pcFrac(explainParts.n, explainParts.d, 22) + ' = ' + pcPct(shadedPct))
    : 'צבועות ' + shadedPct + ' משבצות מתוך 100, כלומר ' + pcPct(shadedPct);
  return {
    type: 'choice', id: 'shaded-' + level + '-' + picture.length + '-' + answer,
    prompt: pcQ(notShaded ? 'כמה אחוז מהצורה <b>לא</b> צבוע?' : 'כמה אחוז מהצורה צבוע?') + '<div class="pc-picture">' + picture + '</div>',
    options: pcChoice(answer, wrong, pcPct),
    explain: shadedText + (notShaded ? '. לא צבוע: ' + pcLtr('100% − ' + pcPct(shadedPct) + ' = ' + pcPct(answer)) : '') + '.',
    check: { kind: 'shaded', shadedPct, notShaded, parts: explainParts || { n: shadedPct, d: 100 }, answer },
    optionsClass: 'pc-options-pct'
  };
}
registerPcGame({
  key: 'shaded', icon: '🟩', title: 'כמה אחוז צבוע?', subtitle: 'מהתמונה לאחוז',
  levels: ['עשרות שלמות', 'קפיצות של 5', 'כל מספר', 'פיצה, שוקולד וכוס', 'כמה לא צבוע?'],
  make: pcShadedQuestion
});

/* ---- 1b. which picture shows the percent? ---- */
// a percent, and four drawings of four different amounts; on the higher levels the drawings are cut into different
// numbers of parts (a pizza of 4, a bar of 10, a board of 20 ...), so the child has to think about the share, not count parts
function pcPictureOf(p, types){
  const fits = PC_PICTURES.filter(t => types.includes(t.type)).map(t => ({ t, ds: t.parts.filter(d => Number.isInteger(p * d / 100)) })).filter(x => x.ds.length);
  if (types.includes('grid100') && Number.isInteger(p)) fits.push({ t: { type: 'grid100', draw: n => pcGridSvg(n, 100, 10) }, ds: [100] });
  const pick = pickOne(fits), d = pickOne(pick.ds);
  return { html: pick.t.draw(p * d / 100, d), type: pick.t.type, d };
}
function pcPicturesQuestion(level){
  const types = level === 1 ? ['grid100'] : level === 2 ? ['pizza', 'glass', 'grid'] : ['pizza', 'bar', 'grid', 'glass', 'grid100'];
  const pool = level === 1 ? [10, 20, 30, 40, 50, 60, 70, 80, 90] : level === 2 ? [25, 50, 75, 100] : level === 3 ? [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90] : [5, 15, 20, 25, 35, 40, 45, 55, 60, 65, 75, 80, 85, 95];
  const p = pickOne(pool);
  // the wrong drawings: other amounts of the level, close to the right one from level 3
  const cands = level >= 3 ? pool.filter(v => v !== p && Math.abs(v - p) <= 25) : pool.filter(v => v !== p);
  let wrong = pcDistractors(p, cands, 3, v => pcPictureOk(v, types), () => pickOne(pool));
  if (wrong.length < 3) wrong = wrong.concat(pcDistractors(p, pool.filter(v => !wrong.includes(v)), 3 - wrong.length, v => pcPictureOk(v, types) && !wrong.includes(v)));
  const options = [p].concat(wrong).map(v => { const pic = pcPictureOf(v, types); return { html: pic.html, ok: v === p, value: v, d: pic.d }; });
  return {
    type: 'choice', id: 'pics-' + level + '-' + p,
    prompt: pcQ('איזו תמונה מראה ' + pcLtr(pcPct(p), 'pc-big') + '?') + (level >= 4 ? '<div class="pc-hint">שימו לב: לא בכל התמונות יש אותו מספר חלקים</div>' : ''),
    options,
    explain: p === 100 ? pcPct(100) + ' זה השלם כולו — כל התמונה צבועה.' : pcPct(p) + ' זה ' + pcLtr(pcFrac(pcSimplest(p, 100).n, pcSimplest(p, 100).d, 22)) + ' מהשלם — ' +
      (p === 50 ? 'חצי.' : p === 25 ? 'רבע.' : p === 75 ? 'שלושה רבעים.' : 'בכל תמונה בודקים איזה חלק מהשלם צבוע.'),
    check: { kind: 'pictures', p, values: options.map(o => o.value), parts: options.map(o => o.d) },
    optionsClass: 'pc-options-pics'
  };
}
function pcPictureOk(v, types){
  return PC_PICTURES.some(t => types.includes(t.type) && t.parts.some(d => Number.isInteger(v * d / 100))) || (types.includes('grid100') && Number.isInteger(v));
}
registerPcGame({
  key: 'pictures', icon: '🖼️', title: 'איזו תמונה מראה את האחוז?', subtitle: 'מהאחוז לשרטוט',
  levels: ['לוחות של 100 משבצות', 'רבע, חצי, שלושה רבעים והשלם', 'תמונות שונות', 'מספר חלקים שונה', 'אחוזים קרובים'],
  make: pcPicturesQuestion
});

/* ---- 2b. about how much? (estimating, no squares to count) ---- */
// a battery, a glass, a loading bar or a circle filled to an exact amount; the answers are far enough apart that a good
// guess is enough: 25 apart on level 1, 20 on levels 2-3, then 10. Level 5 asks how much is missing to 100%.
function pcGlassSvg(p){
  const w = 90, h = 150, top = 8, bottom = h - 6, inner = bottom - top - 6, y = bottom - 3 - inner * p / 100;
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" class="pc-glass">' +
    '<rect x="11" y="' + y.toFixed(1) + '" width="' + (w - 22) + '" height="' + (bottom - 3 - y).toFixed(1) + '" fill="#4C6FFF" opacity="0.85"/>' +
    '<path d="M8 ' + top + ' L8 ' + (bottom - 6) + ' Q8 ' + bottom + ' 14 ' + bottom + ' L' + (w - 14) + ' ' + bottom + ' Q' + (w - 8) + ' ' + bottom + ' ' + (w - 8) + ' ' + (bottom - 6) + ' L' + (w - 8) + ' ' + top + '" fill="none" stroke="#3A3352" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';
}
function pcLoadingSvg(p){
  const w = 260, h = 44, fill = (w - 12) * p / 100;
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" direction="ltr" class="pc-loading">' +
    '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="20" fill="#EDEDF5" stroke="#9aa0b4" stroke-width="2"/>' +
    '<rect x="6" y="6" width="' + fill.toFixed(1) + '" height="' + (h - 12) + '" rx="16" fill="#9B5DE5"/></svg>';
}
function pcPieSvg(p){
  const s = 150, c = s / 2, r = s * 0.44;
  if (p >= 100) return '<svg viewBox="0 0 ' + s + ' ' + s + '" xmlns="http://www.w3.org/2000/svg"><circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#FF8C42"/></svg>';
  const a = -Math.PI / 2 + 2 * Math.PI * p / 100;
  return '<svg viewBox="0 0 ' + s + ' ' + s + '" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#FFE8CC"/>' +
    '<path d="' + fracPieSlicePath(c, c, r, -Math.PI / 2, a) + '" fill="#FF8C42"/>' +
    '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="#3A3352" stroke-width="3"/></svg>';
}
const PC_ESTIMATE_PICTURES = [
  { name: 'battery', ask: 'בכמה אחוז הסוללה טעונה?', draw: p => pcBatterySvg(p, { width: 240, height: 100 }) },
  { name: 'glass', ask: 'כמה אחוז מהכוס מלא?', draw: pcGlassSvg },
  { name: 'loading', ask: 'כמה אחוז מההורדה הסתיים?', draw: pcLoadingSvg },
  { name: 'pie', ask: 'כמה אחוז מהעיגול צבוע?', draw: pcPieSvg }
];
function pcEstimateQuestion(level){
  const spacing = level === 1 ? 25 : level <= 3 ? 20 : 10;
  const missing = level === 5;
  const pic = level === 1 ? PC_ESTIMATE_PICTURES[0] : level === 2 ? PC_ESTIMATE_PICTURES[1] : pickOne(PC_ESTIMATE_PICTURES);       // a battery, then a glass, then any
  const shown = level === 1 ? 25 * randInt(1, 3) : level === 2 ? 10 * randInt(1, 9) : 10 * randInt(1, 9);
  const answer = missing ? 100 - shown : shown;
  // the other answers: on the same grid as the right one, at least `spacing` away, between 0 and 100
  const options = [answer];
  const near = shuffle([1, -1, 2, -2, 3, -3]).map(k => answer + k * spacing).filter(v => v >= 0 && v <= 100);
  near.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
  near.forEach(v => { if (options.length < 4) options.push(v); });
  const wrong = options.slice(1);
  return {
    type: 'choice', id: 'est-' + pic.name + '-' + level + '-' + shown,
    prompt: pcQ(missing ? pic.ask.replace('?', '') + '? <b>כמה חסר עד 100%?</b>' : pic.ask) + '<div class="pc-picture">' + pic.draw(shown) + '</div>',
    options: pcChoice(answer, wrong, pcPct),
    explain: (missing ? 'מלא ' + pcPct(shown) + ', ולכן חסר ' + pcLtr('100% − ' + pcPct(shown) + ' = ' + pcPct(answer)) + '.' : 'בערך ' + pcPct(answer) + '.') +
      ' טיפ: חצי זה ' + pcPct(50) + ', רבע זה ' + pcPct(25) + ', שלושה רבעים זה ' + pcPct(75) + '.',
    check: { kind: 'estimate', shown, missing, spacing, answer },
    keepOrder: false, optionsClass: 'pc-options-pct'
  };
}
registerPcGame({
  key: 'estimate', icon: '🔋', title: 'כמה בערך?', subtitle: 'מרגישים כמה זה אחוז',
  levels: ['רבע, חצי ושלושה רבעים בסוללה', 'עשרות בכוס', 'עשרות — כל התמונות', 'קרוב יותר', 'כמה חסר עד 100%?'],
  make: pcEstimateQuestion
});

/* ---- 2. colour the percent ---- */
// the board: 100 squares (1% each), then 20 (5% each), then 25 (4% each) or 50 (2% each)
function pcPaintQuestion(level){
  let cells = 100, cols = 10;
  if (level === 4){ cells = 20; cols = 5; }
  if (level === 5){ if (Math.random() < 0.5){ cells = 25; cols = 5; } else { cells = 50; cols = 10; } }
  const unit = 100 / cells;
  const target = level === 1 ? 10 * randInt(1, 9) / unit : level === 2 ? 5 * randInt(1, 19) / unit : randInt(1, cells - 1);
  const pct = target * unit;
  const hint = cells === 100 ? 'בלוח יש 100 משבצות' : 'בלוח יש ' + cells + ' משבצות' + (level === 4 ? ' — כל משבצת היא ' + pcPct(unit) : '');
  return {
    type: 'paint', id: 'paint-' + cells + '-' + target, cells, cols, target, unit,
    prompt: pcQ('צבעו ' + pcLtr(pcPct(pct), 'pc-big') + ' מהלוח') + '<div class="pc-hint">' + hint + '. לחיצה על משבצת צובעת עד אליה.</div>',
    explain: pcPct(pct) + ' מ-' + cells + ' משבצות = ' + pcLtr(cells + ' × ' + pct + ' ÷ 100 = ' + target) + ' משבצות.',
    check: { kind: 'paint', cells, target, pct }
  };
}
registerPcGame({
  key: 'paint', icon: '🖌️', title: 'צבעו את האחוז', subtitle: 'מהאחוז לתמונה',
  levels: ['עשרות שלמות', 'קפיצות של 5', 'כל מספר', 'לוח של 20 משבצות', 'לוח של 25 או 50 משבצות'],
  make: pcPaintQuestion
});

/* ---- 3b. what is the whole? ---- */
// 100% is the whole: "3 squares are 25% — how many squares are 100%?"; level 5 the other way round:
// "20 squares are 100% — what percent is one square (or a few)?"
function pcSquaresSvg(k, cols, color){
  return pcGridSvg(k, k, Math.min(cols || 10, k), { color: color || '#FF8C42', cell: 12 });
}
// how to get from p% to 100% in easy whole steps: through g% = the biggest percent that divides both p and 100
function pcStepsToWhole(p, part, squares){
  const g = pcGcd(p, 100), times = 100 / g, partOfG = part / (p / g);
  const count = n => !squares ? '' : n === 1 ? ' משבצת' : ' משבצות';
  const first = g === p ? '' : pcLtr(pcPct(g) + ' = ' + pcNum(partOfG)) + count(partOfG) + ' (מחלקים ב-' + (p / g) + '), ';
  return pcPct(p) + ' = ' + part + count(part) + ', ולכן ' + first + pcLtr('100% = ' + times + ' × ' + pcNum(partOfG) + ' = ' + pcNum(times * partOfG)) + count(times * partOfG) + '.';
}
function pcWholeQuestion(level){
  if (level === 5){
    const whole = pickOne([4, 5, 10, 20, 25, 50]), k = randInt(1, Math.min(whole - 1, 6)), answer = k * 100 / whole;
    const wrong = pcDistractors(answer, [k, whole, 100 / whole, answer * 2, answer + 10, answer / 2, 100 - answer], 3, v => v > 0 && v < 100 && Number.isInteger(v * 2), () => 5 * randInt(1, 19));
    return {
      type: 'choice', id: 'whole-r-' + whole + '-' + k,
      prompt: pcQ('כל ' + whole + ' המשבצות הן ' + pcLtr('100%') + '. כמה אחוז הן ' + (k === 1 ? 'משבצת אחת' : k + ' משבצות') + '?') +
        '<div class="pc-picture pc-squares">' + pcGridSvg(k, whole, Math.min(10, whole), { color: '#FF8C42', cell: 12 }) + '</div>',
      options: pcChoice(answer, wrong, pcPct),
      explain: 'משבצת אחת היא ' + pcLtr('100% ÷ ' + whole + ' = ' + pcPct(100 / whole)) + (k > 1 ? ', ולכן ' + k + ' משבצות הן ' + pcLtr(k + ' × ' + pcPct(100 / whole) + ' = ' + pcPct(answer)) : '') + '.',
      check: { kind: 'part', whole, k, answer }, optionsClass: 'pc-options-pct'
    };
  }
  const p = pickOne({ 1: [50], 2: [25, 50], 3: [10, 20, 25], 4: [75, 40, 60, 20] }[level]);
  const unit = randInt(1, level <= 2 ? 4 : 3);
  // the part has k squares and is p% of the whole: the whole has k * 100 / p squares, a whole number
  const kk = (p / pcGcd(p, 100)) * unit, whole = kk * 100 / p;
  const wrong = pcDistractors(whole, [kk * 2, kk * 3, kk * 100 / (p + 25), whole + kk, whole - kk, whole * 2, kk * 4], 3, v => v > kk && Number.isInteger(v), () => whole + randInt(-6, 6));
  return {
    type: 'choice', id: 'whole-' + p + '-' + kk,
    prompt: pcQ((kk === 1 ? 'משבצת אחת היא ' : kk + ' משבצות הן ') + pcLtr(pcPct(p), 'pc-big') + ' מהשלם. כמה משבצות יש בשלם (' + pcLtr('100%') + ')?') +
      '<div class="pc-picture pc-squares">' + pcSquaresSvg(kk) + '</div>',
    options: pcChoice(whole, wrong, pcNum),
    explain: pcStepsToWhole(p, kk, true) + (p === 50 ? ' (חצי — מכפילים ב-2.)' : p === 25 ? ' (רבע — מכפילים ב-4.)' : ''),
    check: { kind: 'wholeOf', p, k: kk, answer: whole }, optionsClass: 'pc-options-num'
  };
}
registerPcGame({
  key: 'whole', icon: '🧩', title: 'מה השלם?', subtitle: '100% זה הכל',
  levels: ['חצי מהשלם', 'רבע או חצי', '10%, 20% ו-25%', '75%, 40% ו-60%', 'מהשלם לאחוז של חלק'],
  make: pcWholeQuestion
});

/* ---- 3. fraction, decimal and percent ---- */
// a value (in percent) shown in one form; the answers in another form
function pcAsFraction(p){ return pcSimplest(Math.round(p * 10), 1000); }
function pcForm(p, form, size){
  if (form === 'p') return pcPct(p);
  if (form === 'd') return pcNum(p / 100);
  const f = pcAsFraction(p);
  return pcFrac(f.n, f.d, size);
}
const PC_CONVERT_POOLS = {
  1: [50, 25, 75, 10, 20, 30, 40, 60, 70, 80, 90],
  2: [20, 40, 60, 80, 5, 15, 35, 45, 55, 65, 85, 95, 25, 75],
  3: [3, 7, 9, 12, 25, 30, 45, 50, 60, 75, 8, 4, 90, 36],
  4: [5, 15, 35, 45, 55, 65, 85, 95, 12, 24, 36, 44, 64, 76, 20, 40, 60, 80],
  5: [12.5, 37.5, 62.5, 87.5, 25, 75, 20, 40, 5, 35, 8, 45, 64]
};
function pcConvertQuestion(level){
  const pool = PC_CONVERT_POOLS[level];
  const p = pickOne(pool);
  const pairs = { 1: [['f', 'p']], 2: [['f', 'p'], ['p', 'f']], 3: [['d', 'p'], ['p', 'd']], 4: [['p', 'f']], 5: [['f', 'p'], ['p', 'f'], ['d', 'p'], ['p', 'd'], ['f', 'd']] }[level];
  const [from, to] = pickOne(pairs);
  // wrong answers: other values of the level, and the classic slips (0.07 read as 70%, a digit too many or too few)
  const cands = pool.filter(v => v !== p).concat(p * 10 <= 100 ? [p * 10] : [], p / 10 >= 1 ? [p / 10] : [], p + 10, p - 10, p + 5, p - 5);
  const wrong = pcDistractors(p, cands, 3, v => v > 0 && v < 100 && (to !== 'f' || Number.isInteger(v * 2)), () => pickOne(pool));
  const names = { p: 'אחוז', d: 'מספר עשרוני', f: 'שבר' };
  const f = pcAsFraction(p);
  return {
    type: 'choice', id: 'conv-' + from + to + '-' + p,
    prompt: pcQ('איזה ' + names[to] + ' שווה ל:') + '<div class="pc-value">' + pcLtr(pcForm(p, from, 46)) + '</div>',
    options: pcChoice(p, wrong, v => pcLtr(pcForm(v, to, 30))),
    explain: pcLtr(pcFrac(f.n, f.d, 22) + ' = ' + pcNum(p / 100) + ' = ' + pcPct(p)) +
      ' — ' + pcPct(p) + ' הם ' + pcNum(p) + ' חלקים מתוך 100.',
    check: { kind: 'convert', p, from, to },
    optionsClass: 'pc-options-pct'
  };
}
registerPcGame({
  key: 'convert', icon: '🔁', title: 'שבר, עשרוני ואחוז', subtitle: 'אותו מספר בשלוש צורות',
  levels: ['חצאים, רבעים ועשיריות', 'חמישיות ועשרים', 'מספר עשרוני ואחוז', 'אחוז לשבר מצומצם', 'הכל יחד'],
  make: pcConvertQuestion
});

/* ---- 4. memory: a percent and the same amount in another form ---- */
// level 1 picture, 2 fraction, 3 decimal, 4-5 mixed; 4 to 8 pairs; a finished board is the next level
const PC_MEMORY_PAIRS = [4, 5, 6, 7, 8];
const PC_MEMORY_FORMS = { 1: ['pic'], 2: ['f'], 3: ['d'], 4: ['pic', 'f', 'd'], 5: ['pic', 'f', 'd'] };
const PC_MEMORY_POOL = { pic: [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90], f: [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 5, 35, 45], d: [5, 8, 12, 25, 30, 45, 50, 60, 75, 7, 90, 36] };
function pcMemoryBoard(level){
  const forms = PC_MEMORY_FORMS[level], pairs = PC_MEMORY_PAIRS[level - 1], used = new Set(), cards = [];
  for (let guard = 0; cards.length < pairs * 2 && guard < 400; guard++){
    const form = pickOne(forms), p = pickOne(PC_MEMORY_POOL[form]);
    if (used.has(p)) continue;
    used.add(p);
    cards.push({ pair: p, side: 'pct', html: '<span class="pc-mem-pct">' + pcPct(p) + '</span>' });
    cards.push({ pair: p, side: form, html: form === 'pic' ? pcGridSvg(p, 100, 10) : pcLtr(pcForm(p, form, 26), 'pc-mem-other') });
  }
  return shuffle(cards);
}
registerPcGame({
  key: 'memory', kind: 'custom', icon: '🧠', title: 'זיכרון אחוזים', subtitle: 'מצאו את הזוגות',
  levels: ['אחוז ותמונה', 'אחוז ושבר', 'אחוז ומספר עשרוני', 'הכל מעורב', 'הכל מעורב — לוח גדול'],
  build(section, game){
    section.innerHTML = pcChrome(game, 'זוגות') +
      '<div class="pc-hint">הפכו שני קלפים: אחוז, ואותה כמות בצורה אחרת.</div>' +
      '<div class="frac-memory-grid pc-memory-grid" id="pc-memory-grid"></div>' +
      '<button class="btn iq-next-btn hidden" id="pc-memory-next">לוח חדש ⬅️</button>';
    section.querySelector('#pc-memory-next').addEventListener('click', () => game.init(game));
  },
  init(game){
    const prog = pcLoad(game.key), cards = pcMemoryBoard(prog.level), pairs = cards.length / 2;
    pcShowLevel(game, 1);
    const text = document.getElementById('pc-memory-progress-text'), fill = document.getElementById('pc-memory-progress-fill');
    const grid = document.getElementById('pc-memory-grid'), next = document.getElementById('pc-memory-next');
    let matched = 0, open = [], busy = false;
    const show = () => { text.textContent = matched + ' / ' + pairs; fill.style.width = Math.round(matched / pairs * 100) + '%'; };
    show();
    next.classList.add('hidden');
    grid.innerHTML = '';
    cards.forEach(card => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'frac-memory-card';
      el.innerHTML = '<div class="frac-memory-back">?</div><div class="frac-memory-front">' + card.html + '</div>';
      el.addEventListener('click', () => {
        if (busy || el.classList.contains('flipped')) return;
        el.classList.add('flipped');
        open.push({ el, card });
        if (open.length < 2) return;
        const [a, b] = open;
        open = [];
        if (a.card.pair === b.card.pair && a.card.side !== b.card.side){
          a.el.classList.add('matched'); b.el.classList.add('matched');
          matched++;
          SoundFX.playCorrect();
          show();
          if (matched === pairs){
            pcRecord(game, 1);
            text.textContent = pairs + ' / ' + pairs;
            fill.style.width = '100%';
            next.classList.remove('hidden');
          }
        } else {
          busy = true;
          SoundFX.playIncorrect();
          a.el.classList.add('incorrect'); b.el.classList.add('incorrect');
          setTimeout(() => { [a, b].forEach(x => x.el.classList.remove('flipped', 'incorrect')); busy = false; }, 900);
        }
      });
      grid.appendChild(el);
    });
  }
});

/* ---- 5. a percent of an amount ---- */
const PC_OF_PERCENTS = { 1: [50, 10], 2: [25, 75, 20], 3: [5, 15, 30, 35, 40, 45, 60, 70, 80, 90], 4: [10, 20, 25, 50, 75, 30, 40, 60] };
const PC_OF_STORIES = [
  (n, p) => 'בכיתה יש ' + n + ' תלמידים. ' + pcPct(p) + ' מהם יצאו לטיול. כמה תלמידים יצאו לטיול?',
  (n, p) => 'בספרייה יש ' + n + ' ספרים. ' + pcPct(p) + ' מהם ספרי הרפתקאות. כמה ספרי הרפתקאות יש?',
  (n, p) => 'בקופסה יש ' + n + ' עפרונות. ' + pcPct(p) + ' מהם אדומים. כמה עפרונות אדומים?',
  (n, p) => 'הדרך לסבתא ארוכה ' + n + ' ק״מ. עברנו ' + pcPct(p) + ' מהדרך. כמה ק״מ עברנו?',
  (n, p) => 'בגינה יש ' + n + ' עצים. ' + pcPct(p) + ' מהם עצי תפוח. כמה עצי תפוח יש?'
];
function pcOfHint(p){
  return { 50: 'חצי', 25: 'רבע', 75: 'שלושה רבעים', 10: 'מחלקים ב-10', 20: 'חמישית' }[p] || '';
}
function pcOfQuestion(level){
  const reverse = level === 5;
  const p = pickOne(PC_OF_PERCENTS[reverse ? 4 : level]);
  // the amount is chosen so the answer is a whole number
  const step = pcStepFor(p, 10);
  const n = step * randInt(Math.ceil(20 / step), Math.floor((level >= 3 ? 300 : 200) / step));
  const r = n * p / 100;
  if (reverse){
    const findWhole = Math.random() < 0.5;
    if (findWhole){
      const wrong = pcDistractors(n, [r * p / 100, n / 2, n * 2, r + p, r * 10, n + r, n - r], 3, v => v > 0 && Number.isInteger(v), () => n + step * randInt(-5, 5));
      return {
        type: 'choice', id: 'of-w-' + p + '-' + r,
        prompt: pcQ(pcPct(p) + ' ממספר הם ' + r + '. מהו המספר?'),
        options: pcChoice(n, wrong, pcNum),
        explain: pcStepsToWhole(p, r, false),
        check: { kind: 'whole', p, r, answer: n }, optionsClass: 'pc-options-num'
      };
    }
    const wrong = pcDistractors(p, [p + 10, p - 10, 100 - p, r, p / 2, p * 2, p + 5, p - 5], 3, v => v > 0 && v < 100 && Number.isInteger(v), () => 5 * randInt(1, 19));
    return {
      type: 'choice', id: 'of-p-' + r + '-' + n,
      prompt: pcQ('כמה אחוז הם ' + r + ' מתוך ' + n + '?'),
      options: pcChoice(p, wrong, pcPct),
      explain: pcLtr(r + ' ÷ ' + n + ' = ' + pcNum(p / 100) + ' = ' + pcPct(p)) + '.',
      check: { kind: 'which', r, n, answer: p }, optionsClass: 'pc-options-pct'
    };
  }
  const wrong = pcDistractors(r, [n * p / 10, n - r, r * 2, r / 2, p, r + 10, r - 10, r + step, n / p], 3, v => v > 0 && Number.isInteger(v), () => r + randInt(-8, 8));
  const hint = pcOfHint(p);
  return {
    type: 'choice', id: 'of-' + level + '-' + p + '-' + n,
    prompt: level === 4 ? pcQ(pickOne(PC_OF_STORIES)(n, p)) : pcQ('כמה זה ' + pcPct(p) + ' מ-' + n + '?'),
    options: pcChoice(r, wrong, pcNum),
    explain: pcPct(p) + ' מ-' + n + ' = ' + pcLtr(n + ' × ' + p + ' ÷ 100 = ' + r) + (hint ? ' (' + pcPct(p) + ' זה ' + hint + ').' : '.'),
    check: { kind: 'of', p, n, answer: r }, optionsClass: 'pc-options-num'
  };
}
registerPcGame({
  key: 'of', icon: '🧮', title: 'אחוז מכמות', subtitle: 'כמה זה 25% מ-80?',
  levels: ['50% ו-10%', '25%, 75% ו-20%', 'כל אחוז עגול', 'שאלות מילוליות', 'מוצאים את השלם או את האחוז'],
  make: pcOfQuestion
});

/* ---- 6. which is bigger? ---- */
// two amounts side by side (left to right) and the > = < buttons between them
function pcItem(kind, p, extra){
  // a Hebrew phrase ("25% מ-80") keeps its own right-to-left order inside the left-to-right row
  if (kind === 'of') return { kind, value: extra.a * extra.b / 100, html: '<span class="pc-of" dir="rtl">' + pcPct(extra.a) + ' מ-' + extra.b + '</span>' };
  if (kind === 'num') return { kind, value: p, html: pcNum(p) };
  return { kind, value: p, html: pcForm(p, kind, 40) };
}
function pcCompareQuestion(level){
  const percents = [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90];
  let A, B;
  const equal = Math.random() < (level === 3 ? 0.45 : 0.2);
  if (level === 4){
    const a = pickOne([10, 20, 25, 50]), b = 4 * randInt(5, 25);
    A = pcItem('of', 0, { a, b });
    if (Math.random() < 0.4) B = pcItem('of', 0, { a: b, b: a });                        // a% of b = b% of a
    else {
      const v = A.value, d = pickOne([-2, -1, 1, 2, 0]);
      B = pcItem('num', Math.max(1, v + d * Math.max(1, Math.round(v / 10))));
    }
  } else {
    const pa = level === 5 ? pickOne([12.5, 37.5, 62.5, 35, 45, 55, 65]) : pickOne(percents);
    let pb;
    if (equal) pb = pa;
    else if (level === 5) pb = pa + pickOne([-5, -2.5, 2.5, 5]);
    else { do { pb = pickOne(percents); } while (pb === pa); }
    const kinds = { 1: ['p', 'f'], 2: ['p', 'd'], 3: pickOne([['p', 'f'], ['p', 'd'], ['f', 'd']]), 5: pickOne([['p', 'f'], ['f', 'd'], ['p', 'd']]) }[level];
    const flip = Math.random() < 0.5;
    A = pcItem(kinds[flip ? 1 : 0], pa);
    B = pcItem(kinds[flip ? 0 : 1], pb);
    if (B.kind === 'f' && !Number.isInteger(pb * 2)) B = pcItem('p', pb);
  }
  const op = pcClose(A.value, B.value) ? '=' : A.value > B.value ? '>' : '<';
  const show = it => it.kind === 'of' ? pcLtr(pcNum(it.value)) : it.kind === 'p' || it.kind === 'num' ? '' : ' = ' + pcPct(it.value);
  return {
    type: 'choice', id: 'cmp-' + A.html + '-' + B.html, keepOrder: true, ltrOptions: true,
    prompt: pcQ('מה גדול יותר?') +
      '<div class="pc-compare" dir="ltr"><span class="pc-compare-item">' + A.html + '</span>' +
      '<span class="pc-compare-op" data-fill="' + op + '">?</span>' +
      '<span class="pc-compare-item">' + B.html + '</span></div>',
    options: ['>', '=', '<'].map(x => ({ html: x, ok: x === op, value: x })),
    // each amount with its value in a left-to-right block of its own, then the answer on its own line
    explain: [A, B].filter(it => show(it)).map(it => pcLtr(it.html + (it.kind === 'of' ? ' = ' + show(it) : show(it)), 'pc-expl-box')).join(' ') +
      '<div>ולכן ' + pcLtr(A.html + ' ' + op + ' ' + B.html, 'pc-expl-box') + '</div>',
    check: { kind: 'compare', a: A.value, b: B.value, answer: op },
    optionsClass: 'pc-options-ops'
  };
}
registerPcGame({
  key: 'compare', icon: '⚖️', title: 'מה גדול יותר?', subtitle: 'אחוז, שבר ומספר עשרוני',
  levels: ['אחוז מול שבר', 'אחוז מול מספר עשרוני', 'לפעמים הם שווים', 'אחוז מכמות', 'ממש קרובים'],
  make: pcCompareQuestion
});

/* ---- 7. sales and prices ---- */
function pcTag(price, change){
  return '<div class="pc-tag"><span class="pc-tag-hole"></span><span class="pc-tag-price">' + pcMoney(price) + '</span>' +
    (change ? '<span class="pc-tag-change">' + pcLtr(change) + '</span>' : '') + '</div>';
}
function pcSaleQuestion(level){
  const pick = { 1: [50, 10], 2: [20, 25], 3: [5, 15, 30, 40, 60, 75], 4: [10, 20, 25, 50], 5: [10, 20, 25, 30, 40, 50, 75] }[level];
  const p = pickOne(pick);
  const step = pcStepFor(p, 10);                       // the price is chosen so every amount is whole shekels
  const price = step * randInt(Math.ceil(20 / step), Math.floor((level >= 3 ? 400 : 300) / step));
  const off = price * p / 100;
  if (level === 4){
    const now = price + off;
    const wrong = pcDistractors(now, [price - off, off, price + p, now + off, price * 2], 3, v => v > 0, () => now + 10 * randInt(-4, 4));
    return {
      type: 'choice', id: 'up-' + p + '-' + price,
      prompt: pcQ('המחיר התייקר ב-' + pcPct(p) + '. מה המחיר החדש?') + pcTag(price, '+' + pcPct(p)),
      options: pcChoice(now, wrong, pcMoney),
      explain: pcPct(p) + ' מ-' + pcMoney(price) + ' = ' + pcMoney(off) + '. המחיר החדש: ' + pcLtr(price + ' + ' + pcNum(off) + ' = ' + pcNum(now)) + PC_SHEKEL + '.',
      check: { kind: 'up', price, p, answer: now }, optionsClass: 'pc-options-num'
    };
  }
  if (level === 5){
    if (Math.random() < 0.5){
      const wrong = pcDistractors(p, [p + 10, p - 10, 100 - p, off, p / 2, p + 5, p - 5], 3, v => v > 0 && v < 100 && Number.isInteger(v), () => 5 * randInt(1, 19));
      return {
        type: 'choice', id: 'which-' + price + '-' + p,
        prompt: pcQ('המחיר ירד מ-' + pcMoney(price) + ' ל-' + pcMoney(price - off) + '. כמה אחוז הנחה?') + pcTag(price - off, ''),
        options: pcChoice(p, wrong, pcPct),
        explain: 'ההנחה: ' + pcLtr(price + ' − ' + pcNum(price - off) + ' = ' + pcNum(off)) + PC_SHEKEL + '. ' + pcLtr(pcNum(off) + ' ÷ ' + price + ' = ' + pcPct(p)) + '.',
        check: { kind: 'which', r: off, n: price, answer: p }, optionsClass: 'pc-options-pct'
      };
    }
    const pay = price - off;
    const wrong = pcDistractors(price, [pay + off * 2, pay + p, pay * 2, pay + pay * p / 100], 3, v => v > pay, () => price + 10 * randInt(-4, 4));
    return {
      type: 'choice', id: 'orig-' + price + '-' + p,
      prompt: pcQ('אחרי הנחה של ' + pcPct(p) + ' משלמים ' + pcMoney(pay) + '. מה היה המחיר לפני ההנחה?') + pcTag(pay, '−' + pcPct(p)),
      options: pcChoice(price, wrong, pcMoney),
      explain: 'משלמים ' + pcPct(100 - p) + ' מהמחיר: ' + pcLtr(pcPct(100 - p) + ' = ' + pcNum(pay)) + ', ולכן ' + pcLtr('100% = ' + price) + PC_SHEKEL + '.',
      check: { kind: 'orig', pay, p, answer: price }, optionsClass: 'pc-options-num'
    };
  }
  const askSave = level === 3 && Math.random() < 0.5;
  const answer = askSave ? off : price - off;
  const wrong = pcDistractors(answer, [askSave ? price - off : off, price - p, price * p / 10, price + off, answer + 10, answer - 10], 3, v => v > 0 && v < price + off, () => answer + 5 * randInt(-6, 6));
  return {
    type: 'choice', id: 'sale-' + (askSave ? 's' : 'p') + '-' + p + '-' + price,
    prompt: pcQ(askSave ? 'כמה שקלים חוסכים בהנחה?' : 'כמה משלמים אחרי ההנחה?') + pcTag(price, '−' + pcPct(p)),
    options: pcChoice(answer, wrong, pcMoney),
    explain: 'ההנחה: ' + pcPct(p) + ' מ-' + pcMoney(price) + ' = ' + pcMoney(off) +
      (askSave ? '' : '. משלמים: ' + pcLtr(price + ' − ' + pcNum(off) + ' = ' + pcNum(price - off)) + PC_SHEKEL) + '.',
    check: { kind: askSave ? 'save' : 'pay', price, p, answer }, optionsClass: 'pc-options-num'
  };
}
registerPcGame({
  key: 'sale', icon: '🏷️', title: 'הנחות ומחירים', subtitle: 'אחוזים בחנות',
  levels: ['הנחה של 50% ו-10%', 'הנחה של 20% ו-25%', 'כמה חוסכים, כמה משלמים', 'התייקרות', 'כמה אחוז ההנחה? מה היה המחיר?'],
  make: pcSaleQuestion
});
