/**
 * Bot rakip: eşleşme süresi dolunca devreye girer. Kullanıcıya bot olduğu açıkça gösterilir.
 */
const cfg = require('./config');

const NAMES = ['Kaan', 'Elif', 'Mert', 'Zeynep', 'Can', 'Ece', 'Emre', 'Defne', 'Burak', 'Selin', 'Arda', 'Nehir'];
const rand = (min, max) => min + Math.random() * (max - min);
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function chooseOption(q, accuracy) {
  if (Math.random() < accuracy) return q.answerIndex;
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answerIndex);
  return wrong[Math.floor(Math.random() * wrong.length)];
}

function winningCell(board, mark) {
  for (const line of LINES) {
    const vals = line.map((i) => board[i]);
    if (vals.filter((v) => v === mark).length === 2 && vals.includes(null)) return line[vals.indexOf(null)];
  }
  return null;
}

function createBot(accuracy = cfg.BOT_ACCURACY) {
  return {
    name: `${NAMES[Math.floor(Math.random() * NAMES.length)]} 🤖`,
    isBot: true,
    accuracy,
    /** Düello/XOX sorusu: süre içinde rastgele bir anda cevap verir. */
    answerQuestion(q, answer, timeMs) {
      return { delay: rand(timeMs * 0.15, timeMs * 0.65), run: () => answer(chooseOption(q, this.accuracy)) };
    },
    /** XOX hücre seçimi: kazan > engelle > merkez > köşe > rastgele. */
    pickCell(board, myMark, oppMark, pick) {
      const empty = board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
      let cell = winningCell(board, myMark) ?? winningCell(board, oppMark);
      if (cell === null && board[4] === null) cell = 4;
      if (cell === null) {
        const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
        const pool = corners.length && Math.random() < 0.7 ? corners : empty;
        cell = pool[Math.floor(Math.random() * pool.length)];
      }
      return { delay: rand(800, 2200), run: () => pick(cell) };
    },
  };
}

module.exports = { createBot, LINES };
