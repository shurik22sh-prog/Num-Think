'use strict';
// Focused tests of the Archimedes-book section (chapter 17, grade 7).
// The answer key below was worked out separately from the book: options by their text, expressions by their VALUE at
// chosen numbers - so a wrong answer in the data shows up even though the data is consistent with itself.

const H = require('../harness');
const out = [];
function test(name, fn){
  try { const r = fn(); out.push({ name, pass: r.pass !== false, info: r.info || null }); }
  catch (e){ out.push({ name, pass: false, info: 'THREW: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e) }); }
}

// every variable is 12 when an expression is valued here
const AT = 12;
const T = 'נכון', F = 'לא נכון';
const KEY = {
  1: [T, [5, 4, 3], T, 'לא'],
  3: ['לא: סכום הזוויות'],
  4: [[5, 6, 7], ['x+30', '30+x']],
  5: [[4, 7], [12 + AT]],
  6: [[3, 5], '20−t'],
  7: [null, '100−a', 'לא: לבר'],
  8: [[25, 15, 10, 8], 'x+5'],
  9: [[30 + AT], [30 - AT]],
  11: [['קיבלה עוד 10', 'בעוד 10 שנים']],
  12: [null, ['6·n', 'n·6']],
  13: [['5+x', 'x+5']],
  14: [[90, 70, 40, 20], [10 * AT]],
  15: ['שגדול ב־8 ממכפלת 2'],
  16: ['שקטן ב־7 ממכפלת 3', 'שגדול ב־9 ממכפלת 4'],
  17: [[5 * AT + 7], [3 * AT - 2]],
  18: [[12], [9], ['36:x', '36/x']],
  19: [[30, 40], ['10·x', 'x·10']],
  20: [[25, 20, 10, 5], 'a/4'],
  21: [T, null],
  22: [['m/5', '1/5·m', '0.2·m']],
  23: ['1/3·y', [2 * AT / 5]],
  24: ['שגדול ב־6 ממחצית'],
  25: ['שגדול ב־1 משליש', 'שקטן ב־3 מרבע'],
  26: [[AT / 4 + 3], [AT / 10 - 5]],
  27: [[2 * AT + 14, 7 * AT], [2 * AT + 12, 6 * AT], [9 + 2 * AT, 4.5 * AT]],
  28: [[7 * AT], [AT + 7.5], [AT / 2], [20 - AT]],
  29: [[AT + 40], [0.75 * AT]],
  30: [['24:x', '24/x']],
  31: [['3:x', 'x+3', 'x−3', '3−x', 'x·3', 'x:3']],
  32: ['פי 8 מ־t', 'חצי מ־m'],
  33: [[AT, AT - 7], ['k−6', 'k−1']],
  34: [[AT - 6], null],
  35: [F, F],
  36: [[AT - 3], [9 - AT], [10 - AT], [8 - AT]],
  37: [[0, 1, 1, 0, 0, 0], [0, 1, 0, 1, 0, 1]],
  38: ['t·4', 't·4+5', null],
  39: [T, null, ['2+n·4', '2+4·n']],
  40: [null, [200 + 4 * AT], [3], '200+3·x'],
  41: [['4·x:3', '4:x+3', '3·x−4']]
};

const plain = s => s.replace(/<[^>]*>/g, '').replace(/\{\{|\}\}/g, '').replace(/\[([^\/\]]+)\/([^\]]+)\]/g, '$1/$2');

function run(){
  const p = H.loadProject();
  const Q = p.evalIn('AR_QUESTIONS');
  const [arValue, arSame, arCheck, arSolution, arRecord, arTotals, arFinished, arPdfBytes] = p.evalIn("[arValue, arSame, arCheck, arSolution, arRecord, arTotals, arFinished, arPdfBytes]");
  const arr = x => Array.from(x);

  test('AR-1 the book: 41 questions numbered 1-41 in order, every part of a known type with everything it needs, every picture drawn', () => {
    const bad = [];
    if (Q.length !== 41 || Q.some((q, i) => q.n !== i + 1)) bad.push('questions ' + Q.map(q => q.n).join());
    const pics = p.evalIn('AR_PICS');
    Q.forEach(q => {
      if (!q.parts.length || q.parts.length > 5) bad.push(q.n + ': ' + q.parts.length + ' parts');
      [q.pic].concat(q.parts.map(x => x.pic)).filter(Boolean).forEach(k => { if (!pics[k]) bad.push(q.n + ': no picture ' + k); else if (/NaN|undefined/.test(pics[k]())) bad.push(k + ' broken'); });
      q.parts.forEach((part, i) => {
        const tag = q.n + '.' + i + ' ';
        if (!['choice', 'multi', 'input', 'table', 'free', 'match', 'sort'].includes(part.type) || !part.q) bad.push(tag + part.type);
        if (part.type === 'choice' && !(part.correct >= 0 && part.correct < part.options.length)) bad.push(tag + 'right option');
        if (part.type === 'multi' && !(part.correct.length && part.correct.every(c => c >= 0 && c < part.options.length))) bad.push(tag + 'right options');
        if (part.type === 'match' && !(part.correct.length === part.items.length && part.correct.every(c => c >= 0 && c < part.options.length))) bad.push(tag + 'partners');
        if (part.type === 'sort' && part.correct.length !== part.items.length) bad.push(tag + 'groups');
        if (part.type === 'table' && part.cols.length !== part.answers.length) bad.push(tag + 'columns');
      });
    });
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : '41 questions, ' + Q.reduce((n, q) => n + q.parts.length, 0) + ' parts' };
  });

  test('AR-2 the answers: each part accepts its own solution and it agrees with a key worked out separately', () => {
    const bad = []; let keyed = 0;
    Q.forEach(q => q.parts.forEach((part, i) => {
      const tag = q.n + '.' + i + ': ', key = KEY[q.n] ? KEY[q.n][i] : null, solution = arSolution(part);
      if (!arCheck(part, solution)) bad.push(tag + 'rejects its own solution ' + JSON.stringify(solution));
      if (key === null || key === undefined) return;
      keyed++;
      if (part.type === 'choice'){ const got = plain(part.options[part.correct]); if (!got.includes(key)) bad.push(tag + 'marks "' + got + '", expected ' + key); }
      else if (part.type === 'multi' || part.type === 'match'){ const got = arr(part.correct).map(c => plain(part.options[c])); if (got.length !== key.length || !key.every((k, j) => got[j].includes(k))) bad.push(tag + 'marks ' + got.join(' | ') + ', expected ' + key.join(' | ')); }
      else if (part.type === 'sort'){ if (arr(part.correct).join() !== key.join()) bad.push(tag + 'groups ' + arr(part.correct).join()); }
      else {
        const texts = part.type === 'table' ? arr(part.answers) : part.fields.map(f => f.answer);
        const vars = new Proxy({}, { get: () => AT, getOwnPropertyDescriptor: () => ({ value: AT, configurable: true }) });
        const got = texts.map(t => arValue(t, vars));
        if (got.length !== key.length || got.some((v, j) => v === null || Math.abs(v - key[j]) > 1e-9)) bad.push(tag + 'values ' + got.join() + ', expected ' + key.join());
      }
    }));
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : keyed + ' parts against the key' };
  });

  test('AR-3 wrong answers are refused: another option, a missing tick, a different number or expression, an empty field', () => {
    const bad = [];
    Q.forEach(q => q.parts.forEach((part, i) => {
      const tag = q.n + '.' + i + ': ', s = arSolution(part);
      let wrong = [];
      if (part.type === 'choice') wrong = part.options.map((_, k) => k).filter(k => k !== part.correct);
      else if (part.type === 'multi') wrong = [arr(s).slice(1), part.options.map((_, k) => k)].filter(w => w.length !== s.length);
      else if (part.type === 'input' || part.type === 'table') wrong = [s.map(() => ''), s.map((v, j) => (j === 0 ? '(' + v + ')+1' : v))];
      else if (part.type === 'free') wrong = [s.map(() => ''), s.map(() => s[0])];
      else wrong = [s.map(() => -1), arr(s).map((v, j) => (j === 0 ? (v + 1) % (part.type === 'sort' ? 2 : part.options.length) : v))];
      wrong.forEach(w => { if (arCheck(part, w)) bad.push(tag + 'accepts ' + JSON.stringify(w)); });
    }));
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('AR-4 expressions: every ordinary way of writing the same thing counts; a different or unreadable one does not', () => {
    const same = [['x+30', '30+x'], ['30 + x', '30+x'], ['10h', '10*h'], ['h·10', '10*h'], ['h×10', '10*h'], ['5k+7', '5*k+7'], ['7+k·5', '5*k+7'], ['y/4', '1/4*y'], ['y:4', '0.25*y'],
      ['0,25y', 'y/4'], ['(b:4)+3', 'b/4+3'], ['2(x+7)', '2*x+14'], ['x−3', 'x-3'], ['a+40', 'α+40'], ['0.75α', '3/4*α'], ['2y/5', '2/5*y'], ['3', '3'], ['-z+20', '20-z']];
    const different = [['x-30', '30+x'], ['3-x', 'x-3'], ['h+10', '10*h'], ['4y', 'y/4'], ['5*(k+7)', '5*k+7'], ['', '3'], ['x+', 'x+1'], ['(x+1', 'x+1'], ['y+1', 'x+1'], ['x/0', 'x'], ['alert(1)', '1'], ['2**3', '8']];
    const bad = [];
    same.forEach(([a, b]) => { if (!arSame(a, b)) bad.push('refuses ' + a + ' for ' + b); });
    different.forEach(([a, b]) => { if (arSame(a, b)) bad.push('accepts "' + a + '" for ' + b); });
    const free = (n, i, values, want) => { if (arCheck(Q[n - 1].parts[i], values) !== want) bad.push('question ' + n + ' ' + (want ? 'refuses ' : 'accepts ') + values.join(' , ')); };
    free(10, 0, ['n+1', '2n', 'n+25'], true); free(10, 0, ['n+1', '1+n+0', 'n-1'], false); free(10, 0, ['n+1', 'n+1', 'n+2'], false);
    free(21, 1, ['y/4', '0.25y', '1/4·y'], true); free(21, 1, ['y/4', 'y:4', '0.25y'], false);
    free(34, 1, ['g-1', 'g-5'], true); free(34, 1, ['g-6', 'g-1'], false);
    free(38, 2, ['t', '2t+1'], true); free(38, 2, ['4t', 't'], false);
    free(2, 0, ['70', '1.5'], true); free(2, 0, ['70', '-3'], false); free(2, 1, ['-3', '0'], true); free(2, 1, ['-3', '50'], false);
    free(7, 0, ['100-1', '99', '100 − 15', '85', '100-30', '70'], true); free(7, 0, ['99', '99', '100-15', '85', '100-30', '70'], false);
    free(39, 1, ['0', '2', '6', '26'], true); free(39, 1, ['10', '40', '6', '26'], false);
    free(40, 0, ['200+5*4', '220', '4·10+200', '240', '200+20·4', '280'], true);
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 6).join(' ; ') : same.length + ' equal, ' + different.length + ' different, the own-example questions' };
  });

  test('AR-5 score: a point for every right answer, also after mistakes; a mistake takes nothing away; a solved part stays solved', () => {
    const status = {}, bad = [];
    const eq = (got, want, what) => { if (got !== want) bad.push(what + ': ' + got + ' (expected ' + want + ')'); };
    eq(arRecord(status, 'q1-0', true), 'ok', 'first try');
    eq(arRecord(status, 'q1-0', false), 'ok', 'after solving');
    eq(arRecord(status, 'q1-1', false), 'wrong', 'a mistake');
    eq(arRecord(status, 'q1-1', false), 'wrong', 'a second mistake');
    eq(arRecord(status, 'q1-1', true), 'ok', 'right after a mistake');
    const t = arTotals(status, Q), all = Q.reduce((n, q) => n + q.parts.length, 0);
    eq(t.points, 2, 'points'); eq(t.wrong, 0, 'not right'); eq(t.open, all - 2, 'not answered');
    arRecord(status, 'q2-0', false);
    eq(arTotals(status, Q).wrong, 1, 'tried and not solved'); eq(arTotals(status, Q).points, 2, 'points after a mistake elsewhere'); eq(t.total, all, 'all');
    eq(arFinished(status, Q), false, 'finished too early');
    const full = {}; Q.forEach(q => q.parts.forEach((_, i) => arRecord(full, 'q' + q.n + '-' + i, true)));
    eq(arTotals(full, Q).points, all, 'all right'); eq(arFinished(full, Q), true, 'finished');
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.join(' ; ') : 'ok, ' + all + ' points can be earned' };
  });

  test('AR-6 the PDF file: header, one A4 page per picture, every object where the cross-reference table says, the picture bytes unchanged', () => {
    const jpeg = '\xff\xd8' + 'abc\x00\x80\xfe'.repeat(50) + '\xff\xd9';
    const bytes = arPdfBytes([{ jpeg, width: 1240, height: 1754 }, { jpeg, width: 1240, height: 1754 }]);
    const s = Array.from(bytes, b => String.fromCharCode(b)).join(''), bad = [];
    if (!s.startsWith('%PDF-1.4') || !s.trimEnd().endsWith('%%EOF')) bad.push('frame');
    if (!s.includes('/Count 2') || (s.match(/\/Type \/Page /g) || []).length !== 2) bad.push('pages');
    const xref = +/startxref\n(\d+)/.exec(s)[1];
    if (s.slice(xref, xref + 4) !== 'xref') bad.push('startxref points at ' + JSON.stringify(s.slice(xref, xref + 8)));
    const offsets = [...s.slice(xref).matchAll(/(\d{10}) 00000 n/g)].map(m => +m[1]);
    offsets.forEach((o, i) => { if (!s.slice(o).startsWith((i + 1) + ' 0 obj')) bad.push('object ' + (i + 1) + ' misplaced'); });
    if (offsets.length !== 8) bad.push(offsets.length + ' objects');
    if (s.split(jpeg).length !== 3) bad.push('picture bytes changed');
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.join(' ; ') : bytes.length + ' bytes, 8 objects' };
  });

  test('AR-7 the certificate cheers every score, and only a full score is called perfect', () => {
    const bad = [];
    for (let points = 0; points <= 85; points++){
      const words = p.ctx.arCheer(points, 85);
      if (!words) bad.push(points + ' no words');
      if (words.includes('מושלם') !== (points === 85)) bad.push(points + ' ' + words);
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  return out;
}

module.exports = { run };
