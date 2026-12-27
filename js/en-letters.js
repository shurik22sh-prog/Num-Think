'use strict';

/* ============ English: letter games ============ */

function enLetterPair(L, cls){ return enText(L.u + ' ' + L.l, 'en-letter-pair' + (cls ? ' ' + cls : '')); }
// a letter whose sound is its name is shown alone; the others come with the example word, where that sound is heard
function enSoundLine(L){
  if (L.soundIsName) return heSay(L.sound, 'he-sound-inline');
  return heSay(L.sound, 'he-sound-inline') + ' כמו ' + (L.pos === 'end' ? 'בסוף ' : 'ב') + '-' + enText(L.word) + ' ' + L.emoji;
}

/* ---- 1. the letter board: learn every letter (capital, small, sound, name, example word) ---- */
// A flashcard: on one side the letter, big, in both sizes; on the other the picture and the example word with the letter
// coloured in it. Under them two equal "fact" tiles: how the letter sounds, and its name (with 🔊). The arrows on both sides
// of the card and the A-Z strip under it move between letters (left to right, like the alphabet).
function enCardWord(L){
  const w = L.word, i = L.pos === 'end' ? w.length - 1 : 0;
  return '<span class="en en-card-wordtext" dir="ltr" lang="en">' + enEsc(w.slice(0, i)) + '<span class="en-card-hl">' + enEsc(w[i]) + '</span>' + enEsc(w.slice(i + 1)) + '</span>';
}
registerEnGame({
  key: 'abc', group: 'letters', kind: 'custom', icon: '📖', title: 'הכירו את האותיות', subtitle: 'אות גדולה, אות קטנה ואיך היא נשמעת',
  build(section, game){
    section.innerHTML = enTopbar(game) +
      '<div class="en-card-stage" dir="ltr">' +
        '<button type="button" class="en-card-arrow" id="en-abc-prev" title="האות הקודמת" aria-label="האות הקודמת"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<div class="en-card" id="en-abc-card" dir="rtl"></div>' +
        '<button type="button" class="en-card-arrow" id="en-abc-next" title="האות הבאה" aria-label="האות הבאה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '</div>' +
      '<div class="en-abc-grid" id="en-abc-grid" dir="ltr"></div>';
    const grid = section.querySelector('#en-abc-grid');
    EN_LETTERS.forEach((L, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'en-abc-tile' + (L.vowel ? ' en-vowel' : '');
      b.innerHTML = enText(L.u + L.l);
      b.addEventListener('click', () => game.show(i));
      grid.appendChild(b);
    });
    section.querySelector('#en-abc-prev').addEventListener('click', () => game.show((game.index + 25) % 26));
    section.querySelector('#en-abc-next').addEventListener('click', () => game.show((game.index + 1) % 26));
  },
  index: 0,
  show(i){
    this.index = i;
    const L = EN_LETTERS[i];
    document.getElementById('en-abc-card').innerHTML =
      '<div class="en-card-top">' +
        '<div class="en-card-letter' + (L.vowel ? ' en-card-vowel' : '') + '">' +
          (L.vowel ? '<span class="en-card-tag">⭐ אות תנועה</span>' : '') +
          '<span class="en en-card-glyphs" dir="ltr" lang="en"><span class="en-card-upper">' + L.u + '</span><span class="en-card-lower">' + L.l + '</span></span>' +
        '</div>' +
        '<div class="en-card-picture">' +
          '<div class="en-card-emoji" aria-hidden="true">' + L.emoji + '</div>' +
          '<div class="en-card-wordline">' + enCardWord(L) + enSpeakBtn(L.word) + '</div>' +
          '<div class="en-card-he">' + L.he + '</div>' +
          (L.pos === 'end' ? '<div class="en-card-note">את ' + enText('x') + ' שומעים בסוף המילה</div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="en-card-facts">' +
        '<div class="en-fact"><div class="en-fact-label">איך היא נשמעת</div><div class="en-fact-value">' + heSay(L.sound) + '</div></div>' +
        '<div class="en-fact"><div class="en-fact-label">שם האות</div><div class="en-fact-value">' + heSay(L.name) + enSpeakBtn(L.nameSay) + '</div></div>' +
      '</div>';
    document.querySelectorAll('.en-abc-tile').forEach((t, k) => t.classList.toggle('active', k === i));
  },
  init(game){ game.show(game.index); }
});

/* ---- 2. capital and small letters ---- */
// tiers: 1 capital -> small, letters that look the same in both sizes, 3 options; 2 all letters; 3 four options;
// 4 small -> capital; 5 look-alike distractors (b d p q ...); 6 both directions, look-alikes, five options
const EN_SAME_SHAPE = 'cosuvwxzkp';
function enCaseQuestion(tier){
  const pool = tier === 1 ? EN_LETTERS.filter(L => EN_SAME_SHAPE.includes(L.l)) : EN_LETTERS;
  const L = enDeal('case', pool, x => x.l);          // no letter comes back soon
  const toSmall = tier <= 3 ? true : tier === 4 ? false : Math.random() < 0.5;
  const nOpts = tier <= 2 ? 3 : tier <= 5 ? 4 : 5;
  const answerCh = toSmall ? L.l : L.u;
  let distract = [];
  if (tier >= 5){
    const look = (toSmall ? EN_LOOKALIKE_LOWER[L.l] : EN_LOOKALIKE_UPPER[L.u]) || '';
    distract = enSample(look.split(''), nOpts - 1);
  }
  const others = shuffle(EN_LETTERS.map(x => (toSmall ? x.l : x.u)).filter(c => c !== answerCh && !distract.includes(c)));
  while (distract.length < nOpts - 1) distract.push(others.pop());
  return {
    id: 'case-' + L.l + (toSmall ? 's' : 'c'),
    prompt: '<div class="en-ask">' + (toSmall ? 'מצאו את האות הקטנה של' : 'מצאו את האות הגדולה של') + '</div>' +
      enText(toSmall ? L.u : L.l, 'en-huge'),
    options: [{ html: enText(answerCh, 'en-opt-letter'), correct: true, key: answerCh }]
      .concat(distract.map(c => ({ html: enText(c, 'en-opt-letter'), correct: false, key: c }))),
    explain: 'נכון! ' + enLetterPair(L) + ' — זו אותה אות. היא נשמעת ' + enSoundLine(L),
    say: L.nameSay, letter: L.l, hear: [L.nameSay],
    optionsClass: 'en-options-letters'
  };
}
registerEnGame({
  key: 'case', group: 'letters', icon: '🔠', title: 'אות גדולה, אות קטנה', subtitle: 'מצאו את הזוג', maxTier: 6, sideSpeak: true,
  rule: tier => 'לכל אות באנגלית יש שתי צורות: <b>גדולה</b> (' + enText('A B C') + ') ו<b>קטנה</b> (' + enText('a b c') + '). ' +
    (tier >= 5 ? 'שימו לב לאותיות שדומות זו לזו, כמו ' + enText('b d p q') + '.' : 'לחצו על הצורה השנייה של אותה אות.'),
  makeQuestion: enCaseQuestion
});

/* ---- memory: match each capital letter with its small letter ---- */
// every level adds two pairs (four cards). tiers: 1 letters that look the same in both sizes, 2-4 any letters,
// 5-6 with a family of look-alikes among them (b d p q ...)
const EN_CASE_MEMORY_PAIRS = { 1: 4, 2: 6, 3: 8, 4: 10, 5: 12, 6: 14 };
const EN_CASE_FAMILIES = ['bdpq', 'mnwu', 'ijlt'];

function enCaseMemoryBoard(tier){
  const pool = tier === 1 ? EN_LETTERS.filter(L => EN_SAME_SHAPE.includes(L.l)) : EN_LETTERS;
  const letters = tier >= 5 ? pickOne(EN_CASE_FAMILIES).split('').map(enLetter) : [];
  while (letters.length < EN_CASE_MEMORY_PAIRS[tier]) letters.push(enDeal('case-memory', pool.filter(L => !letters.includes(L)), x => x.l));
  const cards = [];
  letters.forEach(L => {
    cards.push({ pair: L.l, side: 'upper', face: enText(L.u, 'en-mem-letter en-mem-upper') });
    cards.push({ pair: L.l, side: 'lower', face: enText(L.l, 'en-mem-letter en-mem-lower') });
  });
  return { letters, cards: shuffle(cards) };
}

registerEnGame({
  key: 'casememory', group: 'letters', kind: 'custom', icon: '🧠', title: 'זיכרון אותיות', subtitle: 'אות גדולה ואות קטנה', maxTier: 6,
  build(section, game){
    enMemoryBuild(section, game, 'הופכים שני קלפים. אם זו אותה אות — אחת <b>גדולה</b> (' + enText('A') + ') ואחת <b>קטנה</b> (' + enText('a') + ') — הם נשארים פתוחים.');
  },
  init(game){ enMemoryRun(game, enCaseMemoryBoard(enLoadProgress(game.key).tier).cards); }
});

/* ---- 3. letter sounds ---- */
// tiers: 1 letter -> sound, consonants only, 3 options; 2 all letters, 4 options; 3 sound (+ example word) -> capital letter;
// 4 sound only -> small letter; 5 both directions with sounds that are easy to mix up
// the game's answer for a letter is L.sound (its name for some letters, its sound for the others); every letter's text is
// different, so any set of letters gives a question with one right answer. 🔊 says the name when the answer is the name,
// and the example word when the answer is the sound.
function enQuizSay(L){ return L.soundIsName ? L.nameSay : L.word; }
function enSoundQuestion(tier){
  const pool = tier === 1 ? EN_LETTERS.filter(L => !L.vowel) : EN_LETTERS;
  const L = pickOne(pool);
  const toSound = tier <= 2 ? true : tier <= 4 ? false : Math.random() < 0.5;
  const nOpts = tier === 1 ? 3 : 4;
  const candidates = EN_LETTERS.filter(x => x !== L && (tier > 1 || !x.vowel));
  let distract = [];
  if (tier >= 5){
    const near = (EN_SOUND_NEIGHBOURS[L.group] || '').split('');
    distract = enPickDistinct(candidates.filter(x => near.includes(x.group)), nOpts - 1, x => x.sound);
  }
  distract = distract.concat(enPickDistinct(candidates, nOpts - 1 - distract.length, x => x.sound, distract.map(x => x.sound).concat([L.sound])));
  const small = tier === 4 || (tier >= 5 && Math.random() < 0.5);
  const letterOpt = x => ({ html: enText(small ? x.l : x.u, 'en-opt-letter'), correct: x === L, key: x.l, group: x.sound });
  const soundOpt = x => ({ html: heSay(x.sound, 'he-opt-sound'), correct: x === L, key: x.sound, group: x.sound });
  const sayIt = enQuizSay(L);
  const explain = 'האות ' + enLetterPair(L) + ' נשמעת ' +
    enSoundLine(L) + ' ' + enSpeakBtn(sayIt);
  if (toSound){
    return {
      id: 'snd-' + L.l + '-ls',
      prompt: '<div class="en-ask">איך נשמעת האות?</div>' + enLetterPair(L, 'en-huge'),
      options: [L].concat(distract).map(soundOpt),
      explain, say: sayIt, letter: L.l, hear: [L.nameSay], optionsClass: 'en-options-sounds'
    };
  }
  const hint = tier === 3 ? '<div class="en-hint">' + L.emoji + '</div>' : '';
  return {
    id: 'snd-' + L.l + '-sl',
    prompt: '<div class="en-ask">איזו אות נשמעת כך?</div>' +
      '<div class="en-sound-prompt">' + heSay(L.sound, 'he-sound-huge') + enSpeakBtn(sayIt) + '</div>' + hint,
    options: [L].concat(distract).map(letterOpt),
    explain, say: sayIt, letter: L.l, hear: [L.nameSay], optionsClass: 'en-options-letters'
  };
}
registerEnGame({
  key: 'sounds', group: 'letters', icon: '👂', title: 'צלילי האותיות', subtitle: 'איך נשמעת כל אות', maxTier: 5, sideSpeak: true,
  rule: tier => tier <= 2
    ? 'מסתכלים על האות ובוחרים איך היא נשמעת. התשובה כתובה באותיות עבריות.'
    : 'רואים איך האות נשמעת (לחצו על 🔊 כדי לשמוע) ובוחרים את האות.',
  makeQuestion: enSoundQuestion
});

/* ---- 4. which letter does the word start with? ---- */
// tiers: 1 picture + the word with its first letter missing, 3 options; 2 four options; 3 picture and sound only;
// 4 sounds that are easy to mix up; 5 capital letters, five options
function enFirstLetterQuestion(tier){
  const item = pickOne(EN_FIRST_LETTER_WORDS);
  const L = enLetter(item.w[0]);
  const nOpts = tier === 1 ? 3 : tier <= 4 ? 4 : 5;
  const candidates = EN_LETTERS.filter(x => x.group !== L.group && x.l !== 'x');
  let distract = [];
  if (tier >= 4){
    const near = (EN_SOUND_NEIGHBOURS[L.group] || '').split('');
    distract = enPickDistinct(candidates.filter(x => near.includes(x.group)), Math.min(2, nOpts - 1), x => x.group);
  }
  distract = distract.concat(enPickDistinct(candidates, nOpts - 1 - distract.length, x => x.group, distract.map(x => x.group).concat([L.group])));
  const caps = tier >= 5;
  // the word with its first letter missing; from level 3 the word stays hidden until the answer, then shows with the letter in place
  const skeleton = '<span class="en en-skeleton' + (tier >= 3 ? ' en-reveal' : '') + '" dir="ltr" lang="en">' +
    enBlank(item.w[0], 'en-blank-letter') + enEsc(item.w.slice(1)) + '</span>';
  return {
    id: 'first-' + item.w,
    prompt: '<div class="en-ask">באיזו אות מתחילה המילה?</div>' +
      '<div class="en-first-pic">' + enPic(item.e, 1, 'en-pic-big') + enSpeakBtn(item.w) + '</div>' + skeleton,
    options: [L].concat(distract).map(x => ({ html: enText(caps ? x.u : x.l, 'en-opt-letter'), correct: x === L, key: x.l, group: x.group })),
    explain: item.e + ' ' + enText(item.w, 'en-word-strong') + ' מתחילה באות ' + enLetterPair(L) + ' — ' + heSay(L.sound),
    say: item.w, optionsClass: 'en-options-letters'
  };
}
registerEnGame({
  key: 'first', group: 'letters', icon: '🖼️', title: 'באיזו אות זה מתחיל?', subtitle: 'תמונה, צליל ואות ראשונה', maxTier: 5,
  rule: tier => tier <= 2
    ? 'רואים תמונה ומילה שחסרה לה האות הראשונה. לחצו על 🔊 כדי לשמוע אותה.'
    : 'רואים תמונה. לחצו על 🔊 כדי לשמוע את המילה. באיזו אות היא מתחילה?',
  makeQuestion: enFirstLetterQuestion
});
