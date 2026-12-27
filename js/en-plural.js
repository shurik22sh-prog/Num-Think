'use strict';

/* ============ English: singular and plural ============ */

// which kinds of plural each level uses: the first levels only "+s", the later ones add the other spellings
const EN_PLURAL_TYPES_BY_TIER = { 1: ['s'], 2: ['s'], 3: ['s'], 4: ['s'], 5: ['s', 'es'], 6: ['s', 'es', 'ies', 'ys'], 7: ['s', 'es', 'ies', 'ys', 'ves', 'irr'], 8: ['s', 'es', 'ies', 'ys', 'ves', 'irr'] };
const EN_PLURAL_NEW_TYPES = { 5: ['es'], 6: ['ies', 'ys'], 7: ['ves', 'irr'] };          // the level's new spelling comes up more often

const EN_PLURAL_RULES = {
  s: 'כשיש <b>יותר מאחד</b> — מוסיפים ' + enText('s') + ' בסוף המילה.',
  es: 'מילה שנגמרת ב-' + enText('s, x, ch, sh') + ' או ' + enText('o') + ' — מוסיפים ' + enText('es') + '.',
  ies: 'מילה שנגמרת ב-' + enText('y') + ' ולפניה אות שאינה תנועה — ה-' + enText('y') + ' הופכת ל-' + enText('ies') + '.',
  ys: 'מילה שנגמרת ב-' + enText('y') + ' ולפניה אות תנועה (' + enText('a e i o u') + ') — רק מוסיפים ' + enText('s') + '.',
  ves: 'מילה שנגמרת ב-' + enText('f') + ' או ' + enText('fe') + ' — הסוף הופך ל-' + enText('ves') + '.',
  irr: 'מילה מיוחדת: את צורת הרבים שלה פשוט זוכרים.'
};
function enPluralRuleList(tier){
  return EN_PLURAL_TYPES_BY_TIER[tier].map(t => '<li>' + EN_PLURAL_RULES[t] + '</li>').join('');
}

function enPluralNounPool(tier){
  const types = EN_PLURAL_TYPES_BY_TIER[tier];
  if (tier === 1) return EN_NOUNS.filter(n => n.basic);
  const fresh = EN_PLURAL_NEW_TYPES[tier];
  if (fresh && Math.random() < 0.6) return EN_NOUNS.filter(n => fresh.includes(n.type));
  return EN_NOUNS.filter(n => types.includes(n.type));
}
function enManyCount(tier){ return tier <= 4 ? 3 : randInt(2, 4); }
function enNounExplain(n, many, count){
  const pic = enPic(n.e, many ? count : 1, 'en-pic-inline');
  if (!many) return pic + ' = ' + enText(n.s, 'en-word-strong') + ' (' + n.he + ') — אחד, בלי ' + enText('s') + '.';
  return pic + ' = ' + enText(n.p, 'en-word-strong') + ' — ' + enText(n.s + ' → ' + n.p) + '. ' + EN_PLURAL_RULES[n.type];
}

// formats: 'pw2' picture -> word (singular or plural of the same noun); 'wp2' word -> picture (one or many);
// 'wp4' word -> picture among two nouns; 'pw4' picture -> word among two nouns or among spelling mistakes
function enPluralFormat(tier){
  if (tier === 1) return 'pw2';
  if (tier === 2) return pickOne(['pw2', 'wp2']);
  if (tier === 3) return 'wp4';
  if (tier === 4) return pickOne(['wp4', 'pw4']);
  return pickOne(['wp4', 'pw4', 'pw4']);
}

function enPluralQuestion(tier){
  const pool = enPluralNounPool(tier);
  const n = pickOne(pool);
  const many = Math.random() < (tier >= 5 ? 0.7 : 0.5);
  const count = enManyCount(tier);
  const fmt = enPluralFormat(tier);
  const word = many ? n.p : n.s;
  const base = { id: 'pl-' + fmt + '-' + word, explain: enNounExplain(n, many, count), say: word };
  const pictureOpt = (m, isMany, ok) => ({ html: enPic(m.e, isMany ? count : 1), correct: ok, key: m.s + (isMany ? '+' : '') });
  const wordOpt = (w, ok) => ({ html: enText(w, 'en-opt-word'), correct: ok, key: w });

  if (fmt === 'pw2' || fmt === 'wp2'){
    if (fmt === 'pw2') return Object.assign(base, {
      prompt: '<div class="en-ask">מה כתוב מתחת לתמונה?</div>' + enPic(n.e, many ? count : 1, 'en-pic-big'),
      options: [wordOpt(n.s, !many), wordOpt(n.p, many)], keepOrder: true, optionsClass: 'en-options-words'
    });
    return Object.assign(base, {
      prompt: '<div class="en-ask">איזו תמונה מתאימה למילה?</div>' + enText(word, 'en-big-word') + enSpeakBtn(word),
      options: [pictureOpt(n, false, !many), pictureOpt(n, true, many)], optionsClass: 'en-options-pics'
    });
  }
  // a second noun with a different picture, from the same level's words
  const other = pickOne(EN_NOUNS.filter(m => m !== n && m.e !== n.e && EN_PLURAL_TYPES_BY_TIER[tier].includes(m.type)));
  if (fmt === 'wp4') return Object.assign(base, {
    prompt: '<div class="en-ask">איזו תמונה מתאימה למילה?</div>' + enText(word, 'en-big-word') + enSpeakBtn(word),
    options: [pictureOpt(n, false, !many), pictureOpt(n, true, many), pictureOpt(other, false, false), pictureOpt(other, true, false)],
    optionsClass: 'en-options-pics'
  });
  // pw4: from level 5 the wrong answers are believable spelling mistakes when the noun has them
  const wrongs = tier >= 5 && many ? enWrongPlurals(n) : [];
  const words = [n.s, n.p].concat(wrongs.slice(0, 2));
  if (words.length < 4) words.push(many ? other.p : other.s);
  if (words.length < 4) words.push(many ? other.s : other.p);
  return Object.assign(base, {
    prompt: '<div class="en-ask">מה כתוב מתחת לתמונה?</div>' + enPic(n.e, many ? count : 1, 'en-pic-big'),
    options: words.slice(0, 4).map(w => wordOpt(w, w === word)), optionsClass: 'en-options-words'
  });
}

registerEnGame({
  key: 'plural', group: 'plural', icon: '🍎', title: 'אחד או הרבה?', subtitle: 'יחיד ורבים עם תמונות', maxTier: 8,
  rule: tier => '<b>יחיד</b> = אחד (' + enText('cat') + ' 🐱). <b>רבים</b> = יותר מאחד (' + enText('cats') + ' 🐱🐱🐱).<ul class="en-rule-list">' + enPluralRuleList(tier) + '</ul>',
  makeQuestion: enPluralQuestion
});

/* ---- memory game: match each word with its picture (one or many) ---- */
// a board holds a few nouns, each in BOTH forms (cat + cats), so the child has to look at the ending.
// tiers: 1 two nouns (8 cards), 2 three nouns, 3 four nouns, 4 adds +es words, 5 adds -ies / vowel+y, 6 adds -ves and special words.
// one finished board = one step; two boards in a row with few mistakes = next level
const EN_MEMORY_TYPES = { 1: ['s'], 2: ['s'], 3: ['s'], 4: ['s', 'es'], 5: ['s', 'es', 'ies', 'ys'], 6: ['s', 'es', 'ies', 'ys', 'ves', 'irr'] };
const EN_MEMORY_NOUNS = { 1: 2, 2: 3, 3: 4, 4: 4, 5: 4, 6: 4 };
const EN_MEMORY_BOARDS_TO_LEVEL = 2;

function enMemoryBoard(tier){
  const types = EN_MEMORY_TYPES[tier];
  const fresh = types.length > 1 ? types.filter(t => !EN_MEMORY_TYPES[tier - 1].includes(t)) : [];
  const freshNouns = enSample(EN_NOUNS.filter(n => fresh.includes(n.type)), fresh.length ? 2 : 0);
  const rest = EN_NOUNS.filter(n => types.includes(n.type) && !freshNouns.includes(n) && !freshNouns.some(f => f.e === n.e));
  const nouns = freshNouns.concat(enSample(tier === 1 ? rest.filter(n => n.basic) : rest, EN_MEMORY_NOUNS[tier] - freshNouns.length));
  const cards = [];
  nouns.forEach(n => [false, true].forEach(many => {
    const pair = n.s + (many ? '+' : '');
    cards.push({ pair, side: 'word', word: many ? n.p : n.s, noun: n, many });
    cards.push({ pair, side: 'pic', noun: n, many });
  }));
  return { nouns, cards: shuffle(cards) };
}

registerEnGame({
  key: 'memory', group: 'plural', kind: 'custom', icon: '🃏', title: 'זיכרון יחיד ורבים', subtitle: 'התאימו מילה לתמונה', maxTier: 6,
  build(section, game){
    section.innerHTML = enTopbar(game, '🔄 לוח חדש') + enLevelChrome(game) +
      '<details class="en-rule"><summary>💡 איך משחקים?</summary><div>הופכים שני קלפים. אם המילה מתאימה לתמונה — הם נשארים פתוחים. ' +
        'שימו לב: ' + enText('cat') + ' זה חתול אחד 🐱, ו-' + enText('cats') + ' זה כמה חתולים 🐱🐱🐱.</div></details>' +
      '<div class="en-memory-status" id="en-memory-status"></div>' +
      '<div class="en-memory-grid" id="en-memory-grid"></div>' +
      '<button class="btn iq-next-btn hidden" id="en-memory-next">לוח חדש ⬅️</button>';
    section.querySelector('#en-memory-next').addEventListener('click', () => game.init(game));
  },
  init(game){
    const prog = enLoadProgress(game.key);
    enUpdateLevel(game, prog, EN_MEMORY_BOARDS_TO_LEVEL);
    const board = enMemoryBoard(prog.tier);
    const grid = document.getElementById('en-memory-grid');
    const status = document.getElementById('en-memory-status');
    const nextBtn = document.getElementById('en-memory-next');
    nextBtn.classList.add('hidden');
    grid.innerHTML = '';
        let open = [], matched = 0, misses = 0, busy = false;
    const pairs = board.cards.length / 2;
    const showStatus = () => { status.textContent = 'זוגות: ' + matched + ' / ' + pairs + ' · טעויות: ' + misses; };
    showStatus();
    board.cards.forEach(card => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'en-mem-card';
      const face = card.side === 'word' ? enText(card.word, 'en-mem-word') : enPic(card.noun.e, card.many ? 3 : 1, 'en-mem-pic');
      el.innerHTML = '<span class="en-mem-back">?</span><span class="en-mem-face">' + face + '</span>';
      el.addEventListener('click', () => {
        if (busy || el.classList.contains('open')) return;
        el.classList.add('open');
        open.push({ el, card });
        if (open.length < 2) return;
        const [a, b] = open;
        open = [];
        if (a.card.pair === b.card.pair && a.card.side !== b.card.side){
          a.el.classList.add('matched'); b.el.classList.add('matched');
          matched++;
          SoundFX.playCorrect();
          showStatus();
          if (matched === pairs){
            const good = misses <= pairs;
            if (good){ enRecordResult(game, true, EN_MEMORY_BOARDS_TO_LEVEL); launchConfetti(60); }
            else { enRecordResult(game, false, EN_MEMORY_BOARDS_TO_LEVEL); showToast('💪 סיימתם! בלוח הבא נסו עם פחות טעויות', ['blue', 'blue-dark']); }
            nextBtn.classList.remove('hidden');
          }
        } else {
          misses++;
          busy = true;
          SoundFX.playTryAgain();
          showStatus();
          setTimeout(() => { a.el.classList.remove('open'); b.el.classList.remove('open'); busy = false; }, 1100);
        }
      });
      grid.appendChild(el);
    });
  }
});
