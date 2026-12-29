// checks every answer of the set theory games against a key worked out separately by hand: node _tests/check-sets.js
const fs = require('fs'), vm = require('vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'sets', 'data.js'), 'utf8') +
  '\nthis.D = { G1, G2, G3, G4, G5, G6, SLOTS, regionOf, fits, explainFor, answerOf, showSet, claimText };', ctx);
const D = ctx.D;
const bad = [], counts = {};
const check = (ok, what) => { if (!ok) bad.push(what); };
const eq = (got, want, what) => check(JSON.stringify(got) === JSON.stringify(want), what + ': got ' + JSON.stringify(got) + ', key ' + JSON.stringify(want));
const sorted = a => [...a].sort();
const quizKey = (quiz, text, what) => { eq(quiz.options[quiz.correct], text, what); check(new Set(quiz.options).size === quiz.options.length, what + ' repeated option'); };

/* game 1 */
const K1 = [
  { a: ['כדור כחול', 'ספל כחול'], b: ['עיפרון אדום', 'טוש שחור'], both: ['עט כחול', 'טוש כחול'], none: ['בננה צהובה', 'תפוח אדום'] },
  { a: ['עטלף', 'דבורה'], b: ['פינגווין'], both: ['נשר', 'ינשוף', 'ברבור'], none: ['כלב', 'צב'] },
  { a: ['4', '8', '10'], b: ['15', '17'], both: ['12', '18'], none: ['3', '7'] },
  { a: ['6', '9', '15'], b: ['8', '16'], both: ['12', '24'], none: ['10', '14'] } ];
counts.g1 = 0;
D.G1.forEach((round, r) => {
  for (const region of ['a', 'b', 'both', 'none']){
    const got = sorted(round.items.filter(i => D.regionOf(i) === region).map(i => i.name));
    eq(got, sorted(K1[r][region]), 'g1 round ' + (r + 1) + ' ' + region);
    check(got.length <= D.SLOTS[region].length, 'g1 round ' + (r + 1) + ' no room in ' + region);
  }
  counts.g1 += round.items.length;
  for (const item of round.items) for (const region in D.SLOTS) for (const [x, y] of D.SLOTS[region])
    check(D.fits(item, x, y, 0) === (region === D.regionOf(item)), 'g1 slot ' + region + ' ' + x + ',' + y + ' vs ' + item.name);
});
['הם גם כחולים וגם כלי כתיבה', 'יונה', 'לא, כי הוא לא גדול מ־10', '36'].forEach((t, i) => quizKey(D.G1[i].quiz, t, 'g1 quiz ' + (i + 1)));
check(!JSON.stringify([D.G1[0], D.G1[0].items.map(i => D.explainFor(D.G1[0], i))]).replace(D.G1[0].quiz.reveal.replace(/"/g, '\\"'), '').includes('∩'), 'g1 sign too early');

/* game 2 */
const K2 = [[3, 4], [2, 5, 7, 8], [1, 2, 3, 5, 7], [2, 4], [], [1, 2, 3, 6]];
D.G2.forEach((round, r) => {
  eq([...D.answerOf(round)].sort((x, y) => x - y), K2[r], 'g2 round ' + (r + 1));
  check(K2[r].every(n => round.pool.includes(n)), 'g2 round ' + (r + 1) + ' answer missing from the buttons');
  check([...round.A, ...round.B].every(n => round.pool.includes(n)), 'g2 round ' + (r + 1) + ' a member has no button');
});
const divisors = n => [...Array(n)].map((_, i) => i + 1).filter(k => n % k === 0);
eq(D.G2[5].A, divisors(12), 'g2 divisors of 12'); eq(D.G2[5].B, divisors(18), 'g2 divisors of 18');

/* game 3: the key, and a second opinion from a small evaluator */
const K3 = ['TFTFT', 'TFTFT', 'TTFFTF', 'TFTFTT'];
const key = x => Array.isArray(x) ? '{' + x.map(key).sort().join(',') + '}' : String(x);
counts.g3 = 0;
D.G3.forEach((round, r) => {
  eq(round.claims.map(c => c.truth ? 'T' : 'F').join(''), K3[r], 'g3 round ' + (r + 1));
  const members = round.set.map(key);
  round.claims.forEach((c, i) => {
    const truth = c.rel === 'in' ? members.includes(key(c.left)) : Array.isArray(c.left) && c.left.every(v => members.includes(key(v)));
    eq(c.truth, truth, 'g3 round ' + (r + 1) + ' claim ' + (i + 1) + ' ' + D.showSet(c.left));
    check(c.hint && c.why, 'g3 claim without hint or explanation');
    counts.g3++;
  });
});

/* game 4: each story solved again from its own numbers */
const venn = (a, b, both, total) => ({ a: a - both, both, b: b - both, none: total === undefined ? undefined : total - (a + b - both) });
const K4 = [{ a: 6, both: 3, b: 4, none: 2 }, venn(10, 8, 3), venn(14, 12, 5, 25), venn(13, 12, 13 + 12 - 20), venn(18, 15, 18 + 15 - (30 - 4), 30)];
D.G4.forEach((round, r) => {
  round.keys.forEach(k => eq(round.ans[k], K4[r][k], 'g4 round ' + (r + 1) + ' ' + k));
  check(round.keys.every(k => Number.isInteger(round.ans[k]) && round.ans[k] >= 0 && round.ans[k] < 100), 'g4 numbers');
});
eq(D.G4.map(r => (r.story.match(/\d+/g) || []).join(' ')), ['6 4 3 2', '10 8 3', '25 14 12 5', '20 13 12', '30 18 15 4'], 'g4 story numbers');

/* game 5 */
eq(D.G5.filter(r => r.type === 'build').map(r => r.n), [2, 3, 4], 'g5 sizes');
quizKey(D.G5[2].quiz, '16', 'g5 quiz');

/* game 6: the right rule frees enough rooms and nobody shares or falls out */
const K6 = [[1], [1, 2, 3], [1, 3, 5, 7, 9, 11]];
D.G6.forEach((round, r) => {
  const to = [...Array(200)].map((_, i) => round.move(i + 1));
  check(new Set(to).size === 200 && to.every(v => v >= 1), 'g6 round ' + (r + 1) + ' guests collide');
  eq([...Array(12)].map((_, i) => i + 1).filter(n => !to.includes(n)), K6[r], 'g6 free rooms round ' + (r + 1));
  check(round.rules[round.correct].hint === '' && round.rules.filter(x => x.hint === '').length === 1, 'g6 round ' + (r + 1) + ' hints');
});
eq(D.G6.map(r => r.rules[r.correct].text.replace(/<[^>]+>/g, '')), ['כל אורח עובר לחדר עם המספר הבא', 'n → n + 3', 'n → 2 · n'], 'g6 right rules');
quizKey(D.G6[0].after[0], '9', 'g6 after 1'); quizKey(D.G6[1].after[0], '11', 'g6 after 2');
quizKey(D.G6[2].after[0], '14', 'g6 after 3'); quizKey(D.G6[2].after[1], '7', 'g6 after 4');

console.log('game 1 things:', counts.g1, '| game 2 rounds:', D.G2.length, '| game 3 claims:', counts.g3, '| game 4 stories:', D.G4.length, '| game 6 rounds:', D.G6.length);
console.log(bad.length ? 'WRONG:\n' + bad.join('\n') : 'all answers agree with the key');
process.exit(bad.length ? 1 : 0);
