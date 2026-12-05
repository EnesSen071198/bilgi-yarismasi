/**
 * Soru-cevaplı XOX: sırası gelen oyuncu bir kare seçer, soruyu doğru bilirse kare onun olur.
 * Yanlış/süre aşımı -> kare boş kalır, sıra rakibe geçer.
 */
const cfg = require('../config');
const BaseGame = require('./base');
const { LINES } = require('../bot');

const MARKS = ['X', 'O'];

class XoxGame extends BaseGame {
  constructor(opts) {
    super(opts);
    this.board = Array(9).fill(null);
    this.turn = 0;
    this.turnNumber = 0;
    this.claimed = [0, 0];
    this.questions = [];
    this.phase = 'starting';
  }

  nextQuestion() {
    if (!this.questions.length) this.questions = this.category.generate(20);
    return this.questions.shift();
  }

  info(i) {
    return { ...super.info(i), marks: MARKS };
  }

  start() {
    super.start();
    this.later(() => this.startTurn(), cfg.START_DELAY_MS);
  }

  state(extra = {}) {
    return { board: this.board, turn: this.turn, phase: this.phase, turnNumber: this.turnNumber, claimed: this.claimed, ...extra };
  }

  startTurn() {
    if (this.turnNumber >= cfg.XOX_MAX_TURNS) return this.endByCount();
    this.phase = 'pick';
    this.cell = null;
    this.emitAll('xox:state', this.state({ timeMs: cfg.XOX_PICK_TIME_MS }));
    const p = this.players[this.turn];
    if (p.bot) {
      this.schedule(p.bot.pickCell(this.board, MARKS[this.turn], MARKS[1 - this.turn], (cell) => this.pick(this.turn, { cell })));
    }
    this.phaseTimer = this.later(() => {
      this.emitAll('xox:result', { player: this.turn, timeout: true, phase: 'pick', board: this.board });
      this.nextTurn();
    }, cfg.XOX_PICK_TIME_MS + 300);
  }

  handle(i, type, data = {}) {
    if (type === 'pick') this.pick(i, data);
    else if (type === 'answer') this.answer(i, data.option);
  }

  pick(i, { cell }) {
    if (this.phase !== 'pick' || i !== this.turn) return;
    if (!Number.isInteger(cell) || cell < 0 || cell > 8 || this.board[cell] !== null) return;
    this.cancel(this.phaseTimer);
    this.phase = 'question';
    this.cell = cell;
    this.q = this.nextQuestion();
    this.emitAll('xox:question', {
      player: i,
      cell,
      text: this.q.text,
      image: this.q.image,
      options: this.q.options,
      timeMs: cfg.XOX_QUESTION_TIME_MS,
    });
    const p = this.players[i];
    if (p.bot) this.schedule(p.bot.answerQuestion(this.q, (opt) => this.answer(i, opt), cfg.XOX_QUESTION_TIME_MS));
    this.phaseTimer = this.later(() => this.resolve(null), cfg.XOX_QUESTION_TIME_MS + 300);
  }

  answer(i, option) {
    if (this.phase !== 'question' || i !== this.turn) return;
    this.cancel(this.phaseTimer);
    this.resolve(Number.isInteger(option) ? option : -1);
  }

  resolve(option) {
    this.phase = 'result';
    const correct = option === this.q.answerIndex;
    if (correct) {
      this.board[this.cell] = MARKS[this.turn];
      this.claimed[this.turn] += 1;
    }
    this.emitAll('xox:result', {
      player: this.turn,
      cell: this.cell,
      correct,
      chosen: option,
      answerIndex: this.q.answerIndex,
      timeout: option === null,
      board: this.board,
    });
    const winLine = LINES.find((l) => l.every((c) => this.board[c] === MARKS[this.turn]));
    if (winLine) return this.later(() => this.end(this.turn, winLine), cfg.XOX_TURN_PAUSE_MS);
    if (this.board.every(Boolean)) return this.later(() => this.endByCount(), cfg.XOX_TURN_PAUSE_MS);
    this.nextTurn();
  }

  nextTurn() {
    this.turn = 1 - this.turn;
    this.turnNumber += 1;
    this.later(() => this.startTurn(), cfg.XOX_TURN_PAUSE_MS);
  }

  endByCount() {
    const [a, b] = this.claimed;
    this.end(a === b ? null : a > b ? 0 : 1);
  }

  end(winner, winLine = null, forfeiter = null) {
    const points = [0, 1].map((i) => {
      if (i === forfeiter) return 0;
      let p = this.claimed[i] * cfg.XOX_CELL_POINTS;
      if (winner === i) p += cfg.XOX_WIN_POINTS;
      if (winner === null) p += cfg.XOX_DRAW_POINTS;
      return p;
    });
    this.finish({
      scores: this.claimed,
      points,
      winner,
      winLine,
      board: this.board,
      reason: forfeiter !== null ? 'forfeit' : 'finished',
    });
  }

  forfeit(i) {
    this.end(1 - i, null, i);
  }
}

module.exports = XoxGame;
