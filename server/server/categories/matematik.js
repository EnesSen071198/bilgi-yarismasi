const { makeQuestion, uniqueQuestions, shuffle } = require('./_util');

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function make() {
  const op = ri(0, 3);
  let a, b, ans, sym;
  if (op === 0) { a = ri(12, 99); b = ri(12, 99); ans = a + b; sym = '+'; }
  else if (op === 1) { a = ri(30, 150); b = ri(11, a - 1); ans = a - b; sym = '−'; }
  else if (op === 2) { a = ri(3, 15); b = ri(3, 12); ans = a * b; sym = '×'; }
  else { b = ri(2, 12); ans = ri(2, 15); a = b * ans; sym = '÷'; }
  const near = new Set();
  for (const d of shuffle([1, -1, 2, -2, 10, -10, 5, -5, 3, -3])) {
    if (near.size === 3) break;
    if (ans + d >= 0) near.add(String(ans + d));
  }
  return makeQuestion({ text: `${a} ${sym} ${b} = ?`, correct: String(ans), distractors: [...near] });
}

module.exports = {
  id: 'matematik',
  name: 'Hızlı Matematik',
  icon: '➗',
  description: 'Dört işlem, ama hızlı.',
  generate(count) {
    return uniqueQuestions(count, make);
  },
};
