'use strict';

/* ============ English: a or an ============ */
// The simple rule only: an before a word that starts with a, e, i, o, u; a before any other letter.
// tiers: 1 familiar words, choose a / an; 2 all words; 3 an adjective before the noun (the FIRST word decides);
// 4 the other way: "an ___" -> which word fits; 5 "an ___ dog" -> which adjective fits; 6 everything mixed

function enFirstLetterMark(w){
  return enText(w[0], enStartsWithVowel(w) ? 'en-mark-vowel' : 'en-mark-cons') + enText(w.slice(1));
}
function enArticleWhy(firstWord){
  return enStartsWithVowel(firstWord)
    ? 'המילה ' + enText(firstWord) + ' מתחילה ב-' + enText(firstWord[0]) + ', אות תנועה (' + enText('a e i o u') + ') ← כותבים ' + enText('an', 'en-word-strong') + '.'
    : 'המילה ' + enText(firstWord) + ' מתחילה ב-' + enText(firstWord[0]) + ', שאינה אות תנועה ← כותבים ' + enText('a', 'en-word-strong') + '.';
}

function enAdjectivesFor(noun, wantVowel){
  return EN_ADJECTIVES.filter(a => enAdjectiveFits(a, noun) && (wantVowel === undefined || enStartsWithVowel(a.w) === wantVowel));
}

// half the questions are "an", half "a"; with an adjective the ADJECTIVE decides, so the noun must have a fitting adjective of that kind
function enArticleChoose(tier, withAdjective){
  const pool = tier === 1 ? EN_ARTICLE_NOUNS.filter(n => n.basic) : EN_ARTICLE_NOUNS;
  const wantVowel = Math.random() < 0.5;
  let noun, adj = null;
  if (withAdjective){
    noun = pickOne(pool.filter(n => enAdjectivesFor(n, wantVowel).length));
    adj = pickOne(enAdjectivesFor(noun, wantVowel));
  } else {
    noun = pickOne(pool.filter(n => enStartsWithVowel(n.w) === wantVowel));
  }
  const first = adj ? adj.w : noun.w;
  const art = enArticle(first);
  const phrase = (adj ? adj.w + ' ' : '') + noun.w;
  return {
    id: 'art-' + phrase,
    prompt: '<div class="en-ask">מה כותבים לפני המילה: ' + enText('a') + ' או ' + enText('an') + '?</div>' +
      '<div class="en-art-line">' + enPic(noun.e, 1, 'en-pic-big') +
        '<span class="en en-art-phrase" dir="ltr" lang="en">' + enBlank(art) + ' ' +
          (adj ? enFirstLetterMark(adj.w) + ' ' + enEsc(noun.w) : enFirstLetterMark(noun.w)) + '</span></div>' +
      '<div class="en-he-gloss">' + (adj ? adj.he + ' · ' : '') + noun.he + '</div>',
    options: ['a', 'an'].map(x => ({ html: enText(x, 'en-opt-article'), correct: x === art, key: x })),
    keepOrder: true,
    explain: enText(art + ' ' + phrase, 'en-word-strong') + ' ' + noun.e + ' — ' + enArticleWhy(first) +
      (adj ? ' <b>שימו לב:</b> מה שקובע הוא המילה <b>הראשונה</b> אחרי ' + enText(art) + '.' : ''),
    say: art + ' ' + phrase,
    optionsClass: 'en-options-articles'
  };
}

// "an ___": three words, exactly one of them fits the given article
function enArticleReverseNoun(tier){
  const art = Math.random() < 0.5 ? 'an' : 'a';
  const fits = EN_ARTICLE_NOUNS.filter(n => enArticle(n.w) === art), misfits = EN_ARTICLE_NOUNS.filter(n => enArticle(n.w) !== art);
  const answer = pickOne(fits);
  const wrong = enSample(misfits, 2);
  return {
    id: 'artr-' + answer.w,
    prompt: '<div class="en-ask">איזו מילה מתאימה?</div>' +
      '<div class="en-art-line"><span class="en en-art-phrase" dir="ltr" lang="en">' + enEsc(art) + ' ' + enBlank(answer.w, 'en-blank-word') + '</span></div>',
    options: [answer].concat(wrong).map(n => ({ html: n.e + ' ' + enText(n.w, 'en-opt-word'), correct: n === answer, key: n.w })),
    explain: enText(art + ' ' + answer.w, 'en-word-strong') + ' ' + answer.e + ' — ' + enArticleWhy(answer.w),
    say: art + ' ' + answer.w,
    optionsClass: 'en-options-words'
  };
}

// "an ___ dog": three adjectives, exactly one fits
function enArticleReverseAdjective(tier){
  const noun = pickOne(EN_ARTICLE_NOUNS.filter(n => n.kind === 'animal'));
  const art = Math.random() < 0.5 ? 'an' : 'a';
  const answer = pickOne(enAdjectivesFor(noun, art === 'an'));
  const wrong = enSample(enAdjectivesFor(noun, art !== 'an'), 2);
  return {
    id: 'arta-' + answer.w + '-' + noun.w,
    prompt: '<div class="en-ask">איזו מילה מתאימה?</div>' +
      '<div class="en-art-line">' + enPic(noun.e, 1, 'en-pic-big') +
        '<span class="en en-art-phrase" dir="ltr" lang="en">' + enEsc(art) + ' ' + enBlank(answer.w, 'en-blank-word') + ' ' + enEsc(noun.w) + '</span></div>',
    options: [answer].concat(wrong).map(a => ({ html: enText(a.w, 'en-opt-word') + ' <span class="en-opt-gloss">' + a.he + '</span>', correct: a === answer, key: a.w })),
    explain: enText(art + ' ' + answer.w + ' ' + noun.w, 'en-word-strong') + ' — ' + enArticleWhy(answer.w),
    say: art + ' ' + answer.w + ' ' + noun.w,
    optionsClass: 'en-options-words'
  };
}

function enArticleQuestion(tier){
  if (tier <= 2) return enArticleChoose(tier, false);
  if (tier === 3) return enArticleChoose(tier, Math.random() < 0.7);
  if (tier === 4) return Math.random() < 0.6 ? enArticleReverseNoun(tier) : enArticleChoose(tier, true);
  if (tier === 5) return Math.random() < 0.6 ? enArticleReverseAdjective(tier) : enArticleReverseNoun(tier);
  return pickOne([() => enArticleChoose(tier, false), () => enArticleChoose(tier, true), () => enArticleReverseNoun(tier), () => enArticleReverseAdjective(tier)])();
}

registerEnGame({
  key: 'articles', group: 'articles', icon: '🅰️', title: enText('a') + ' או ' + enText('an'), subtitle: 'מה כותבים לפני המילה', maxTier: 6,
  rule: tier => 'לפני מילה שמתחילה באות תנועה — ' + enText('a e i o u', 'en-mark-vowel') + ' — כותבים ' + enText('an', 'en-word-strong') +
    ' (' + enText('an apple') + ' 🍎). לפני כל אות אחרת כותבים ' + enText('a', 'en-word-strong') + ' (' + enText('a dog') + ' 🐶).' +
    (tier >= 3 ? ' <b>מה שקובע הוא המילה שבאה מיד אחרי</b> ' + enText('a / an') + ': ' + enText('an old dog') + ', ' + enText('a big apple') + '.' : ''),
  makeQuestion: enArticleQuestion
});
