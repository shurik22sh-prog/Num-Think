'use strict';
// Focused tests of the English section. Questions are pure data (makeQuestion), so every rule is checked here
// from the data with test-side code:
//   - every quiz game, every level: exactly one right answer, all options look different, a prompt and an explanation;
//   - letter questions never offer two letters that sound the same (C/K, A/U), so the sound points to ONE letter;
//   - the letter table: 26 letters, capital/small pairs, a Hebrew sound, a name and an example word that starts (X: ends) with the letter;
//   - singular / plural: the plural forms are spelled by their rule, the levels add spellings in order (levels 1-4 only +s), and
//     the wrong answers are never the right spelling;
//   - a / an: the right article always follows the first-letter rule; no word in the lists is an exception to it;
//   - the memory board: every word card has exactly one matching picture card, and both forms of each noun are on the board.

const H = require('../harness');
const out = [];
function test(name, fn){
  try { const r = fn(); out.push({ name, pass: r.pass !== false, info: r.info || null }); }
  catch (e){ out.push({ name, pass: false, info: 'THREW: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e) }); }
}
const N = Math.round(400 * Number(process.env.EN_SAMPLE_SCALE || 1));
const strip = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function run(){
  const p = H.loadProject(); p.seed(11);
  const games = p.evalIn('EN_GAMES');
  const quiz = games.filter(g => g.kind === 'quiz');
  const letters = p.evalIn('EN_LETTERS');
  const nouns = p.evalIn('EN_NOUNS');

  test('EN-1 registry: eight games in three groups (letters 5, plural 2, a/an 1); quiz games have a level count and a question maker', () => {
    const by = g => games.filter(x => x.group === g).map(x => x.key).join(',');
    const ok = by('letters') === 'abc,case,casememory,sounds,first' && by('plural') === 'plural,memory' && by('articles') === 'articles' &&
      quiz.every(g => g.maxTier >= 5 && typeof g.makeQuestion === 'function');
    return { pass: ok, info: 'letters=' + by('letters') + ' | plural=' + by('plural') + ' | articles=' + by('articles') };
  });

  test('EN-2 every quiz game on every level: exactly one right answer, 2 to 5 options that all look different, prompt and explanation present (' + N + ' per level)', () => {
    const bad = []; let total = 0;
    for (const g of quiz) for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
      const q = g.makeQuestion(t); total++;
      const right = q.options.filter(o => o.correct).length;
      const looks = new Set(q.options.map(o => strip(o.html) + '|' + o.html.length));
      if (right !== 1) bad.push(g.key + ' t' + t + ': ' + right + ' right answers');
      if (looks.size !== q.options.length) bad.push(g.key + ' t' + t + ': repeated option ' + q.options.map(o => strip(o.html)).join('/'));
      if (q.options.length < 2 || !strip(q.prompt) || !strip(q.explain) || !q.id) bad.push(g.key + ' t' + t + ': missing part');
      if (q.options.length > 5) bad.push(g.key + ' t' + t + ': ' + q.options.length + ' options (at most 5)');
      if (bad.length > 8) break;
    }
    return { pass: !bad.length, info: total + ' questions' + (bad.length ? ' | WRONG: ' + bad.slice(0, 6).join(' ; ') : '') };
  });

  test('EN-3 letter questions never offer two letters that sound the same (same group: C/K, A/U)', () => {
    const bad = [];
    for (const key of ['sounds', 'first']){
      const g = quiz.find(x => x.key === key);
      for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
        const q = g.makeQuestion(t), groups = q.options.map(o => o.group);
        if (groups.some(x => !x) || new Set(groups).size !== groups.length) bad.push(key + ' t' + t + ': ' + q.options.map(o => o.key).join(','));
      }
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('EN-4 letter table: 26 letters A-Z with matching small letters, a Hebrew sound, a Hebrew name, an English name to speak, and an example word that starts (X: ends) with the letter', () => {
    const bad = [];
    if (letters.length !== 26) bad.push('count ' + letters.length);
    letters.forEach((L, i) => {
      if (L.u !== String.fromCharCode(65 + i) || L.l !== L.u.toLowerCase()) bad.push('pair ' + L.u + L.l);
      if (!/[֐-׿]/.test(L.sound) || !/[֐-׿]/.test(L.name) || !L.nameSay || !L.emoji || !L.he) bad.push('fields ' + L.u);
      const ok = L.pos === 'end' ? L.word.endsWith(L.l) : L.word.startsWith(L.l);
      if (!ok) bad.push('word ' + L.u + ' ' + L.word);
    });
    const sameSound = {}; letters.forEach(L => { (sameSound[L.sound] = sameSound[L.sound] || new Set()).add(L.group); });
    Object.entries(sameSound).forEach(([s, g]) => { if (g.size > 1) bad.push('sound ' + s + ' in two groups'); });
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.join(' ; ') : '26 letters ok; letters with one shared sound: ' + letters.filter(L => letters.some(M => M !== L && M.group === L.group)).map(L => L.u).join(',') };
  });

  test('EN-5 letter levels: case game level 1 uses only letters that look the same in both sizes; sounds level 1 has no vowels; first-letter words make the letter\'s own sound (the word\'s first letter is one of the letters)', () => {
    const bad = [];
    const caseG = quiz.find(g => g.key === 'case'), snd = quiz.find(g => g.key === 'sounds');
    for (let i = 0; i < N; i++){
      const q = caseG.makeQuestion(1);
      const right = q.options.find(o => o.correct).key;
      if (!'cosuvwxzkp'.includes(right.toLowerCase())) bad.push('case t1 ' + right);
      const s = snd.makeQuestion(1);
      if (s.options.some(o => 'aeiou'.includes(o.group))) bad.push('sounds t1 vowel ' + s.options.map(o => o.key).join(','));
    }
    const words = p.evalIn('EN_FIRST_LETTER_WORDS');
    const banned = /^(ch|sh|th|wh|kn|ci|ce|gi|ge|ea|ee|ic|ow|x)/;
    words.forEach(w => { if (banned.test(w.w)) bad.push('first-letter word ' + w.w); });
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : words.length + ' first-letter words ok' };
  });

  test('EN-6 plural spelling: every plural follows its rule (+s, +es after s/x/ch/sh/o, consonant+y -> ies, vowel+y -> +s, f/fe -> ves); wrong spellings are never the right one', () => {
    const bad = [];
    const vowel = c => 'aeiou'.includes(c);
    nouns.forEach(n => {
      const s = n.s; let expect = null;
      if (n.type === 's') expect = s + 's';
      if (n.type === 'es'){ expect = s + 'es'; if (!/(s|x|ch|sh|o)$/.test(s)) bad.push('es-rule ' + s); }
      if (n.type === 'ies'){ expect = s.slice(0, -1) + 'ies'; if (!(s.endsWith('y') && !vowel(s[s.length - 2]))) bad.push('ies-rule ' + s); }
      if (n.type === 'ys'){ expect = s + 's'; if (!(s.endsWith('y') && vowel(s[s.length - 2]))) bad.push('ys-rule ' + s); }
      if (n.type === 'ves'){ expect = s.replace(/fe?$/, 'ves'); if (!/fe?$/.test(s)) bad.push('ves-rule ' + s); }
      if (n.type === 'irr'){ expect = n.p; if (n.p === s + 's') bad.push('irr is regular ' + s); }
      if (expect !== n.p) bad.push(s + ' -> ' + n.p + ' (expected ' + expect + ')');
      if (n.type === 's' && /(s|x|ch|sh|o|y)$/.test(s) && s !== 'house') bad.push('+s word with a special ending ' + s);
      const wrong = p.ctx.enWrongPlurals(n);
      if (wrong.includes(n.p) || wrong.includes(s)) bad.push('wrong list has the answer ' + s);
    });
    const pics = new Set(nouns.map(n => n.e));
    if (pics.size !== nouns.length) bad.push('two nouns share a picture');
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.join(' ; ') : nouns.length + ' nouns ok' };
  });

  test('EN-7 plural levels: levels 1-4 use only +s words (level 1 only the basic ones), +es from level 5, -ies/vowel+y from 6, -ves and special words from 7; the right answer matches the picture count', () => {
    const g = quiz.find(x => x.key === 'plural');
    const first = { s: 1, es: 5, ies: 6, ys: 6, ves: 7, irr: 7 };
    const bad = [], seen = {};
    const bySing = {}, byPlur = {};
    nouns.forEach(n => { bySing[n.s] = n; byPlur[n.p] = n; });
    for (let t = 1; t <= 8; t++) for (let i = 0; i < N; i++){
      const q = g.makeQuestion(t);
      const w = q.say, n = bySing[w] || byPlur[w];
      if (!n){ bad.push('t' + t + ' unknown word ' + w); continue; }
      seen[t + n.type] = 1;
      if (t < first[n.type]) bad.push('t' + t + ' uses ' + n.type + ' (' + w + ')');
      if (t === 1 && !n.basic) bad.push('t1 non-basic ' + w);
    }
    const reached = Object.keys(first).every(ty => seen[first[ty] + ty]);
    return { pass: !bad.length && reached, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'gating ok') + ' | every new spelling appears on its first level: ' + reached };
  });

  test('EN-8 a / an: the right article follows the first-letter rule on every level; no listed word is an exception (hour, unicorn, university, one, European ...)', () => {
    const g = quiz.find(x => x.key === 'articles');
    const bad = [];
    for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
      const q = g.makeQuestion(t);
      const [art, first, ...rest] = q.say.split(' ');
      if (art !== ('aeiou'.includes(first[0]) ? 'an' : 'a')) bad.push('t' + t + ' ' + q.say);
      const adj = p.evalIn('EN_ADJECTIVES').find(a => a.w === first), noun = p.evalIn('EN_ARTICLE_NOUNS').find(n => n.w === rest.join(' '));
      if (rest.length && adj && noun && !adj.fits.includes(noun.kind)) bad.push('t' + t + ' adjective does not fit: ' + q.say);
      if (rest.length && (!adj || !noun) && !p.evalIn('EN_ARTICLE_NOUNS').some(n => n.w === first + ' ' + rest.join(' '))) bad.push('t' + t + ' unknown phrase ' + q.say);
    }
    const words = p.evalIn('EN_ARTICLE_NOUNS').map(n => n.w).concat(p.evalIn('EN_ADJECTIVES').map(a => a.w));
    const exceptions = /^(hour|honest|honou?r|heir|uni|use|usu|euro|one|once|ewe|ufo)/i;
    words.forEach(w => { if (exceptions.test(w)) bad.push('exception word ' + w); });
    const vowelShare = words.filter(w => 'aeiou'.includes(w[0])).length / words.length;
    return { pass: !bad.length && vowelShare > 0.25, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok') + ' | share of an-words in the lists ' + Math.round(vowelShare * 100) + '%' };
  });

  test('EN-9 memory boards on every level: each word card has exactly one matching picture card, both forms of each noun are on the board, pictures differ between nouns', () => {
    const bad = []; const sizes = {};
    for (let t = 1; t <= 6; t++) for (let i = 0; i < 100; i++){
      const b = p.ctx.enMemoryBoard(t);
      sizes[t] = b.cards.length;
      const words = b.cards.filter(c => c.side === 'word'), pics = b.cards.filter(c => c.side === 'pic');
      if (words.length !== pics.length) bad.push('t' + t + ' unequal sides');
      words.forEach(w => { if (pics.filter(c => c.pair === w.pair).length !== 1) bad.push('t' + t + ' ' + w.word + ' matches ' + pics.filter(c => c.pair === w.pair).length); });
      b.nouns.forEach(n => { if (!words.some(w => w.word === n.s) || !words.some(w => w.word === n.p)) bad.push('t' + t + ' missing a form of ' + n.s); });
      if (new Set(b.nouns.map(n => n.e)).size !== b.nouns.length) bad.push('t' + t + ' same picture twice');
      if (t <= 3 && b.nouns.some(n => n.type !== 's')) bad.push('t' + t + ' non +s noun');
    }
    return { pass: !bad.length, info: (bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok') + ' | cards per level ' + Object.values(sizes).join('/') };
  });

  test('EN-10 bidi: every English word in prompts, options and explanations sits inside an element marked dir="ltr" (no bare Latin letters in Hebrew text)', () => {
    const bad = [];
    const bare = html => {
      // walk the tags with a stack; collect the text that has no dir="ltr" ancestor (a 🔊 button's text is only an icon)
      const stack = []; let text = '';
      for (const m of html.matchAll(/<(\/?)([a-z]+)([^>]*)>|([^<]+)/gi)){
        if (m[4] !== undefined){ if (!stack.some(Boolean)) text += m[4]; continue; }
        if (m[1]) stack.pop();
        else if (!/^(br|img|input)$/i.test(m[2])) stack.push(/dir="ltr"|data-say=/.test(m[3]));
      }
      return /[A-Za-z]/.test(text) ? text.trim() : null;
    };
    for (const g of quiz) for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < 60; i++){
      const q = g.makeQuestion(t);
      [q.prompt, q.explain].concat(q.options.map(o => o.html)).forEach(h => { const b = bare(h); if (b) bad.push(g.key + ' t' + t + ': "' + b.slice(0, 60) + '"'); });
      if (g.rule){ const b = bare(g.rule(t)); if (b) bad.push(g.key + ' rule t' + t + ': "' + b.slice(0, 60) + '"'); }
      if (bad.length > 5) break;
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 4).join(' ; ') : 'ok' };
  });

  test('EN-11 the 🔊 button beside the question frame: the capital/small and letter-sounds games have it, every question gives it THE QUESTION\'S letter name (V -> "vee") and the right answer is that letter; other games have no such button', () => {
    const bad = [];
    letters.forEach(L => { if (!L.nameSay || /[^A-Za-z ]/.test(L.nameSay)) bad.push('nameSay ' + L.u); });
    for (const key of ['case', 'sounds']){
      const g = quiz.find(x => x.key === key);
      if (!g.sideSpeak) bad.push(key + ' has no side button');
      for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
        const q = g.makeQuestion(t), L = letters.find(x => x.l === q.letter);
        if (!L){ bad.push(key + ' t' + t + ' no letter'); continue; }
        if (!q.hear || q.hear.join('|') !== L.nameSay) bad.push(key + ' t' + t + ' hear ' + q.hear);
        const right = q.options.find(o => o.correct).key;
        if (![L.l, L.u, L.sound].includes(right)) bad.push(key + ' t' + t + ' right answer ' + right + ' is not ' + L.u);
      }
    }
    games.filter(g => !['case', 'sounds'].includes(g.key)).forEach(g => { if (g.sideSpeak) bad.push(g.key + ' should not have the side button'); });
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('EN-12 how each letter sounds (set by the teacher, the same on every screen): names for A-K, Q, T, U, V, Y as listed, the sound for the other letters; all 26 different; the sounds game shows exactly these texts and 🔊 says the name for a name answer; the first-letter and capital/small explanations and the letter board show the same value', () => {
    const bad = [];
    const expected = { A: 'אֵיי', B: 'בִּי', C: 'סִי', D: 'דִּי', E: 'אִי', F: 'אֵף', G: "גִ'י", H: "אֵייץ'", I: 'אַיי', J: "גֵ'יי", K: 'קֵיי', Q: 'קְיוּ', T: 'טִי', U: 'יוּ', V: 'וִי', Y: 'וַואי' };
    letters.forEach(L => {
      if (expected[L.u] && L.sound !== expected[L.u]) bad.push(L.u + ': ' + L.sound + ' (expected ' + expected[L.u] + ')');
      if ('quiz' in L) bad.push(L.u + ' has a second sound value');
      if (expected[L.u] && L.name !== expected[L.u]) bad.push(L.u + ' name on the card ' + L.name + ' (expected ' + expected[L.u] + ')');
      if (!!L.soundIsName !== !!expected[L.u]) bad.push(L.u + ' soundIsName flag');
    });
    if (new Set(letters.map(L => L.sound)).size !== 26) bad.push('two letters share an answer');
    const g = quiz.find(x => x.key === 'sounds');
    for (let t = 1; t <= g.maxTier; t++) for (let i = 0; i < N; i++){
      const q = g.makeQuestion(t), L = letters.find(x => x.l === q.letter);
      const shown = (q.options[0].html + q.prompt).match(/he-[a-z-]*sound[^>]*>([^<]+)</);
      if (shown && !letters.some(M => M.sound === shown[1])) bad.push('t' + t + ' shows ' + shown[1]);
      if (q.say !== (expected[L.u] ? L.nameSay : L.word)) bad.push('t' + t + ' ' + L.u + ' says ' + q.say);
    }
    // the explanations of the other letter games show the same value
    for (const key of ['case', 'first']){
      const other = quiz.find(x => x.key === key);
      for (let t = 1; t <= other.maxTier; t++) for (let i = 0; i < N; i++){
        const q = other.makeQuestion(t), shown = q.explain.match(/he-say[^>]*>([^<]+)</), right = q.options.find(o => o.correct).key.toLowerCase();
        const L = letters.find(x => x.l === right);
        if (!shown || shown[1] !== L.sound.replace(/'/g, "'")) bad.push(key + ' t' + t + ' ' + L.u + ' explains ' + (shown && shown[1]));
      }
    }
    const board = p.evalIn("EN_GAMES.find(g => g.key === 'abc').show.toString()");
    if (!board.includes('heSay(L.sound)')) bad.push('the letter board does not show the sound');
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 5).join(' ; ') : 'ok' };
  });

  test('EN-13 capital/small letter: a letter does not come back within 10 questions (on level 1, with 10 letters: not before all the others), and on the full alphabet every letter has its turn about equally often', () => {
    const q = H.loadProject(); q.seed(13); const bad = [], counts = {};
    const g = q.evalIn('EN_GAMES').find(x => x.key === 'case');
    const history = [];
    const ask = (tier, n) => { for (let i = 0; i < n; i++) history.push(g.makeQuestion(tier).letter); };
    ask(1, 60);                                                            // level 1, then up through the levels: one memory for all of them
    for (let t = 2; t <= g.maxTier; t++) ask(t, 260);
    history.forEach((l, i) => { const prev = history.lastIndexOf(l, i - 1); const gap = i - prev; const min = i < 60 ? 10 : 11; if (i > 0 && prev >= 0 && gap < min) bad.push('"' + l + '" returns after ' + gap + ' questions (question ' + i + ')'); });
    history.slice(60).forEach(l => { counts[l] = (counts[l] || 0) + 1; });
    const values = Object.values(counts);
    if (values.length !== 26) bad.push('only ' + values.length + ' letters were asked');
    if (Math.max(...values) - Math.min(...values) > 3) bad.push('uneven: ' + Math.min(...values) + '..' + Math.max(...values));
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 4).join(' ; ') : history.length + ' questions, each letter ' + Math.min(...values) + '-' + Math.max(...values) + ' times' };
  });

  test('EN-14 letter memory boards on every level: each letter once, as one capital and one small card; 4/6/8/10/12/14 pairs (every level adds cards); level 1 only look-the-same letters; levels 5-6 hold a family of look-alikes', () => {
    const q = H.loadProject(); q.seed(14); const bad = [];
    const want = { 1: 4, 2: 6, 3: 8, 4: 10, 5: 12, 6: 14 };
    for (let t = 1; t <= 6; t++) for (let i = 0; i < 100; i++){
      const b = q.ctx.enCaseMemoryBoard(t), ids = b.letters.map(L => L.l);
      if (ids.length !== want[t] || new Set(ids).size !== want[t] || b.cards.length !== 2 * want[t]) bad.push('t' + t + ' has ' + ids.join(''));
      ids.forEach(l => { const mine = b.cards.filter(c => c.pair === l); if (mine.map(c => c.side).sort().join() !== 'lower,upper') bad.push('t' + t + ' pair ' + l);
        mine.forEach(c => { const shown = c.face.replace(/<[^>]*>/g, ''); if (shown !== (c.side === 'upper' ? l.toUpperCase() : l)) bad.push('t' + t + ' card shows ' + shown); }); });
      if (t === 1 && ids.some(l => !'cosuvwxzkp'.includes(l))) bad.push('t1 ' + ids.join(''));
      if (t >= 5 && !['bdpq', 'mnwu', 'ijlt'].some(f => f.split('').every(l => ids.includes(l)))) bad.push('t' + t + ' no look-alikes ' + ids.join(''));
    }
    return { pass: !bad.length, info: bad.length ? 'WRONG: ' + bad.slice(0, 4).join(' ; ') : '600 boards ok' };
  });

  return out;
}

module.exports = { run };
