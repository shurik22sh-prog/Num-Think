// Game 5 (building every subset) and game 6 (Hilbert's hotel).

/* ================= game 5 ================= */
// a pizza is a number whose bits say which toppings are on it
const badges = (mask, n) => {
  const on = TOPPINGS.slice(0, n).filter((_, i) => mask >> i & 1);
  return on.length ? on.map(([letter, , colour]) => '<i class="badge" style="background:' + colour + '">' + letter + '</i>').join('') : '<span class="none">ריקה</span>';
};
const sizeOf = mask => mask.toString(2).split('1').length - 1;

function drawBuilder(round, d){
  if (round.type === 'quiz'){
    d.quiz = d.quiz || {};
    app.append(choice(round.quiz, d.quiz, () => [el('div', 'reveal', round.quiz.reveal), nextButton()]));
    return;
  }
  const n = round.n, total = 2 ** n;
  d.found = d.found || [];
  d.pizza = d.pizza || 0;
  app.append(el('p', 'task', round.task));

  if (!d.solved){
    const picks = el('div', 'toppings');
    TOPPINGS.slice(0, n).forEach(([letter, name, colour], i) => {
      const on = !!(d.pizza >> i & 1);
      const b = button('topping' + (on ? ' on' : ''), '<i class="badge" style="background:' + colour + '">' + letter + '</i>' + name, () => { d.pizza ^= 1 << i; render(); });
      b.setAttribute('aria-pressed', on);
      picks.append(b);
    });
    app.append(picks, button('primary center', 'להוסיף את הפיצה לרשימה', () => {
      if (d.found.includes(d.pizza)) say(d, 'hint', 'הפיצה הזאת כבר ברשימה. בקבוצה הסדר לא משנה.');
      else { d.found.push(d.pizza); d.pizza = 0; say(d, 'good', 'נוספה.'); }
      render();
    }));
  }

  // the list is arranged by how many toppings each pizza has: the pattern shows itself
  const shelf = el('div', 'shelf');
  for (let size = 0; size <= n; size++){
    const list = d.found.filter(m => sizeOf(m) === size);
    shelf.append(el('div', 'column', '<small>' + size + ' תוספות</small>' + list.map(m => '<div class="pizza">' + badges(m, n) + '</div>').join('') +
      (d.solved ? '<b>' + list.length + '</b>' : '')));
  }
  app.append(el('p', 'small', 'ברשימה: ' + d.found.length), shelf);

  if (d.solved){
    const last = n === 4;
    app.append(revealCard('<span class="big">' + total + ' פיצות, וזה הכול</span>' + (last
      ? '2 תוספות: 4 · 3 תוספות: 8 · 4 תוספות: 16.<br>כל תוספת חדשה <b>מכפילה פי 2</b>, כי כל פיצה יכולה להיות עם התוספת או בלעדיה.<br>לקבוצה עם <span class="m">n</span> איברים יש <span class="m">2ⁿ</span> תת־קבוצות.'
      : 'כולל הפיצה הריקה והפיצה עם הכול.')));
    return;
  }
  app.append(message(d, 'בחר תוספות (או אף אחת) והוסף לרשימה.'),
    button('ghost center', 'מצאתי את כולן', () => { checkShelf(n, d); render(); }));
}

function checkShelf(n, d){
  const missing = [...Array(2 ** n).keys()].filter(m => !d.found.includes(m));
  if (!missing.length){ d.solved = true; return; }
  const hint = missing.includes(0) ? 'עוד חסרות. חשוב: חייבים לשים תוספת על פיצה?'
    : missing.includes(2 ** n - 1) ? 'עוד חסרות. האם יש ברשימה פיצה עם כל התוספות?'
    : 'עוד חסרות. בדוק את העמודה של ' + sizeOf(missing[0]) + ' תוספות: האם יש בה כל צירוף?';
  mistake(d, hint, 'חסרות ' + missing.length + ': ' + missing.map(m => '<span class="pizza">' + badges(m, n) + '</span>').join(' '));
}

/* ================= game 6 ================= */
const ROOMS = 12;
const spot = room => [((room - 1) % 4) * 25, Math.floor((room - 1) / 4) * 33.333];
function placeAt(node, room){
  const [x, y] = spot(room);
  node.style.left = x + '%';
  node.style.top = y + '%';
}

function hotel(round, d){
  const moved = !!d.rule, animate = moved && !d.shown;
  const box = el('div', 'hotel');
  for (let room = 1; room <= ROOMS; room++){
    const cell = el('div', 'room', '<small>' + room + '</small>');
    placeAt(cell, room);
    box.append(cell);
  }
  const later = [];
  for (let from = 1; from <= ROOMS; from++){
    const to = moved ? round.move(from) : from;
    const guest = el('div', 'guest', String(from));
    placeAt(guest, animate ? from : Math.min(to, ROOMS));
    if (moved && to > ROOMS){
      if (animate) later.push(() => guest.classList.add('gone'));
      else guest.classList.add('gone');
    } else if (animate) later.push(() => placeAt(guest, to));
    box.append(guest);
  }
  if (moved){
    const taken = new Set();
    for (let n = 1; n <= 200; n++) taken.add(round.move(n));
    let k = 0;
    for (let room = 1; room <= ROOMS; room++){
      if (taken.has(room) || k >= round.newcomers) continue;
      const guest = el('div', 'guest new' + (animate ? ' waiting' : ''), '+' + (++k));
      placeAt(guest, room);
      if (animate) later.push(() => guest.classList.remove('waiting'));
      box.append(guest);
    }
  }
  if (animate){
    d.shown = true;
    setTimeout(() => later.forEach(step => step()), 350);
  }
  return box;
}

function drawHotel(round, d){
  if (d.pick && d.pick.solved) d.rule = true;                     // the right rule was chosen: the guests move
  app.append(el('p', 'task', round.task));
  app.append(hotel(round, d), el('p', 'small', d.rule
    ? 'המספר על כל אורח הוא החדר שבו היה. האורחים החדשים בכתום. והמלון ממשיך עד אינסוף…'
    : 'כל החדרים תפוסים, וגם אלה שאחרי 12…'));

  d.q = d.q || [];
  if (!d.rule){
    d.pick = d.pick || {};
    const rules = { q: 'איזה חוק תבחר?', options: round.rules.map(r => r.text), correct: round.correct };
    const wrong = d.pick.wrong || [];
    // each wrong rule has its own hint; after the second, the full explanation
    rules.hint = wrong.length ? round.rules[wrong[wrong.length - 1]].hint : '';
    rules.explain = round.explain;
    app.append(choice(rules, d.pick));
    return;
  }
  // one question after another about what happened
  let open = 0;
  while (open < round.after.length && d.q[open] && d.q[open].done) open++;
  if (open >= round.after.length){ app.append(revealCard(round.reveal)); return; }
  d.q[open] = d.q[open] || {};
  app.append(choice(round.after[open], d.q[open], () => [button('primary center', 'להמשיך', () => { d.q[open].done = true; render(); })]));
}

GAMES[4] = { name: 'בונה הקבוצות', sub: 'כמה פיצות אפשר להכין?', rounds: G5, draw: drawBuilder,
  summary: 'לקבוצה עם <span class="m">n</span> איברים יש <span class="m">2ⁿ</span> תת־קבוצות, כולל הקבוצה הריקה והקבוצה עצמה.',
  talk: 'כמה תת־קבוצות יש לקבוצה עם 10 איברים? ולקבוצה שאין בה אף איבר?' };
GAMES[5] = { name: 'המלון של הילברט', sub: 'מלון מלא שתמיד יש בו מקום', rounds: G6, draw: drawHotel,
  summary: 'בקבוצה אינסופית קורים דברים שלא קורים בקבוצה רגילה: אפשר להכניס עוד אורחים למלון מלא.',
  talk: 'יש יותר מספרים טבעיים (1, 2, 3…) או יותר מספרים זוגיים? מה דעתכם, ומה המלון מלמד על זה?' };
