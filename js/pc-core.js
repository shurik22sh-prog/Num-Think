'use strict';

/* ============ Percentages section: registry, levels, history and the ways of answering ============ */
// Built in the spirit of the fraction games: a level, "x / 10 done" toward the next level, the question,
// the answers, and back / next through every question asked since the game was opened.
//
// A question game registers { key, icon, title, subtitle, levels: [5 names], make(level) }.
// make() returns plain data (so the tests can check every question without a page):
//   { id, prompt (html), explain (html), check: {...the facts the answer rests on, for the tests},
//     type: 'choice'  options: [{ html, ok, value }], optionsClass?, keepOrder?
//           'paint'   cells, cols, target (cells to colour), unit (percent per cell) }
//   ltrOptions: true lays the answers out left to right (the > = < buttons between two things to compare);
//   an element in the prompt with data-fill="..." shows that text once the question is answered.
// A game with its own screen (the memory game) registers { kind: 'custom', build(section, game), init(game) }.

const PC_GAMES = [];
const PC_TARGET = 10;          // right answers to the next level, as in the fraction games
const PC_LAST = {};
const PC_HISTORY = {};

registerScreen('pc-menu', document.getElementById('pc-menu'));

function registerPcGame(def){ PC_GAMES.push(Object.assign({ kind: 'question' }, def)); }

/* ---- writing numbers ---- */
// a number as it is written in class: no trailing zeros, a decimal point, at most 4 decimals (0.125)
function pcNum(x){
  const r = Math.round(x * 10000) / 10000;
  return String(r);
}
function pcPct(x){ return pcNum(x) + '%'; }
// math with operators and numbers is laid out left to right inside the Hebrew page, so it is never reordered
function pcLtr(s, cls){ return '<span class="pc-ltr' + (cls ? ' ' + cls : '') + '" dir="ltr">' + s + '</span>'; }
function pcFrac(n, d, size, color){ return fracRenderStacked(n, d, { size: size || 34, color: color || 'var(--ink)' }); }
function pcGcd(a, b){ return b ? pcGcd(b, a % b) : Math.abs(a); }
function pcSimplest(n, d){ const g = pcGcd(n, d); return { n: n / g, d: d / g }; }
function pcClose(a, b){ return Math.abs(a - b) < 1e-9; }
// the smallest amount whose p% is a whole number, made a multiple of `round` too (so the amounts look like classroom numbers)
function pcStepFor(p, round){
  const tenths = Math.round(p * 10), s = 1000 / pcGcd(tenths, 1000);     // 25% -> 4, 5% -> 20, 12.5% -> 8
  const r = round || 1;
  return s / pcGcd(s, r) * r;
}

/* ---- a 100-square (or other) grid with the first `shaded` cells coloured ---- */
function pcGridSvg(shaded, cells, cols, opts){
  opts = opts || {};
  cols = cols || 10;
  const rows = Math.ceil(cells / cols), cell = opts.cell || 10, gap = 1;
  const w = cols * cell, h = rows * cell, color = opts.color || '#06D6A0';
  let inner = '';
  for (let i = 0; i < cells; i++){
    const r = Math.floor(i / cols), c = i % cols;
    inner += '<rect x="' + (c * cell + gap / 2) + '" y="' + (r * cell + gap / 2) + '" width="' + (cell - gap) + '" height="' + (cell - gap) + '" rx="1.2" fill="' + (i < shaded ? color : '#EDEDF5') + '"/>';
  }
  return '<svg class="pc-grid-svg" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" direction="ltr">' + inner + '</svg>';
}

/* ---- wrong answers: distinct, not the right one, inside a range ---- */
// candidates in order of preference; returns `n` values (falling back to `fill()` when the list runs dry)
function pcDistractors(answer, candidates, n, ok, fill){
  const out = [], seen = new Set([pcNum(answer)]);
  const add = v => {
    if (out.length >= n || v === null || v === undefined || !isFinite(v) || (ok && !ok(v))) return;
    const k = pcNum(v);
    if (seen.has(k)) return;
    seen.add(k); out.push(v);
  };
  shuffle(candidates.slice()).forEach(add);
  for (let i = 0; out.length < n && i < 200 && fill; i++) add(fill());
  return out;
}

/* ---- progress (its own key) ---- */
function pcLoad(key){
  try { return JSON.parse(localStorage.getItem('pc_progress_v1') || '{}')[key] || { level: 1, done: 0 }; }
  catch (e){ return { level: 1, done: 0 }; }
}
function pcSave(key, prog){
  try {
    const all = JSON.parse(localStorage.getItem('pc_progress_v1') || '{}');
    all[key] = prog;
    localStorage.setItem('pc_progress_v1', JSON.stringify(all));
  } catch (e){ /* storage disabled: progress just won't persist */ }
}
// one more right answer (or finished board); `target` right answers move to the next level
function pcRecord(game, target){
  target = target || PC_TARGET;
  const prog = pcLoad(game.key);
  if (++prog.done >= target){
    prog.done = 0;
    if (prog.level < game.levels.length){
      prog.level++;
      showToast('🎉 עוברים לרמה ' + prog.level + '!', ['green', 'green-dark']);
      launchConfetti(60);
      SoundFX.playWin();
    } else {
      showToast('🔥 רצף מצוין!', ['orange', 'orange-dark']);
      SoundFX.playLevelUp();
    }
  }
  pcSave(game.key, prog);
  pcShowLevel(game, target);
  return prog;
}

function pcShowLevel(game, target){
  target = target || PC_TARGET;
  const prog = pcLoad(game.key), el = s => document.getElementById('pc-' + game.key + '-' + s);
  el('level-num').textContent = prog.level;
  el('level-name').textContent = game.levels[prog.level - 1];
  el('progress-text').textContent = prog.done + ' / ' + target;
  el('progress-fill').style.width = Math.round(prog.done / target * 100) + '%';
}

function pcResetProgress(game){
  pcSave(game.key, { level: 1, done: 0 });
  showToast('↩️ ההתקדמות אופסה לרמה 1', ['blue', 'blue-dark']);
  navigateTo('pc-' + game.key);
}

/* ---- the question loop: a new question, or back / forward through the ones already asked ---- */
function pcNewRound(game){
  let q = null;
  const level = pcLoad(game.key).level;
  for (let i = 0; i < 20; i++){
    q = game.make(level);
    if (q.id !== PC_LAST[game.key]) break;
  }
  PC_LAST[game.key] = q.id;
  return { q, done: false, options: q.type === 'choice' ? (q.keepOrder ? q.options.slice() : shuffle(q.options.slice())) : null, painted: 0, msg: '' };
}

function pcAsk(game){
  const h = PC_HISTORY[game.key] || (PC_HISTORY[game.key] = { list: [], pos: -1 });
  const last = h.list[h.list.length - 1];
  if (last && !last.done) h.list.pop();               // an unanswered question gives its place to the new one
  h.list.push(pcNewRound(game));
  h.pos = h.list.length - 1;
  pcRender(game);
}

function pcStep(game, d){
  const h = PC_HISTORY[game.key], to = h.pos + d;
  if (to < 0) return;
  if (to >= h.list.length){ if (h.list[h.pos].done) pcAsk(game); return; }
  h.pos = to;
  pcRender(game);
}

function pcRender(game){
  pcShowLevel(game);
  const el = s => document.getElementById('pc-' + game.key + '-' + s);
  const h = PC_HISTORY[game.key], r = h.list[h.pos], q = r.q;
  const answer = el('answer'), expl = el('explanation');
  el('prompt').innerHTML = q.prompt;
  const fillGaps = () => el('prompt').querySelectorAll('[data-fill]').forEach(b => { b.textContent = b.getAttribute('data-fill'); b.classList.add('filled'); });
  if (r.done) fillGaps();
  expl.innerHTML = r.done ? q.explain : r.msg;
  expl.className = 'iq-explanation pc-explanation' + (!r.done && r.msg ? ' pc-try-again' : '');
  answer.innerHTML = '';
  answer.className = 'pc-answer';
  answer.dir = q.ltrOptions ? 'ltr' : '';

  const nav = () => {
    el('hist').textContent = (h.pos + 1) + ' / ' + h.list.length;
    el('prev').disabled = h.pos <= 0;
    el('next').classList.toggle('hidden', !(h.pos < h.list.length - 1 || r.done));
  };
  const finish = () => {
    r.done = true; r.msg = '';
    fillGaps();
    SoundFX.playCorrect();
    expl.innerHTML = q.explain;
    expl.className = 'iq-explanation pc-explanation';
    pcRecord(game);
    nav();
  };
  const tryAgain = html => {
    r.msg = html;
    SoundFX.playIncorrect();
    expl.innerHTML = html;
    expl.className = 'iq-explanation pc-explanation pc-try-again';
  };

  if (q.type === 'choice'){
    answer.classList.add('pc-options');
    if (q.optionsClass) answer.classList.add(q.optionsClass);
    r.options.forEach(opt => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pc-option' + (r.done && opt.ok ? ' correct' : '');
      b.innerHTML = opt.html;
      b.disabled = r.done && !opt.ok;
      b.addEventListener('click', () => {
        if (r.done) return;
        if (opt.ok){ b.classList.add('correct'); answer.querySelectorAll('.pc-option').forEach(x => { if (x !== b) x.disabled = true; }); finish(); }
        else {
          b.classList.add('incorrect');
          setTimeout(() => b.classList.remove('incorrect'), 400);
          tryAgain('לא בדיוק — נסו שוב 🙂');
        }
      });
      answer.appendChild(b);
    });
  }

  if (q.type === 'paint'){
    // tap a square: every square up to it is coloured (tap the last coloured one again to take it back)
    const rows = Math.ceil(q.cells / q.cols);
    const board = document.createElement('div');
    board.className = 'pc-paint';
    board.dir = 'ltr';
    board.style.setProperty('--pc-cols', q.cols);
    board.style.setProperty('--pc-rows', rows);
    const cells = [];
    const paint = () => cells.forEach((c, i) => c.classList.toggle('on', i < r.painted));
    for (let i = 0; i < q.cells; i++){
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'pc-cell';
      c.setAttribute('aria-label', 'משבצת ' + (i + 1));
      c.addEventListener('click', () => {
        if (r.done) return;
        r.painted = r.painted === i + 1 ? i : i + 1;
        paint();
      });
      cells.push(c);
      board.appendChild(c);
    }
    if (r.done) r.painted = q.target;
    paint();
    const tools = document.createElement('div');
    tools.className = 'pc-paint-tools';
    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'btn pc-check';
    check.textContent = '✔️ בדיקה';
    check.disabled = r.done;
    check.addEventListener('click', () => {
      if (r.done) return;
      if (r.painted === q.target){ check.disabled = true; finish(); }
      else tryAgain('צבעתם ' + pcLtr(pcPct(r.painted * q.unit)) + ' — ' + (r.painted < q.target ? 'צריך עוד' : 'זה יותר מדי') + '. נסו שוב 🙂');
    });
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'btn back pc-clear';
    clear.textContent = '🧽 ניקוי';
    clear.disabled = r.done;
    clear.addEventListener('click', () => { if (!r.done){ r.painted = 0; paint(); } });
    tools.appendChild(check);
    tools.appendChild(clear);
    answer.appendChild(board);
    answer.appendChild(tools);
  }
  nav();
}

/* ---- screens ---- */
function pcChrome(game, nextLabel){
  return '<div class="activity-topbar">' +
      '<button class="btn back" data-back="pc-menu">➡ חזרה לאחוזים</button>' +
      '<span class="activity-title">' + game.icon + ' ' + game.title + '</span>' +
      '<button class="btn reset" id="pc-' + game.key + '-reset">🔄 התחלה מחדש</button>' +
    '</div>' +
    '<div class="pc-level">רמה <span id="pc-' + game.key + '-level-num">1</span> · <span id="pc-' + game.key + '-level-name"></span></div>' +
    '<div class="progress-wrap pc-progress">' +
      '<div class="progress-label"><span id="pc-' + game.key + '-progress-text">0 / 10</span> ' + (nextLabel || 'הושלמו') + '</div>' +
      '<div class="progress-bar-track"><div class="progress-bar-fill" id="pc-' + game.key + '-progress-fill"></div></div>' +
    '</div>';
}

function pcBuildQuestionScreen(section, game){
  section.innerHTML = pcChrome(game) +
    '<div class="pc-prompt" id="pc-' + game.key + '-prompt"></div>' +
    '<div class="pc-answer" id="pc-' + game.key + '-answer"></div>' +
    '<div class="iq-explanation pc-explanation" id="pc-' + game.key + '-explanation"></div>' +
    '<div class="frac-nav-row pc-nav">' +
      '<button class="btn back" id="pc-' + game.key + '-prev">➡ קודם</button>' +
      '<span class="frac-hist-label" id="pc-' + game.key + '-hist">1 / 1</span>' +
      '<button class="btn iq-next-btn hidden" id="pc-' + game.key + '-next">הבא ⬅️</button>' +
    '</div>';
  section.querySelector('#pc-' + game.key + '-prev').addEventListener('click', () => pcStep(game, -1));
  section.querySelector('#pc-' + game.key + '-next').addEventListener('click', () => pcStep(game, 1));
}

function buildAllPcScreens(){
  const grid = document.getElementById('pc-menu-grid');
  const root = document.getElementById('pc-screens-root');
  PC_GAMES.forEach((game, i) => {
    const btn = document.createElement('button');
    btn.className = 'menu-btn m' + (i % 7 + 1);
    btn.setAttribute('data-nav', 'pc-' + game.key);
    btn.innerHTML = '<span class="emoji">' + game.icon + '</span><span>' + game.title + '</span><span class="label-sub">' + game.subtitle + '</span>';
    grid.appendChild(btn);

    const section = document.createElement('section');
    section.id = 'pc-' + game.key;
    section.className = 'activity-screen pc-screen hidden';
    root.appendChild(section);
    if (game.kind === 'custom') game.build(section, game); else pcBuildQuestionScreen(section, game);
    const reset = section.querySelector('#pc-' + game.key + '-reset');           // the explanation screen has no levels to reset
    if (reset) reset.addEventListener('click', () => pcResetProgress(game));
    registerScreen('pc-' + game.key, section);
    registerInit('pc-' + game.key, () => {
      if (game.kind === 'custom'){ game.init(game); return; }
      PC_HISTORY[game.key] = { list: [], pos: -1 };          // as in the fraction games, opening a game starts a new list of questions
      pcAsk(game);
    });
  });
}
