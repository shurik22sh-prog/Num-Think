// The two games that are played on a Venn diagram: 1 (sorting) and 4 (detective).
const ICONS = {
  pen: c => `<g transform="rotate(45 20 20)"><rect x="16" y="3" width="8" height="26" rx="3" fill="${c}"/><rect x="23" y="5" width="3" height="13" rx="1.5" fill="#64748b"/><path d="M16 29h8l-4 9z" fill="#94a3b8"/></g>`,
  pencil: c => `<g transform="rotate(45 20 20)"><rect x="16" y="3" width="8" height="5" rx="1" fill="#f9a8d4"/><rect x="16" y="8" width="8" height="22" fill="${c}"/><path d="M16 30h8l-4 8z" fill="#f5d0a9"/><path d="M18.6 35h2.8L20 38z" fill="${c}"/></g>`,
  marker: c => `<g transform="rotate(45 20 20)"><rect x="14" y="3" width="12" height="11" rx="2" fill="${c}"/><rect x="15" y="14" width="10" height="17" rx="1" fill="#e2e8f0" stroke="${c}" stroke-width="2"/><path d="M17 31h6l-1 6h-4z" fill="${c}"/></g>`,
  ball: c => `<circle cx="20" cy="20" r="16" fill="${c}"/><path d="M5 16c10 6 20 6 30 0M20 4c-6 10-6 22 0 32" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>`,
  banana: c => `<path d="M8 9c1 16 11 25 27 21 2 2 1 5-2 6C17 41 4 29 4 12z" fill="${c}" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>`,
  cup: c => `<path d="M7 9h20v20a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="${c}"/><path d="M27 14h3a6 6 0 0 1 0 13h-3" fill="none" stroke="${c}" stroke-width="4"/>`,
  apple: c => `<path d="M20 12c5-4 15-2 15 9 0 9-6 17-10 17-2 0-3-1-5-1s-3 1-5 1c-4 0-10-8-10-17 0-11 10-13 15-9z" fill="${c}"/><path d="M20 12c0-4 1-7 4-9" fill="none" stroke="#713f12" stroke-width="2.5"/><path d="M22 8c2-4 7-5 9-3-2 4-6 5-9 3z" fill="#16a34a"/>`
};

/* ================= game 1 ================= */
let picked = null, justPlaced = null;                              // only the newest token pops

function face(item){
  if (item.num !== undefined) return '<span class="num">' + item.num + '</span>';
  const picture = item.icon ? '<svg viewBox="0 0 40 40" aria-hidden="true">' + ICONS[item.icon[0]](item.icon[1]) + '</svg>' : '<span class="emoji" aria-hidden="true">' + item.emoji + '</span>';
  return picture + '<span class="lbl">' + item.name + '</span>';
}

// the two circles with their names, for both diagram games
function vennBoard(w, h, circles, r, nameA, nameB){
  const board = makeBoard(w, h);
  [['A', circles.A, nameA], ['B', circles.B, nameB]].forEach(([k, c, name]) => {
    const circle = at(el('div', 'circle ' + k), c.x - r, c.y - r);
    circle.style.width = circle.style.height = 'calc(' + (2 * r) + '*var(--s))';
    const label = el('div', 'setname ' + k, name);
    label.style.left = 'calc(' + (k === 'A' ? w * 0.75 : w * 0.25) + '*var(--s))';
    board.append(circle, label);
  });
  return board;
}

function drawSorting(round, d){
  d.placed = d.placed || [];
  picked = null;
  const allIn = d.placed.length === round.items.length;
  if (!allIn) app.append(el('p', 'task', round.task));

  const wrap = el('div', 'wrap'), board = vennBoard(360, 350, CIRCLES, CIRCLES.r, round.A.name, round.B.name);
  board.id = 'board';
  const used = { both: 0, a: 0, b: 0, none: 0 };
  d.placed.forEach(id => {
    const item = round.items.find(x => x.id === id), region = regionOf(item), [x, y] = SLOTS[region][used[region]++];
    board.append(at(el('div', 'token' + (id === justPlaced ? ' new' : ''), face(item)), x, y));
  });
  justPlaced = null;
  board.addEventListener('click', e => { if (picked) drop(picked, e.clientX, e.clientY); });
  wrap.append(board);
  app.append(wrap);

  if (!allIn){
    const tray = el('div', 'tray');
    round.items.filter(item => !d.placed.includes(item.id)).forEach(item => tray.append(trayToken(item)));
    app.append(message(d, 'אפשר לגרור, או לבחור חפץ ואז ללחוץ על מקום בלוח.'), tray);
  } else {
    d.quiz = d.quiz || {};
    app.append(choice(round.quiz, d.quiz, () => [el('div', 'reveal', round.quiz.reveal), nextButton()]));
  }
}

function trayToken(item){
  const token = el('button', 'token', face(item));
  token.type = 'button';
  token.setAttribute('aria-label', item.name);
  let start = null, ghost = null;
  token.addEventListener('pointerdown', e => {
    start = [e.clientX, e.clientY];
    token.setPointerCapture(e.pointerId);
  });
  token.addEventListener('pointermove', e => {
    if (!start) return;
    if (!ghost && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8){
      ghost = token.cloneNode(true);
      ghost.classList.add('drag');
      ghost.classList.remove('picked');
      document.body.append(ghost);
      token.classList.add('ghosted');
    }
    if (ghost){ ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
  });
  const stop = () => { start = null; if (ghost){ ghost.remove(); ghost = null; token.classList.remove('ghosted'); } };
  token.addEventListener('pointerup', e => {
    const dragged = !!ghost;
    stop();
    // the dragged picture is shown a little above the finger, so that is the point that counts
    if (dragged) drop(item.id, e.clientX, e.clientY - token.offsetHeight * 0.2);
  });
  token.addEventListener('pointercancel', stop);
  token.addEventListener('click', () => {
    const was = picked === item.id;
    document.querySelectorAll('.tray .token').forEach(t => t.classList.remove('picked'));
    picked = was ? null : item.id;
    token.classList.toggle('picked', !was);
    document.getElementById('board').classList.toggle('armed', !was);
  });
  return token;
}

function drop(id, clientX, clientY){
  const board = document.getElementById('board'), box = board.getBoundingClientRect();
  const x = (clientX - box.left) / box.width * 360, y = (clientY - box.top) / box.height * 350;
  if (x < 0 || x > 360 || y < 0 || y > 350) return;              // let go beside the board: nothing happens
  const d = state.d, round = G1[state.r], item = round.items.find(t => t.id === id);
  if (d.placed.includes(id)) return;
  if (fits(item, x, y, 12)){
    d.placed.push(id);
    justPlaced = id;
    say(d, 'good', 'מתאים.');
  } else {
    d.wrong = d.wrong || {};
    d.wrong[id] = (d.wrong[id] || 0) + 1;                          // the second try is counted for each thing by itself
    if (d.wrong[id] > 1) say(d, 'full', explainFor(round, item));
    else say(d, 'hint', hintFor(round, item, x, y));
  }
  render();
}

/* ================= game 4 ================= */
const G4_PLACE = { a: [285, 150], both: [180, 150], b: [75, 150], none: [42, 262] };
const G4_LABEL = { a: 'רק הראשון', both: 'שניהם', b: 'רק השני', none: 'אף אחד' };

function drawDetective(round, d){
  d.values = d.values || {};
  d.active = d.active || round.keys[0];
  app.append(el('p', 'task story', round.story));
  const wrap = el('div', 'wrap'), board = vennBoard(360, 290, { A: { x: 230, y: 150 }, B: { x: 130, y: 150 } }, 105, round.A, round.B);
  round.keys.forEach(k => {
    const box = button('numbox' + (d.active === k && !d.solved ? ' active' : '') + (d.solved ? ' ok' : ''), d.values[k] || '?', () => { d.active = k; render(); });
    box.disabled = !!d.solved;
    box.setAttribute('aria-label', G4_LABEL[k]);
    board.append(at(box, ...G4_PLACE[k]));
  });
  if (round.keys.includes('none')) board.append(at(el('span', 'outlabel', 'בחוץ'), 42, 232));
  wrap.append(board);
  app.append(wrap);

  if (d.solved){
    app.append(revealCard('<span class="big">פתרת את התעלומה</span>' + round.explain));
    return;
  }
  const pad = el('div', 'keypad');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'].forEach(k => pad.append(button('key', k, () => { typeKey(d, k); render(); })));
  pad.append(button('key check', 'בדוק', () => checkDetective(round, d)));
  app.append(message(d, 'בחר משבצת בציור ואז הקלד מספר.'), pad);
}

function typeKey(d, k){
  const now = d.values[d.active] || '';
  d.values[d.active] = k === '⌫' ? now.slice(0, -1) : (now.length >= 2 ? k : now + k);
}
// digits, Backspace and Enter from a real keyboard
window.addEventListener('keydown', e => {
  if (state.screen !== 'game' || state.g !== 3 || state.d.solved || e.ctrlKey || e.metaKey || e.altKey) return;
  const round = G4[state.r];
  if (/^[0-9]$/.test(e.key)) typeKey(state.d, e.key);
  else if (e.key === 'Backspace') typeKey(state.d, '⌫');
  else if (e.key === 'Enter'){ e.preventDefault(); checkDetective(round, state.d); return; }
  else return;
  e.preventDefault();
  render();
});

function checkDetective(round, d){
  if (round.keys.some(k => !d.values[k])){ say(d, 'hint', 'יש עוד משבצת ריקה.'); render(); return; }
  if (round.keys.every(k => Number(d.values[k]) === round.ans[k])) d.solved = true;
  else mistake(d, round.hint, round.explain);
  render();
}

GAMES[0] = { name: 'מיון לשני עיגולים', sub: 'חפצים, חיות ומספרים', rounds: G1, draw: drawSorting,
  summary: 'גילית את ה<b>חיתוך</b>, <span class="m">A ∩ B</span>: כל מה ששייך גם ל־<span class="m">A</span> וגם ל־<span class="m">B</span>.',
  talk: 'אפשר להמציא שתי קבוצות שאין שום דבר בחיתוך שלהן? איך הייתם מציירים את שני העיגולים שלהן?' };
GAMES[3] = { name: 'בלש ון', sub: 'חידות של מספרים בציור', rounds: G4, draw: drawDetective,
  summary: 'פתרת חידות בעזרת הציור, שנקרא <b>דיאגרמת ון</b>. הטריק: להתחיל מהאמצע, כדי לא לספור אף אחד פעמיים.',
  talk: 'אם מספר הילדים שאוהבים כדורגל ועוד מספר הילדים שאוהבים כדורסל גדול ממספר הילדים בכיתה, מה זה אומר?' };
