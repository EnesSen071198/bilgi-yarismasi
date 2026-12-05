// Ortak yardımcılar: karıştırma, rastgele seçim ve soru oluşturma.
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr, n) {
  return shuffle(arr).slice(0, n);
}

/**
 * Soru nesnesi oluşturur. Seçenekler { text, img? } şeklindedir.
 * correct ve distractors string veya {text,img} olabilir.
 */
function makeQuestion({ text, image = null, correct, distractors }) {
  const norm = (o) => (typeof o === 'string' ? { text: o } : o);
  const options = shuffle([norm(correct), ...distractors.slice(0, 3).map(norm)]);
  const answerIndex = options.findIndex((o) => o.text === norm(correct).text);
  return { text, image, options, answerIndex };
}

/** Havuzdan, doğru cevaptan farklı n adet yanlış seçenek seçer. */
function distractorsFrom(pool, correct, n = 3, key = (x) => x) {
  return pick(pool.filter((x) => key(x) !== key(correct)), n);
}

/** Aynı soru tekrarını önlemek için üreticiyi benzersiz soru metnine göre çağırır. */
function uniqueQuestions(count, generator, maxTries = 200) {
  const seen = new Set();
  const out = [];
  let tries = 0;
  while (out.length < count && tries++ < maxTries) {
    const q = generator();
    const key = q.text + '|' + (q.image || '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

module.exports = { shuffle, pick, makeQuestion, distractorsFrom, uniqueQuestions };
