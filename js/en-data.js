'use strict';

/* ============ English section: word and letter data ============ */

// The 26 letters. sound = how the letter usually sounds, written in Hebrew (with niqqud);
// quiz = the answer the letter-sounds game shows for the letter: its name for A-K, Q, T, U, V, Y (quizName: true) and its
// sound for the others (chosen by the teacher);
// group = letters that sound the same to a Hebrew speaker share a group (C/K both "ק", A/U both "אַ"),
// and a question never offers two letters of the same group, so its answer is always unique.
// name = the letter's name in Hebrew letters; nameSay = what the English voice reads to say the name (a lone capital letter is
// read as its name; spelled forms like "bee" where that sounded right). EN_SPEECH_TUNING adjusts single texts where needed.
// word / emoji / he = an example word that starts with the letter (X: the word ends with it, pos 'end').
const EN_LETTERS = [
  { u: 'A', l: 'a', sound: 'אַ', quiz: 'אֵיי', quizName: true, group: 'a', name: 'אֵיי', nameSay: 'A', word: 'apple', emoji: '🍎', he: 'תפוח', vowel: true },
  { u: 'B', l: 'b', sound: 'בּ', quiz: 'בִּי', quizName: true, group: 'b', name: 'בִּי', nameSay: 'bee', word: 'ball', emoji: '⚽', he: 'כדור' },
  { u: 'C', l: 'c', sound: 'ק', quiz: 'סִי', quizName: true, group: 'k', name: 'סִי', nameSay: 'see', word: 'cat', emoji: '🐱', he: 'חתול' },
  { u: 'D', l: 'd', sound: 'ד', quiz: 'דִּי', quizName: true, group: 'd', name: 'דִּי', nameSay: 'dee', word: 'dog', emoji: '🐶', he: 'כלב' },
  { u: 'E', l: 'e', sound: 'אֶ', quiz: 'אִי', quizName: true, group: 'e', name: 'אִי', nameSay: 'E', word: 'egg', emoji: '🥚', he: 'ביצה', vowel: true },
  { u: 'F', l: 'f', sound: 'פ', quiz: 'אֵף', quizName: true, group: 'f', name: 'אֵף', nameSay: 'ef', word: 'fish', emoji: '🐟', he: 'דג' },
  { u: 'G', l: 'g', sound: 'ג', quiz: "גִ'י", quizName: true, group: 'g', name: "גִ'י", nameSay: 'gee', word: 'goat', emoji: '🐐', he: 'עז' },
  { u: 'H', l: 'h', sound: 'ה', quiz: "אֵייץ'", quizName: true, group: 'h', name: "אֵייץ'", nameSay: 'aitch', word: 'hat', emoji: '🎩', he: 'כובע' },
  { u: 'I', l: 'i', sound: 'אִ', quiz: 'אַיי', quizName: true, group: 'i', name: 'אַיי', nameSay: 'eye', word: 'insect', emoji: '🐞', he: 'חרק', vowel: true },
  { u: 'J', l: 'j', sound: "ג'", quiz: "גֵ'יי", quizName: true, group: 'j', name: "גֵ'יי", nameSay: 'jay', word: 'juice', emoji: '🧃', he: 'מיץ' },
  { u: 'K', l: 'k', sound: 'ק', quiz: 'קֵיי', quizName: true, group: 'k', name: 'קֵיי', nameSay: 'kay', word: 'kite', emoji: '🪁', he: 'עפיפון' },
  { u: 'L', l: 'l', sound: 'ל', quiz: 'ל', group: 'l', name: 'אֶל', nameSay: 'el', word: 'lion', emoji: '🦁', he: 'אריה' },
  { u: 'M', l: 'm', sound: 'מ', quiz: 'מ', group: 'm', name: 'אֶם', nameSay: 'em', word: 'moon', emoji: '🌙', he: 'ירח' },
  { u: 'N', l: 'n', sound: 'נ', quiz: 'נ', group: 'n', name: 'אֶן', nameSay: 'en', word: 'nose', emoji: '👃', he: 'אף' },
  { u: 'O', l: 'o', sound: 'אוֹ', quiz: 'אוֹ', group: 'o', name: 'אוֹ', nameSay: 'oh', word: 'octopus', emoji: '🐙', he: 'תמנון', vowel: true },
  { u: 'P', l: 'p', sound: 'פּ', quiz: 'פּ', group: 'p', name: 'פִּי', nameSay: 'pee', word: 'pig', emoji: '🐷', he: 'חזיר' },
  { u: 'Q', l: 'q', sound: 'קְוּ', quiz: 'קְיוּ', quizName: true, group: 'q', name: 'קְיוּ', nameSay: 'cue', word: 'queen', emoji: '👑', he: 'מלכה' },
  { u: 'R', l: 'r', sound: 'ר', quiz: 'ר', group: 'r', name: 'אָר', nameSay: 'are', word: 'rabbit', emoji: '🐰', he: 'ארנב' },
  { u: 'S', l: 's', sound: 'ס', quiz: 'ס', group: 's', name: 'אֶס', nameSay: 'ess', word: 'sun', emoji: '☀️', he: 'שמש' },
  { u: 'T', l: 't', sound: 'ט', quiz: 'טִי', quizName: true, group: 't', name: 'טִי', nameSay: 'tee', word: 'tiger', emoji: '🐯', he: 'נמר' },
  { u: 'U', l: 'u', sound: 'אַ', quiz: 'יוּ', quizName: true, group: 'a', name: 'יוּ', nameSay: 'you', word: 'umbrella', emoji: '☂️', he: 'מטרייה', vowel: true },
  { u: 'V', l: 'v', sound: 'ו', quiz: 'וִי', quizName: true, group: 'v', name: 'וִי', nameSay: 'vee', word: 'volcano', emoji: '🌋', he: 'הר געש' },
  { u: 'W', l: 'w', sound: 'וּ', quiz: 'וּ', group: 'w', name: 'דַּאבֶּל יוּ', nameSay: 'double you', word: 'watermelon', emoji: '🍉', he: 'אבטיח' },
  { u: 'X', l: 'x', sound: 'קְס', quiz: 'קְס', group: 'x', name: 'אֶקְס', nameSay: 'ex', word: 'fox', emoji: '🦊', he: 'שועל', pos: 'end' },
  { u: 'Y', l: 'y', sound: 'י', quiz: 'וַואי', quizName: true, group: 'y', name: 'וַואי', nameSay: 'why', word: 'yo-yo', emoji: '🪀', he: 'יו-יו' },
  { u: 'Z', l: 'z', sound: 'ז', quiz: 'ז', group: 'z', name: 'זִי', nameSay: 'zee', word: 'zebra', emoji: '🦓', he: 'זברה' }
];

// per-text speech tuning, chosen by listening: "A" came out clipped at the normal speed; "gee" (G) and "jay" (J) sound
// right in the Windows voices David and Mark. A voice missing on a device is skipped (the site's usual voice is used).
const EN_SPEECH_TUNING = { A: { rate: 0.5 }, gee: { voice: 'David' }, jay: { voice: 'Mark' } };

// letters that look alike (for harder distractors in the capital / small letter game)
const EN_LOOKALIKE_LOWER = { b: 'dpqh', d: 'bpqa', p: 'qbdg', q: 'pgdb', m: 'nwu', n: 'mhu', u: 'nvw', w: 'vmu', v: 'wuy', i: 'jlt', j: 'igy', l: 'it', t: 'fl', f: 'tl', h: 'nb', a: 'oed', e: 'ca', o: 'ac', c: 'eo', g: 'qy', y: 'vgj', r: 'n', s: 'z', z: 's', k: 'h', x: 'k' };
const EN_LOOKALIKE_UPPER = { B: 'DPR', D: 'BOP', P: 'BRF', R: 'PBK', E: 'FB', F: 'EP', M: 'NW', N: 'MH', W: 'MV', V: 'WY', O: 'QCD', Q: 'OG', C: 'GO', G: 'CQ', I: 'LTJ', L: 'IJ', T: 'IF', J: 'IL', U: 'VO', Y: 'VX', K: 'XR', X: 'KY', H: 'NA', A: 'HV', S: 'Z', Z: 'SN' };
// sounds that a beginner mixes up (by group)
const EN_SOUND_NEIGHBOURS = { b: 'pv', p: 'bf', f: 'pv', v: 'wfb', w: 'v', d: 't', t: 'd', g: 'kj', k: 'gq', j: 'gy', s: 'zx', z: 's', x: 'ks', m: 'n', n: 'm', a: 'eo', e: 'ai', i: 'ey', o: 'a', y: 'ij', l: 'r', r: 'l', h: 'a', q: 'k' };

// Nouns for singular / plural. type: 's' (+s), 'es' (+es), 'ies' (consonant+y -> ies), 'ys' (vowel+y -> +s),
// 'ves' (f/fe -> ves), 'irr' (a special word). basic = the first, most familiar words. wrong = believable spelling mistakes.
const EN_NOUNS = [
  { s: 'cat', p: 'cats', e: '🐱', he: 'חתול', type: 's', basic: true },
  { s: 'dog', p: 'dogs', e: '🐶', he: 'כלב', type: 's', basic: true },
  { s: 'apple', p: 'apples', e: '🍎', he: 'תפוח', type: 's', basic: true },
  { s: 'ball', p: 'balls', e: '⚽', he: 'כדור', type: 's', basic: true },
  { s: 'car', p: 'cars', e: '🚗', he: 'מכונית', type: 's', basic: true },
  { s: 'book', p: 'books', e: '📕', he: 'ספר', type: 's', basic: true },
  { s: 'star', p: 'stars', e: '⭐', he: 'כוכב', type: 's', basic: true },
  { s: 'duck', p: 'ducks', e: '🦆', he: 'ברווז', type: 's', basic: true },
  { s: 'tree', p: 'trees', e: '🌳', he: 'עץ', type: 's' },
  { s: 'frog', p: 'frogs', e: '🐸', he: 'צפרדע', type: 's' },
  { s: 'pig', p: 'pigs', e: '🐷', he: 'חזיר', type: 's' },
  { s: 'cow', p: 'cows', e: '🐮', he: 'פרה', type: 's' },
  { s: 'bird', p: 'birds', e: '🐦', he: 'ציפור', type: 's' },
  { s: 'flower', p: 'flowers', e: '🌸', he: 'פרח', type: 's' },
  { s: 'banana', p: 'bananas', e: '🍌', he: 'בננה', type: 's' },
  { s: 'balloon', p: 'balloons', e: '🎈', he: 'בלון', type: 's' },
  { s: 'hat', p: 'hats', e: '🎩', he: 'כובע', type: 's' },
  { s: 'pencil', p: 'pencils', e: '✏️', he: 'עיפרון', type: 's' },
  { s: 'sock', p: 'socks', e: '🧦', he: 'גרב', type: 's' },
  { s: 'bell', p: 'bells', e: '🔔', he: 'פעמון', type: 's' },
  { s: 'kite', p: 'kites', e: '🪁', he: 'עפיפון', type: 's' },
  { s: 'house', p: 'houses', e: '🏠', he: 'בית', type: 's' },
  { s: 'bike', p: 'bikes', e: '🚲', he: 'אופניים', type: 's' },
  { s: 'boat', p: 'boats', e: '⛵', he: 'סירה', type: 's' },
  { s: 'lemon', p: 'lemons', e: '🍋', he: 'לימון', type: 's' },
  { s: 'carrot', p: 'carrots', e: '🥕', he: 'גזר', type: 's' },
  { s: 'horse', p: 'horses', e: '🐴', he: 'סוס', type: 's' },
  { s: 'rabbit', p: 'rabbits', e: '🐰', he: 'ארנב', type: 's' },
  { s: 'bee', p: 'bees', e: '🐝', he: 'דבורה', type: 's' },
  { s: 'girl', p: 'girls', e: '👧', he: 'ילדה', type: 's' },
  { s: 'heart', p: 'hearts', e: '❤️', he: 'לב', type: 's' },
  { s: 'drum', p: 'drums', e: '🥁', he: 'תוף', type: 's' },
  { s: 'egg', p: 'eggs', e: '🥚', he: 'ביצה', type: 's' },
  { s: 'chair', p: 'chairs', e: '🪑', he: 'כיסא', type: 's' },
  { s: 'box', p: 'boxes', e: '📦', he: 'קופסה', type: 'es' },
  { s: 'fox', p: 'foxes', e: '🦊', he: 'שועל', type: 'es' },
  { s: 'bus', p: 'buses', e: '🚌', he: 'אוטובוס', type: 'es' },
  { s: 'watch', p: 'watches', e: '⌚', he: 'שעון יד', type: 'es' },
  { s: 'dress', p: 'dresses', e: '👗', he: 'שמלה', type: 'es' },
  { s: 'brush', p: 'brushes', e: '🖌️', he: 'מכחול', type: 'es' },
  { s: 'peach', p: 'peaches', e: '🍑', he: 'אפרסק', type: 'es' },
  { s: 'sandwich', p: 'sandwiches', e: '🥪', he: 'כריך', type: 'es' },
  { s: 'tomato', p: 'tomatoes', e: '🍅', he: 'עגבנייה', type: 'es' },
  { s: 'potato', p: 'potatoes', e: '🥔', he: 'תפוח אדמה', type: 'es' },
  { s: 'baby', p: 'babies', e: '👶', he: 'תינוק', type: 'ies' },
  { s: 'strawberry', p: 'strawberries', e: '🍓', he: 'תות', type: 'ies' },
  { s: 'butterfly', p: 'butterflies', e: '🦋', he: 'פרפר', type: 'ies' },
  { s: 'fairy', p: 'fairies', e: '🧚', he: 'פיה', type: 'ies' },
  { s: 'key', p: 'keys', e: '🔑', he: 'מפתח', type: 'ys' },
  { s: 'boy', p: 'boys', e: '👦', he: 'ילד', type: 'ys' },
  { s: 'monkey', p: 'monkeys', e: '🐒', he: 'קוף', type: 'ys' },
  { s: 'leaf', p: 'leaves', e: '🍁', he: 'עלה', type: 'ves' },
  { s: 'knife', p: 'knives', e: '🔪', he: 'סכין', type: 'ves' },
  { s: 'wolf', p: 'wolves', e: '🐺', he: 'זאב', type: 'ves' },
  { s: 'scarf', p: 'scarves', e: '🧣', he: 'צעיף', type: 'ves' },
  { s: 'child', p: 'children', e: '🧒', he: 'ילד', type: 'irr', wrong: ['childs', 'childrens'] },
  { s: 'man', p: 'men', e: '👨', he: 'איש', type: 'irr', wrong: ['mans', 'mens'] },
  { s: 'woman', p: 'women', e: '👩', he: 'אישה', type: 'irr', wrong: ['womans', 'womens'] },
  { s: 'mouse', p: 'mice', e: '🐭', he: 'עכבר', type: 'irr', wrong: ['mouses', 'mices'] },
  { s: 'foot', p: 'feet', e: '🦶', he: 'כף רגל', type: 'irr', wrong: ['foots', 'feets'] },
  { s: 'tooth', p: 'teeth', e: '🦷', he: 'שן', type: 'irr', wrong: ['tooths', 'teeths'] }
];

// believable wrong plurals for a noun (never the right one, never the singular)
function enWrongPlurals(n){
  if (n.wrong) return n.wrong.slice();
  const s = n.s;
  switch (n.type){
    case 's': return s.endsWith('e') ? [] : [s + 'es'];
    case 'es': return [s + 's'];
    case 'ies': return [s + 's', s + 'es'];
    case 'ys': return [s.slice(0, -1) + 'ies'];
    case 'ves': return [s + 's'];
    default: return [];
  }
}

// Words for a / an. The rule taught is the simple one, by the first LETTER: a, e, i, o, u -> an.
// Every word here follows it (no "hour", "unicorn", "university" ...). kind decides which adjectives may go before it.
const EN_ARTICLE_NOUNS = [
  { w: 'apple', e: '🍎', he: 'תפוח', basic: true, kind: 'food' }, { w: 'egg', e: '🥚', he: 'ביצה', basic: true, kind: 'food' },
  { w: 'elephant', e: '🐘', he: 'פיל', kind: 'animal', basic: true }, { w: 'ant', e: '🐜', he: 'נמלה', kind: 'animal', basic: true },
  { w: 'orange', e: '🍊', he: 'תפוז', basic: true, kind: 'food' }, { w: 'owl', e: '🦉', he: 'ינשוף', kind: 'animal', basic: true },
  { w: 'octopus', e: '🐙', he: 'תמנון', kind: 'animal' }, { w: 'umbrella', e: '☂️', he: 'מטרייה', kind: 'object' },
  { w: 'insect', e: '🐞', he: 'חרק', kind: 'animal' }, { w: 'eye', e: '👁️', he: 'עין', kind: 'body' }, { w: 'ear', e: '👂', he: 'אוזן', kind: 'body' },
  { w: 'airplane', e: '✈️', he: 'מטוס', kind: 'object' }, { w: 'onion', e: '🧅', he: 'בצל', kind: 'food' }, { w: 'alligator', e: '🐊', he: 'תנין', kind: 'animal' },
  { w: 'avocado', e: '🥑', he: 'אבוקדו', kind: 'food' }, { w: 'eagle', e: '🦅', he: 'עיט', kind: 'animal' }, { w: 'ice cream', e: '🍦', he: 'גלידה', kind: 'food' },
  { w: 'island', e: '🏝️', he: 'אי', kind: 'nature' }, { w: 'envelope', e: '✉️', he: 'מעטפה', kind: 'object' }, { w: 'anchor', e: '⚓', he: 'עוגן', kind: 'object' },
  { w: 'cat', e: '🐱', he: 'חתול', kind: 'animal', basic: true }, { w: 'dog', e: '🐶', he: 'כלב', kind: 'animal', basic: true },
  { w: 'ball', e: '⚽', he: 'כדור', basic: true, kind: 'object' }, { w: 'banana', e: '🍌', he: 'בננה', basic: true, kind: 'food' },
  { w: 'car', e: '🚗', he: 'מכונית', basic: true, kind: 'object' }, { w: 'house', e: '🏠', he: 'בית', basic: true, kind: 'object' },
  { w: 'tree', e: '🌳', he: 'עץ', kind: 'nature' }, { w: 'fish', e: '🐟', he: 'דג', kind: 'animal' }, { w: 'hat', e: '🎩', he: 'כובע', kind: 'object' },
  { w: 'book', e: '📕', he: 'ספר', kind: 'object' }, { w: 'bird', e: '🐦', he: 'ציפור', kind: 'animal' }, { w: 'cake', e: '🎂', he: 'עוגה', kind: 'food' },
  { w: 'duck', e: '🦆', he: 'ברווז', kind: 'animal' }, { w: 'frog', e: '🐸', he: 'צפרדע', kind: 'animal' },
  { w: 'lion', e: '🦁', he: 'אריה', kind: 'animal' }, { w: 'kite', e: '🪁', he: 'עפיפון', kind: 'object' }, { w: 'pig', e: '🐷', he: 'חזיר', kind: 'animal' },
  { w: 'rabbit', e: '🐰', he: 'ארנב', kind: 'animal' }, { w: 'tiger', e: '🐯', he: 'נמר', kind: 'animal' },
  { w: 'zebra', e: '🦓', he: 'זברה', kind: 'animal' }, { w: 'horse', e: '🐴', he: 'סוס', kind: 'animal' },
  { w: 'bus', e: '🚌', he: 'אוטובוס', kind: 'object' }, { w: 'monkey', e: '🐒', he: 'קוף', kind: 'animal' }, { w: 'robot', e: '🤖', he: 'רובוט', kind: 'object' },
  { w: 'rocket', e: '🚀', he: 'טיל', kind: 'object' }, { w: 'guitar', e: '🎸', he: 'גיטרה', kind: 'object' }, { w: 'pizza', e: '🍕', he: 'פיצה', kind: 'food' }
];
// adjectives that go before a noun, each only with the kinds of noun it really describes (no "an old ear", no "a blue banana")
const EN_ADJECTIVES = [
  { w: 'old', he: 'זקן / ישן', fits: ['animal', 'object', 'nature'] }, { w: 'angry', he: 'כועס', fits: ['animal'] },
  { w: 'orange', he: 'כתום', fits: ['animal', 'object'] }, { w: 'ugly', he: 'מכוער', fits: ['animal'] },
  { w: 'big', he: 'גדול', fits: ['animal', 'object', 'nature', 'food', 'body'] }, { w: 'small', he: 'קטן', fits: ['animal', 'object', 'nature', 'food', 'body'] },
  { w: 'little', he: 'קטן', fits: ['animal', 'object', 'nature', 'food', 'body'] }, { w: 'red', he: 'אדום', fits: ['object'] },
  { w: 'blue', he: 'כחול', fits: ['object'] }, { w: 'green', he: 'ירוק', fits: ['object'] }, { w: 'yellow', he: 'צהוב', fits: ['object'] },
  { w: 'happy', he: 'שמח', fits: ['animal'] }, { w: 'funny', he: 'מצחיק', fits: ['animal'] }, { w: 'cute', he: 'חמוד', fits: ['animal'] },
  { w: 'sad', he: 'עצוב', fits: ['animal'] }
];
function enAdjectiveFits(adj, noun){ return adj.fits.includes(noun.kind) && adj.w !== noun.w; }
const EN_VOWELS = 'aeiou';
function enStartsWithVowel(w){ return EN_VOWELS.includes(w[0].toLowerCase()); }
function enArticle(w){ return enStartsWithVowel(w) ? 'an' : 'a'; }

// Words for "which letter does it start with?". Only words whose first letter makes its usual sound
// (no "giraffe", "city", "chair", "knife", "whale", "eagle", "ice", "owl") so the sound points to one letter.
const EN_FIRST_LETTER_WORDS = [
  { w: 'apple', e: '🍎' }, { w: 'ant', e: '🐜' }, { w: 'alligator', e: '🐊' },
  { w: 'ball', e: '⚽' }, { w: 'banana', e: '🍌' }, { w: 'bee', e: '🐝' }, { w: 'bus', e: '🚌' }, { w: 'book', e: '📕' }, { w: 'bird', e: '🐦' }, { w: 'boat', e: '⛵' },
  { w: 'cat', e: '🐱' }, { w: 'car', e: '🚗' }, { w: 'cake', e: '🎂' }, { w: 'cow', e: '🐮' }, { w: 'carrot', e: '🥕' },
  { w: 'dog', e: '🐶' }, { w: 'duck', e: '🦆' }, { w: 'drum', e: '🥁' },
  { w: 'egg', e: '🥚' }, { w: 'elephant', e: '🐘' }, { w: 'envelope', e: '✉️' },
  { w: 'fish', e: '🐟' }, { w: 'frog', e: '🐸' }, { w: 'flower', e: '🌸' }, { w: 'fox', e: '🦊' },
  { w: 'goat', e: '🐐' }, { w: 'guitar', e: '🎸' },
  { w: 'hat', e: '🎩' }, { w: 'horse', e: '🐴' }, { w: 'house', e: '🏠' }, { w: 'heart', e: '❤️' },
  { w: 'insect', e: '🐞' },
  { w: 'juice', e: '🧃' }, { w: 'jeans', e: '👖' },
  { w: 'kite', e: '🪁' }, { w: 'key', e: '🔑' }, { w: 'king', e: '🤴' }, { w: 'kangaroo', e: '🦘' },
  { w: 'lion', e: '🦁' }, { w: 'lemon', e: '🍋' }, { w: 'leaf', e: '🍁' },
  { w: 'moon', e: '🌙' }, { w: 'monkey', e: '🐒' }, { w: 'mouse', e: '🐭' },
  { w: 'nose', e: '👃' }, { w: 'notebook', e: '📓' },
  { w: 'octopus', e: '🐙' }, { w: 'ox', e: '🐂' },
  { w: 'pig', e: '🐷' }, { w: 'pizza', e: '🍕' }, { w: 'pencil', e: '✏️' }, { w: 'panda', e: '🐼' },
  { w: 'queen', e: '👑' },
  { w: 'rabbit', e: '🐰' }, { w: 'robot', e: '🤖' }, { w: 'rocket', e: '🚀' }, { w: 'rainbow', e: '🌈' },
  { w: 'sun', e: '☀️' }, { w: 'sock', e: '🧦' }, { w: 'star', e: '⭐' }, { w: 'snake', e: '🐍' },
  { w: 'tiger', e: '🐯' }, { w: 'tree', e: '🌳' }, { w: 'train', e: '🚂' }, { w: 'tomato', e: '🍅' },
  { w: 'umbrella', e: '☂️' },
  { w: 'volcano', e: '🌋' }, { w: 'violin', e: '🎻' }, { w: 'van', e: '🚐' },
  { w: 'watermelon', e: '🍉' }, { w: 'watch', e: '⌚' }, { w: 'wolf', e: '🐺' }, { w: 'window', e: '🪟' },
  { w: 'yo-yo', e: '🪀' }, { w: 'yarn', e: '🧶' },
  { w: 'zebra', e: '🦓' }
];

function enLetter(ch){ return EN_LETTERS.find(L => L.l === ch.toLowerCase()); }
