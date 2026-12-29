'use strict';

/* ============ Shapes section: registry, levels, drawing and the ways of answering ============ */
// A game registers { key, icon, color, title, subtitle, levels: [name x5], make(level) }.
// make() returns plain data:
//   { id, prompt, view: {w, h, ...drawing}, hint, explain, solved: {...drawing added at the end},
//     type: 'choice'  options: [{ html, ok, note? }]
//           'number'  answer, unit
//           'sides'   answer: side indexes of view.polys[0]
//           'joins'   answer: ['0-2', ...] pairs of vertices of view.polys[0]
//           'points'  need, check(points) -> '' when right, otherwise a hint; solution: points
//           'cells'   answer: ['x,y', ...] }

const GEO_GAMES = [];
const GEO_STREAK = 4;          // right at the first try this many times in a row -> next level
const GEO_UNIT = 40;           // drawing units per grid square
const GEO_LAST = {};

registerScreen('geo-menu', document.getElementById('geo-menu'));

function registerGeoGame(def){ GEO_GAMES.push(def); }

/* ---- progress (its own key) ---- */
function geoLoad(key){
  try { return JSON.parse(localStorage.getItem('geo_progress_v1') || '{}')[key] || { level: 1, streak: 0 }; }
  catch (e){ return { level: 1, streak: 0 }; }
}
function geoSave(key, prog){
  try {
    const all = JSON.parse(localStorage.getItem('geo_progress_v1') || '{}');
    all[key] = prog;
    localStorage.setItem('geo_progress_v1', JSON.stringify(all));
  } catch (e){ /* storage disabled: progress just won't persist */ }
}
function geoRecord(game, clean){
  const prog = geoLoad(game.key);
  if (!clean) prog.streak = 0;
  else if (++prog.streak >= GEO_STREAK){
    prog.streak = 0;
    if (prog.level < game.levels.length){
      prog.level++;
      showToast('🌟 עליתם לרמה ' + prog.level + '!', ['green', 'green-dark']);
    } else showToast('🔥 רצף מצוין!', ['orange', 'orange-dark']);
    SoundFX.playLevelUp();
  }
  geoSave(game.key, prog);
  return prog;
}

/* ---- drawing ---- */
// view: { w, h, grid, polys, segs, dots, texts, cells, marks } in grid units
function geoSvg(view){
  const U = GEO_UNIT, P = 0.7, out = [];
  const xy = p => (p[0] * U).toFixed(1) + ',' + (p[1] * U).toFixed(1);
  const line = (a, b, cls) => '<line class="' + cls + '" x1="' + (a[0] * U).toFixed(1) + '" y1="' + (a[1] * U).toFixed(1) + '" x2="' + (b[0] * U).toFixed(1) + '" y2="' + (b[1] * U).toFixed(1) + '"/>';
  (view.cells || []).forEach(c => out.push('<rect class="geo-cell ' + (c.cls || '') + '" x="' + c.x * U + '" y="' + c.y * U + '" width="' + U + '" height="' + U + '"/>'));
  if (view.grid){
    for (let x = 0; x <= view.w; x++) out.push(line([x, 0], [x, view.h], 'geo-grid'));
    for (let y = 0; y <= view.h; y++) out.push(line([0, y], [view.w, y], 'geo-grid'));
  }
  (view.polys || []).forEach(poly => out.push('<polygon class="geo-poly ' + (poly.cls || '') + '" points="' + poly.pts.map(xy).join(' ') + '"/>'));
  (view.segs || []).forEach(s => out.push(line(s.a, s.b, 'geo-seg ' + (s.cls || ''))));
  if (view.marks && view.polys) geoMarks(view.polys[0].pts).forEach(m => out.push(m.length === 2 ? line(m[0], m[1], 'geo-mark') : '<polyline class="geo-mark" points="' + m.map(xy).join(' ') + '"/>'));
  (view.dots || []).forEach(d => out.push('<circle class="geo-dot ' + (d.cls || '') + '" cx="' + (d.p[0] * U).toFixed(1) + '" cy="' + (d.p[1] * U).toFixed(1) + '" r="' + (d.r || 7) + '"/>'));
  (view.texts || []).forEach(t => out.push('<text class="geo-text ' + (t.cls || '') + '" x="' + (t.p[0] * U).toFixed(1) + '" y="' + (t.p[1] * U).toFixed(1) + '">' + t.text + '</text>'));
  const w = (view.w + 2 * P) * U, h = (view.h + 2 * P) * U;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-P * U) + ' ' + (-P * U) + ' ' + w + ' ' + h + '" style="aspect-ratio:' + w + '/' + h + '" direction="ltr">' + out.join('') + '</svg>';
}

// right-angle squares and "equal side" ticks
function geoMarks(pts){
  const n = pts.length, out = [], unit = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  const along = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
  pts.forEach((p, i) => {
    const a = unit(geoSub(pts[(i + n - 1) % n], p)), b = unit(geoSub(pts[(i + 1) % n], p));
    if (Math.abs(geoDot(a, b)) < 1e-6) out.push([along(p, a, 0.35), along(along(p, a, 0.35), b, 0.35), along(p, b, 0.35)]);
  });
  const sides = geoSides(pts), lengths = sides.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const groups = [];
  lengths.forEach(l => { if (lengths.filter(x => Math.abs(x - l) < 0.02).length > 1 && !groups.some(g => Math.abs(g - l) < 0.02)) groups.push(l); });
  sides.forEach(([a, b], i) => {
    const g = groups.findIndex(x => Math.abs(x - lengths[i]) < 0.02);
    if (g < 0) return;
    const u = unit(geoSub(b, a)), v = [-u[1], u[0]], m = geoMid(a, b);
    for (let k = 0; k <= g; k++){
      const c = along(m, u, (k - g / 2) * 0.18);
      out.push([along(c, v, 0.18), along(c, v, -0.18)]);
    }
  });
  return out;
}

// a view with room for the given shape
function geoFit(pts, extra){
  return Object.assign({ w: Math.max(1, geoWidth(pts)), h: Math.max(1, geoHeight(pts)), polys: [{ pts }] }, extra || {});
}

// the grid position (in grid units) of a tap on the drawing
function geoTapAt(stage, e){
  const svg = stage.querySelector('svg'), m = svg.getScreenCTM().inverse();
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  return [p.x / GEO_UNIT, p.y / GEO_UNIT];
}

/* ---- the question loop ---- */
function geoNext(game, level){
  let q = null;
  for (let i = 0; i < 20; i++){
    q = game.make(level);
    if (q.id !== GEO_LAST[game.key]) break;
  }
  GEO_LAST[game.key] = q.id;
  return q;
}

function geoShowLevel(game, prog){
  const el = s => document.getElementById('geo-' + game.key + '-' + s);
  el('levels').innerHTML = game.levels.map((name, i) =>
    '<button type="button" class="geo-level' + (i + 1 === prog.level ? ' now' : '') + '" data-level="' + (i + 1) + '">' + (i + 1) + '</button>').join('');
  el('level-name').textContent = game.levels[prog.level - 1] + (prog.level < game.levels.length ? ' · ' + prog.streak + '/' + GEO_STREAK + ' לרמה הבאה' : ' · הרמה הגבוהה ביותר');
  el('levels').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    geoSave(game.key, { level: Number(b.getAttribute('data-level')), streak: 0 });
    geoAsk(game);
  }));
}

// every question asked since the game was opened, so the child can go back to it
const GEO_HISTORY = {};

function geoRound(game){
  const q = geoNext(game, geoLoad(game.key).level);
  return { q, done: false, won: false, mistakes: 0, typed: '', joinFrom: null, chosen: new Set(), points: [], wrong: new Set(), msg: '', cls: '',
    options: q.type === 'choice' ? (q.keepOrder ? q.options : shuffle(q.options.slice())) : null };
}

// a new question takes the place of one that was not answered yet
function geoAsk(game){
  const h = GEO_HISTORY[game.key] || (GEO_HISTORY[game.key] = { list: [], pos: -1 });
  const last = h.list[h.list.length - 1];
  if (last && !last.done) h.list.pop();
  h.list.push(geoRound(game));
  h.pos = h.list.length - 1;
  geoRender(game);
}

// -1 back, +1 forward; forward from the last answered question asks a new one
function geoStep(game, d){
  const h = GEO_HISTORY[game.key], to = h.pos + d;
  if (to < 0) return;
  if (to >= h.list.length){ if (h.list[h.pos].done) geoAsk(game); return; }
  h.pos = to;
  geoRender(game);
}

function geoRender(game){
  geoShowLevel(game, geoLoad(game.key));
  const el = s => document.getElementById('geo-' + game.key + '-' + s);
  const stage = el('stage'), answer = el('answer'), msg = el('message'), next = el('next');
  const h = GEO_HISTORY[game.key], r = h.list[h.pos], q = r.q;
  const chosen = r.chosen, points = r.points;
  el('prompt').innerHTML = q.prompt;
  msg.innerHTML = r.msg; msg.className = 'geo-message ' + r.cls;
  answer.innerHTML = '';
  GEO_GAMES.current = null;

  const nav = () => {
    el('hist').textContent = (h.pos + 1) + ' / ' + h.list.length;
    el('prev').disabled = h.pos <= 0;
    next.classList.toggle('hidden', !(h.pos < h.list.length - 1 || r.done));
  };

  const button = (html, cls, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html;
    b.addEventListener('click', onClick);
    return b;
  };
  const say = (html, cls) => { r.msg = html; r.cls = cls; msg.innerHTML = html; msg.className = 'geo-message ' + cls; };

  // the drawing: the question, plus what the child did, plus the solution at the end
  const draw = () => {
    if (!q.view){ stage.innerHTML = ''; return; }
    const v = Object.assign({}, q.view);
    const add = (name, list) => { if (list && list.length) v[name] = (v[name] || []).concat(list); };
    const pts = v.polys && v.polys[0] ? v.polys[0].pts : null;
    if (q.type === 'sides') add('segs', geoSides(pts).filter((s, i) => chosen.has(i)).map(([a, b]) => ({ a, b, cls: 'mine' })));
    if (q.type === 'joins'){
      add('segs', [...chosen].map(k => { const [i, j] = k.split('-').map(Number); return { a: pts[i], b: pts[j], cls: 'mine' }; }));
      add('dots', pts.map((p, i) => ({ p, cls: i === r.joinFrom ? 'picked' : 'vertex', r: 9 })));
    }
    if (q.type === 'points'){
      add('dots', points.map(p => ({ p, cls: 'picked', r: 9 })));
      const all = q.given.concat(points);
      if (points.length === q.need) add('polys', [{ pts: q.order(points), cls: 'mine' }]);
      else add('segs', all.slice(1).map((p, i) => ({ a: all[i], b: p, cls: 'mine' })));
    }
    if (q.type === 'cells') add('cells', [...chosen].map(k => { const [x, y] = k.split(',').map(Number); return { x, y, cls: 'mine' }; }));
    if (r.done && q.solved && !(r.won && q.type === 'points')) Object.keys(q.solved).forEach(name => add(name, q.solved[name]));
    stage.innerHTML = geoSvg(v);
  };

  // an answered question stays as it was left: nothing in it can be changed
  const lock = () => {
    answer.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.getAttribute('data-ok')) b.classList.add('correct'); });
    if (q.type === 'number') answer.innerHTML = '';          // the keypad is no longer needed
  };
  const finish = (right) => {
    r.done = true; r.won = right;
    if (right){
      SoundFX.playCorrect();
      say('✔ נכון! ' + q.explain + (q.extra ? q.extra(points) : ''), 'good');
      if (!r.mistakes) geoShowLevel(game, geoRecord(game, true));
    } else say('💡 ' + q.explain, 'full');
    lock();
    nav();
    draw();
  };
  // last: there is nothing left to try after this mistake
  const wrong = (note, last) => {
    SoundFX.playIncorrect();
    if (!r.mistakes++) geoShowLevel(game, geoRecord(game, false));
    if (last || r.mistakes >= 2) finish(false);
    else say('🤔 ' + (note || q.hint), 'hint');
  };

  if (q.type === 'choice'){
    const wrap = document.createElement('div');
    wrap.className = 'geo-options' + (q.options.length > 4 ? ' many' : '');
    r.options.forEach(o => {
      const b = button(o.html, 'geo-option', () => {
        if (r.done) return;
        if (o.ok){ finish(true); return; }
        r.wrong.add(o);
        b.classList.add('incorrect'); b.disabled = true;
        // with only two answers the other one is given away: explain right away
        wrong(o.note, q.options.length === 2);
      });
      if (o.ok) b.setAttribute('data-ok', '1');
      if (r.wrong.has(o)){ b.classList.add('incorrect'); b.disabled = true; }
      wrap.appendChild(b);
    });
    answer.appendChild(wrap);
  }

  if (q.type === 'number'){
    const screen = document.createElement('div');
    screen.className = 'geo-typed'; screen.setAttribute('dir', 'rtl');
    const show = () => { screen.innerHTML = '<b dir="ltr">' + (r.typed || '?') + '</b> ' + (q.unit || ''); };
    const check = () => {
      if (r.done || !r.typed) return;
      if (Number(r.typed) === q.answer) finish(true); else { wrong(); r.typed = ''; show(); }
    };
    const key = k => {
      if (r.done) return;
      r.typed = k === '⌫' ? r.typed.slice(0, -1) : (r.typed.length >= 4 ? r.typed : r.typed + k);
      show();
    };
    const pad = document.createElement('div');
    pad.className = 'geo-keypad'; pad.setAttribute('dir', 'ltr');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].forEach(k => pad.appendChild(button(k, 'geo-key', () => key(k))));
    pad.appendChild(button('✔', 'geo-key ok', check));
    show();
    answer.appendChild(screen);
    answer.appendChild(pad);
    GEO_GAMES.current = { game, key: k => (k === 'Enter' ? (r.done ? geoStep(game, 1) : check()) : key(k)) };
  }

  if (q.type === 'sides' || q.type === 'joins' || q.type === 'cells'){
    answer.appendChild(button('בדוק ✔', 'btn geo-check', () => {
      if (r.done) return;
      const want = q.answer.map(String), have = [...chosen].map(String);
      const extra = have.filter(x => !want.includes(x)).length, missing = want.filter(x => !have.includes(x)).length;
      if (!extra && !missing){ finish(true); return; }
      const count = extra && missing ? 'יש סימון מיותר, וגם חסר משהו. ' : extra ? 'יש סימון מיותר. ' : 'עוד חסר משהו. ';
      wrong(count + q.hint);
    }));
  }
  if (q.type === 'points'){
    answer.appendChild(button('בדוק ✔', 'btn geo-check', () => {
      if (r.done) return;
      if (points.length < q.need){ say('חסרות עוד ' + (q.need - points.length) + ' נקודות. לחצו על המשבצות.', 'hint'); return; }
      const problem = q.check(points);
      if (!problem){ finish(true); return; }
      wrong(problem);
    }));
    answer.appendChild(button('🧽 נקה', 'btn back', () => { if (!r.done){ points.length = 0; draw(); } }));
  }

  stage.onclick = e => {
    if (r.done || !q.view || q.type === 'choice' || q.type === 'number') return;
    const at = geoTapAt(stage, e), pts = q.view.polys && q.view.polys[0] ? q.view.polys[0].pts : null;
    const toggle = k => (chosen.has(k) ? chosen.delete(k) : chosen.add(k));
    if (q.type === 'sides'){
      const dist = ([a, b]) => {
        const d = geoSub(b, a), t = Math.max(0, Math.min(1, geoDot(geoSub(at, a), d) / geoLen2(d)));
        return Math.hypot(at[0] - a[0] - d[0] * t, at[1] - a[1] - d[1] * t);
      };
      const all = geoSides(pts).map((s, i) => ({ i, d: dist(s) })).sort((a, b) => a.d - b.d);
      if (all[0].d > 0.7 || all[0].i === q.marked) return;
      toggle(all[0].i);
    } else if (q.type === 'joins'){
      const i = pts.findIndex(p => Math.hypot(at[0] - p[0], at[1] - p[1]) < 0.8);
      if (i < 0) return;
      if (r.joinFrom === null || r.joinFrom === i){ r.joinFrom = r.joinFrom === i ? null : i; }
      else {
        if (geoAdjacent(r.joinFrom, i, pts.length)) say('אלה קדקודים שכנים, ולכן הקו ביניהם הוא צלע ולא אלכסון.', 'hint');
        else toggle(Math.min(i, r.joinFrom) + '-' + Math.max(i, r.joinFrom));
        r.joinFrom = null;
      }
    } else if (q.type === 'points'){
      const p = [Math.round(at[0]), Math.round(at[1])];
      if (p[0] < 0 || p[1] < 0 || p[0] > q.view.w || p[1] > q.view.h || q.given.some(g => geoSame(g, p))) return;
      const had = points.findIndex(x => geoSame(x, p));
      if (had >= 0) points.splice(had, 1);
      else if (points.length < q.need) points.push(p);
      else points[points.length - 1] = p;
    } else if (q.type === 'cells'){
      const x = Math.floor(at[0]), y = Math.floor(at[1]), k = x + ',' + y;
      if (x < 0 || y < 0 || x >= q.view.w || y >= q.view.h || (q.view.cells || []).some(c => c.x === x && c.y === y)) return;
      toggle(k);
    }
    draw();
  };

  stage.classList.toggle('tappable', q.type !== 'choice' && q.type !== 'number');
  if (r.done) lock();
  nav();
  draw();
}

// a real keyboard types numbers too
document.addEventListener('keydown', e => {
  const now = GEO_GAMES.current;
  if (!now || e.ctrlKey || e.metaKey || e.altKey) return;
  const screen = document.getElementById('geo-' + now.game.key);
  if (!screen || screen.classList.contains('hidden')) return;
  const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? 'Enter' : null;
  if (k){ e.preventDefault(); now.key(k); }
});

/* ---- screens ---- */
function buildGeoScreen(section, game){
  const p = 'geo-' + game.key + '-';
  section.innerHTML =
    '<div class="activity-topbar">' +
      '<button class="btn back" data-back="geo-menu">➡ חזרה לצורות</button>' +
      '<span class="activity-title">' + game.icon + ' ' + game.title + '</span>' +
      '<button class="btn reset" id="' + p + 'restart">🔄 שאלה חדשה</button>' +
    '</div>' +
    '<div class="geo-level-row"><span>רמה</span><span id="' + p + 'levels" class="geo-levels"></span></div>' +
    '<div class="geo-level-name" id="' + p + 'level-name"></div>' +
    '<div class="geo-play">' +
      '<div class="geo-stage" id="' + p + 'stage"></div>' +
      '<div class="geo-side">' +
        '<div class="geo-prompt" id="' + p + 'prompt"></div>' +
        '<div class="geo-answer" id="' + p + 'answer"></div>' +
        '<div class="geo-message" id="' + p + 'message"></div>' +
        '<div class="frac-nav-row">' +
          '<button class="btn back" id="' + p + 'prev">➡ קודם</button>' +
          '<span class="frac-hist-label" dir="ltr" id="' + p + 'hist">1 / 1</span>' +
          '<button class="btn iq-next-btn hidden" id="' + p + 'next">הבא ⬅️</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  section.querySelector('#' + p + 'restart').addEventListener('click', () => geoAsk(game));
  section.querySelector('#' + p + 'prev').addEventListener('click', () => { geoStep(game, -1); window.scrollTo(0, 0); });
  section.querySelector('#' + p + 'next').addEventListener('click', () => { geoStep(game, 1); window.scrollTo(0, 0); });
  section.querySelector('[data-back]').addEventListener('click', () => showScreen('geo-menu'));
}

function buildAllGeoScreens(){
  const grid = document.getElementById('geo-menu-grid');
  const root = document.getElementById('geo-screens-root');
  GEO_GAMES.forEach(game => {
    const btn = document.createElement('button');
    btn.className = 'menu-btn ' + game.color;
    btn.setAttribute('data-nav', 'geo-' + game.key);
    btn.innerHTML = '<span class="emoji">' + game.icon + '</span><span>' + game.title + '</span><span class="label-sub">' + game.subtitle + '</span>';
    grid.appendChild(btn);

    const section = document.createElement('section');
    section.id = 'geo-' + game.key;
    section.className = 'activity-screen geo-screen hidden';
    root.appendChild(section);
    buildGeoScreen(section, game);
    registerScreen('geo-' + game.key, section);
    registerInit('geo-' + game.key, () => { delete GEO_HISTORY[game.key]; geoAsk(game); });
  });
}
