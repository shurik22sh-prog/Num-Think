'use strict';
// Focused tests of the number-line section (grade 7, signed numbers).
// The numbers are read back from what the child SEES (the html of a question, a card, an answer) by a small parser written here,
// and compared with what the game says is right - so a wrong sign, a wrong order or a wrong sum cannot pass.

const H = require('../harness');
const out = [];
function test(name, fn){
  try { const r = fn(); out.push({ name, pass: r.pass !== false, info: r.info || null }); }
  catch (e){ out.push({ name, pass: false, info: 'THREW: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e) }); }
}
const N = 300;
const MINUS = '−';

// ----- what is written on the screen -> a number -----
const plainText = html => html.replace(/<span class="nl-frac"><span class="nl-frac-n">(\d+)<\/span><span class="nl-frac-d">(\d+)<\/span><\/span>/g, ' $1/$2')
  .replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
function evalText(s){
  s = s.trim();
  if (s.startsWith(MINUS + '(') && s.endsWith(')')) return -evalText(s.slice(2, -1));
  if (s.startsWith(MINUS + '|') && s.endsWith('|')) return -Math.abs(evalText(s.slice(2, -1)));
  if (s.startsWith('|') && s.endsWith('|')) return Math.abs(evalText(s.slice(1, -1)));
  const sign = s.startsWith(MINUS) ? -1 : 1, body = s.replace(MINUS, '').trim();
  const m = /^(?:(\d+(?:\.\d+)?))?\s*(?:(\d+)\/(\d+))?$/.exec(body);
  if (!m || (!m[1] && !m[2])) throw new Error('not a number: "' + s + '"');
  return sign * ((m[1] ? +m[1] : 0) + (m[2] ? m[2] / m[3] : 0));
}
const evalHtml = html => evalText(plainText(html));
const same = (a, b) => Math.abs(a - b) < 1e-9;
const mathSpans = html => [...html.matchAll(/<span class="nl-math[^"]*" dir="ltr">((?:<span class="nl-frac">.*?<\/span><\/span>|[^<]|<(?!\/span>))*)<\/span>/g)].map(m => m[1]);

function load(seed){ const p = H.loadProject(); p.seed(seed); return p; }

function run(){
  const p = load(1);
  const games = p.evalIn('NL_GAMES'), quiz = games.filter(g => g.kind === 'quiz');
  const game = key => games.find(g => g.key === key);
  const correct = q => q.options.filter(o => o.correct);

  test('NL-1 registry: seven screens (the explorer and six games), every game has six levels', () => {
    const keys = games.map(g => g.key).join();
    return { pass: keys === 'explore,place,order,read,compare,opposite,jump' && quiz.every(g => g.maxTier === 6 && typeof g.makeQuestion === 'function'), info: keys };
  });

  test('NL-2 every game on every level: a complete question - one right answer among different options, a target on the line, distinct numbers to order; nothing broken in the text or the drawing (' + N + ' per level)', () => {
    const bad = []; let n = 0;
    for (const g of quiz) for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
      const q = g.makeQuestion(t), tag = g.key + ' t' + t + ': '; n++;
      if (!q.prompt || !q.explain || !q.id) bad.push(tag + 'missing text');
      if (q.type === 'choice'){
        if (correct(q).length !== 1) bad.push(tag + correct(q).length + ' right answers');
        if (q.options.length < 2 || q.options.length > 4) bad.push(tag + q.options.length + ' options');
        if (new Set(q.options.map(o => o.html)).size !== q.options.length) bad.push(tag + 'two options look alike: ' + q.options.map(o => plainText(o.html)).join(' | '));
        if (g.key !== 'compare' && g.key !== 'jump' && g.key !== 'opposite' && q.options.length !== 4) bad.push(tag + 'fewer than 4 options');
      } else if (q.type === 'place'){
        const step = q.axis.step || 1;
        if (q.target < q.axis.min || q.target > q.axis.max || (q.target - q.axis.min) % step) bad.push(tag + 'target off the line: ' + q.target);
        if (!q.say(q.axis.min)) bad.push(tag + 'no hint');
      } else if (q.type === 'order'){
        const values = q.items.map(it => evalHtml(it.html));
        if (new Set(values.map(v => v.toFixed(9))).size !== values.length) bad.push(tag + 'two equal numbers: ' + values.join(','));
        if (q.items.length < 4) bad.push(tag + 'only ' + q.items.length + ' numbers');
      } else bad.push(tag + 'unknown type ' + q.type);
      const html = [q.prompt, q.explain, q.axis ? p.ctx.nlAxisSvg(q.axis) : '', q.after ? p.ctx.nlAxisSvg(q.after) : ''].concat((q.options || []).map(o => o.html), (q.items || []).map(o => o.html)).join(' ');
      if (/NaN|undefined|null|Infinity/.test(html)) bad.push(tag + 'broken text: ' + html.match(/.{0,30}(NaN|undefined|null|Infinity).{0,20}/)[0]);
      if (bad.length > 5) return { pass: false, info: bad.slice(0, 5).join(' ; ') };
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : n + ' questions' };
  });

  test('NL-3 place and read: the target tick has no number written on it; the right answer is the number that really sits there; each level uses its own kind of line', () => {
    const bad = [], rules = { 1: s => s.den === 1 && s.mult === 1, 2: s => s.den === 1 && s.mult === 1 && s.max === 10, 3: s => [2, 5, 10].includes(s.mult), 4: s => [2, 4].includes(s.den), 5: s => s.den === 10, 6: s => [3, 5].includes(s.den) };
    for (const key of ['place', 'read']) for (let t = 1; t <= 6; t++) for (let i = 0; i < N; i++){
      const q = game(key).makeQuestion(t), spec = q.axis, tag = key + ' t' + t + ': ';
      const k = key === 'place' ? q.target : spec.marks[0].k;
      const value = k * spec.mult / spec.den;
      if (!rules[t](spec)) bad.push(tag + 'wrong kind of line');
      if (spec.label(k) !== '') bad.push(tag + 'the line writes the answer ' + spec.label(k));
      if (key === 'place' && !same(evalText(plainText(mathSpans(q.prompt)[0])), value)) bad.push(tag + 'asks for ' + plainText(q.prompt) + ' but the target is ' + value);
      if (key === 'read' && !same(evalHtml(correct(q)[0].html), value)) bad.push(tag + 'marked ' + value + ', right answer ' + plainText(correct(q)[0].html));
      if (key === 'read' && q.options.filter(o => same(evalHtml(o.html), value)).length !== 1) bad.push(tag + 'two options are right');
      // the numbers written on the line are true
      for (let u = spec.min; u <= spec.max; u++) if (spec.label(u) && !same(evalText(spec.label(u)), u * spec.mult / spec.den)) bad.push(tag + 'a label lies: ' + spec.label(u));
      if (t === 4 && value === Math.round(value)) bad.push(tag + 'a whole number on the halves level');
      if (bad.length > 4) return { pass: false, info: bad.slice(0, 5).join(' ; ') };
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : '12 game-levels, ' + N + ' each' };
  });

  test('NL-4 order: the order the screen accepts is the order of the numbers as they are read off the cards (also expressions like -(-3) and |-5|), both directions; levels 1-3 have negatives', () => {
    const bad = []; const dirs = new Set();
    for (let t = 1; t <= 6; t++) for (let i = 0; i < N; i++){
      const q = game('order').makeQuestion(t);
      q.items.forEach(it => { if (!same(evalHtml(it.html), it.num.n / it.num.d)) bad.push('t' + t + ' card ' + plainText(it.html) + ' is stored as ' + it.num.n + '/' + it.num.d); });
      const values = q.items.map(it => evalHtml(it.html)).sort((a, b) => a - b);
      if (q.descending) values.reverse();
      const told = plainText(mathSpans(q.explain)[0]).split(/[<>]/).map(evalText);
      if (told.join() !== values.join()) bad.push('t' + t + ' explanation order ' + told.join() + ' vs ' + values.join());
      if (q.descending !== q.prompt.includes('מהגדול')) bad.push('t' + t + ' direction text');
      if (t <= 3 && values.filter(v => v < 0).length < 2) bad.push('t' + t + ' too few negatives');
      dirs.add(t + (q.descending ? 'd' : 'a'));
      if (bad.length > 4) break;
    }
    if (['1d', '2d'].some(x => dirs.has(x))) bad.push('levels 1-2 should only go up');
    if (!dirs.has('3d') || !dirs.has('3a')) bad.push('level 3 should go both ways');
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('NL-5 compare: the right sign matches the two numbers shown; the colder / warmer place is the lower / higher temperature', () => {
    const bad = []; let equal = 0;
    for (let t = 1; t <= 6; t++) for (let i = 0; i < N; i++){
      const q = game('compare').makeQuestion(t);
      if (t < 6){
        const sides = /<span>(.*)<\/span> <span class="nl-box">\?<\/span> <span>(.*)<\/span><\/span>$/.exec(q.prompt);
        const a = evalHtml(sides[1]), b = evalHtml(sides[2]), want = same(a, b) ? '=' : a < b ? '<' : '>';
        if (want === '=') equal++;
        if (plainText(correct(q)[0].html) !== want) bad.push('t' + t + ' ' + a + ' ? ' + b + ' accepts ' + plainText(correct(q)[0].html));
        if (q.options.map(o => plainText(o.html)).join('') !== '<=>') bad.push('t' + t + ' signs ' + q.options.map(o => plainText(o.html)).join(''));
      } else {
        const temps = {}; q.options.forEach(o => { const m = new RegExp(o.html + ' <span class="nl-math" dir="ltr">([^<]*)</span>').exec(q.prompt); temps[o.html] = evalText(m[1]); });
        const all = Object.values(temps), want = q.prompt.includes('קר') ? Math.min(...all) : Math.max(...all);
        if (temps[correct(q)[0].html] !== want) bad.push('t6 ' + JSON.stringify(temps) + ' accepts ' + correct(q)[0].html);
      }
      if (bad.length > 4) break;
    }
    return { pass: !bad.length && equal > 0, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok, ' + equal + ' of the pairs are equal' };
  });

  test('NL-6 opposite numbers and absolute value: the right answer is computed from what the question shows', () => {
    const bad = [];
    for (let t = 1; t <= 6; t++) for (let i = 0; i < N; i++){
      const q = game('opposite').makeQuestion(t), shown = mathSpans(q.prompt).map(plainText), right = correct(q)[0];
      let want;
      if (t <= 2) want = -evalText(shown[0]);
      else if (t === 3) want = Math.abs(evalText(shown[0]));
      else if (t === 4){ const k = evalText(shown[0]); if (plainText(right.html) !== k + ' ו-' + MINUS + k) bad.push('t4 ' + k + ' accepts ' + plainText(right.html)); continue; }
      else if (t === 5) want = evalText(shown[0]);
      else want = q.prompt.includes('הנגדי') ? -evalText(shown[0]) : evalText(shown[0]);
      if (!same(evalHtml(right.html), want)) bad.push('t' + t + ' ' + shown[0] + ' accepts ' + plainText(right.html));
      if (q.options.filter(o => same(evalHtml(o.html), want)).length !== 1) bad.push('t' + t + ' two right answers for ' + shown[0]);
      if (bad.length > 4) break;
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('NL-7 jumps: the landing point is the start plus the jumps, on the line; the story words agree with the direction; distance and middle are right', () => {
    const bad = [], up = ['עלתה', 'עולה', 'הפקידו'], down = ['ירדה', 'יורדת', 'צוללת', 'משכו']; const stories = new Set();
    for (let t = 1; t <= 6; t++) for (let i = 0; i < N; i++){
      const q = game('jump').makeQuestion(t);
      if (t <= 4){
        const deltas = q.jumps.map(j => j.to - j.from), end = q.start + deltas.reduce((a, b) => a + b, 0);
        if (end !== q.target) bad.push('t' + t + ' lands on ' + q.target + ' instead of ' + end);
        if (q.jumps.some(j => j.to < -10 || j.to > 10)) bad.push('t' + t + ' jumps off the line');
        const bold = [...q.prompt.matchAll(/<b>([^<]*)<\/b>/g)].map(m => m[1]);
        if (t === 1 && !(deltas[0] > 0 && bold[0].includes('ימינה') && bold[0].startsWith(deltas[0] + ' '))) bad.push('t1 ' + bold[0] + ' ' + deltas[0]);
        if (t === 2 && !(deltas[0] < 0 && bold[0].includes('שמאלה') && q.start >= 0 && q.target < 0)) bad.push('t2 does not cross 0: ' + q.start + ' -> ' + q.target);
        if (t === 3){ const verb = bold[0]; stories.add(verb); if (!(deltas[0] > 0 ? up : down).includes(verb)) bad.push('t3 "' + verb + '" with ' + deltas[0]); }
        if (t === 3 && q.prompt.includes('פני הים') && (q.start > 0 || q.target > 0)) bad.push('a submarine above the sea: ' + q.start + ' -> ' + q.target);
        if (t === 4 && !(deltas[0] > 0 && deltas[1] < 0 && bold[0] === deltas[0] + ' ימינה' && bold[1] === -deltas[1] + ' שמאלה')) bad.push('t4 ' + bold.join() + ' ' + deltas.join());
      } else {
        const [a, b] = mathSpans(q.prompt).map(s => evalText(plainText(s))), right = correct(q)[0], dist = Math.abs(b - a);
        if (t === 5){ const want = dist + (b > a ? 'R' : 'L'); if (right.key !== want) bad.push('t5 ' + a + '->' + b + ' accepts ' + right.key); }
        else { const want = q.middle ? (a + b) / 2 : dist; if (!same(evalHtml(right.html), want) || !Number.isInteger(want)) bad.push('t6 ' + a + ',' + b + ' accepts ' + plainText(right.html)); }
      }
      if (bad.length > 4) break;
    }
    return { pass: !bad.length && stories.size === 7, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok, ' + stories.size + ' story verbs seen' };
  });

  test('NL-8 the drawing and the pointing: ticks are evenly spaced and grow to the right, tapping a tick gives that tick (wide and narrow screen), tapping outside stops at the end; marks sit on their number', () => {
    const bad = [];
    for (const width of [1000, 520]) for (let t = 1; t <= 6; t++) for (let i = 0; i < 40; i++){
      const spec = Object.assign({ width }, game('place').makeQuestion(t).axis);
      const xs = []; for (let k = spec.min; k <= spec.max; k++) xs.push(p.ctx.nlX(spec, k));
      xs.forEach((x, i2) => { if (p.ctx.nlSnap(spec, x) !== spec.min + i2 || p.ctx.nlSnap(spec, x + (xs[1] - xs[0]) * 0.4) !== Math.min(spec.max, spec.min + i2)) bad.push('t' + t + ' snap at tick ' + i2); });
      if (xs.some((x, i2) => i2 && Math.abs((x - xs[i2 - 1]) - (xs[1] - xs[0])) > 1e-9 || (i2 && x <= xs[i2 - 1]))) bad.push('t' + t + ' uneven');
      if (p.ctx.nlSnap(spec, -500) !== spec.min || p.ctx.nlSnap(spec, 5000) !== spec.max) bad.push('t' + t + ' outside');
      const svg = p.ctx.nlAxisSvg(Object.assign({}, spec, { marks: [{ k: spec.max - 1, kind: 'good', text: 'x' }] }));
      const ticks = (svg.match(/class="nl-tick/g) || []).length, circle = /<circle cx="([\d.]+)"/.exec(svg);
      if (ticks !== xs.length) bad.push('t' + t + ' ' + ticks + ' ticks for ' + xs.length + ' places');
      if (Math.abs(+circle[1] - p.ctx.nlX(spec, spec.max - 1)) > 0.06) bad.push('t' + t + ' mark misplaced');
      if (bad.length > 4) break;
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('NL-9 left to right: no minus sign and no sign like < > sits bare inside the Hebrew text', () => {
    const bare = html => {
      const stack = []; let text = '';
      for (const m of html.matchAll(/<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi)){
        if (m[4] !== undefined){ if (!stack.some(Boolean)) text += m[4]; continue; }
        if (m[1]) stack.pop(); else if (!/^br$/i.test(m[2])) stack.push(/dir="ltr"/.test(m[3]));
      }
      return new RegExp(MINUS + '|&lt;|&gt;|(^|[^\\u0590-\\u05FF])-\\d').test(text) ? text.trim() : null;          // "מ-0" is a Hebrew hyphen, not a minus
    };
    const bad = [];
    for (const g of quiz) for (let t = 1; t <= 6; t++) for (let i = 0; i < 80; i++){
      const q = g.makeQuestion(t);
      const parts = [q.prompt, q.explain].concat((q.options || []).map(o => o.html), (q.items || []).map(o => o.html), q.type === 'place' ? [q.say(q.axis.min)] : [], g.rule ? [g.rule(t)] : []);
      // answer buttons that are a whole number or expression are wrapped by nlMath; plain names (cities) have no signs
      parts.forEach(h => { const b = bare(h); if (b) bad.push(g.key + ' t' + t + ': "' + b.slice(0, 70) + '"'); });
      if (bad.length > 4) return { pass: false, info: bad.slice(0, 4).join(' ; ') };
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 4).join(' ; ') : 'ok' };
  });

  test('NL-10 playing each game with the buttons: a wrong answer is marked and does not finish, the right one shows the explanation and the next-question button; four clean questions raise the level', () => {
    const bad = [];
    const q = load(10);
    for (const key of ['place', 'order', 'read', 'compare', 'opposite', 'jump']){
      const g = q.evalIn('NL_GAMES').find(x => x.key === key), el = s => q.doc.getElementById('nl-' + key + '-' + s);
      let last = null; const make = g.makeQuestion; g.makeQuestion = tier => (last = make.call(g, tier));
      for (let round = 0; round < 8; round++){
        el('next-btn').classList.add('hidden');
        q.ctx.nlAsk(g);
        const answer = el('answer'), slip = round === 0;                        // only the first round makes a mistake
        if (last.type === 'choice'){
          const buttons = answer.children, right = correct(last)[0].html;
          if (slip){ buttons.find(b => b.innerHTML !== right).click(); if (el('explanation').innerHTML) bad.push(key + ': a wrong answer was accepted'); }
          buttons.find(b => b.innerHTML === right).click();
        } else if (last.type === 'place'){
          const [left, check, rightBtn] = answer.children[0].children;
          const target = last.target, step = last.axis.step || 1;
          let at = last.axis.min <= 0 && last.axis.max >= 0 ? 0 : last.axis.min;
          rightBtn.click(); at += step;
          if (slip){ if (at === target){ rightBtn.click(); at += step; } check.click(); if (!el('next-btn').classList.contains('hidden') || !el('explanation').innerHTML) bad.push(key + ': a wrong place was accepted or got no hint'); }
          while (at !== target){ if (at < target){ rightBtn.click(); at += step; } else { left.click(); at -= step; } }
          check.disabled = false; check.click();
        } else {
          const cards = answer.children[1].children;
          const sorted = cards.map((b, i) => ({ b, v: evalHtml(b.innerHTML) })).sort((a, b) => (a.v - b.v) * (last.descending ? -1 : 1));
          if (slip){ sorted[sorted.length - 1].b.click(); if (answer.children[0].children.some(s => s.innerHTML)) bad.push(key + ': a card out of order was placed'); }
          sorted.forEach(s => s.b.click());
        }
        if (el('next-btn').classList.contains('hidden') || el('explanation').innerHTML !== last.explain) bad.push(key + ' round ' + round + ': not finished');
        if (bad.length > 4) break;
      }
      // round 0 had a mistake; rounds 1-4 were clean -> level 2, then 3 clean ones
      const prog = q.ctx.nlLoadProgress(key);
      if (prog.tier !== 2 || prog.streak !== 3) bad.push(key + ': level ' + prog.tier + ' streak ' + prog.streak + ' (expected 2 / 3)');
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : '6 games played, 8 questions each' };
  });

  test('NL-11 numbers as written: whole, decimal and mixed, with a real minus; fractions are reduced and there is no "minus zero"', () => {
    const t = (n, d, style) => p.ctx.nlText(p.ctx.nlNum(n, d), style);
    const got = [t(-3), t(-15, 10), t(-5, 3), t(2, 4), t(-1, 2, 'frac'), t(0, 5), t(-0, 1), t(7, 2, 'frac')].join(';');
    const want = [MINUS + '3', MINUS + '1.5', MINUS + '1 2/3', '0.5', MINUS + '1/2', '0', '0', '3 1/2'].join(';');
    return { pass: got === want, info: got === want ? got : got + ' (expected ' + want + ')' };
  });

  return out;
}

module.exports = { run };
