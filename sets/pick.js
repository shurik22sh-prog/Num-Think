// Game 2 (choose the numbers) and game 3 (true or not).

/* ================= game 2 ================= */
function drawNumbers(round, d){
  d.sel = d.sel || [];
  app.append(el('p', 'task', round.task));
  const sets = el('div', 'sets');
  [['A', round.A, round.nameA], ['B', round.B, round.nameB]].forEach(([k, members, name]) => {
    sets.append(el('div', 'card setcard ' + k, '<b>' + k + (name ? ' · ' + name : '') + '</b><div class="members">' + members.map(n => '<span>' + n + '</span>').join('') + '</div>'));
  });
  app.append(sets);

  const pool = el('div', 'pool');
  round.pool.forEach(n => {
    const on = d.sel.includes(n);
    const b = button('nbtn' + (on ? ' on' : ''), String(n), () => {
      d.sel = on ? d.sel.filter(v => v !== n) : [...d.sel, n];
      render();
    });
    b.setAttribute('aria-pressed', on);
    b.disabled = !!d.solved;
    pool.append(b);
  });
  app.append(el('p', 'small', 'התשובה שלך:'), pool);

  if (d.solved){ app.append(revealCard(round.reveal)); return; }
  app.append(message(d, 'בחר מספרים בלחיצה. אפשר לבדוק גם בלי לבחור כלום.'),
    button('primary center', 'בדוק', () => { checkNumbers(round, d); render(); }));
}

function checkNumbers(round, d){
  const answer = answerOf(round);
  if (same(d.sel, answer)){ d.solved = true; return; }
  if (!d.sel.length){ say(d, 'hint', 'עוד לא בחרת כלום.'); return; }     // not counted: probably an early press
  const extra = d.sel.some(n => !answer.includes(n));
  let hint;
  if (!answer.length) hint = 'בדוק מספר שבחרת: האם הוא נמצא בשתי הקבוצות? לפעמים אין אף אחד כזה.';
  else if (round.op === 'and') hint = extra ? 'יש מספר שבחרת ולא נמצא בשתי הקבוצות. בדוק כל אחד גם ב־A וגם ב־B.' : 'חסר מספר. עבור על A אחד אחד ושאל: האם הוא גם ב־B?';
  else hint = extra ? 'יש מספר שבחרת ולא נמצא באף אחת מהקבוצות.' : 'חסר מספר. עבור על שתי הקבוצות, כל אחת עד הסוף.';
  mistake(d, hint, round.explain);
}

/* ================= game 3 ================= */
const boxOf = x => !Array.isArray(x) ? '<span class="thing">' + x + '</span>' : '<span class="inner">' + x.map(boxOf).join('') + '</span>';

function drawClaims(round, d){
  d.i = d.i || 0;
  const finished = d.i >= round.claims.length;
  app.append(el('p', 'task', round.task));
  app.append(el('div', 'bigbox', '<b class="m">A</b><div class="inside">' + round.set.map(boxOf).join('') + '</div>' +
    (round.words ? '' : '<div class="written m">A = ' + showSet(round.set) + '</div>')));
  if (finished){ app.append(revealCard(round.reveal)); return; }

  const c = round.claims[d.i], card = el('div', 'card quiz claim');
  card.append(el('p', 'small', 'טענה ' + (d.i + 1) + ' מתוך ' + round.claims.length), el('div', 'statement', claimText(round, c)));
  const row = el('div', 'opts');
  [['נכון', true], ['לא נכון', false]].forEach(([text, value]) => {
    const b = button('opt' + (d.solved && value === c.truth ? ' yes one' : ''), text, () => {
      if (value === c.truth){
        d.solved = true;
        say(d, 'good', d.tries ? 'נכון. ' + c.why : 'נכון.');
      } else mistake(d, c.hint, c.why);
      render();
    });
    b.disabled = !!d.solved;
    if (!d.solved || value === c.truth) row.append(b);
  });
  card.append(row);
  if (d.msg) card.append(message(d));
  if (d.solved) card.append(button('primary center', d.i + 1 < round.claims.length ? 'לטענה הבאה' : 'להמשיך', () => {
    state.d = { i: d.i + 1 };
    render();
  }));
  app.append(card);
}

GAMES[1] = { name: 'שתי קבוצות של מספרים', sub: 'מי נכנס לתשובה?', rounds: G2, draw: drawNumbers,
  summary: '<b>חיתוך</b> <span class="m">∩</span>: מה שנמצא בשתי הקבוצות.<br><b>איחוד</b> <span class="m">∪</span>: מה שנמצא לפחות באחת.<br><b>הקבוצה הריקה</b> <span class="m">∅</span>: אין בה אף איבר.',
  talk: 'יכול להיות שהאיחוד והחיתוך של שתי קבוצות יהיו בדיוק אותה קבוצה? מתי?' };
GAMES[2] = { name: 'בפנים או לא?', sub: 'טענות: נכון או לא נכון', rounds: G3, draw: drawClaims,
  summary: '<b>איבר</b> <span class="m">∈</span> הוא דבר אחד שנמצא בקבוצה.<br><b>תת־קבוצה</b> <span class="m">⊆</span> היא קבוצה שכל איבריה נמצאים בקבוצה הגדולה.',
  talk: 'בתיק של בית הספר: מה דוגמה לאיבר, ומה דוגמה לתת־קבוצה? והקלמר עם העטים, מה הוא?' };
