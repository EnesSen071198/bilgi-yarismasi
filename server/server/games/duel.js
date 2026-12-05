/**
 * Düello (1v1) ve Solo Test modu: herkes aynı soruyu aynı anda görür,
 * hızlı ve doğru cevap daha çok puan getirir. players.length === 1 ise solo.
 */
const cfg = require('../config');
const BaseGame = require('./base');

class DuelGame extends BaseGame {
  constructor(opts) {
    super(opts);
    this.questions = this.category.generate(cfg.DUEL_QUESTIONS);
    this.scores = this.players.map(() => 0);
    this.correctCount = this.players.map(() => 0);
    this.qi = -1;
  }

  get solo() {
    return this.players.length === 1;
  }

  start() {
    super.start();
    this.later(() => this.ask(0), cfg.START_DELAY_MS);
  }

  ask(qi) {
    const q = this.questions[qi];
    this.qi = qi;
    this.answers = this.players.map(() => null);
    this.askedAt = Date.now();
    this.revealed = false;
    this.emitAll('duel:question', {
      index: qi,
      total: this.questions.length,
      text: q.text,
      image: q.image,
      options: q.options,
      timeMs: cfg.QUESTION_TIME_MS,
    });
    this.players.forEach((p, i) => {
      if (p.bot) this.schedule(p.bot.answerQuestion(q, (opt) => this.answer(i, { index: qi, option: opt }), cfg.QUESTION_TIME_MS));
    });
    this.qTimer = this.later(() => this.reveal(), cfg.QUESTION_TIME_MS + 300);
  }

  handle(i, type, data) {
    if (type === 'answer') this.answer(i, data || {});
  }

  answer(i, { index, option }) {
    if (index !== this.qi || this.revealed || this.answers[i]) return;
    const ms = Date.now() - this.askedAt;
    if (ms > cfg.QUESTION_TIME_MS + 300) return;
    this.answers[i] = { option: Number.isInteger(option) ? option : -1, ms };
    this.players.forEach((_, j) => j !== i && this.emit(j, 'duel:opponentAnswered', { player: i }));
    if (this.answers.every(Boolean)) {
      this.cancel(this.qTimer);
      this.reveal();
    }
  }

  reveal() {
    if (this.revealed) return;
    this.revealed = true;
    const q = this.questions[this.qi];
    const results = this.answers.map((a, i) => {
      const correct = !!a && a.option === q.answerIndex;
      const points = correct
        ? cfg.POINTS_BASE + Math.round((Math.max(0, cfg.QUESTION_TIME_MS - a.ms) / 1000) * cfg.POINTS_PER_SEC)
        : 0;
      this.scores[i] += points;
      if (correct) this.correctCount[i] += 1;
      return { choice: a ? a.option : null, correct, points };
    });
    this.emitAll('duel:reveal', { index: this.qi, answerIndex: q.answerIndex, results, scores: this.scores });
    const last = this.qi >= this.questions.length - 1;
    this.later(() => (last ? this.end() : this.ask(this.qi + 1)), cfg.REVEAL_PAUSE_MS);
  }

  end(forfeiter = null) {
    let winner = null;
    if (this.solo) winner = null;
    else if (forfeiter !== null) winner = 1 - forfeiter;
    else if (this.scores[0] !== this.scores[1]) winner = this.scores[0] > this.scores[1] ? 0 : 1;

    const points = this.scores.map((s, i) => {
      if (this.solo) return Math.round(s * cfg.SOLO_MULTIPLIER);
      if (i === forfeiter) return 0;
      return s + (winner === i ? cfg.WIN_BONUS : 0);
    });
    this.finish({
      scores: this.scores,
      points,
      winner,
      reason: forfeiter !== null ? 'forfeit' : 'finished',
      stats: { correct: this.correctCount, total: this.questions.length },
    });
  }

  forfeit(i) {
    if (this.solo) this.end();
    else this.end(i);
  }
}

module.exports = DuelGame;
