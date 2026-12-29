'use strict';

/* ============ Archimedes book: the drawings (our own, not the book's scan) ============ */

const arSvg = (w, h, body, max) => '<svg class="ar-svg" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + (max || w) + 'px" direction="ltr" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
const arTxt = (x, y, text, cls) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="' + (cls || 'ar-t') + '">' + text + '</text>';
// many of the same small thing, `cols` in a row
function arCrowd(emoji, n, cols, size){
  return '<div class="ar-crowd" style="grid-template-columns:repeat(' + cols + ', auto); font-size:' + size + 'px" aria-hidden="true">' +
    Array.from({ length: n }, () => '<span>' + emoji + '</span>').join('') + '</div>';
}
function arRect(fill, top, side, bottom){
  return arSvg(260, 130, '<rect x="50" y="34" width="160" height="62" fill="' + fill + '" stroke="#3A3352" stroke-width="2"/>' +
    (top ? arTxt(130, 24, top) : '') + (side ? arTxt(232, 72, side) : '') + (bottom ? arTxt(130, 122, bottom) : ''), 240);
}
// a brace from x1 to x2 above (up = -1) or below (up = 1) the line at y
function arBrace(x1, x2, y, up, label){
  const m = (x1 + x2) / 2, a = y + up * 8, b = y + up * 17, c = y + up * 25;
  return '<path d="M' + x1 + ' ' + a + ' Q' + x1 + ' ' + b + ' ' + (x1 + 12) + ' ' + b + ' L' + (m - 10) + ' ' + b + ' Q' + m + ' ' + b + ' ' + m + ' ' + c +
    ' Q' + m + ' ' + b + ' ' + (m + 10) + ' ' + b + ' L' + (x2 - 12) + ' ' + b + ' Q' + x2 + ' ' + b + ' ' + x2 + ' ' + a + '" class="ar-brace"/>' +
    arTxt(m, up < 0 ? c - 6 : c + 19, label);
}
// a segment from 20 to 280: thin all along, thick between thickFrom and thickTo
function arSegment(thickFrom, thickTo, braces){
  return arSvg(300, 150, '<line x1="20" y1="75" x2="280" y2="75" class="ar-thin"/><line x1="' + thickFrom + '" y1="75" x2="' + thickTo + '" y2="75" class="ar-thick"/>' +
    braces.map(b => arBrace(b[0], b[1], 75, b[2], b[3])).join(''), 320);
}
function arMatch(x1, y1, x2, y2){
  return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#C99A5B" stroke-width="7" stroke-linecap="round"/><circle cx="' + x2 + '" cy="' + y2 + '" r="6.5" fill="#8A3324"/>';
}

const AR_PICS = {
  books(){
    const colours = ['#7BA388', '#E9A178', '#9B86B8', '#B84E5C', '#D3B25C'];
    const pile = (x, n, name) => Array.from({ length: n }, (_, i) =>
      '<rect x="' + x + '" y="' + (84 - i * 15) + '" width="78" height="13" rx="3" fill="' + colours[i % 5] + '"/><rect x="' + (x + 70) + '" y="' + (86 - i * 15) + '" width="7" height="9" fill="#F4EBD6"/>').join('') +
      arTxt(x + 39, 118, name, 'ar-t ar-he');
    return arSvg(340, 124, pile(240, 5, 'ערמה א׳') + pile(131, 4, 'ערמה ב׳') + pile(22, 3, 'ערמה ג׳'), 380);
  },
  table(){ return arSvg(240, 120, arTxt(120, 18, 'a') + '<rect x="40" y="28" width="160" height="80" rx="6" fill="#D9B98A" stroke="#8A6A3F" stroke-width="2"/><path d="M40 55 H200 M40 82 H200" stroke="#B8935F" stroke-width="2"/>', 220); },
  oranges(){ return arCrowd('🍊', 30, 10, 20); },
  breads(){ return arCrowd('🍞', 12, 6, 24); },
  apples(){ return arCrowd('🍎', 20, 10, 20); },
  balls(){ return arCrowd('🎾', 30, 10, 18); },
  money(){ return arCrowd('💵', 3, 3, 32); },
  coffee(){ return arCrowd('☕', 5, 5, 30); },
  basket(){ return arCrowd('🏀', 10, 10, 22); },
  cookies(){ return arCrowd('🍪', 36, 12, 17); },
  icecream(){ return arCrowd('🍨', 4, 4, 30); },
  melons(){ return arCrowd('🍉', 6, 6, 28); },
  car(){ return arCrowd('🚗', 1, 1, 44); },
  cans(){ return '<div class="ar-cans" aria-hidden="true"><div>🥫</div><div>🥫🥫</div><div>🥫🥫🥫</div></div>'; },
  house(){
    return arSvg(150, 120, arMatch(30, 108, 112, 108) + arMatch(30, 106, 30, 56) + arMatch(116, 106, 116, 56) + arMatch(32, 54, 108, 54) + arMatch(18, 56, 72, 14) + arMatch(128, 56, 78, 14), 140);
  },
  rectA(){ return arRect('#E3DE9B', '7 ס״מ', 'x', ''); },
  rectB(){ return arRect('#C5CDE3', 'y', '6', ''); },
  rectC(){ return arRect('#E6C3B8', '', 't', '4.5'); },
  rectArea(){ return arRect('#CDE3C5', '', 'x', ''); },
  segA(){ return arSegment(20, 120, [[120, 280, -1, '3'], [20, 280, 1, 'x']]); },
  segB(){ return arSegment(200, 280, [[20, 280, -1, '9'], [20, 200, 1, 'x']]); },
  segC(){ return arSegment(20, 120, [[20, 280, -1, '10'], [120, 280, 1, 'x']]); },
  segD(){ return arSegment(180, 280, [[20, 180, -1, 'x'], [20, 280, 1, '8']]); }
};
const arPic = key => (key ? '<div class="ar-pic">' + AR_PICS[key]() + '</div>' : '');
