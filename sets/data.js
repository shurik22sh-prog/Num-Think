// All the content of the six games: texts, sets, numbers and answers. No screen code here.

/* ---------- game 1: sorting into two circles ---------- */
// every item says for itself whether it is in set A and in set B
const num = (n, a, b, hint) => ({ id: 'n' + n, name: String(n), num: n, a, b, hint });
const even = n => n % 2 === 0, over10 = n => n > 10, by3 = n => n % 3 === 0, by4 = n => n % 4 === 0;
const G1 = [
  { A: { name: 'כחול', q: 'כחול?' }, B: { name: 'כלי כתיבה', q: 'כלי כתיבה?' },
    task: 'כל עיגול הוא <b>קבוצה</b>: אוסף של דברים שיש להם משהו משותף. גרור כל חפץ למקום שלו. מה שלא מתאים לאף עיגול נשאר מחוץ להם.',
    items: [
      { id: 'pen',    name: 'עט כחול',     icon: ['pen', '#2563eb'],    a: true,  b: true },
      { id: 'ball',   name: 'כדור כחול',   icon: ['ball', '#2563eb'],   a: true,  b: false },
      { id: 'pencil', name: 'עיפרון אדום', icon: ['pencil', '#dc2626'], a: false, b: true },
      { id: 'banana', name: 'בננה צהובה',  icon: ['banana', '#facc15'], a: false, b: false },
      { id: 'marker', name: 'טוש כחול',    icon: ['marker', '#2563eb'], a: true,  b: true },
      { id: 'cup',    name: 'ספל כחול',    icon: ['cup', '#2563eb'],    a: true,  b: false },
      { id: 'chalk',  name: 'טוש שחור',    icon: ['marker', '#1f2937'], a: false, b: true },
      { id: 'apple',  name: 'תפוח אדום',   icon: ['apple', '#dc2626'],  a: false, b: false }
    ],
    quiz: { q: 'מה משותף לכל מה שנמצא איפה ששני העיגולים נפגשים?',
      options: ['הם רק כחולים', 'הם לא כחולים ולא כלי כתיבה', 'הם גם כחולים וגם כלי כתיבה', 'הם רק כלי כתיבה'], correct: 2,
      hint: 'בחר דבר אחד מהאמצע ובדוק אותו מול כל אחד משני העיגולים.',
      explain: 'העט הכחול והטוש הכחול נמצאים בתוך שני העיגולים בבת אחת. לכן כל מה שבאמצע הוא גם כחול וגם כלי כתיבה.',
      reveal: '<span class="big">גילית את ה<b>חיתוך</b></span>בחיתוך של שתי קבוצות נמצא מה ששייך לקבוצה הזאת <b>וגם</b> לקבוצה ההיא.' } },

  { A: { name: 'יכולים לעוף', q: 'יכול לעוף?' }, B: { name: 'ציפורים', q: 'ציפור?' },
    task: 'עכשיו עם בעלי חיים. שים לב: לא כל מי שעף הוא ציפור.',
    items: [
      { id: 'eagle',   name: 'נשר',     emoji: '🦅', a: true,  b: true },
      { id: 'bat',     name: 'עטלף',    emoji: '🦇', a: true,  b: false },
      { id: 'penguin', name: 'פינגווין', emoji: '🐧', a: false, b: true },
      { id: 'dog',     name: 'כלב',     emoji: '🐕', a: false, b: false },
      { id: 'owl',     name: 'ינשוף',   emoji: '🦉', a: true,  b: true },
      { id: 'bee',     name: 'דבורה',   emoji: '🐝', a: true,  b: false },
      { id: 'turtle',  name: 'צב',      emoji: '🐢', a: false, b: false },
      { id: 'swan',    name: 'ברבור',   emoji: '🦢', a: true,  b: true }
    ],
    quiz: { q: 'איזו עוד חיה הייתה נכנסת לחיתוך?',
      options: ['זבוב', 'חתול', 'יונה', 'בת יענה'], correct: 2,
      hint: 'בחיתוך צריך להיות גם וגם: גם לעוף וגם להיות ציפור.',
      explain: 'יונה היא ציפור והיא עפה. זבוב עף אבל אינו ציפור, בת יענה היא ציפור שלא עפה, וחתול הוא לא זה ולא זה.',
      reveal: '<span class="big">לחיתוך יש סימן: <span class="m">∩</span></span>נקרא לקבוצת אלה שיכולים לעוף <span class="m">A</span>, ולקבוצת הציפורים <span class="m">B</span>. את החיתוך שלהן כותבים <span class="m">A ∩ B</span>.' } },

  { A: { name: 'מספרים זוגיים', q: 'מספר זוגי?' }, B: { name: 'גדולים מ־10', q: 'גדול מ־10?' },
    task: 'עכשיו מספרים. <span class="m">A</span> הם המספרים הזוגיים, <span class="m">B</span> הם המספרים הגדולים מ־10.',
    items: [4, 15, 12, 7, 10, 17, 18, 3, 8].map(n => num(n, even(n), over10(n),
      n === 10 ? 'בדוק היטב את המילה "גדול": האם 10 גדול מ־10?' : undefined)),
    quiz: { q: 'האם 10 נמצא ב־<span class="m">A ∩ B</span>?',
      options: ['כן, כי הוא זוגי', 'לא, כי הוא לא גדול מ־10', 'כן, כי כתוב 10 בשם הקבוצה', 'לא, כי הוא לא זוגי'], correct: 1,
      hint: 'כדי להיות בחיתוך צריך לעמוד בשני התנאים. בדוק את 10 בכל אחד מהם.',
      explain: '10 זוגי, אבל הוא לא גדול מ־10 (הוא שווה ל־10). הוא עומד רק בתנאי אחד, ולכן לא בחיתוך.',
      reveal: '<span class="big">נכון</span>איבר נמצא ב־<span class="m">A ∩ B</span> רק אם הוא גם ב־<span class="m">A</span> וגם ב־<span class="m">B</span>.' } },

  { A: { name: 'כפולות של 3', q: 'כפולה של 3?' }, B: { name: 'כפולות של 4', q: 'כפולה של 4?' },
    task: 'הסבב הקשה: <span class="m">A</span> הן הכפולות של 3, ו־<span class="m">B</span> הכפולות של 4.',
    items: [9, 16, 12, 10, 6, 8, 24, 14, 15].map(n => num(n, by3(n), by4(n))),
    quiz: { q: 'איזה עוד מספר היה נכנס ל־<span class="m">A ∩ B</span>?',
      options: ['18', '20', '30', '36'], correct: 3,
      hint: 'חפש מספר שמתחלק גם ב־3 וגם ב־4, בלי שארית.',
      explain: '36 מתחלק ב־3 (12 פעמים) וגם ב־4 (9 פעמים). 18 ו־30 לא מתחלקים ב־4, ו־20 לא מתחלק ב־3.',
      reveal: '<span class="big">מצוין</span>שים לב למספרים בחיתוך: 12, 24, 36. מה משותף להם?' } }
];

// the board of game 1 is drawn in units of 360 x 350; A is the circle on the right
const CIRCLES = { A: { x: 232, y: 178 }, B: { x: 128, y: 178 }, r: 118 };
const SLOTS = {
  both: [[180, 122], [180, 180], [180, 238]],
  a:    [[292, 143], [292, 205], [262, 262]],
  b:    [[68, 143], [68, 205], [98, 262]],
  none: [[32, 314], [328, 314], [180, 320]]
};
const regionOf = item => item.a && item.b ? 'both' : item.a ? 'a' : item.b ? 'b' : 'none';
// is the point (in board units) a fair drop for the item? a finger on a line is given the benefit of the doubt
function fits(item, x, y, slack){
  return ['A', 'B'].every(k => {
    const d = Math.hypot(x - CIRCLES[k].x, y - CIRCLES[k].y), want = k === 'A' ? item.a : item.b;
    return want ? d <= CIRCLES.r + slack : d >= CIRCLES.r - slack;
  });
}
function hintFor(round, item, x, y){
  const inA = Math.hypot(x - CIRCLES.A.x, y - CIRCLES.A.y) <= CIRCLES.r, inB = Math.hypot(x - CIRCLES.B.x, y - CIRCLES.B.y) <= CIRCLES.r;
  if (item.hint) return item.hint;
  if (item.a && item.b && inA !== inB) return 'זה באמת מתאים לעיגול הזה. בדוק גם את העיגול השני: אולי מתאים גם לו?';
  if (inA && inB && !(item.a && item.b)) return 'מה שנמצא איפה שהעיגולים נפגשים נמצא בתוך שניהם. האם זה באמת מתאים לשניהם?';
  return 'שאל על כל עיגול בנפרד: ' + round.A.q + ' ' + round.B.q;
}
function explainFor(round, item){
  const yn = v => v ? 'כן' : 'לא';
  const where = { both: 'איפה ששני העיגולים נפגשים', a: 'רק בעיגול "' + round.A.name + '"', b: 'רק בעיגול "' + round.B.name + '"', none: 'מחוץ לשני העיגולים' }[regionOf(item)];
  return item.name + ': ' + round.A.q + ' <b>' + yn(item.a) + '</b>. ' + round.B.q + ' <b>' + yn(item.b) + '</b>. לכן המקום: ' + where + '.';
}

/* ---------- game 2: two sets of numbers ---------- */
// op 'and' = in both sets, 'or' = in at least one of them
const G2 = [
  { op: 'and', A: [1, 2, 3, 4], B: [3, 4, 5, 6], pool: [1, 2, 3, 4, 5, 6, 7],
    task: 'כמו במשחק הקודם: בחר את כל המספרים שנמצאים <b>גם</b> בקבוצה <span class="m">A</span> <b>וגם</b> בקבוצה <span class="m">B</span>.',
    explain: 'רק 3 ו־4 מופיעים בשתי הקבוצות.',
    reveal: '<span class="big">כך כותבים קבוצה</span>בסוגריים מסולסלים: <span class="m">A = {1, 2, 3, 4}</span><br>והחיתוך: <span class="m">A ∩ B = {3, 4}</span>' },
  { op: 'or', A: [2, 5, 7], B: [5, 8], pool: [1, 2, 4, 5, 7, 8, 9],
    task: 'משהו חדש: בחר את כל המספרים שנמצאים ב־<span class="m">A</span> <b>או</b> ב־<span class="m">B</span> (או בשתיהן). כאילו שופכים את שתי הקבוצות לשק אחד.',
    explain: 'לוקחים את 2, 5, 7 מ־A ואת 8 מ־B. את 5 לוקחים פעם אחת.',
    reveal: '<span class="big">זה ה<b>איחוד</b>, והסימן שלו <span class="m">∪</span></span><span class="m">A ∪ B = {2, 5, 7, 8}</span><br>המספר 5 נמצא בשתי הקבוצות ונכתב פעם אחת.' },
  { op: 'or', A: [1, 3, 5, 7], B: [2, 3, 5], pool: [1, 2, 3, 4, 5, 6, 7, 8],
    task: 'בחר את כל האיברים של <span class="m">A ∪ B</span>.',
    explain: 'כל מה שנמצא לפחות באחת מהקבוצות: 1, 2, 3, 5, 7.',
    reveal: '<span class="big">נכון</span><span class="m">A ∪ B = {1, 2, 3, 5, 7}</span>' },
  { op: 'and', A: [2, 4, 6, 8, 10], B: [1, 2, 3, 4, 5], pool: [1, 2, 3, 4, 5, 6, 8, 10],
    task: 'בחר את כל האיברים של <span class="m">A ∩ B</span>.',
    explain: 'רק 2 ו־4 נמצאים גם ב־A וגם ב־B.',
    reveal: '<span class="big">נכון</span><span class="m">A ∩ B = {2, 4}</span>' },
  { op: 'and', A: [1, 3, 5], B: [2, 4, 6], pool: [1, 2, 3, 4, 5, 6],
    task: 'בחר את כל האיברים של <span class="m">A ∩ B</span>. תסתכל טוב לפני שאתה בוחר.',
    explain: 'אין אף מספר שנמצא בשתי הקבוצות. לכן לא בוחרים כלום ולוחצים "בדוק".',
    reveal: '<span class="big">הקבוצה הריקה, <span class="m">∅</span></span>לקבוצה שאין בה אף איבר קוראים הקבוצה הריקה. כאן <span class="m">A ∩ B = ∅</span>.' },
  { op: 'and', A: [1, 2, 3, 4, 6, 12], B: [1, 2, 3, 6, 9, 18], pool: [1, 2, 3, 4, 6, 8, 9, 12, 18],
    nameA: 'המחלקים של 12', nameB: 'המחלקים של 18',
    task: '<span class="m">A</span> הם המחלקים של 12, <span class="m">B</span> הם המחלקים של 18. בחר את <span class="m">A ∩ B</span>.',
    explain: '1, 2, 3 ו־6 מחלקים גם את 12 וגם את 18.',
    reveal: '<span class="big">מצאת את המחלקים המשותפים</span><span class="m">A ∩ B = {1, 2, 3, 6}</span><br>הגדול ביניהם הוא 6.' }
];
const answerOf = round => round.op === 'and' ? round.A.filter(n => round.B.includes(n))
  : [...new Set([...round.A, ...round.B])].sort((x, y) => x - y);

/* ---------- game 3: element or subset ---------- */
// a set is an array; a set inside a set is an array inside it. rel 'in' = is an element, 'sub' = is a subset
const claim = (rel, left, truth, hint, why) => ({ rel, left, truth, hint, why });
const G3 = [
  { set: [2, 4, 6, 8], words: true,
    task: '<span class="m">A</span> היא קבוצה. כל דבר שנמצא בה נקרא <b>איבר</b> שלה. נכון או לא נכון?',
    claims: [
      claim('in', 4, true, 'חפש את 4 בתוך הקופסה.', '4 נמצא בתוך A, ולכן הוא איבר שלה.'),
      claim('in', 5, false, 'עבור על מה שיש בקופסה, אחד אחד.', '5 לא נמצא בתוך A.'),
      claim('in', 8, true, 'חפש את 8 בתוך הקופסה.', '8 נמצא בתוך A.'),
      claim('in', 1, false, 'עבור על מה שיש בקופסה, אחד אחד.', '1 לא נמצא בתוך A.'),
      claim('in', 2, true, 'חפש את 2 בתוך הקופסה.', '2 נמצא בתוך A.')
    ],
    reveal: '<span class="big">הסימן של "איבר ב־": <span class="m">∈</span></span><span class="m">4 ∈ A</span> אומר ש־4 איבר ב־A.<br><span class="m">5 ∉ A</span> אומר ש־5 לא איבר ב־A.' },

  { set: [2, 4, 6, 8], words: true,
    task: '<b>תת־קבוצה</b> של <span class="m">A</span> היא קבוצה שכל מה שיש בה נמצא גם ב־<span class="m">A</span>. נכון או לא נכון?',
    claims: [
      claim('sub', [2, 4], true, 'בדוק כל איבר של הקבוצה הקטנה: האם הוא נמצא ב־A?', 'גם 2 וגם 4 נמצאים ב־A.'),
      claim('sub', [2, 5], false, 'מספיק איבר אחד שלא נמצא ב־A כדי לקלקל. בדוק את כולם.', '5 לא נמצא ב־A, ולכן זו לא תת־קבוצה.'),
      claim('sub', [8], true, 'יש בה רק איבר אחד. האם הוא ב־A?', 'האיבר היחיד, 8, נמצא ב־A.'),
      claim('sub', [1, 3], false, 'האם 1 נמצא ב־A? ו־3?', '1 ו־3 לא נמצאים ב־A.'),
      claim('sub', [2, 4, 6, 8], true, 'בדוק לפי ההגדרה: האם יש בה משהו שלא נמצא ב־A?', 'כל איבר שלה נמצא ב־A. קבוצה היא תת־קבוצה של עצמה.')
    ],
    reveal: '<span class="big">הסימן של תת־קבוצה: <span class="m">⊆</span></span><span class="m">{2, 4} ⊆ A</span><br>איבר הוא <b>דבר אחד</b> שבקופסה. תת־קבוצה היא <b>קופסה</b> שמכילה רק דברים מ־A.' },

  { set: [1, 2, 3],
    task: 'עכשיו עם הסימנים. שים לב לסוגריים המסולסלים: הם עושים מדבר אחד קבוצה. נכון או לא נכון?',
    claims: [
      claim('in', 2, true, 'הסימן ∈ שואל: האם הדבר שמשמאל נמצא בקופסה?', '2 נמצא בתוך A.'),
      claim('sub', [2], true, '<span class="m">{2}</span> היא קבוצה. האם כל מה שיש בה נמצא ב־A?', 'ב־<span class="m">{2}</span> יש רק את 2, והוא ב־A. לכן <span class="m">{2}</span> תת־קבוצה של A.'),
      claim('in', [2], false, 'האם יש בתוך A קופסה קטנה, או רק מספרים?', 'ב־A יש את המספר 2, לא את הקבוצה <span class="m">{2}</span>.'),
      claim('sub', 2, false, 'תת־קבוצה חייבת להיות קבוצה. האם 2 בלי סוגריים הוא קבוצה?', '2 הוא מספר ולא קבוצה, ולכן לא יכול להיות תת־קבוצה.'),
      claim('sub', [1, 3], true, 'בדוק את 1 ואת 3.', 'גם 1 וגם 3 נמצאים ב־A.'),
      claim('in', 4, false, 'עבור על מה שיש ב־A.', '4 לא נמצא ב־A.')
    ],
    reveal: '<span class="big">מצוין</span><span class="m">2 ∈ A</span> אבל <span class="m">{2} ⊆ A</span>. אותו מספר, וסימן אחר בגלל הסוגריים.' },

  { set: [1, [2], 3],
    task: 'הסבב הקשה: בתוך <span class="m">A</span> יש קופסה קטנה. היא איבר אחד, כמו כל דבר אחר שבתוך A.',
    claims: [
      claim('in', [2], true, 'ספור את הדברים שבתוך A. מהם?', 'ב־A שלושה איברים: 1, הקבוצה <span class="m">{2}</span> ו־3.'),
      claim('in', 2, false, 'האם 2 נמצא ישר בתוך A, או בתוך קופסה שבתוך A?', '2 נמצא בתוך <span class="m">{2}</span>. האיבר של A הוא הקופסה <span class="m">{2}</span>, לא המספר 2.'),
      claim('sub', [1, 3], true, 'האם 1 ו־3 הם איברים של A?', '1 ו־3 איברים של A.'),
      claim('sub', [2], false, 'כדי ש־<span class="m">{2}</span> תהיה תת־קבוצה, המספר 2 צריך להיות איבר של A.', '2 אינו איבר של A, ולכן <span class="m">{2}</span> אינה תת־קבוצה שלה (היא איבר שלה).'),
      claim('sub', [[2]], true, 'בקבוצה הזאת יש איבר אחד: הקופסה <span class="m">{2}</span>. האם היא איבר של A?', 'האיבר היחיד, <span class="m">{2}</span>, הוא איבר של A.'),
      claim('sub', [], true, 'יש ב־<span class="m">∅</span> איזשהו איבר שלא נמצא ב־A?', 'בקבוצה הריקה אין אף איבר, ולכן אין בה שום דבר שלא נמצא ב־A. היא תת־קבוצה של כל קבוצה.')
    ],
    reveal: '<span class="big">זה היה קשה, וסיימת</span>קבוצה יכולה להיות איבר בתוך קבוצה אחרת, כמו קלמר בתוך תיק.' }
];
const showSet = x => !Array.isArray(x) ? String(x) : x.length ? '{' + x.map(showSet).join(', ') + '}' : '∅';
function claimText(round, c){
  const left = '<span class="m">' + showSet(c.left) + '</span>';
  if (round.words) return c.rel === 'in' ? left + ' הוא איבר בקבוצה <span class="m">A</span>' : left + ' היא תת־קבוצה של <span class="m">A</span>';
  return '<span class="m">' + showSet(c.left) + (c.rel === 'in' ? ' ∈ ' : ' ⊆ ') + 'A</span>';
}

/* ---------- game 4: Venn detective ---------- */
// a = only the first group, both, b = only the second, none
const G4 = [
  { A: 'כדורגל', B: 'כדורסל', keys: ['a', 'both', 'b', 'none'], ans: { a: 6, both: 3, b: 4, none: 2 },
    story: '6 ילדים אוהבים <b>רק</b> כדורגל, 4 אוהבים <b>רק</b> כדורסל, 3 אוהבים את שניהם, ו־2 לא אוהבים אף אחד. מלא את המספרים.',
    hint: 'קרא שוב משפט משפט, ושים כל מספר באזור שלו. "רק" פירושו מחוץ לעיגול השני.',
    explain: 'רק כדורגל 6, שניהם 3 (באמצע), רק כדורסל 4, ואף אחד 2 (מחוץ לעיגולים).' },
  { A: 'כדורגל', B: 'כדורסל', keys: ['a', 'both', 'b'], ans: { a: 7, both: 3, b: 5 },
    story: '10 ילדים אוהבים כדורגל, 8 אוהבים כדורסל, ו־3 אוהבים את שניהם. כל ילד אוהב לפחות אחד.',
    hint: 'ה־10 שאוהבים כדורגל הם <b>כל</b> העיגול, גם מי שאוהב את שניהם. התחל מהאמצע.',
    explain: 'באמצע 3. רק כדורגל: <span class="m">10 − 3 = 7</span>. רק כדורסל: <span class="m">8 − 3 = 5</span>.' },
  { A: 'נגינה', B: 'ציור', keys: ['a', 'both', 'b', 'none'], ans: { a: 9, both: 5, b: 7, none: 4 },
    story: 'בכיתה 25 תלמידים. 14 לומדים נגינה, 12 בחוג ציור, ו־5 עושים את שניהם.',
    hint: 'התחל מהאמצע, אחר כך השלם כל עיגול. בסוף בדוק כמה תלמידים נשארו מחוץ לשניהם.',
    explain: 'באמצע 5. רק נגינה <span class="m">14 − 5 = 9</span>, רק ציור <span class="m">12 − 5 = 7</span>. בעיגולים יחד <span class="m">9 + 5 + 7 = 21</span>, ולכן בחוץ <span class="m">25 − 21 = 4</span>.' },
  { A: 'פיצה', B: 'פסטה', keys: ['a', 'both', 'b'], ans: { a: 8, both: 5, b: 7 },
    story: 'בקבוצה 20 ילדים, וכל אחד אוהב לפחות מאכל אחד. 13 אוהבים פיצה ו־12 אוהבים פסטה. כמה אוהבים את שניהם?',
    hint: '<span class="m">13 + 12</span> יותר ממספר הילדים. את מי ספרנו פעמיים?',
    explain: '<span class="m">13 + 12 = 25</span>, אבל יש רק 20 ילדים. ה־5 המיותרים נספרו פעמיים, והם באמצע. רק פיצה <span class="m">13 − 5 = 8</span>, רק פסטה <span class="m">12 − 5 = 7</span>.' },
  { A: 'כלב', B: 'חתול', keys: ['a', 'both', 'b', 'none'], ans: { a: 11, both: 7, b: 8, none: 4 },
    story: 'בשכבה 30 תלמידים. ל־18 יש כלב, ל־15 יש חתול, ול־4 אין אף אחד מהם.',
    hint: 'כמה תלמידים נמצאים בתוך העיגולים? התחל מזה.',
    explain: 'בתוך העיגולים <span class="m">30 − 4 = 26</span>. שניהם <span class="m">18 + 15 − 26 = 7</span>. רק כלב <span class="m">18 − 7 = 11</span>, רק חתול <span class="m">15 − 7 = 8</span>.' }
];

/* ---------- game 5: subset builder ---------- */
const TOPPINGS = [['ז', 'זיתים', '#4d7c0f'], ['פ', 'פטריות', '#92643a'], ['ת', 'תירס', '#b7860b'], ['ב', 'בצל', '#8b3f8f']];
const G5 = [
  { type: 'build', n: 2, task: 'בפיצרייה יש 2 תוספות. בנה את <b>כל</b> הפיצות השונות שאפשר להזמין. כל פיצה היא תת־קבוצה של התוספות.' },
  { type: 'build', n: 3, task: 'הגיעה תוספת שלישית. בנה שוב את כל הפיצות האפשריות.' },
  { type: 'quiz', quiz: { q: 'עם 2 תוספות היו 4 פיצות, ועם 3 תוספות היו 8. כמה יהיו עם 4 תוספות? נחש לפני שאתה בונה.',
      options: ['10', '12', '16', '32'], correct: 2,
      hint: 'קח את 8 הפיצות שכבר בנית. מה אפשר לעשות עם כל אחת כשמגיע בצל?',
      explain: 'כל אחת מ־8 הפיצות מופיעה עכשיו פעמיים: בלי בצל ועם בצל. <span class="m">8 · 2 = 16</span>.',
      reveal: '<span class="big">יפה</span>עכשיו בנה את כולן ובדוק שזה נכון.' } },
  { type: 'build', n: 4, task: 'ארבע תוספות. לפי הניחוש שלך צריכות להיות 16 פיצות. טיפ: עבוד לפי הסדר, בלי תוספות, אחר כך עם אחת, עם שתיים...' }
];

/* ---------- game 6: Hilbert's hotel ---------- */
const rule = (text, hint) => ({ text, hint });
const G6 = [
  { newcomers: 1, task: 'במלון יש <b>אינסוף</b> חדרים, ממוספרים 1, 2, 3 ועד בלי סוף, וכולם תפוסים. מגיע אורח חדש. איך מפנים לו חדר?',
    rules: [
      rule('שולחים אותו לחדר האחרון', 'מה המספר של החדר האחרון? תמיד יש אחרי כל מספר עוד אחד.'),
      rule('כל אורח עובר לחדר עם המספר הבא', ''),
      rule('מוציאים מהמלון את האורח מחדר 1', 'כך נשאר אדם בלי חדר. כל מי שהיה במלון צריך להישאר בו.'),
      rule('שני אורחים יחלקו חדר', 'בכלל של המלון: כל אורח בחדר משלו.') ],
    correct: 1, move: n => n + 1,
    explain: 'כל אורח עובר חדר אחד קדימה. לכולם יש לאן לעבור, כי אין חדר אחרון, וחדר 1 מתפנה.',
    after: [{ q: 'לאיזה חדר עבר האורח שהיה בחדר 8?', options: ['7', '8', '9', '16'], correct: 2,
      hint: 'הוא עבר לחדר עם המספר הבא.', explain: 'המספר שאחרי 8 הוא 9.' }],
    reveal: '<span class="big">פינית חדר במלון מלא</span>אם נקרא למספר החדר <span class="m">n</span>, החוק שלך הוא <span class="m">n → n + 1</span>.' },
  { newcomers: 3, task: 'הפעם מגיעים <b>שלושה</b> אורחים חדשים. איזה חוק יפנה להם שלושה חדרים?',
    rules: [
      rule('<span class="m">n → n + 1</span>', 'החוק הזה מפנה רק חדר אחד, וצריך שלושה.'),
      rule('<span class="m">n → n − 3</span>', 'לאן יעבור האורח מחדר 2? אין חדר שמספרו קטן מ־1.'),
      rule('<span class="m">n → n + 3</span>', ''),
      rule('שולחים את החדשים לחדרים 100, 101, 102', 'החדרים האלה תפוסים. כל חדר במלון תפוס.') ],
    correct: 2, move: n => n + 3,
    explain: 'כל אורח עובר שלושה חדרים קדימה, וחדרים 1, 2, 3 מתפנים.',
    after: [{ q: 'לאיזה חדר עבר האורח שהיה בחדר 8?', options: ['5', '11', '24', '38'], correct: 1,
      hint: 'הצב 8 במקום <span class="m">n</span> בחוק.', explain: '<span class="m">8 + 3 = 11</span>.' }],
    reveal: '<span class="big">נכון</span>לכל מספר של אורחים, <span class="m">k</span>, מספיק החוק <span class="m">n → n + k</span>.' },
  { newcomers: Infinity, task: 'עכשיו מגיע אוטובוס עם <b>אינסוף</b> אורחים, ממוספרים 1, 2, 3 וכן הלאה. איך מפנים אינסוף חדרים?',
    rules: [
      rule('<span class="m">n → n + 1000</span>', 'זה מפנה 1000 חדרים. באוטובוס יש יותר.'),
      rule('כל אורח זז אינסוף חדרים קדימה', '"אינסוף" הוא לא מספר של חדר. כל אורח צריך לדעת לאיזה חדר בדיוק ללכת.'),
      rule('כל אורח זז חדר אחד, שוב ושוב בלי סוף', 'כך האורחים אף פעם לא מפסיקים לזוז. כל אחד צריך לעבור פעם אחת ולהישאר.'),
      rule('<span class="m">n → 2 · n</span>', '') ],
    correct: 3, move: n => 2 * n,
    explain: 'כל אורח עובר לחדר שמספרו כפול. כולם נמצאים עכשיו בחדרים הזוגיים, וכל החדרים האי־זוגיים, שהם אינסוף, פנויים.',
    after: [
      { q: 'לאיזה חדר עבר האורח שהיה בחדר 7?', options: ['8', '9', '14', '17'], correct: 2,
        hint: 'כפול את מספר החדר ב־2.', explain: '<span class="m">2 · 7 = 14</span>.' },
      { q: 'האורח מספר 4 מהאוטובוס מקבל את החדר הפנוי הרביעי. איזה חדר זה?', options: ['4', '7', '8', '9'], correct: 1,
        hint: 'כתוב את החדרים הפנויים לפי הסדר: הראשון, השני...', explain: 'החדרים הפנויים: 1, 3, 5, 7. הרביעי הוא 7.' } ],
    reveal: '<span class="big">פינית אינסוף חדרים</span>המספרים הזוגיים הם רק חלק מהמספרים, ובכל זאת יש בהם מקום לכל האורחים שהיו במלון.' }
];
