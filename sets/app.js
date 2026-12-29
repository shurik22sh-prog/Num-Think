// The shell that all six games share: screens, rounds, hints, the choice question and the message line.
// Each game file fills one entry of GAMES: { name, sub, rounds, draw(round, d), summary, talk }.
// d is the working memory of the round that is on the screen; it is emptied when the round changes.
const GAMES = [];
const app = document.getElementById('app');
const DONE_KEY = 'sets_done_v1';
const fresh = () => ({ screen: 'home', g: 0, r: 0, d: {} });
let state = fresh();

function el(tag, cls, html){
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
}
function button(cls, html, onClick){
  const b = el('button', cls, html);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}
const same = (x, y) => x.length === y.length && x.every(v => y.includes(v));

function doneGames(){
  try { return JSON.parse(localStorage.getItem(DONE_KEY)) || []; } catch (e){ return []; }
}
function markDone(g){
  try { localStorage.setItem(DONE_KEY, JSON.stringify([...new Set([...doneGames(), g])])); } catch (e){ /* nothing to remember with */ }
}

/* ---- the message line: a hint after a first mistake, the full explanation after a second ---- */
function message(d, idle){
  const m = el('div', 'msg ' + (d.kind || ''), d.msg || idle || '');
  m.setAttribute('aria-live', 'polite');
  return m;
}
function say(d, kind, text){ d.kind = kind; d.msg = text; }
function mistake(d, hint, full){
  d.tries = (d.tries || 0) + 1;
  say(d, d.tries > 1 ? 'full' : 'hint', d.tries > 1 ? full : hint);
}

/* ---- rounds ---- */
function startGame(g){ state = { screen: 'game', g, r: 0, d: {} }; render(); }
function goHome(){ state = fresh(); render(); }
function advance(){
  if (state.r + 1 < GAMES[state.g].rounds.length){ state.r++; state.d = {}; }
  else { state.screen = 'end'; markDone(state.g); }
  render();
}
const nextButton = () => button('primary center', state.r + 1 < GAMES[state.g].rounds.length ? 'לסבב הבא' : 'לסיום המשחק', advance);
// the card that closes a solved round: what was found, and the way onwards
function revealCard(html){
  const box = el('div', 'card quiz');
  box.append(el('div', 'reveal', html), nextButton());
  return box;
}

/* ---- a question with four answers. st = { wrong: [], solved }. a wrong answer is crossed out ---- */
function choice(quiz, st, after){
  st.wrong = st.wrong || [];
  const box = el('div', 'card quiz');
  box.append(el('h3', '', quiz.q));
  const opts = el('div', 'opts');
  quiz.options.forEach((text, i) => {
    if (st.solved && i !== quiz.correct) return;                  // once solved, only the answer stays: more room
    const wrong = st.wrong.includes(i);
    const b = button('opt' + (st.solved ? ' yes' : wrong ? ' no' : ''), text, () => {
      if (i === quiz.correct) st.solved = true;
      else st.wrong.push(i);
      render();
    });
    b.disabled = !!st.solved || wrong;
    opts.append(b);
  });
  box.append(opts);
  if (!st.solved && st.wrong.length){
    const second = st.wrong.length > 1;
    box.append(el('div', 'msg ' + (second ? 'full' : 'hint'), second ? quiz.explain : quiz.hint));
  }
  if (st.solved && after) box.append(...after());
  return box;
}

/* ---- screens ---- */
function render(){
  app.textContent = '';
  app.className = state.screen === 'game' ? 'playing g' + (state.g + 1) : '';
  if (state.screen === 'home') renderHome();
  else if (state.screen === 'end') renderEnd();
  else {
    const game = GAMES[state.g], total = game.rounds.length;
    const top = el('div', 'top');
    const dots = el('div', 'dots', game.rounds.map((_, i) => '<i class="' + (i < state.r ? 'done' : i === state.r ? 'now' : '') + '"></i>').join(''));
    dots.setAttribute('aria-hidden', 'true');
    top.append(button('ghost', 'לפתיחה', goHome), el('h2', '', 'משחק ' + (state.g + 1) + ' · סבב ' + (state.r + 1) + ' מתוך ' + total), dots);
    app.append(top);
    game.draw(game.rounds[state.r], state.d);
    fit();
  }
}

function renderHome(){
  const done = doneGames(), home = el('div', 'home');
  if (new URLSearchParams(location.search).has('from')){            // opened from the site's home page: offer the way back
    const back = el('a', 'ghost back', '➡ לדף הבית');
    back.href = '../index.html';
    home.append(back);
  }
  home.append(el('h1', '', 'תורת הקבוצות'), el('p', '', 'שישה משחקים, מהקל אל הקשה. כדאי לשחק לפי הסדר. אין טיימר ואין פסילות: טעות היא רק רמז לחשוב שוב.'));
  const list = el('ul', 'games');
  GAMES.forEach((game, i) => {
    const li = el('li');
    li.append(button('card game open' + (done.includes(i) ? ' done' : ''),
      '<span class="n">' + (done.includes(i) ? '✓' : i + 1) + '</span><span><b>' + game.name + '</b><small>' + game.sub + '</small></span>', () => startGame(i)));
    list.append(li);
  });
  home.append(list);
  app.append(home);
}

function renderEnd(){
  const game = GAMES[state.g], end = el('div', 'card end');
  end.append(el('h2', '', 'סיימת את משחק ' + (state.g + 1)), el('p', '', game.summary),
    el('p', 'talk', '<strong>שאלה לשיחה ביניכם</strong>' + game.talk));
  const row = el('div', 'row');
  if (state.g + 1 < GAMES.length) row.append(button('primary', 'למשחק הבא', () => startGame(state.g + 1)));
  row.append(button('ghost', 'לשחק שוב', () => startGame(state.g)), button('ghost', 'לפתיחה', goHome));
  end.append(row);
  app.append(end);
}

// a board is drawn in its own units (data-w x data-h) and takes as much of the free room as it can
function fit(){
  const board = app.querySelector('.board');
  if (!board) return;
  const wrap = board.parentElement, w = +board.dataset.w, h = +board.dataset.h;
  board.style.display = 'none';
  const roomW = wrap.clientWidth, roomH = wrap.clientHeight;
  board.style.display = '';
  board.style.setProperty('--s', Math.max(0.6, Math.min((roomW - 2) / w, (roomH - 2) / h, 2)) + 'px');
}
function makeBoard(w, h){
  const board = el('div', 'board');
  board.dataset.w = w;
  board.dataset.h = h;
  board.style.width = 'calc(' + w + '*var(--s))';
  board.style.height = 'calc(' + h + '*var(--s))';
  return board;
}
const at = (node, x, y) => { node.style.left = 'calc(' + x + '*var(--s))'; node.style.top = 'calc(' + y + '*var(--s))'; return node; };
window.addEventListener('resize', fit);
if (document.fonts) document.fonts.ready.then(fit);

function start(saved){
  if (saved && saved.screen && GAMES[saved.g]) state = Object.assign(fresh(), saved);
  render();
}
