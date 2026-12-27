'use strict';

/* ============ Number line: numbers and the axis drawing ============ */
// A number is a fraction {n, d} of whole numbers (d > 0), so halves, tenths and thirds are exact: no floating point.
// An axis counts in "units" of 1/den: the point k of an axis with den = 4 is the number k/4.
// Every number shown to the child is left-to-right with a real minus sign, so the Hebrew page never writes "3−".

const NL_MINUS = '−';

const nlGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function nlNum(n, d){ d = d || 1; const g = nlGcd(n, d); return { n: (n / g) || 0, d: d / g }; }
const nlCompare = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
const nlValue = a => a.n / a.d;
const nlOpposite = a => nlNum(-a.n, a.d);
const nlAbs = a => nlNum(Math.abs(a.n), a.d);
const nlKey = a => a.n + '/' + a.d;

// plain text: an integer, a decimal (when it ends) or a mixed number "−1 2/3"
function nlText(a, style){
  const sign = a.n < 0 ? NL_MINUS : '';
  const n = Math.abs(a.n);
  if (a.d === 1) return sign + n;
  if (style !== 'frac' && 1000 % a.d === 0) return sign + String(n / a.d);
  const whole = Math.floor(n / a.d), rest = n - whole * a.d;
  return sign + (whole ? whole + ' ' : '') + rest + '/' + a.d;
}
// the same as page HTML; a fraction is drawn stacked
function nlHtmlBody(a, style){
  if (a.d === 1 || (style !== 'frac' && 1000 % a.d === 0)) return nlText(a, style);
  const sign = a.n < 0 ? NL_MINUS : '';
  const n = Math.abs(a.n), whole = Math.floor(n / a.d), rest = n - whole * a.d;
  return sign + (whole || '') + '<span class="nl-frac"><span class="nl-frac-n">' + rest + '</span><span class="nl-frac-d">' + a.d + '</span></span>';
}
// any piece of mathematics inside the Hebrew page
function nlMath(html, cls){ return '<span class="nl-math' + (cls ? ' ' + cls : '') + '" dir="ltr">' + html + '</span>'; }
function nlN(a, style, cls){ return nlMath(nlHtmlBody(a, style), cls); }

/* ---- the axis ---- */
// spec: { min, max, den (units), step (units between ticks, default 1), label(k) -> text or '' ,
//         marks: [{ k, kind: 'target' | 'chosen' | 'good' | 'ghost' | 'start', text, lift (raises the text) }],
//         jumps: [{ from, to }], brace: { from, to, text }, width }
const NL_PAD = 46;
function nlAxisWidth(spec){ return spec.width || (typeof window !== 'undefined' && window.innerWidth && window.innerWidth < 600 ? 520 : 1000); }
function nlX(spec, k){ return NL_PAD + (k - spec.min) / (spec.max - spec.min) * (nlAxisWidth(spec) - 2 * NL_PAD); }
// the tick closest to the horizontal position x (in the drawing's own coordinates)
function nlSnap(spec, x){
  const step = spec.step || 1;
  const k = spec.min + (x - NL_PAD) / (nlAxisWidth(spec) - 2 * NL_PAD) * (spec.max - spec.min);
  const snapped = spec.min + Math.round((k - spec.min) / step) * step;
  return Math.min(spec.max, Math.max(spec.min, snapped));
}

function nlAxisSvg(spec){
  const W = nlAxisWidth(spec), step = spec.step || 1;
  const lifted = (spec.marks || []).some(m => m.lift);
  const top = spec.jumps && spec.jumps.length ? 90 : lifted ? 68 : 56;      // room above the line for the markers or the jump arcs
  const Y = top, H = top + (spec.brace ? 104 : 66);
  const f = v => v.toFixed(1);
  let s = '<svg class="nl-axis" viewBox="0 0 ' + W + ' ' + H + '" direction="ltr" xmlns="http://www.w3.org/2000/svg">';
  s += '<line x1="12" y1="' + Y + '" x2="' + (W - 14) + '" y2="' + Y + '" class="nl-line"/>';
  s += '<path d="M' + (W - 4) + ' ' + Y + ' l-16 -8 v16 z" class="nl-arrowhead"/>';
  for (let k = spec.min; k <= spec.max; k += step){
    const x = nlX(spec, k), text = spec.label ? spec.label(k) : '';
    const tall = text !== '' || k === 0;
    s += '<line x1="' + f(x) + '" y1="' + (Y - (tall ? 14 : 9)) + '" x2="' + f(x) + '" y2="' + (Y + (tall ? 14 : 9)) + '" class="nl-tick' + (k === 0 ? ' nl-zero' : '') + '"/>';
    if (text !== '') s += '<text x="' + f(x) + '" y="' + (Y + 44) + '" text-anchor="middle" class="nl-label ' + (k < 0 ? 'nl-neg' : k > 0 ? 'nl-pos' : 'nl-nil') + '">' + text + '</text>';
  }
  (spec.jumps || []).forEach((j, i) => {
    const a = nlX(spec, j.from), b = nlX(spec, j.to), lift = 34 + i * 16;
    s += '<path d="M' + f(a) + ' ' + (Y - 8) + ' Q' + f((a + b) / 2) + ' ' + (Y - 8 - lift * 2) + ' ' + f(b) + ' ' + (Y - 8) + '" class="nl-jump"/>';
    s += '<path d="M' + f(b) + ' ' + (Y - 7) + ' l' + (b > a ? -13 : 13) + ' -6 l' + (b > a ? 3 : -3) + ' -10 z" class="nl-jump-head"/>';
  });
  if (spec.brace){
    const a = nlX(spec, spec.brace.from), b = nlX(spec, spec.brace.to), y = Y + 60;
    s += '<path d="M' + f(a) + ' ' + y + ' v12 H' + f(b) + ' v-12" class="nl-brace"/>';
    s += '<text x="' + f((a + b) / 2) + '" y="' + (y + 38) + '" text-anchor="middle" class="nl-brace-text">' + spec.brace.text + '</text>';
  }
  (spec.marks || []).forEach(m => {
    const x = nlX(spec, m.k);
    s += '<g class="nl-mark nl-mark-' + m.kind + '"><circle cx="' + f(x) + '" cy="' + Y + '" r="11"/>';
    if (m.text) s += '<text x="' + f(x) + '" y="' + (Y - 20 - (m.lift || 0)) + '" text-anchor="middle">' + m.text + '</text>';
    s += '</g>';
  });
  return s + '</svg>';
}

// labels for every tick that is a multiple of `every` units (integers, or decimals when the axis is in tenths)
function nlLabelEvery(spec, every){ return k => (k % every === 0 ? nlText(nlNum(k, spec.den)) : ''); }
// labels only at the listed units (for example 0 and 1: the child counts the ticks)
function nlLabelOnly(spec, list){ return k => (list.includes(k) ? nlText(nlNum(k, spec.den)) : ''); }
