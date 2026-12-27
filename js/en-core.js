'use strict';

/* ============ English section: home split, game registry, levels, speech, LTR text ============ */
// The page is Hebrew (dir="rtl"). Every piece of English is wrapped by enText(), which gives it its own
// dir="ltr" + lang="en" + unicode-bidi:isolate, so words, blanks ("___ apple") and punctuation never get
// reordered by the surrounding Hebrew. Hebrew pronunciations go through heSay() (dir="rtl", a font with niqqud).
//
// A quiz game registers { key, group, icon, title, subtitle, maxTier, rule(tier), makeQuestion(tier) }.
// makeQuestion returns pure data, so the questions can be checked in the test harness without a DOM:
//   { id, prompt (html), options: [{ html, correct, key, group? }], explain (html), say?, hear?, optionsClass?, keepOrder? }
// A game with sideSpeak: true shows a small 🔊 button right next to the question frame, on its left; it reads the question's
// `hear` list in order (for a letter: its name, "vee").
// Sound plays ONLY when a 🔊 button is pressed (never by itself). `say` is the answer's word or phrase: a 🔊 button for it
// is added to the explanation after a correct answer, unless the explanation already has one.
// A custom game (the letter board, the memory game) registers { kind: 'custom', build(section, game), init(game) }.

const EN_GAMES = [];
const EN_LEVEL_UP_STREAK = 4;
const EN_GROUPS = [
  { key: 'letters', title: '🔤 אותיות' },
  { key: 'plural', title: '🍎 יחיד ורבים' },
  { key: 'articles', title: '🅰️ <span class="en" dir="ltr" lang="en">a</span> או <span class="en" dir="ltr" lang="en">an</span>' }
];
const EN_MENU_COLOR_CLASSES = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];

registerScreen('home', document.getElementById('home-menu'));
registerScreen('en-menu', document.getElementById('en-menu'));

function registerEnGame(def){
  EN_GAMES.push(Object.assign({ kind: 'quiz', maxTier: 5 }, def));
}

/* ---- text helpers ---- */
function enEsc(s){
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function enText(s, cls){ return '<span class="en' + (cls ? ' ' + cls : '') + '" dir="ltr" lang="en">' + enEsc(s) + '</span>'; }
function heSay(s, cls){ return '<span class="he-say' + (cls ? ' ' + cls : '') + '" dir="rtl" lang="he">' + enEsc(s) + '</span>'; }
// text may hold several parts separated by '|': they are read one after the other
function enSpeakBtn(text, label){
  return '<button type="button" class="en-speak" data-say="' + enEsc(text) + '" title="השמעה">🔊' + (label ? ' <span>' + label + '</span>' : '') + '</button>';
}
// a gap in an English line, drawn as one solid line; after a correct answer it is filled with `fill`
function enBlank(fill, cls){ return '<span class="en-blank' + (cls ? ' ' + cls : '') + '" data-fill="' + enEsc(fill) + '"></span>'; }
function enRepeat(emoji, n){ return Array.from({ length: n }, () => emoji).join(''); }
function enPic(emoji, n, cls){ return '<span class="en-pic' + (n > 1 ? ' en-pic-many' : '') + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + enRepeat(emoji, n) + '</span>'; }

/* ---- random helpers (Math.random through core.js helpers, so the harness can seed them) ---- */
function enSample(arr, n){ return shuffle(arr.slice()).slice(0, n); }
// picks `n` distinct items from `pool`, never two with the same group(item) and never one in `taken` groups
function enPickDistinct(pool, n, group, takenGroups){
  const used = new Set(takenGroups || []), out = [];
  if (n <= 0) return out;
  for (const item of shuffle(pool.slice())){
    const g = group(item);
    if (used.has(g)) continue;
    used.add(g); out.push(item);
    if (out.length === n) break;
  }
  return out;
}

/* ---- dealing without quick repeats ---- */
// Like a deck of cards: every item of the pool has its turn before any comes back, and none comes back within EN_REPEAT_GAP
// turns (a smaller pool: all the others come first). What was dealt is remembered (per `key`) also after leaving the page.
const EN_REPEAT_GAP = 10;
const EN_DEALT = (function(){
  try { return JSON.parse(localStorage.getItem('en_dealt_v1') || '{}') || {}; }
  catch (e){ return {}; }
})();
function enDeal(key, pool, id){
  const h = EN_DEALT[key] || (EN_DEALT[key] = { used: [], recent: [] });
  const gap = Math.min(EN_REPEAT_GAP, pool.length - 1);
  const rested = x => gap <= 0 || !h.recent.slice(-gap).includes(id(x));
  let ready = pool.filter(x => !h.used.includes(id(x)) && rested(x));
  if (!ready.length){                                              // the whole pool had its turn: a new round
    h.used = h.used.filter(k => !pool.some(x => id(x) === k));
    ready = pool.filter(rested);
  }
  const item = pickOne(ready.length ? ready : pool);
  h.used.push(id(item));
  h.recent = h.recent.concat(id(item)).slice(-EN_REPEAT_GAP);
  try { localStorage.setItem('en_dealt_v1', JSON.stringify(EN_DEALT)); }
  catch (e){ /* storage disabled: remembered until the page is closed */ }
  return item;
}

/* ---- speech (the browser's own English voice) ---- */
const EnSpeech = (function(){
  const synth = window.speechSynthesis || null;
  let voice = null;
  function pickVoice(){
    if (!synth) return;
    const vs = synth.getVoices() || [];
    voice = vs.find(v => /^en[-_]US/i.test(v.lang) && /Google|Natural|Aria|Jenny|Samantha|Zira/i.test(v.name))
      || vs.find(v => /^en[-_]US/i.test(v.lang))
      || vs.find(v => /^en/i.test(v.lang))
      || null;
  }
  if (synth){
    pickVoice();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice;
  }
  let warned = false;
  function say(text, rate){
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined'){
      if (!warned){ warned = true; showToast('🔇 אין במכשיר הזה קול באנגלית', ['blue', 'blue-dark']); }
      return false;
    }
    synth.cancel();
    String(text).split('|').forEach(part => {
      // per-text tuning (en-data.js): a slower speed, or another installed voice that says this text better;
      // a voice that is not on this device is simply skipped and the usual voice is used
      const tune = (typeof EN_SPEECH_TUNING !== 'undefined' && EN_SPEECH_TUNING[part]) || {};
      const u = new SpeechSynthesisUtterance(part);
      u.lang = 'en-US';
      const special = tune.voice ? (synth.getVoices() || []).find(v => /^en/i.test(v.lang) && v.name.includes(tune.voice)) : null;
      if (special || voice) u.voice = special || voice;
      u.rate = rate || tune.rate || 0.8;
      synth.speak(u);                                   // queued: the parts play one after another
    });
    return true;
  }
  return { say };
})();

/* ---- progress persistence (own key; the IQ progress is untouched) ---- */
function enLoadProgress(key){
  try {
    const all = JSON.parse(localStorage.getItem('en_progress_v1') || '{}');
    return all[key] || { tier: 1, streak: 0 };
  } catch (e){ return { tier: 1, streak: 0 }; }
}
function enSaveProgress(key, prog){
  try {
    const all = JSON.parse(localStorage.getItem('en_progress_v1') || '{}');
    all[key] = prog;
    localStorage.setItem('en_progress_v1', JSON.stringify(all));
  } catch (e){ /* storage disabled: progress just won't persist */ }
}

function enUpdateLevel(game, prog, streakTarget){
  const target = streakTarget || EN_LEVEL_UP_STREAK;
  document.getElementById('en-' + game.key + '-level-num').textContent = prog.tier;
  const label = document.getElementById('en-' + game.key + '-streak-label');
  label.textContent = prog.tier >= game.maxTier ? 'רמה מקסימלית!' : prog.streak + '/' + target + ' לרמה הבאה';
  document.getElementById('en-' + game.key + '-streak-fill').style.width = Math.min(100, Math.round(prog.streak / target * 100)) + '%';
}

// one correct answer (or one finished board) counts toward the next level; a wrong answer resets the streak
function enRecordResult(game, isCorrect, streakTarget){
  const target = streakTarget || EN_LEVEL_UP_STREAK;
  const prog = enLoadProgress(game.key);
  if (!isCorrect){
    prog.streak = 0;
  } else if (++prog.streak >= target){
    prog.streak = 0;
    if (prog.tier < game.maxTier){
      prog.tier++;
      showToast('🌟 עלית לרמה ' + prog.tier + '!', ['green', 'green-dark']);
    } else {
      showToast('🔥 רצף מצוין!', ['orange', 'orange-dark']);
    }
    SoundFX.playLevelUp();
  }
  enSaveProgress(game.key, prog);
  enUpdateLevel(game, prog, target);
  return prog;
}

function enResetProgress(game){
  enSaveProgress(game.key, { tier: 1, streak: 0 });
  showToast('↩️ ההתקדמות אופסה לרמה 1', ['blue', 'blue-dark']);
  navigateTo('en-' + game.key);
}

/* ---- the quiz loop ---- */
const EN_LAST_QUESTION = {};
function enNextQuestion(game, tier){
  let q = null;
  for (let i = 0; i < 12; i++){
    q = game.makeQuestion(tier);
    if (q.id !== EN_LAST_QUESTION[game.key]) break;
  }
  EN_LAST_QUESTION[game.key] = q.id;
  return q;
}

function enAsk(game){
  const prog = enLoadProgress(game.key);
  enUpdateLevel(game, prog);
  const id = s => document.getElementById('en-' + game.key + '-' + s);
  const promptEl = id('prompt'), optionsEl = id('options'), explEl = id('explanation'), nextBtn = id('next-btn');
  const ruleEl = id('rule');
  if (ruleEl && game.rule) ruleEl.innerHTML = game.rule(prog.tier);
  const q = enNextQuestion(game, prog.tier);
  promptEl.innerHTML = q.prompt;
  const sideBtn = id('side-speak');
  if (sideBtn){
    sideBtn.classList.toggle('hidden', !q.hear);
    sideBtn.setAttribute('data-say', q.hear ? q.hear.join('|') : '');
  }
  explEl.innerHTML = '';
  nextBtn.classList.add('hidden');
  optionsEl.className = 'en-options' + (q.optionsClass ? ' ' + q.optionsClass : '');
  optionsEl.innerHTML = '';
  let locked = false;
  (q.keepOrder ? q.options.slice() : shuffle(q.options.slice())).forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'en-option';
    btn.innerHTML = opt.html;
    btn.addEventListener('click', () => {
      if (locked) return;
      if (opt.correct){
        locked = true;
        btn.classList.add('correct');
        SoundFX.playCorrect();
        explEl.innerHTML = q.explain + (q.say && !q.explain.includes('data-say') ? ' ' + enSpeakBtn(q.say) : '');
        // the answer goes into the gap in the question, and anything kept back until the answer (.en-reveal) appears
        promptEl.querySelectorAll('[data-fill]').forEach(b => { b.textContent = b.getAttribute('data-fill'); b.classList.add('filled'); });
        promptEl.querySelectorAll('.en-reveal').forEach(el => el.classList.add('shown'));
        enRecordResult(game, true);
        nextBtn.classList.remove('hidden');
      } else {
        btn.classList.add('incorrect');
        SoundFX.playIncorrect();
        setTimeout(() => btn.classList.remove('incorrect'), 400);
        enRecordResult(game, false);
      }
    });
    optionsEl.appendChild(btn);
  });
}

/* ---- memory board (shared by the memory games) ---- */
const EN_MEMORY_BOARDS_TO_LEVEL = 2;                  // one finished board = one step; two boards in a row with few mistakes = next level

// howTo = the text of the "how to play" box
function enMemoryBuild(section, game, howTo){
  section.innerHTML = enTopbar(game, '🔄 לוח חדש') + enLevelChrome(game) +
    '<details class="en-rule"><summary>💡 איך משחקים?</summary><div>' + howTo + '</div></details>' +
    '<div class="en-memory-status" id="en-' + game.key + '-status"></div>' +
    '<div class="en-memory-grid" id="en-' + game.key + '-grid"></div>' +
    '<button class="btn iq-next-btn hidden" id="en-' + game.key + '-next">לוח חדש ⬅️</button>';
  section.querySelector('#en-' + game.key + '-next').addEventListener('click', () => game.init(game));
}

// cards: { pair, side, face (html) }, already shuffled; two cards match when they share a pair and are of different sides
function enMemoryRun(game, cards){
  const id = s => document.getElementById('en-' + game.key + '-' + s);
  enUpdateLevel(game, enLoadProgress(game.key), EN_MEMORY_BOARDS_TO_LEVEL);
  const grid = id('grid'), status = id('status'), nextBtn = id('next');
  nextBtn.classList.add('hidden');
  grid.innerHTML = '';
  // up to 16 cards in four columns; a bigger board gets more columns, so it stays four rows high and fits the screen
  grid.className = 'en-memory-grid' + (cards.length > 16 ? ' en-cols-' + Math.ceil(cards.length / 4) : '');
  let open = [], matched = 0, misses = 0, busy = false;
  const pairs = cards.length / 2;
  const showStatus = () => { status.textContent = 'זוגות: ' + matched + ' / ' + pairs + ' · טעויות: ' + misses; };
  showStatus();
  cards.forEach(card => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'en-mem-card';
    el.innerHTML = '<span class="en-mem-back">?</span><span class="en-mem-face">' + card.face + '</span>';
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
          if (misses <= pairs){ enRecordResult(game, true, EN_MEMORY_BOARDS_TO_LEVEL); launchConfetti(60); }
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

/* ---- screens ---- */
function enLevelChrome(game){
  return '<div class="iq-level-wrap">' +
      '<div class="iq-level-label">רמה <span id="en-' + game.key + '-level-num">1</span> מתוך ' + game.maxTier +
        ' · <span id="en-' + game.key + '-streak-label"></span></div>' +
      '<div class="progress-bar-track"><div class="progress-bar-fill" id="en-' + game.key + '-streak-fill"></div></div>' +
      '<button class="iq-reset-progress-btn" id="en-' + game.key + '-reset-progress">↩️ אפס התקדמות לרמה 1</button>' +
    '</div>';
}

function enTopbar(game, resetLabel){
  return '<div class="activity-topbar">' +
      '<button class="btn back" data-back="en-menu">➡ חזרה לאנגלית</button>' +
      '<span class="activity-title">' + game.icon + ' ' + game.title + '</span>' +
      (resetLabel ? '<button class="btn reset" data-reset="en-' + game.key + '">' + resetLabel + '</button>' : '<span style="width:120px"></span>') +
    '</div>';
}

function enBuildQuizScreen(section, game){
  // laid out to fit one screen with no scrolling: the rule box starts closed, and the explanation and the
  // "next question" button share one row under the options
  section.classList.add('en-quiz');
  section.innerHTML = enTopbar(game, '🔄 שאלה חדשה') + enLevelChrome(game) +
    (game.rule ? '<details class="en-rule"><summary>💡 איך זה עובד?</summary><div id="en-' + game.key + '-rule"></div></details>' : '') +
    '<div class="en-prompt-row' + (game.sideSpeak ? ' en-has-side' : '') + '">' +
      '<div class="en-prompt" id="en-' + game.key + '-prompt"></div>' +
      (game.sideSpeak ? '<button type="button" class="en-side-speak hidden" id="en-' + game.key + '-side-speak" data-say="" title="השמעת שם האות" aria-label="השמעת שם האות">🔊</button>' : '') +
    '</div>' +
    '<div class="en-options" id="en-' + game.key + '-options"></div>' +
    '<div class="en-after">' +
      '<div class="iq-explanation en-explanation" id="en-' + game.key + '-explanation"></div>' +
      '<button class="btn iq-next-btn hidden" id="en-' + game.key + '-next-btn">השאלה הבאה ⬅️</button>' +
    '</div>';
  section.querySelector('#en-' + game.key + '-next-btn').addEventListener('click', () => enAsk(game));
}

function buildAllEnScreens(){
  const menuRoot = document.getElementById('en-menu-groups');
  const screensRoot = document.getElementById('en-screens-root');
  let colour = 0;
  EN_GROUPS.forEach(group => {
    const games = EN_GAMES.filter(g => g.group === group.key);
    if (!games.length) return;
    const head = document.createElement('h2');
    head.className = 'en-menu-heading';
    head.innerHTML = group.title;
    menuRoot.appendChild(head);
    const grid = document.createElement('div');
    grid.className = 'menu-grid';
    menuRoot.appendChild(grid);
    games.forEach(game => {
      const btn = document.createElement('button');
      btn.className = 'menu-btn ' + EN_MENU_COLOR_CLASSES[colour++ % EN_MENU_COLOR_CLASSES.length];
      btn.setAttribute('data-nav', 'en-' + game.key);
      btn.innerHTML = '<span class="emoji">' + game.icon + '</span><span>' + game.title + '</span><span class="label-sub">' + game.subtitle + '</span>';
      grid.appendChild(btn);

      const section = document.createElement('section');
      section.id = 'en-' + game.key;
      section.className = 'activity-screen en-screen hidden';
      screensRoot.appendChild(section);
      if (game.kind === 'custom') game.build(section, game); else enBuildQuizScreen(section, game);
      const resetBtn = section.querySelector('#en-' + game.key + '-reset-progress');
      if (resetBtn) resetBtn.addEventListener('click', () => enResetProgress(game));
      registerScreen('en-' + game.key, section);
      registerInit('en-' + game.key, () => (game.kind === 'custom' ? game.init(game) : enAsk(game)));
    });
  });
  // every 🔊 button anywhere in the English screens speaks its text
  document.getElementById('en-screens-root').addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-say]');
    if (b){ e.stopPropagation(); EnSpeech.say(b.getAttribute('data-say')); }
  });
}
