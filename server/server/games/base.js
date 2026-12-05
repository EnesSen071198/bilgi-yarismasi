/** Tüm oyun modlarının ortak iskeleti. */
class BaseGame {
  /**
   * @param {object} o
   * @param {string} o.id
   * @param {string} o.mode
   * @param {object} o.category  kategori modülü
   * @param {Array<{userId?:string,name:string,isBot:boolean,socket?:object,bot?:object}>} o.players
   * @param {(game, result) => void} o.onEnd
   */
  constructor({ id, mode, category, players, onEnd }) {
    Object.assign(this, { id, mode, category, players, onEnd });
    this.finished = false;
    this.timers = new Set();
  }

  emit(i, evt, data) {
    const p = this.players[i];
    if (p.socket) p.socket.emit(evt, data);
  }

  emitAll(evt, data) {
    this.players.forEach((_, i) => this.emit(i, evt, typeof data === 'function' ? data(i) : data));
  }

  later(fn, ms) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (!this.finished) fn();
    }, ms);
    this.timers.add(t);
    return t;
  }

  cancel(t) {
    clearTimeout(t);
    this.timers.delete(t);
  }

  /** Bot eylemi ({delay, run}) zamanlar. */
  schedule(action) {
    if (action) this.later(action.run, action.delay);
  }

  info(i) {
    return {
      matchId: this.id,
      mode: this.mode,
      category: { id: this.category.id, name: this.category.name, icon: this.category.icon },
      players: this.players.map((p) => ({ name: p.name, isBot: p.isBot })),
      you: i,
    };
  }

  start() {
    this.emitAll('match:start', (i) => this.info(i));
  }

  /** @param {{scores:number[], points:number[], winner:number|null, reason?:string}} result */
  finish(result) {
    if (this.finished) return;
    this.finished = true;
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    this.onEnd(this, result);
  }

  handle(_i, _type, _data) {}
  forfeit(_i) {}
}

module.exports = BaseGame;
