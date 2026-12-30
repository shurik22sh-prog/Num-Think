'use strict';
// Focused tests of the percentages section. Every question is plain data, so each answer is worked out again
// here with test-side arithmetic, from the facts the question rests on (its `check`):
//   - every game, every level: exactly one right answer; the answers all differ (as numbers and as drawn);
//     four answers (three for > = <); nothing like "NaN" or "undefined" on screen;
//   - coloured part, colouring, conversions, a percent of an amount, the whole from a part, which percent,
//     comparisons, sale prices: the right answer is recomputed and is a whole number where it should be;
//   - levels: each level asks what its name says (tens only, steps of 5, boards of 20 / 25 / 50, ...);
//   - memory boards: every card has exactly one partner, of the other kind, and no amount appears twice.

const H = require('../harness');
const out = [];
function test(name, fn){
  try { const r = fn(); out.push({ name, pass: r.pass !== false, info: r.info || null }); }
  catch (e){ out.push({ name, pass: false, info: 'THREW: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e) }); }
}
const N = Math.round(400 * Number(process.env.PC_SAMPLE_SCALE || 1));
const near = (a, b) => Math.abs(a - b) < 1e-9;
const isInt = v => near(v, Math.round(v));

function run(){
  const p = H.loadProject(); p.seed(7);
  const games = p.evalIn('PC_GAMES');
  const questionGames = games.filter(g => g.kind === 'question');
  const make = (key, level) => games.find(g => g.key === key).make(level);

  test('PC-1 registry: the explanation screen first, then ten games, each game with five named levels', () => {
    const keys = games.map(g => g.key).join(',');
    const ok = keys === 'learn,shaded,pictures,estimate,paint,whole,convert,memory,of,compare,sale' && games.filter(g => g.key !== 'learn').every(g => g.levels.length === 5 && g.levels.every(Boolean));
    return { pass: ok, info: keys };
  });

  test('PC-2 every question game, every level (' + N + ' each): one right answer, answers all different, 4 answers (3 for > = <), no NaN / undefined on screen', () => {
    const bad = []; let total = 0;
    for (const g of questionGames) for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = g.make(l); total++;
      const html = q.prompt + q.explain + (q.options || []).map(o => o.html).join('');
      if (/NaN|undefined|Infinity|null/.test(html)) bad.push(g.key + ' L' + l + ': bad text');
      if (q.type !== 'choice') continue;
      const right = q.options.filter(o => o.ok);
      const want = g.key === 'compare' ? 3 : 4;
      if (right.length !== 1) bad.push(g.key + ' L' + l + ': ' + right.length + ' right answers');
      if (q.options.length !== want) bad.push(g.key + ' L' + l + ': ' + q.options.length + ' answers');
      if (new Set(q.options.map(o => String(o.value))).size !== q.options.length) bad.push(g.key + ' L' + l + ': two answers with the same value ' + q.options.map(o => o.value).join('/'));
      if (new Set(q.options.map(o => o.html)).size !== q.options.length) bad.push(g.key + ' L' + l + ': two answers drawn the same');
      if (bad.length > 8) break;
    }
    return { pass: !bad.length, info: total + ' questions' + (bad.length ? ' | WRONG: ' + bad.slice(0, 6).join(' ; ') : '') };
  });

  test('PC-3 "how much is coloured": the answer is the coloured (or uncoloured) share, recomputed from the parts; levels 1-2 tens / steps of 5 on a 100-grid, level 4 pictures, level 5 asks what is NOT coloured', () => {
    const bad = [];
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('shaded', l), c = q.check;
      const shaded = c.parts.n * 100 / c.parts.d, want = c.notShaded ? 100 - shaded : shaded;
      if (!near(c.answer, want) || !isInt(want) || want <= 0 || want >= 100) bad.push('L' + l + ' ' + JSON.stringify(c));
      if (q.options.find(o => o.ok).value !== want) bad.push('L' + l + ' right option is not ' + want);
      if (l === 1 && (c.parts.d !== 100 || shaded % 10)) bad.push('L1 not tens ' + shaded);
      if (l === 2 && (c.parts.d !== 100 || shaded % 5)) bad.push('L2 not steps of 5 ' + shaded);
      if (l === 4 && c.parts.d === 100) bad.push('L4 without a picture');
      if ((l === 5) !== c.notShaded) bad.push('L' + l + ' asks the wrong side');
      if (q.options.some(o => !isInt(o.value) || o.value <= 0 || o.value >= 100)) bad.push('L' + l + ' an answer outside 1-99');
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('PC-4 "colour the percent": the cells to colour are exactly the percent of the board; boards of 100, then 20, then 25 or 50 squares', () => {
    const bad = []; const boards = {};
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('paint', l), c = q.check;
      boards[l] = (boards[l] || new Set()).add(c.cells);
      if (!near(c.target * 100 / c.cells, c.pct) || !Number.isInteger(c.target) || c.target < 1 || c.target >= c.cells) bad.push('L' + l + ' ' + JSON.stringify(c));
      if (q.cols * Math.ceil(q.cells / q.cols) !== q.cells) bad.push('L' + l + ' ragged board');
      if (l === 1 && c.pct % 10) bad.push('L1 ' + c.pct);
      if (l === 2 && c.pct % 5) bad.push('L2 ' + c.pct);
    }
    const shape = [1, 2, 3, 4, 5].map(l => [...boards[l]].sort((a, b) => a - b).join('+')).join(' | ');
    const okShape = shape === '100 | 100 | 100 | 20 | 25+50';
    return { pass: !bad.length && okShape, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') + ' | ' : '') + 'boards per level: ' + shape };
  });

  test('PC-5 fraction / decimal / percent: the right answer is the same amount; every fraction shown equals its percent; level 1 only fraction -> percent, level 3 decimals, level 4 percent -> fraction', () => {
    const bad = [];
    const asFrac = v => p.ctx.pcAsFraction(v);
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('convert', l), c = q.check;
      if (q.options.find(o => o.ok).value !== c.p) bad.push('L' + l + ' right option');
      q.options.forEach(o => {
        if (!(o.value > 0 && o.value < 100)) bad.push('L' + l + ' answer ' + o.value);
        if (c.to === 'f'){ const f = asFrac(o.value); if (!near(f.n / f.d * 100, o.value)) bad.push('L' + l + ' fraction ' + f.n + '/' + f.d + ' is not ' + o.value + '%'); }
      });
      if (l === 1 && !(c.from === 'f' && c.to === 'p')) bad.push('L1 ' + c.from + c.to);
      if (l === 3 && !(c.from === 'd' || c.to === 'd')) bad.push('L3 without a decimal');
      if (l === 4 && !(c.from === 'p' && c.to === 'f')) bad.push('L4 ' + c.from + c.to);
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('PC-6 a percent of an amount: p% of n recomputed and whole; level 1 only 50% / 10%; level 5 finds the whole (p% of it is r) or the percent (r out of n)', () => {
    const bad = []; const kinds = {};
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('of', l), c = q.check, right = q.options.find(o => o.ok).value;
      kinds[l] = (kinds[l] || new Set()).add(c.kind);
      let want;
      if (c.kind === 'of') want = c.p * c.n / 100;
      if (c.kind === 'whole') want = c.r * 100 / c.p;
      if (c.kind === 'which') want = c.r / c.n * 100;
      if (!near(right, want) || !near(c.answer, want) || !isInt(want)) bad.push('L' + l + ' ' + JSON.stringify(c));
      if (l === 1 && ![50, 10].includes(c.p)) bad.push('L1 ' + c.p + '%');
    }
    const ok5 = kinds[5].has('whole') && kinds[5].has('which') && [1, 2, 3, 4].every(l => [...kinds[l]].join() === 'of');
    return { pass: !bad.length && ok5, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') + ' | ' : '') + 'level 5 kinds: ' + [...kinds[5]].join(', ') };
  });

  test('PC-7 which is bigger: the right sign follows the two amounts; equal pairs come up (often on level 3, and a% of b = b% of a on level 4)', () => {
    const bad = []; let equal3 = 0, equal4 = 0;
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('compare', l), c = q.check;
      const want = near(c.a, c.b) ? '=' : c.a > c.b ? '>' : '<';
      if (c.answer !== want || q.options.find(o => o.ok).value !== want) bad.push('L' + l + ' ' + JSON.stringify(c));
      if (!q.ltrOptions || !q.keepOrder) bad.push('L' + l + ' signs not laid out left to right');
      if (l === 3 && want === '=') equal3++;
      if (l === 4 && want === '=') equal4++;
    }
    return { pass: !bad.length && equal3 > N * 0.25 && equal4 > N * 0.2, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') + ' | ' : '') + 'equal on level 3: ' + equal3 + '/' + N + ', level 4: ' + equal4 + '/' + N };
  });

  test('PC-8 sales and prices: what you pay, what you save, the new price, the discount percent and the old price, all recomputed and all whole shekels', () => {
    const bad = []; const kinds = new Set();
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('sale', l), c = q.check, right = q.options.find(o => o.ok).value;
      kinds.add(c.kind);
      let want;
      if (c.kind === 'pay') want = c.price * (100 - c.p) / 100;
      if (c.kind === 'save') want = c.price * c.p / 100;
      if (c.kind === 'up') want = c.price * (100 + c.p) / 100;
      if (c.kind === 'which') want = c.r / c.n * 100;
      if (c.kind === 'orig') want = c.pay * 100 / (100 - c.p);
      if (!near(right, want) || !isInt(want) || want <= 0) bad.push('L' + l + ' ' + JSON.stringify(c));
      if ((c.kind === 'pay' || c.kind === 'save' || c.kind === 'up') && !isInt(c.price * c.p / 100)) bad.push('L' + l + ' discount not whole ' + JSON.stringify(c));
      if (l === 1 && ![50, 10].includes(c.p)) bad.push('L1 ' + c.p + '%');
      if (q.options.some(o => !(o.value > 0))) bad.push('L' + l + ' a price of zero or less');
    }
    return { pass: !bad.length && kinds.size === 5, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') + ' | ' : '') + 'kinds: ' + [...kinds].join(', ') };
  });

  test('PC-9 memory boards on every level: 4 to 8 pairs, each card has exactly one partner of the other kind, no amount twice; level 1 pictures, 2 fractions, 3 decimals', () => {
    const bad = []; const sizes = [];
    for (let l = 1; l <= 5; l++) for (let i = 0; i < 100; i++){
      const cards = p.ctx.pcMemoryBoard(l);
      sizes[l] = cards.length / 2;
      const byPair = {};
      cards.forEach(c => (byPair[c.pair] = byPair[c.pair] || []).push(c));
      Object.values(byPair).forEach(list => {
        if (list.length !== 2 || list.filter(c => c.side === 'pct').length !== 1) bad.push('L' + l + ' pair ' + list.map(c => c.side).join('+'));
      });
      const other = cards.filter(c => c.side !== 'pct').map(c => c.side);
      if (l === 1 && other.some(s => s !== 'pic')) bad.push('L1 ' + other.join());
      if (l === 2 && other.some(s => s !== 'f')) bad.push('L2 ' + other.join());
      if (l === 3 && other.some(s => s !== 'd')) bad.push('L3 ' + other.join());
    }
    const okSizes = sizes.slice(1).join(',') === '4,5,6,7,8';
    return { pass: !bad.length && okSizes, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') + ' | ' : '') + 'pairs per level: ' + sizes.slice(1).join(',') };
  });

  test('PC-10 numbers are written the way they are taught: no trailing zeros, at most 4 decimals (0.125), percents like "12.5%"', () => {
    const f = p.ctx.pcNum, g = p.ctx.pcPct;
    const cases = [[0.5, '0.5'], [0.07, '0.07'], [0.125, '0.125'], [25, '25'], [12.5, '12.5'], [0.30000000000000004, '0.3']];
    const bad = cases.filter(([x, s]) => f(x) !== s).map(([x, s]) => x + ' -> ' + f(x) + ' (expected ' + s + ')');
    if (g(12.5) !== '12.5%') bad.push('pcPct(12.5) = ' + g(12.5));
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.join(' ; ') : 'ok' };
  });

  test('PC-11 which picture shows the percent: exactly one drawing has that amount, all four amounts differ, every drawing is a whole number of parts; level 1 only 100-square boards', () => {
    const bad = [];
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('pictures', l), c = q.check;
      if (c.values.filter(v => v === c.p).length !== 1 || new Set(c.values).size !== 4) bad.push('L' + l + ' ' + c.values.join('/'));
      c.values.forEach((v, k) => { if (!isInt(v * c.parts[k] / 100)) bad.push('L' + l + ' ' + v + '% of ' + c.parts[k] + ' parts'); });
      if (q.options.find(o => o.ok).value !== c.p) bad.push('L' + l + ' right drawing');
      if (l === 1 && c.parts.some(d => d !== 100)) bad.push('L1 parts ' + c.parts.join());
      if (q.options.some(o => !/<svg/.test(o.html))) bad.push('L' + l + ' an answer without a drawing');
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('PC-12 what is the whole: k squares are p% -> the whole is k * 100 / p squares (whole numbers); level 5: one square of a whole of n is 100 / n %', () => {
    const bad = []; const kinds = {};
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('whole', l), c = q.check, right = q.options.find(o => o.ok).value;
      kinds[l] = c.kind;
      const want = c.kind === 'wholeOf' ? c.k * 100 / c.p : c.k * 100 / c.whole;
      if (!near(right, want) || !near(c.answer, want) || (c.kind === 'wholeOf' && !isInt(want))) bad.push('L' + l + ' ' + JSON.stringify(c));
      if (l === 1 && c.p !== 50) bad.push('L1 ' + c.p + '%');
    }
    return { pass: !bad.length && kinds[5] === 'part' && kinds[1] === 'wholeOf', info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('PC-13 about how much: the drawing shows exactly the right answer (or 100% minus it on level 5), the other answers are at least 25 / 20 / 10 apart (by level) and between 0% and 100%', () => {
    const bad = [];
    for (let l = 1; l <= 5; l++) for (let i = 0; i < N; i++){
      const q = make('estimate', l), c = q.check, gap = l === 1 ? 25 : l <= 3 ? 20 : 10;
      const want = c.missing ? 100 - c.shown : c.shown;
      if (c.answer !== want || q.options.find(o => o.ok).value !== want || c.missing !== (l === 5)) bad.push('L' + l + ' ' + JSON.stringify(c));
      q.options.filter(o => !o.ok).forEach(o => { if (Math.abs(o.value - want) < gap || o.value < 0 || o.value > 100) bad.push('L' + l + ' ' + o.value + ' too close to ' + want); });
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('PC-14 the explanation screen: for every value 0-100 the board, "out of 100", the fraction and the decimal all show the same amount', () => {
    const bad = [];
    for (let v = 0; v <= 100; v++){
      const view = p.ctx.pcExploreView(v);
      const shaded = (view.grid.match(/#06D6A0/g) || []).length;
      if (shaded !== v) bad.push(v + ': board shows ' + shaded);
      if (view.outOf !== v + ' מתוך 100') bad.push(v + ': ' + view.outOf);
      if (Number(view.decimal) !== v / 100) bad.push(v + ': decimal ' + view.decimal);
      const nums = (view.fraction.match(/frac-stack-num">(\d+)<\/span><span class="frac-stack-bar"><\/span><span class="frac-stack-den">(\d+)/) || []);
      if (v > 0 && v < 100 && (!nums.length || !near(Number(nums[1]) / Number(nums[2]), v / 100))) bad.push(v + ': fraction');
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : '101 values ok' };
  });

  return out;
}

module.exports = { run };
