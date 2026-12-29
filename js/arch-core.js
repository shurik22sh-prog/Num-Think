'use strict';

/* ============ Archimedes book: reading the child's expressions, checking, score, PDF ============ */

/* ---- expressions ---- */
// one writing for the signs: × ∙ * → ·   : ÷ → /   − – → -   no spaces
function arNormal(text){
  return String(text).replace(/\s+/g, '').replace(/[×∙*]/g, '·').replace(/[:÷]/g, '/').replace(/[−–]/g, '-').replace(/,/g, '.').toLowerCase();
}
// the value of an arithmetic or algebraic expression, or null when it cannot be read. vars: { x: 7 }.
// Multiplication may be left out (3x, 2(x+1)). Nothing is ever executed: a small parser reads the signs one by one.
function arValue(text, vars){
  const src = arNormal(text);
  const tokens = src.match(/\d+(\.\d+)?|\.\d+|[a-zα]|[+\-·/()]/g) || [];
  if (!src || tokens.join('') !== src) return null;
  let i = 0, bad = false;
  const isNumber = t => /^[\d.]/.test(t), isName = t => /^[a-zα]$/.test(t);
  const factor = () => {
    const t = tokens[i++];
    if (t === '-') return -factor();
    if (t === '+') return factor();
    if (t === '('){ const v = sum(); if (tokens[i++] !== ')') bad = true; return v; }
    if (t !== undefined && isNumber(t)) return parseFloat(t);
    if (t !== undefined && isName(t) && vars && Object.prototype.hasOwnProperty.call(vars, t)) return vars[t];
    bad = true; return 0;
  };
  const product = () => {
    let v = factor();
    for (;;){
      const t = tokens[i];
      if (t === '·'){ i++; v *= factor(); }
      else if (t === '/'){ i++; const d = factor(); if (d === 0) bad = true; v /= d; }
      else if (t !== undefined && (isName(t) || t === '(')) v *= factor();           // 3x, 2(x+1)
      else return v;
    }
  };
  const sum = () => {
    let v = product();
    for (;;){
      if (tokens[i] === '+'){ i++; v += product(); }
      else if (tokens[i] === '-'){ i++; v -= product(); }
      else return v;
    }
  };
  const result = sum();
  return bad || i !== tokens.length || !isFinite(result) ? null : result;
}
// the names (variables) written in an expression
const arNames = text => [...new Set(arNormal(text).match(/[a-zα]/g) || [])];
// is `given` another way of writing `answer`? (compared at several values of the variables)
function arSame(given, answer){
  const names = arNames(answer);
  let typed = arNormal(given);
  if (names.includes('α')) typed = typed.replace(/a/g, 'α');              // a plain "a" stands for alpha when there is no alpha key
  return [3, 7, 11.5, 24, 101].every((base, k) => {
    const vars = {};
    names.forEach((n, j) => { vars[n] = base + j * 13 + k; });
    const a = arValue(answer, vars), b = arValue(typed, vars);
    return a !== null && b !== null && Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a));
  });
}

/* ---- checking a part: `given` is what the child chose or typed ---- */
const arSameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function arCheck(part, given){
  if (part.type === 'choice') return given === part.correct;
  if (part.type === 'multi') return arSameSet(given, part.correct);
  if (part.type === 'input') return part.fields.every((f, i) => arSame(given[i] || '', f.answer));
  if (part.type === 'table') return part.answers.every((a, i) => arSame(given[i] || '', a));
  if (part.type === 'free') return !!part.check(part.fields.map((_, i) => given[i] || ''));
  return part.correct.every((c, i) => given[i] === c);                  // match, sort
}
// a right answer of a part (for showing a solved part and for the tests)
function arSolution(part){
  if (part.type === 'input') return part.fields.map(f => f.answer);
  if (part.type === 'table') return part.answers.slice();
  if (part.type === 'free') return part.solution.slice();
  return Array.isArray(part.correct) ? part.correct.slice() : part.correct;
}

/* ---- score ---- */
// status of a part: 'ok' answered right (one point, also after mistakes) | 'wrong' tried, not solved yet; a mistake takes nothing away
const AR_LETTERS = ['א', 'ב', 'ג', 'ד', 'ה'];
const arPartId = (q, i) => 'q' + q.n + '-' + i;
function arRecord(status, id, correct){
  if (status[id] !== 'ok') status[id] = correct ? 'ok' : 'wrong';
  return status[id];
}
function arTotals(status, questions){
  const t = { points: 0, wrong: 0, open: 0, total: 0 };
  questions.forEach(q => q.parts.forEach((_, i) => {
    const s = status[arPartId(q, i)];
    t.total++;
    if (s === 'ok') t.points++; else if (s) t.wrong++; else t.open++;
  }));
  return t;
}
const arSolved = s => s === 'ok';
const arFinished = (status, questions) => questions.every(q => q.parts.every((_, i) => arSolved(status[arPartId(q, i)])));

/* ---- a PDF made of page pictures ---- */
// pages: [{ jpeg (a string of bytes), width, height (pixels) }], each drawn on a whole A4 page. Returns the file's bytes.
function arPdfBytes(pages){
  const A4 = [595.28, 841.89];
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  const add = body => { offsets.push(out.length); out += offsets.length + ' 0 obj\n' + body + '\nendobj\n'; };
  const kids = pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' ');
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('<< /Type /Pages /Count ' + pages.length + ' /Kids [' + kids + '] >>');
  pages.forEach((p, i) => {
    const n = 3 + i * 3;
    const draw = 'q ' + A4[0] + ' 0 0 ' + A4[1] + ' 0 0 cm /P Do Q';
    add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + A4.join(' ') + '] /Resources << /XObject << /P ' + (n + 2) + ' 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>');
    add('<< /Length ' + draw.length + ' >>\nstream\n' + draw + '\nendstream');
    add('<< /Type /XObject /Subtype /Image /Width ' + p.width + ' /Height ' + p.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.jpeg.length + ' >>\nstream\n' + p.jpeg + '\nendstream');
  });
  const xref = out.length;
  out += 'xref\n0 ' + (offsets.length + 1) + '\n0000000000 65535 f \n' + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + (offsets.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  const bytes = new Uint8Array(out.length);
  for (let k = 0; k < out.length; k++) bytes[k] = out.charCodeAt(k) & 255;
  return bytes;
}
