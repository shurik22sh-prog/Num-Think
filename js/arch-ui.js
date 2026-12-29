'use strict';

/* ============ Archimedes book: screens (folder, one screen per question, summary, PDF) ============ */

const AR_STORE = 'arch_ch17_v1';

function arLoad(){
  try {
    const s = JSON.parse(localStorage.getItem(AR_STORE) || 'null');
    if (s && s.status) return { status: s.status, given: s.given || {}, at: s.at || 0 };
  } catch (e){ /* unreadable: start clean */ }
  return { status: {}, given: {}, at: 0 };
}
function arSave(state){
  try { localStorage.setItem(AR_STORE, JSON.stringify(state)); }
  catch (e){ /* storage disabled: the score lasts until the page is closed */ }
}
const arState = arLoad();

/* ---- text ---- */
const arEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const arMath = m => '<span class="ar-m" dir="ltr">' + arEsc(m).replace(/\[([^\/\]]+)\/([^\]]+)\]/g, '<span class="ar-frac"><span>$1</span><span>$2</span></span>') + '</span>';
// question texts hold their own <b> tags; {{...}} is mathematics
const arFmt = s => String(s).replace(/\{\{(.*?)\}\}/g, (_, m) => arMath(m));
// an option of a matching question is bare mathematics
const arOption = s => (s.includes('{{') ? arFmt(s) : /[֐-׿]/.test(s) ? arFmt(s) : arMath(s));

// the symbols offered under the answer fields of a part (empty: a plain number is expected)
function arKeys(part){
  if (part.type !== 'input' && part.type !== 'free') return [];
  const names = part.type === 'input' ? [...new Set(part.fields.flatMap(f => arNames(f.answer)))] : (part.vars ? [part.vars] : []);
  const exercise = part.type === 'free' && part.solution.some(s => /[+\-·/*]/.test(s.slice(1)));
  return names.length || exercise ? names.concat(['+', '−', '·', ':', '(', ')']) : [];
}

/* ---- building blocks ---- */
const arEl = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const arButton = (cls, html, onClick) => { const b = arEl('button', cls, html); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const arRoot = () => document.getElementById('arch');

function arChrome(title, back, backText){
  const t = arTotals(arState.status, AR_QUESTIONS);
  const bar = arEl('div', 'activity-topbar');
  bar.appendChild(arButton('btn back', backText, back));
  bar.appendChild(arEl('span', 'activity-title', title));
  bar.appendChild(arEl('span', 'ar-score', '⭐ ניקוד: <b id="ar-points">' + t.points + '</b>'));
  return bar;
}

/* ---- the folder ---- */
function arFolder(){
  const root = arRoot(), t = arTotals(arState.status, AR_QUESTIONS);
  root.innerHTML = '';
  root.appendChild(arChrome('📘 ספר ארכימדס כיתה ז', () => showScreen('home'), '➡ חזרה למסך הבית'));
  const grid = arEl('div', 'menu-grid menu-grid-hero');
  const card = arButton('menu-btn hero-arch', '<span class="emoji">✏️</span><span>' + AR_CHAPTER.title + '</span><span class="label-sub">' + AR_QUESTIONS.length + ' שאלות · ' + AR_CHAPTER.pages + '</span>', () => arQuestion(arState.at));
  grid.appendChild(card);
  root.appendChild(grid);
  root.appendChild(arEl('div', 'ar-note', t.total - t.open ? 'ענית על ' + (t.total - t.open) + ' מתוך ' + t.total + ' סעיפים. ממשיכים מהמקום שבו עצרת.' : 'על כל תשובה נכונה מקבלים נקודה.'));
  root.appendChild(arButton('btn ar-summary-btn', '📊 סיכום', arSummary));
}

/* ---- one question ---- */
function arQuestion(index, wanted){
  const q = AR_QUESTIONS[index];
  // open the asked part, else the first one still to be solved
  let part = wanted !== undefined ? wanted : q.parts.findIndex((_, i) => !arSolved(arState.status[arPartId(q, i)]));
  if (part < 0) part = 0;
  arState.at = index;
  arSave(arState);
  const root = arRoot();
  root.innerHTML = '';
  root.appendChild(arChrome('שאלה ' + q.n + ' מתוך ' + AR_QUESTIONS.length, arFolder, '➡ חזרה לתיקייה'));
  const card = arEl('div', 'ar-card');
  if (q.intro) card.appendChild(arEl('div', 'ar-intro', arFmt(q.intro)));
  if (q.pic) card.appendChild(arEl('div', '', arPic(q.pic)));
  if (q.parts.length > 1){
    const tabs = arEl('div', 'ar-tabs');
    q.parts.forEach((_, i) => {
      const s = arState.status[arPartId(q, i)];
      const mark = arSolved(s) ? ' ✓' : s === 'wrong' ? ' ✗' : '';
      tabs.appendChild(arButton('ar-tab' + (i === part ? ' active' : '') + (arSolved(s) ? ' solved' : ''), 'סעיף ' + AR_LETTERS[i] + mark, () => arQuestion(index, i)));
    });
    card.appendChild(tabs);
  }
  root.appendChild(card);
  arPart(card, index, part);
  if (index > 0) root.appendChild(arButton('ar-prev', '→ לשאלה הקודמת', () => arQuestion(index - 1)));
  root.appendChild(arButton('btn ar-summary-btn', '📊 סיכום', arSummary));
  if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
}

// draws one part with its controls; solved parts are shown filled in and locked
function arPart(card, index, i){
  const q = AR_QUESTIONS[index], part = q.parts[i], id = arPartId(q, i);
  const solved = arSolved(arState.status[id]);
  const given = solved ? arState.given[id] || arSolution(part) : null;
  const box = arEl('div', 'ar-part');
  box.appendChild(arEl('div', 'ar-q', arFmt(part.q)));
  if (part.pic) box.appendChild(arEl('div', '', arPic(part.pic)));
  const area = arEl('div', 'ar-area'), feedback = arEl('div', 'ar-feedback'), after = arEl('div', 'ar-after');          // the explanation and the button onwards
  box.appendChild(area);
  const controls = [];                                  // what to lock once the part is solved

  const done = fresh => {
    controls.forEach(c => { c.disabled = true; });
    box.classList.add('solved');
    feedback.className = 'ar-feedback good';
    feedback.innerHTML = '✓ נכון!' + (fresh ? ' קיבלת נקודה.' : ' (נקודה)');
    if (part.explain) after.appendChild(arEl('div', 'ar-explain', arFmt(part.explain)));
    const next = i + 1 < q.parts.length ? q.parts.findIndex((_, k) => k !== i && !arSolved(arState.status[arPartId(q, k)])) : q.parts.findIndex((_, k) => !arSolved(arState.status[arPartId(q, k)]));
    if (next >= 0) after.appendChild(arButton('btn iq-next-btn', 'לסעיף ' + AR_LETTERS[next] + ' ⬅️', () => arQuestion(index, next)));
    else if (arFinished(arState.status, AR_QUESTIONS) || index + 1 === AR_QUESTIONS.length) after.appendChild(arButton('btn iq-next-btn', 'לסיכום ⬅️', arSummary));
    else after.appendChild(arButton('btn iq-next-btn', 'לשאלה הבאה ⬅️', () => arQuestion(index + 1)));
  };
  const answer = value => {
    const correct = arCheck(part, value);
    arRecord(arState.status, id, correct);
    if (correct) arState.given[id] = value;
    arSave(arState);
    if (correct){
      SoundFX.playCorrect();
      const points = document.getElementById('ar-points');
      if (points) points.textContent = arTotals(arState.status, AR_QUESTIONS).points;
      done(true);
    } else {
      SoundFX.playIncorrect();
      feedback.className = 'ar-feedback bad';
      feedback.innerHTML = 'לא נכון. נסו שוב.';
    }
    return correct;
  };
  const checkButton = read => {
    const b = arButton('btn ar-check', 'בדוק ✔', () => { if (!b.disabled) answer(read()); });
    controls.push(b);
    box.appendChild(b);
    return b;
  };

  if (part.type === 'choice'){
    const row = arEl('div', 'ar-options' + (part.options.some(o => o.length > 24) ? ' long' : ''));
    part.options.forEach((o, k) => {
      const b = arButton('ar-option', arFmt(o), () => {
        if (b.disabled) return;
        if (answer(k)) b.classList.add('correct'); else { b.classList.add('incorrect'); b.disabled = true; }
      });
      if (solved && k === part.correct) b.classList.add('correct');
      controls.push(b);
      row.appendChild(b);
    });
    area.appendChild(row);
  } else if (part.type === 'multi'){
    const chosen = new Set(given || []);
    const row = arEl('div', 'ar-options' + (part.options.some(o => o.length > 24) ? ' long' : ''));
    part.options.forEach((o, k) => {
      const b = arButton('ar-option' + (chosen.has(k) ? ' picked' : ''), arFmt(o), () => {
        if (b.disabled) return;
        if (chosen.has(k)) chosen.delete(k); else chosen.add(k);
        b.classList.toggle('picked', chosen.has(k));
      });
      controls.push(b);
      row.appendChild(b);
    });
    area.appendChild(arEl('div', 'ar-hint', 'אפשר לבחור יותר מתשובה אחת, ואז ללחוץ "בדוק".'));
    area.appendChild(row);
    checkButton(() => [...chosen]);
  } else if (part.type === 'input' || part.type === 'free' || part.type === 'table'){
    const inputs = [];
    let lastInput = null;
    const field = (k, numeric) => {
      const input = arEl('input', 'ar-input' + (numeric ? ' short' : ''));
      input.type = 'text'; input.autocomplete = 'off'; input.setAttribute('dir', 'ltr'); input.setAttribute('inputmode', numeric ? 'decimal' : 'text');
      input.setAttribute('aria-label', 'תשובה ' + (k + 1));
      if (given) input.value = given[k];
      input.addEventListener('focus', () => { lastInput = input; });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') check.click(); });
      inputs.push(input); controls.push(input);
      return input;
    };
    if (part.type === 'table'){
      const table = arEl('table', 'ar-table');
      const top = arEl('tr'), bottom = arEl('tr');
      top.appendChild(arEl('th', '', part.head[0])); bottom.appendChild(arEl('th', '', part.head[1]));
      part.cols.forEach((c, k) => {
        top.appendChild(arEl('td', '', arMath(c)));
        const td = arEl('td'); td.appendChild(field(k, true)); bottom.appendChild(td);
      });
      table.appendChild(top); table.appendChild(bottom);
      area.appendChild(table);
    } else {
      const keys = arKeys(part);
      const lines = part.pairs ? arEl('div', 'ar-pairs') : area;          // two fields that belong together share a row
      if (part.pairs) area.appendChild(lines);
      part.fields.forEach((f, k) => {
        const line = arEl('label', 'ar-field');
        // a text ending in mathematics ("5·", "30+") and its box are one exercise: written left to right, the box after the sign
        const open = f.pre && f.pre.endsWith('}}') ? f.pre.lastIndexOf('{{') : -1;
        const words = open >= 0 ? f.pre.slice(0, open) : f.pre;
        if (words) line.appendChild(arEl('span', '', arFmt(words)));
        const input = field(k, !keys.length && !(part.type === 'free' && part.solution.some(v => v.startsWith('-'))));
        if (open >= 0){
          const exercise = arEl('span', 'ar-exercise', arFmt(f.pre.slice(open)));
          exercise.setAttribute('dir', 'ltr');
          exercise.appendChild(input);
          line.appendChild(exercise);
        } else line.appendChild(input);
        if (f.post) line.appendChild(arEl('span', '', arFmt(f.post)));
        lines.appendChild(line);
      });
      if (keys.length && !solved){
        const pad = arEl('div', 'ar-keys'); pad.setAttribute('dir', 'ltr');
        keys.forEach(key => {
          const b = arButton('ar-key', key, () => {
            const input = lastInput || inputs[0];
            const at = input.selectionStart === null || input.selectionStart === undefined ? input.value.length : input.selectionStart;
            input.value = input.value.slice(0, at) + key + input.value.slice(input.selectionEnd === undefined ? at : input.selectionEnd);
            input.focus();
            input.setSelectionRange(at + 1, at + 1);
          });
          controls.push(b);
          pad.appendChild(b);
        });
        area.appendChild(pad);
      }
    }
    const check = checkButton(() => inputs.map(x => x.value.trim()));
  } else if (part.type === 'match'){
    const chosen = part.items.map((_, k) => (given ? given[k] : -1));
    let active = 0;
    const rows = arEl('div', 'ar-match'), bank = arEl('div', 'ar-options');
    bank.setAttribute('dir', 'ltr');
    const slots = part.items.map((item, k) => {
      const line = arEl('div', 'ar-match-row');
      line.appendChild(arEl('span', 'ar-match-item', arFmt(item)));
      const slot = arButton('ar-slot', '', () => { if (slot.disabled) return; chosen[k] = -1; active = k; paint(); });
      controls.push(slot);
      line.appendChild(slot);
      rows.appendChild(line);
      return slot;
    });
    const paint = () => slots.forEach((s, k) => {
      s.innerHTML = chosen[k] >= 0 ? arOption(part.options[chosen[k]]) : '?';
      s.classList.toggle('active', k === active && !solved);
    });
    part.options.forEach((o, k) => {
      const b = arButton('ar-option', arOption(o), () => {
        if (b.disabled) return;
        chosen[active] = k;
        const empty = chosen.indexOf(-1);
        if (empty >= 0) active = empty;
        paint();
      });
      controls.push(b);
      bank.appendChild(b);
    });
    area.appendChild(arEl('div', 'ar-hint', 'בחרו תיאור (לחיצה על המשבצת), ואז את הביטוי המתאים לו.'));
    area.appendChild(rows); area.appendChild(bank);
    paint();
    checkButton(() => chosen.slice());
  } else {
    const chosen = part.items.map((_, k) => (given ? given[k] : -1));
    const list = arEl('div', 'ar-sort');
    part.items.forEach((item, k) => {
      const line = arEl('div', 'ar-sort-row');
      line.appendChild(arEl('span', 'ar-sort-item', arFmt(item)));
      const both = part.groups.map((g, j) => {
        const b = arButton('ar-group' + (chosen[k] === j ? ' picked' : ''), arFmt(g), () => {
          if (b.disabled) return;
          chosen[k] = j;
          both.forEach((x, y) => x.classList.toggle('picked', y === j));
        });
        controls.push(b);
        line.appendChild(b);
        return b;
      });
      list.appendChild(line);
    });
    area.appendChild(list);
    checkButton(() => chosen.slice());
  }
  box.appendChild(feedback);
  box.appendChild(after);
  card.appendChild(box);
  if (solved) done(false);
}

/* ---- summary ---- */
function arSummary(){
  const root = arRoot(), t = arTotals(arState.status, AR_QUESTIONS);
  root.innerHTML = '';
  root.appendChild(arChrome('📊 סיכום', () => arQuestion(arState.at), '➡ חזרה לשאלות'));
  root.appendChild(arEl('div', 'ar-big-score', '<div class="ar-big-number">' + t.points + '</div><div>נקודות מתוך ' + t.total + '</div>' +
    '<div class="ar-counts"><span class="good">✓ נכון: ' + t.points + '</span><span class="bad">✗ לא נכון: ' + t.wrong + '</span><span>— עוד לא עניתי: ' + t.open + '</span></div>'));
  const tools = arEl('div', 'ar-tools');
  tools.appendChild(arButton('btn ar-check', '⬇️ הורדת PDF', arDownload));
  tools.appendChild(arButton('btn reset', '🔄 להתחיל מחדש', () => {
    if (!window.confirm('למחוק את הניקוד ואת כל התשובות ולהתחיל מחדש?')) return;
    arState.status = {}; arState.given = {}; arState.at = 0;
    arSave(arState);
    arFolder();
  }));
  root.appendChild(tools);
  const list = arEl('div', 'ar-list');
  AR_QUESTIONS.forEach((q, index) => {
    const row = arEl('div', 'ar-row');
    row.appendChild(arEl('span', 'ar-row-name', 'שאלה ' + q.n));
    q.parts.forEach((_, i) => {
      const s = arState.status[arPartId(q, i)];
      const [cls, mark, word] = s === 'ok' ? ['good', '✓', 'נכון'] : s ? ['bad', '✗', 'לא נכון'] : ['open', '—', 'עוד לא'];
      row.appendChild(arButton('ar-chip ' + cls, (q.parts.length > 1 ? AR_LETTERS[i] + ' ' : '') + mark + ' ' + word, () => arQuestion(index, i)));
    });
    list.appendChild(row);
  });
  root.appendChild(list);
  if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
}

/* ---- the summary as a PDF file: a festive certificate for a child ---- */
// the cheer that goes with a score
function arCheer(points, total){
  const share = total ? points / total : 0;
  return share >= 1 ? 'מושלם! כל הנקודות אצלך!' : share >= 0.75 ? 'מדהים! עוד קצת ומסיימים!' : share >= 0.5 ? 'כל הכבוד! עבודה נהדרת!'
    : share >= 0.25 ? 'יופי! ממשיכים ככה!' : points ? 'התחלה מצוינת!' : 'מתחילים! כל תשובה היא צעד קדימה';
}
// draws the summary on an A4 page picture (the browser writes the Hebrew), then it is wrapped as a PDF
function arSummaryPage(date){
  const t = arTotals(arState.status, AR_QUESTIONS), cheer = arCheer(t.points, t.total);          // a line of praise
  const canvas = document.createElement('canvas');
  canvas.width = 1240; canvas.height = 1754;
  const c = canvas.getContext('2d');
  const write = (text, x, y, size, colour, align, weight) => {
    c.font = (weight || 500) + ' ' + size + 'px "Noto Sans Hebrew", Arial, sans-serif';
    c.fillStyle = colour || '#3A3352'; c.textAlign = align || 'right'; c.direction = 'rtl';
    c.fillText(text, x, y);
  };
  const circle = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
  const box = (x, y, w, h, r, fill) => {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath(); c.fillStyle = fill; c.fill();
  };

  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1240, 1754);
  const sky = c.createLinearGradient(0, 0, 1240, 720);
  sky.addColorStop(0, '#FFF1C9'); sky.addColorStop(0.5, '#FFE3EF'); sky.addColorStop(1, '#D9F4FF');
  box(30, 30, 1180, 630, 46, sky);
  write('🎉 ' + cheer + ' 🎉', 620, 115, 52, '#7C3FC4', 'center', 800);
  write('ספר ארכימדס כיתה ז — ' + AR_CHAPTER.title, 620, 168, 30, '#3A3352', 'center', 700);

  // the score: a big medal
  for (let i = 0; i < 24; i++){                                             // sun rays behind it
    c.beginPath(); c.moveTo(620, 372);
    c.arc(620, 372, 194, i * Math.PI / 12, i * Math.PI / 12 + Math.PI / 24);
    c.closePath(); c.fillStyle = 'rgba(255,217,61,0.55)'; c.fill();
  }
  circle(620, 372, 178, '#E8B923');
  circle(620, 372, 162, '#FFD93D');
  circle(620, 372, 138, '#ffffff');
  write(String(t.points), 620, 418, 150, '#04A87D', 'center', 800);
  write('נקודות', 620, 476, 38, '#3A3352', 'center', 700);

  write('מתוך ' + t.total + ' נקודות אפשריות  ·  תאריך: ' + date, 620, 625, 28, '#3A3352', 'center', 600);

  // below the party: only what was right and what is still waiting (a child's page does not count mistakes)
  [['שאלות שנענו נכון: ' + t.points, '#04A87D', 855], ['שאלות שעוד לא נענו: ' + (t.total - t.points), '#8D93A6', 385]].forEach(([text, colour, x]) => {
    box(x - 210, 682, 420, 52, 26, colour);
    write(text, x, 718, 28, '#ffffff', 'center', 700);
  });
  const perColumn = Math.ceil(AR_QUESTIONS.length / 2);
  AR_QUESTIONS.forEach((question, index) => {
    const x = index < perColumn ? 1170 : 590, y = 795 + (index % perColumn) * 45;
    if ((index % perColumn) % 2 === 0) box(x - 540, y - 32, 560, 45, 10, '#F4F6FD');
    write('שאלה ' + question.n, x, y, 26, '#3A3352', 'right', 700);
    question.parts.forEach((_, i) => {
      const status = arState.status[arPartId(question, i)];
      const [mark, colour] = arSolved(status) ? ['✓', '#04A87D'] : ['—', '#B7BCCC'];
      write((question.parts.length > 1 ? AR_LETTERS[i] + ' ' : '') + mark, x - 150 - i * 90, y, 27, colour, 'right', 700);
    });
  });
  return canvas;
}
function arDownload(){
  const now = new Date();
  const canvas = arSummaryPage(now.toLocaleDateString('he-IL'));
  const jpeg = atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const url = URL.createObjectURL(new Blob([arPdfBytes([{ jpeg, width: canvas.width, height: canvas.height }])], { type: 'application/pdf' }));
  const a = arEl('a');
  a.href = url;
  a.download = 'סיכום-ארכימדס-' + now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + '.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

registerScreen('arch', document.getElementById('arch'));
registerInit('arch', arFolder);
