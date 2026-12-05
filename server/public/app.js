/* Bilgi Yarışması istemcisi (framework'süz). */
(() => {
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const MODE_DESC = {
    duel: 'Aynı soruları aynı anda cevaplayın. Hızlı ve doğru olan kazanır. Rakip yoksa bot ile oynarsın.',
    xox: 'Kare seç, soruyu bil, kareyi kap. Üçünü yan yana dizen kazanır.',
    solo: 'Tek başına 7 soru. Puanın sıralamaya yarı ağırlıkla eklenir.',
  };

  const state = {
    token: localStorage.getItem('qa_token'),
    me: null,
    meta: null,
    mode: 'duel',
    lastPlay: null,
    match: null,
    socket: null,
    timerAnim: null,
  };

  // ---------- yardımcılar ----------
  function show(name) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${name}`));
    if (name === 'lobby') loadLeaderboard();
  }

  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.add('hidden'), 3000);
  }

  async function api(path, body) {
    const res = await fetch(path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Hata'), { status: res.status });
    return data;
  }

  function runTimer(barSel, ms) {
    const bar = $(barSel);
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(1)';
    bar.style.background = 'var(--primary)';
    void bar.offsetWidth;
    bar.style.transition = `transform ${ms}ms linear`;
    bar.style.transform = 'scaleX(0)';
    clearTimeout(state.timerAnim);
    state.timerAnim = setTimeout(() => (bar.style.background = 'var(--bad)'), ms * 0.7);
  }
  function stopTimer(barSel) {
    const bar = $(barSel);
    const cur = getComputedStyle(bar).transform;
    bar.style.transition = 'none';
    bar.style.transform = cur;
    clearTimeout(state.timerAnim);
  }

  const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  // ---------- profil & canlar ----------
  let livesBase = null;
  function setMe(me) {
    state.me = me;
    livesBase = { ...me.lives, at: Date.now() };
    $('#me-name').textContent = me.name;
    $('#me-score').textContent = me.score;
    $('#me-rank').textContent = me.rank ? `${me.rank}. sıra` : 'sıralamada yok';
    renderLives();
  }

  function renderLives() {
    if (!livesBase) return;
    let { lives, max, nextLifeInMs } = livesBase;
    if (nextLifeInMs != null) {
      const left = nextLifeInMs - (Date.now() - livesBase.at);
      if (left <= 0) return refreshMe();
      $('#lives-timer').textContent = `Sonraki can: ${fmt(left)}`;
    } else {
      $('#lives-timer').textContent = 'Canlar dolu';
    }
    $('#lives').textContent = '❤️'.repeat(lives) + '🤍'.repeat(Math.max(0, max - lives));
    $('#btn-ad').disabled = lives >= max || state.me.adsLeft <= 0;
  }
  setInterval(renderLives, 1000);

  let refreshing = false;
  async function refreshMe() {
    if (refreshing) return;
    refreshing = true;
    try {
      setMe((await api('/api/me')).me);
    } finally {
      refreshing = false;
    }
  }

  async function watchAd() {
    try {
      const s = await api('/api/ads/start', {});
      const watched = await window.Ads.showRewardedAd(s.minWatchMs);
      if (!watched) return toast('Reklam tamamlanmadı, can verilmedi.');
      const r = await api('/api/ads/complete', { sessionId: s.sessionId });
      setMe(r.me);
      toast(`+1 ❤️ kazandın! (Bugün ${r.adsLeft} reklam hakkın kaldı)`);
    } catch (e) {
      toast(e.message);
    }
  }

  // ---------- lobi ----------
  function renderLobby() {
    const tabs = $('#mode-tabs');
    tabs.innerHTML = '';
    for (const m of state.meta.modes) {
      const b = el('button', m.id === state.mode ? 'on' : '', m.name);
      b.onclick = () => { state.mode = m.id; renderLobby(); };
      tabs.append(b);
    }
    $('#mode-desc').textContent = MODE_DESC[state.mode] || '';
    const grid = $('#categories');
    grid.innerHTML = '';
    for (const c of state.meta.categories) {
      const card = el('button', 'cat');
      card.append(el('div', 'ic', c.icon), el('div', 'nm', c.name), el('div', 'ds', c.description));
      card.onclick = () => play(state.mode, c.id);
      grid.append(card);
    }
  }

  async function loadLeaderboard() {
    try {
      const { top } = await api('/api/leaderboard');
      const ol = $('#leaderboard');
      ol.innerHTML = '';
      if (!top.length) ol.append(el('li', 'muted', 'Henüz kimse oynamadı. İlk sen ol!'));
      for (const r of top) {
        const li = el('li', state.me && r.id === state.me.id ? 'me' : '');
        li.append(el('span', '', `${r.rank}. ${r.name}`), el('b', '', `${r.score} puan`));
        ol.append(li);
      }
    } catch {}
  }

  // ---------- eşleşme ----------
  let queueIv;
  function play(mode, category) {
    if (state.me.lives.lives <= 0) {
      toast('Canın kalmadı. Reklam izleyerek can kazanabilirsin.');
      return;
    }
    state.lastPlay = { mode, category };
    state.socket.emit('queue:join', { mode, category });
  }

  function onQueueWaiting({ mode, category, timeoutMs }) {
    const cat = state.meta.categories.find((c) => c.id === category);
    const m = state.meta.modes.find((x) => x.id === mode);
    $('#queue-info').textContent = `${m.name} · ${cat.icon} ${cat.name}`;
    let left = Math.ceil(timeoutMs / 1000);
    $('#queue-countdown').textContent = left;
    clearInterval(queueIv);
    queueIv = setInterval(() => ($('#queue-countdown').textContent = Math.max(0, --left)), 1000);
    show('queue');
  }

  // ---------- oyun ortak ----------
  function renderScoreboard(sel, scores, turn = null) {
    const m = state.match;
    const box = $(sel);
    box.innerHTML = '';
    m.players.forEach((p, i) => {
      const d = el('div', `player${i === 1 ? ' right' : ''}${turn === i ? ' turn' : ''}`);
      const mark = m.marks ? `${m.marks[i]} · ` : '';
      d.append(el('div', 'pn', `${mark}${p.name}${i === m.you ? ' (sen)' : ''}`), el('div', 'ps', scores[i] ?? 0));
      if (m.answered?.[i]) d.append(el('div', 'tick', '✓ cevapladı'));
      box.append(d);
    });
  }

  function renderOptions(sel, options, onPick) {
    const box = $(sel);
    box.innerHTML = '';
    box.classList.toggle('imgs', options.some((o) => o.img));
    options.forEach((o, i) => {
      const b = el('button', 'opt');
      if (o.img) {
        const img = el('img');
        img.src = o.img;
        img.alt = o.text || `Seçenek ${i + 1}`;
        b.append(img);
      }
      if (o.text) b.append(document.createTextNode(o.text));
      b.onclick = () => onPick(i, b);
      box.append(b);
    });
  }

  function setQuestion(prefix, q) {
    const img = $(`#${prefix}-image`);
    if (q.image) img.src = q.image; else img.removeAttribute('src');
    $(`#${prefix}-text`).textContent = q.text;
  }

  // ---------- düello / solo ----------
  function onMatchStart(info) {
    clearInterval(queueIv);
    state.match = { ...info, scores: info.players.map(() => 0), answered: {} };
    if (info.mode === 'xox') {
      renderXoxBoard(Array(9).fill(null), null);
      renderScoreboard('#xox-scoreboard', [0, 0]);
      $('#xox-status').textContent = `${info.category.icon} ${info.category.name} · Hazırlan!`;
      $('#xox-question').classList.add('hidden');
      show('xox');
    } else {
      renderScoreboard('#duel-scoreboard', state.match.scores);
      $('#duel-counter').textContent = `${info.category.icon} ${info.category.name}`;
      $('#duel-text').textContent = info.players.some((p) => p.isBot) && info.mode !== 'solo'
        ? 'Rakip bulunamadı, bot ile eşleştin. Hazırlan!'
        : 'Hazırlan!';
      $('#duel-image').removeAttribute('src');
      $('#duel-options').innerHTML = '';
      show('duel');
    }
  }

  function onDuelQuestion(q) {
    const m = state.match;
    m.qIndex = q.index;
    m.answered = {};
    m.myChoice = null;
    $('#duel-counter').textContent = `${m.category.icon} Soru ${q.index + 1}/${q.total}`;
    setQuestion('duel', q);
    renderScoreboard('#duel-scoreboard', m.scores);
    renderOptions('#duel-options', q.options, (i, btn) => {
      if (m.myChoice != null) return;
      m.myChoice = i;
      m.answered[m.you] = true;
      btn.classList.add('chosen');
      $('#duel-options').querySelectorAll('.opt').forEach((b) => (b.disabled = true));
      state.socket.emit('game:action', { type: 'answer', index: q.index, option: i });
      renderScoreboard('#duel-scoreboard', m.scores);
    });
    runTimer('#duel-timer', q.timeMs);
  }

  function onDuelOpponentAnswered({ player }) {
    state.match.answered[player] = true;
    renderScoreboard('#duel-scoreboard', state.match.scores);
  }

  function onDuelReveal(r) {
    const m = state.match;
    stopTimer('#duel-timer');
    m.scores = r.scores;
    m.answered = {};
    const btns = $('#duel-options').querySelectorAll('.opt');
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === r.answerIndex) b.classList.add('correct');
      else if (i === r.results[m.you].choice) b.classList.add('wrong');
    });
    r.results.forEach((res, i) => {
      if (i !== m.you && res.choice != null && btns[res.choice]) {
        const badge = el('span', 'badge', 'rakip');
        btns[res.choice].append(badge);
      }
    });
    const mine = r.results[m.you];
    toast(mine.correct ? `Doğru! +${mine.points}` : mine.choice == null ? 'Süre doldu' : 'Yanlış');
    renderScoreboard('#duel-scoreboard', m.scores);
  }

  // ---------- XOX ----------
  function renderXoxBoard(board, pending, winLine = null) {
    const m = state.match;
    const box = $('#xox-board');
    box.innerHTML = '';
    const myPick = m.xoxPhase === 'pick' && m.turn === m.you;
    board.forEach((v, i) => {
      const c = el('button', `cell ${v || ''}${i === pending ? ' pending' : ''}${winLine?.includes(i) ? ' win' : ''}`, v || '');
      c.disabled = !myPick || !!v;
      c.onclick = () => {
        state.socket.emit('game:action', { type: 'pick', cell: i });
        m.xoxPhase = 'waiting';
        renderXoxBoard(board, i);
      };
      box.append(c);
    });
  }

  function onXoxState(s) {
    const m = state.match;
    Object.assign(m, { board: s.board, turn: s.turn, xoxPhase: s.phase, claimed: s.claimed });
    $('#xox-question').classList.add('hidden');
    renderScoreboard('#xox-scoreboard', s.claimed, s.turn);
    $('#xox-status').textContent = s.turn === m.you
      ? 'Senin sıran: bir kare seç'
      : `${m.players[s.turn].name} kare seçiyor…`;
    renderXoxBoard(s.board, null);
    runTimer('#xox-timer', s.timeMs);
  }

  function onXoxQuestion(q) {
    const m = state.match;
    m.xoxPhase = 'question';
    m.xoxAnswered = false;
    renderXoxBoard(m.board, q.cell);
    const mine = q.player === m.you;
    $('#xox-status').textContent = mine ? 'Bil ve kareyi kap!' : `${m.players[q.player].name} cevaplıyor…`;
    $('#xox-question').classList.remove('hidden');
    setQuestion('xox', q);
    renderOptions('#xox-options', q.options, (i, btn) => {
      if (!mine || m.xoxAnswered) return;
      m.xoxAnswered = true;
      btn.classList.add('chosen');
      state.socket.emit('game:action', { type: 'answer', option: i });
    });
    if (!mine) $('#xox-options').querySelectorAll('.opt').forEach((b) => (b.disabled = true));
    runTimer('#xox-timer', q.timeMs);
  }

  function onXoxResult(r) {
    const m = state.match;
    stopTimer('#xox-timer');
    m.board = r.board;
    m.xoxPhase = 'result';
    renderXoxBoard(r.board, null);
    if (r.phase === 'pick') {
      $('#xox-status').textContent = r.player === m.you ? 'Süre doldu, sıra rakipte.' : 'Rakip süreyi kaçırdı, sıra sende.';
      return;
    }
    const btns = $('#xox-options').querySelectorAll('.opt');
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === r.answerIndex) b.classList.add('correct');
      else if (i === r.chosen) b.classList.add('wrong');
    });
    const who = r.player === m.you ? 'Sen' : m.players[r.player].name;
    $('#xox-status').textContent = r.correct ? `✅ ${who} kareyi kaptı!` : `❌ ${who} bilemedi, kare boş kaldı.`;
  }

  // ---------- sonuç ----------
  function onMatchEnd(r) {
    const m = state.match;
    if (m?.mode === 'xox' && r.winLine) renderXoxBoard(m.board, null, r.winLine);
    setMe(r.me);
    const titles = { win: ['🏆', 'Kazandın!'], lose: ['😔', 'Kaybettin'], draw: ['🤝', 'Berabere'], done: ['🎯', 'Test bitti'] };
    const [emoji, title] = titles[r.outcome];
    $('#result-emoji').textContent = emoji;
    $('#result-title').textContent = title;
    let detail = m?.mode === 'xox' ? `Kare: ${r.scores.join(' - ')}` : `Skor: ${r.scores.join(' - ')}`;
    if (r.stats) detail = `${r.stats.correct[m.you]}/${r.stats.total} doğru · ` + detail;
    if (r.reason === 'forfeit') detail += r.outcome === 'win' ? ' · Rakip oyundan ayrıldı' : ' · Oyundan ayrıldın';
    $('#result-detail').textContent = detail;
    $('#result-points').textContent = `+${r.pointsEarned} puan`;
    state.match = null;
    setTimeout(() => show('result'), m?.mode === 'xox' ? 1200 : 0);
  }

  // ---------- bağlantı ----------
  function connect() {
    const s = io({ auth: { token: state.token } });
    state.socket = s;
    s.on('connect_error', (e) => {
      if (e.message === 'unauthorized') logout();
    });
    s.on('me:update', setMe);
    s.on('app:error', (e) => {
      toast(e.message);
      if ($('#screen-queue').classList.contains('active')) show('lobby');
    });
    s.on('queue:waiting', onQueueWaiting);
    s.on('queue:left', () => { clearInterval(queueIv); show('lobby'); });
    s.on('match:start', onMatchStart);
    s.on('duel:question', onDuelQuestion);
    s.on('duel:opponentAnswered', onDuelOpponentAnswered);
    s.on('duel:reveal', onDuelReveal);
    s.on('xox:state', onXoxState);
    s.on('xox:question', onXoxQuestion);
    s.on('xox:result', onXoxResult);
    s.on('match:end', onMatchEnd);
    s.on('disconnect', () => {
      if (state.match) { toast('Bağlantı koptu.'); state.match = null; show('lobby'); }
    });
  }

  function logout() {
    localStorage.removeItem('qa_token');
    state.token = null;
    state.socket?.disconnect();
    show('login');
  }

  async function enter() {
    state.meta = await api('/api/meta');
    await refreshMe();
    renderLobby();
    connect();
    show('lobby');
  }

  // ---------- olaylar ----------
  $('#login-form').onsubmit = async (e) => {
    e.preventDefault();
    $('#login-error').textContent = '';
    try {
      const r = await api('/api/guest', { name: $('#login-name').value });
      state.token = r.token;
      localStorage.setItem('qa_token', r.token);
      await enter();
    } catch (err) {
      $('#login-error').textContent = err.message;
    }
  };
  $('#btn-ad').onclick = watchAd;
  $('#btn-queue-cancel').onclick = () => state.socket.emit('queue:leave');
  document.querySelectorAll('[data-leave]').forEach((b) => (b.onclick = () => {
    if (confirm('Oyundan çıkarsan yenilmiş sayılırsın. Emin misin?')) state.socket.emit('game:leave');
  }));
  $('#btn-again').onclick = () => {
    show('lobby');
    if (state.lastPlay) play(state.lastPlay.mode, state.lastPlay.category);
  };
  $('#btn-lobby').onclick = () => show('lobby');

  if (state.token) enter().catch(() => logout());
  else show('login');
})();
