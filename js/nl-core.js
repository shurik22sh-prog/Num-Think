'use strict';

/* ============ Number line section: game registry, levels, the three ways of answering ============ */
// A game registers { key, icon, title, subtitle, maxTier, rule(tier), makeQuestion(tier) }.
// makeQuestion returns pure data (checked in the test harness without a DOM):
//   { id, prompt, explain, axis?, after? (axis shown after the right answer), and one of:
//     type 'choice': options: [{ html, correct, key }]
//     type 'place':  target (units on the axis), say(k) -> what to tell a child who marked k
//     type 'order':  items: [{ html, num }], descending }
// A custom screen (the explorer) registers { kind: 'custom', build(section, game), init(game) }.

const NL_GAMES = [];
const NL_LEVEL_UP_STREAK = 4;
const NL_MENU_COLOR_CLASSES = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];
const NL_LAST_QUESTION = {};

registerScreen('nl-menu', document.getElementById('nl-menu'));

function registerNlGame(def){ NL_GAMES.push(Object.assign({ kind: 'quiz', maxTier: 6 }, def)); }

/* ---- progress (its own key) ---- */
function nlLoadProgress(key){
  try { return JSON.parse(localStorage.getItem('nl_progress_v1') || '{}')[key] || { tier: 1, streak: 0 }; }
  catch (e){ return { tier: 1, streak: 0 }; }
}
function nlSaveProgress(key, prog){
  try {
    const all = JSON.parse(localStorage.getItem('nl_progress_v1') || '{}');
    all[key] = prog;
    localStorage.setItem('nl_progress_v1', JSON.stringify(all));
  } catch (e){ /* storage disabled: progress just won't persist */ }
}
function nlShowLevel(game, prog){
  const id = s => document.getElementById('nl-' + game.key + '-' + s);
  id('level-num').textContent = prog.tier;
  id('streak-label').textContent = prog.tier >= game.maxTier ? 'רמה מקסימלית!' : prog.streak + '/' + NL_LEVEL_UP_STREAK + ' לרמה הבאה';
  id('streak-fill').style.width = Math.min(100, Math.round(prog.streak / NL_LEVEL_UP_STREAK * 100)) + '%';
}
// a question solved at the first try counts toward the next level; a mistake starts the count again
function nlRecord(game, clean){
  const prog = nlLoadProgress(game.key);
  if (!clean) prog.streak = 0;
  else if (++prog.streak >= NL_LEVEL_UP_STREAK){
    prog.streak = 0;
    if (prog.tier < game.maxTier){ prog.tier++; showToast('🌟 עלית לרמה ' + prog.tier + '!', ['green', 'green-dark']); }
    else showToast('🔥 רצף מצוין!', ['orange', 'orange-dark']);
    SoundFX.playLevelUp();
  }
  nlSaveProgress(game.key, prog);
  nlShowLevel(game, prog);
}

function nlNextQuestion(game, tier){
  let q = null;
  for (let i = 0; i < 12; i++){
    q = game.makeQuestion(tier);
    if (q.id !== NL_LAST_QUESTION[game.key]) break;
  }
  NL_LAST_QUESTION[game.key] = q.id;
  return q;
}

/* ---- an axis the child can point at (tap or drag; the two small arrows move one tick) ---- */
// stage: element to draw in; spec: the axis; onPick(k) after every change. Returns { draw(spec), k() }.
function nlPointer(stage, spec, onPick){
  let k = null, current = spec, dragging = false;
  const draw = s => { current = s; stage.innerHTML = nlAxisSvg(s); };
  const pick = next => { k = next; draw(Object.assign({}, current, { marks: (spec.marks || []).concat([{ k, kind: 'chosen' }]) })); onPick(k); };
  const fromEvent = e => {
    const svg = stage.querySelector('svg'), box = svg.getBoundingClientRect();
    return nlSnap(current, (e.clientX - box.left) / box.width * nlAxisWidth(current));
  };
  stage.onpointerdown = e => { dragging = true; pick(fromEvent(e)); e.preventDefault(); };
  stage.onpointermove = e => { if (dragging) { const next = fromEvent(e); if (next !== k) pick(next); } };
  stage.onpointerup = stage.onpointerleave = stage.onpointercancel = () => { dragging = false; };
  draw(spec);
  return {
    draw,
    k: () => k,
    move: d => pick(Math.min(spec.max, Math.max(spec.min, (k === null ? (spec.min <= 0 && spec.max >= 0 ? 0 : spec.min) : k) + d * (spec.step || 1)))),
    lock: () => { stage.onpointerdown = stage.onpointermove = null; dragging = false; }
  };
}

/* ---- the quiz loop ---- */
function nlAsk(game){
  const prog = nlLoadProgress(game.key);
  nlShowLevel(game, prog);
  const id = s => document.getElementById('nl-' + game.key + '-' + s);
  const promptEl = id('prompt'), stage = id('stage'), answer = id('answer'), explEl = id('explanation'), nextBtn = id('next-btn');
  const q = nlNextQuestion(game, prog.tier);
  if (game.rule) id('rule').innerHTML = game.rule(prog.tier);
  promptEl.innerHTML = q.prompt;
  stage.onpointerdown = stage.onpointermove = null;
  stage.innerHTML = q.axis ? nlAxisSvg(q.axis) : '';
  explEl.innerHTML = '';
  nextBtn.classList.add('hidden');
  answer.innerHTML = '';
  answer.className = 'nl-answer nl-answer-' + q.type;
  answer.setAttribute('dir', q.keepOrder ? 'ltr' : 'rtl');                 // the signs < = > stand in their mathematical order
  let done = false, clean = true;

  const mistake = () => { if (clean){ clean = false; nlRecord(game, false); } SoundFX.playIncorrect(); };
  const solved = () => {
    done = true;
    SoundFX.playCorrect();
    explEl.innerHTML = q.explain;
    if (q.after) stage.innerHTML = nlAxisSvg(q.after);
    if (clean) nlRecord(game, true);
    nextBtn.classList.remove('hidden');
  };
  const button = (html, cls) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html;
    return b;
  };

  if (q.type === 'choice'){
    (q.keepOrder ? q.options : shuffle(q.options.slice())).forEach(opt => {
      const b = button(opt.html, 'nl-option');
      b.addEventListener('click', () => {
        if (done) return;
        if (opt.correct){ b.classList.add('correct'); solved(); }
        else { b.classList.add('incorrect'); b.disabled = true; mistake(); }
      });
      answer.appendChild(b);
    });
  } else if (q.type === 'place'){
    const left = button('◀', 'nl-nudge'), check = button('בדוק ✔', 'btn nl-check'), right = button('▶', 'nl-nudge');
    check.disabled = true;
    const pointer = nlPointer(stage, q.axis, () => { check.disabled = false; explEl.innerHTML = ''; });
    left.addEventListener('click', () => { if (!done) pointer.move(-1); });
    right.addEventListener('click', () => { if (!done) pointer.move(1); });
    check.addEventListener('click', () => {
      if (done || pointer.k() === null) return;
      if (pointer.k() === q.target){ pointer.lock(); check.disabled = true; solved(); }
      else { explEl.innerHTML = q.say(pointer.k()); check.disabled = true; mistake(); }
    });
    // the line reads left to right, so the row of buttons does too
    const row = document.createElement('div');
    row.className = 'nl-place-row'; row.setAttribute('dir', 'ltr');
    [left, check, right].forEach(el => row.appendChild(el));
    answer.appendChild(row);
  } else {
    // order: tap the cards one after the other; they fill the boxes from left to right
    const sorted = q.items.slice().sort((a, b) => nlCompare(a.num, b.num) * (q.descending ? -1 : 1));
    const slots = document.createElement('div'), cards = document.createElement('div');
    slots.className = 'nl-slots'; slots.setAttribute('dir', 'ltr');
    cards.className = 'nl-cards'; cards.setAttribute('dir', 'ltr');
    const boxes = sorted.map(() => { const d = document.createElement('div'); d.className = 'nl-slot'; slots.appendChild(d); return d; });
    let at = 0;
    q.items.forEach(item => {
      const b = button(item.html, 'nl-option nl-card');
      b.addEventListener('click', () => {
        if (done || b.disabled) return;
        if (nlCompare(item.num, sorted[at].num) === 0){
          boxes[at].innerHTML = item.html; boxes[at].classList.add('filled');
          b.classList.add('used'); b.disabled = true; at++;
          if (at === sorted.length) solved();
        } else {
          b.classList.add('incorrect'); setTimeout(() => b.classList.remove('incorrect'), 400); mistake();
        }
      });
      cards.appendChild(b);
    });
    answer.appendChild(slots);
    answer.appendChild(cards);
  }
}

/* ---- screens ---- */
function nlTopbar(game, resetLabel){
  return '<div class="activity-topbar">' +
      '<button class="btn back" data-back="nl-menu">➡ חזרה לציר המספרים</button>' +
      '<span class="activity-title">' + game.icon + ' ' + game.title + '</span>' +
      (resetLabel ? '<button class="btn reset" data-reset="nl-' + game.key + '">' + resetLabel + '</button>' : '<span style="width:120px"></span>') +
    '</div>';
}

function nlBuildQuizScreen(section, game){
  const p = 'nl-' + game.key + '-';
  section.innerHTML = nlTopbar(game, '🔄 שאלה חדשה') +
    '<div class="iq-level-wrap">' +
      '<div class="iq-level-label">רמה <span id="' + p + 'level-num">1</span> מתוך ' + game.maxTier + ' · <span id="' + p + 'streak-label"></span></div>' +
      '<div class="progress-bar-track"><div class="progress-bar-fill" id="' + p + 'streak-fill"></div></div>' +
      '<button class="iq-reset-progress-btn" id="' + p + 'reset-progress">↩️ אפס התקדמות לרמה 1</button>' +
    '</div>' +
    (game.rule ? '<details class="nl-rule"><summary>💡 איך זה עובד?</summary><div id="' + p + 'rule"></div></details>' : '') +
    '<div class="nl-prompt" id="' + p + 'prompt"></div>' +
    '<div class="nl-stage" id="' + p + 'stage"></div>' +
    '<div class="nl-answer" id="' + p + 'answer"></div>' +
    '<div class="nl-after">' +
      '<div class="iq-explanation nl-explanation" id="' + p + 'explanation"></div>' +
      '<button class="btn iq-next-btn hidden" id="' + p + 'next-btn">השאלה הבאה ⬅️</button>' +
    '</div>';
  section.querySelector('#' + p + 'next-btn').addEventListener('click', () => nlAsk(game));
  section.querySelector('#' + p + 'reset-progress').addEventListener('click', () => {
    nlSaveProgress(game.key, { tier: 1, streak: 0 });
    showToast('↩️ ההתקדמות אופסה לרמה 1', ['blue', 'blue-dark']);
    navigateTo('nl-' + game.key);
  });
}

function buildAllNlScreens(){
  const grid = document.getElementById('nl-menu-grid');
  const screensRoot = document.getElementById('nl-screens-root');
  NL_GAMES.forEach((game, i) => {
    const btn = document.createElement('button');
    btn.className = 'menu-btn ' + NL_MENU_COLOR_CLASSES[i % NL_MENU_COLOR_CLASSES.length];
    btn.setAttribute('data-nav', 'nl-' + game.key);
    btn.innerHTML = '<span class="emoji">' + game.icon + '</span><span>' + game.title + '</span><span class="label-sub">' + game.subtitle + '</span>';
    grid.appendChild(btn);

    const section = document.createElement('section');
    section.id = 'nl-' + game.key;
    section.className = 'activity-screen nl-screen hidden';
    screensRoot.appendChild(section);
    if (game.kind === 'custom') game.build(section, game); else nlBuildQuizScreen(section, game);
    registerScreen('nl-' + game.key, section);
    registerInit('nl-' + game.key, () => (game.kind === 'custom' ? game.init(game) : nlAsk(game)));
  });
}
