{
const $ = (s) => document.querySelector(s);
const C = { MAX: 5, REGEN: 30 * 60 * 1000, ADS: 10, AD_MS: 5000, QN: 7, QT: 15000, XPT: 12000, XQT: 12000, ACC: 0.65 };
const MODES = [
  { id: 'duel', name: 'Düello', d: 'Rakibinle aynı 7 soruyu aynı anda cevapla. Hızlı ve doğru olan kazanır.' },
  { id: 'xox', name: 'XOX', d: 'Kare seç, soruyu bil, kareyi kap. Üçünü yan yana dizen kazanır.' },
  { id: 'solo', name: 'Solo Test', d: 'Tek başına 7 soru. Puanın sıralamaya yarı ağırlıkla eklenir.' },
  { id: 'blitz', name: 'Hız Turu', d: '60 saniyede bilebildiğin kadar bil. Yanlış cevap 5 saniye yer, art arda doğrular çarpanı büyütür.' },
  { id: 'survive', name: 'Hayatta Kal', d: '3 hakkın var, sorular bitmez. Her 3 doğruda süre kısalır. Ne kadar dayanabilirsin?' },
  { id: 'tf', name: 'Doğru mu?', d: 'Soru ve cevap birlikte gelir: doğru mu, yanlış mı? 45 saniye, yanlış 3 saniye yer.' },
];
const RAPID = { blitz: 1, survive: 1, tf: 1 };
const BADGE = { genel: 'GK', plaka: '34', araba: 'AR', baharat: 'BH', bayrak: 'BY', baskent: 'BŞ', matematik: '÷', atasozu: 'AS', karisik: '?' };
const ICON = {"genel": "<svg viewBox=\"0 0 24 24\"><path d=\"M12 3a7 7 0 0 0-4 12.7V18h8v-2.3A7 7 0 0 0 12 3zM9 21h6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>", "plaka": "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"7\" width=\"20\" height=\"10\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M6 12h3M12 12h6\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>", "araba": "<svg viewBox=\"0 0 24 24\"><path d=\"M3 15l2-6h14l2 6v3H3z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"7.5\" cy=\"18\" r=\"1.8\" fill=\"currentColor\"/><circle cx=\"16.5\" cy=\"18\" r=\"1.8\" fill=\"currentColor\"/></svg>", "baharat": "<svg viewBox=\"0 0 24 24\"><path d=\"M8 4h8M9 4v3l-3 4v9h12v-9l-3-4V4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>", "bayrak": "<svg viewBox=\"0 0 24 24\"><path d=\"M5 21V4M5 4h12l-2 4 2 4H5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>", "baskent": "<svg viewBox=\"0 0 24 24\"><path d=\"M3 21h18M4 9h16L12 3zM6 9v9M10 9v9M14 9v9M18 9v9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>", "matematik": "<svg viewBox=\"0 0 24 24\"><path d=\"M5 12h14M12 5v14M5 5l3 3M8 5L5 8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>", "atasozu": "<svg viewBox=\"0 0 24 24\"><path d=\"M4 5h11a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3zM8 9h6M8 13h6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>", "karisik": "<svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\" fill=\"currentColor\"/><circle cx=\"16\" cy=\"16\" r=\"1.5\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\"/></svg>"};
const COL = {"genel": "#7c5cff", "plaka": "#2563eb", "araba": "#0ea5e9", "baharat": "#f97316", "bayrak": "#ef4444", "baskent": "#14b8a6", "matematik": "#eab308", "atasozu": "#a16207", "karisik": "#ec4899"};
const mult = (st) => Math.min(3, 1 + Math.floor(st / 3) * 0.5);
const lvlOf = (xp) => Math.floor(Math.sqrt(xp / 100)) + 1;
const lvlXp = (l) => (l - 1) ** 2 * 100;
const BOTS = ['Kaan', 'Elif', 'Mert', 'Zeynep', 'Can', 'Ece', 'Emre', 'Defne', 'Burak', 'Selin', 'Arda', 'Nehir'];
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- kalıcı veri (yalnızca bu tarayıcı) ----------
const mem = {};
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return mem[k] ?? d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { mem[k] = v; } };
let me = load('bq_me', null);
let board = load('bq_lb', {});
const persist = () => { save('bq_me', me); if (me) { board[me.name] = { name: me.name, score: me.score, wins: me.wins, games: me.games }; save('bq_lb', board); } };

// ---------- can sistemi ----------
function sync() {
  const now = Date.now();
  if (me.lives >= C.MAX) { me.at = now; return; }
  const g = Math.floor((now - me.at) / C.REGEN);
  if (g > 0) { me.lives = Math.min(C.MAX, me.lives + g); me.at = me.lives >= C.MAX ? now : me.at + g * C.REGEN; persist(); }
}
function spend() { sync(); if (me.lives <= 0) return false; if (me.lives >= C.MAX) me.at = Date.now(); me.lives--; persist(); return true; }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dayBonusNext = () => 25 * Math.min(7, me.lastDay === yesterday() ? (me.dayStreak || 0) + 1 : 1);
const adsLeft = () => { if (me.adDay !== today()) { me.adDay = today(); me.adN = 0; } return C.ADS - me.adN; };
const heart = (f) => `<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.6 2.3 4.5 6.2 4.5c2.3 0 3.9 1.3 4.8 2.8.9-1.5 2.5-2.8 4.8-2.8 3.9 0 5.8 4.1 4.2 7.2C19.5 16.4 12 21 12 21z" fill="${f ? '#ffd23f' : 'none'}" stroke="#fff" stroke-width="2"/></svg>`;
function hud() {
  if (!me) return;
  sync();
  $('#hud').classList.remove('hidden');
  $('#hearts').innerHTML = Array.from({ length: C.MAX }, (_, i) => heart(i < me.lives)).join('');
  if (me.lives >= C.MAX) $('#regen').textContent = 'Canlar dolu';
  else { const s = Math.ceil((C.REGEN - (Date.now() - me.at)) / 1000); $('#regen').textContent = `Sonraki can ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  $('#ad-btn').disabled = me.lives >= C.MAX || adsLeft() <= 0;
  $('#who').textContent = me.name;
}
setInterval(hud, 1000);

// ---------- arayüz yardımcıları ----------
let tT;
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.remove('hidden'); clearTimeout(tT); tT = setTimeout(() => t.classList.add('hidden'), 2600); };
function show(id) { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === 's-' + id)); if (id === 'lobby') lobby(); window.scrollTo(0, 0); }
const flagImg = (p) => { const code = (p || '').replace('/flags/', '').replace('.svg', ''); const svg = window.FLAGS[code]; return svg ? `<img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}" style="width:100%;display:block">` : ''; };
function timer(sel, ms) { const b = $(sel); b.style.transition = 'none'; b.style.transform = 'scaleX(1)'; void b.offsetWidth; b.style.transition = `transform ${ms}ms linear`; b.style.transform = 'scaleX(0)'; }
function freeze(sel) { const b = $(sel); const t = getComputedStyle(b).transform; b.style.transition = 'none'; b.style.transform = t; }
function question(pre, q) {
  $(`#${pre}-img`).innerHTML = q.image ? `<div class="flag">${flagImg(q.image)}</div>` : '';
  $(`#${pre}-t`).textContent = q.text;
}
function options(sel, q, onPick) {
  const box = $(sel);
  const img = q.options.some((o) => o.img);
  box.classList.toggle('img', img);
  box.innerHTML = q.options.map((o, i) => `<button class="opt" data-i="${i}">${o.img ? `<div class="f">${flagImg(o.img)}</div>` : ''}${esc(o.text || '')}</button>`).join('');
  box.querySelectorAll('.opt').forEach((b) => (b.onclick = () => onPick(+b.dataset.i, b)));
}
function scores(sel, g, vals, turn) {
  $(sel).innerHTML = g.players.map((p, i) => `<div class="pl ${i ? 'r' : ''} ${turn === i ? 'turn' : ''}"><small>${g.marks ? g.marks[i] + ' · ' : ''}${esc(p.name)}${i === (g.you ?? 0) ? ' (sen)' : ''}</small><strong>${vals[i]}</strong></div>`).join('');
}

// ---------- lobi ----------
let mode = 'duel', last = null;
function lobby() {
  hud();
  $('#me-score').textContent = me.score;
  $('#me-stats').textContent = `${me.games} oyun, ${me.wins} galibiyet`;
  const L = lvlOf(me.xp || 0), a = lvlXp(L), b = lvlXp(L + 1);
  $('#lv').textContent = L; $('#lv-t').textContent = `Seviye ${L}`;
  $('#lv-x').textContent = `${(me.xp || 0) - a} / ${b - a} XP`;
  $('#lv-bar').style.width = `${(((me.xp || 0) - a) / (b - a)) * 100}%`; $('#lv-bar').style.transform = 'none'; $('#lv-bar').style.transition = 'none';
  $('#day').textContent = me.dayStreak ? `Gün serisi: ${me.dayStreak}` : '';
  $('#daily').textContent = me.lastDay === today() ? 'Bugünün seri bonusu alındı.' : `Bugünkü ilk oyununa +${dayBonusNext()} seri bonusu`;
  $('#tabs').innerHTML = MODES.map((m) => `<button class="${m.id === mode ? 'on' : ''}" data-m="${m.id}">${m.name}</button>`).join('');
  $('#tabs').querySelectorAll('button').forEach((b) => (b.onclick = () => { mode = b.dataset.m; lobby(); }));
  $('#mdesc').textContent = MODES.find((m) => m.id === mode).d;
  $('#cats').innerHTML = window.CATS.list().map((c) => `<button class="cat" data-c="${c.id}" style="--c:${COL[c.id] || '#ff3b5c'}"><i>${ICON[c.id] || esc(BADGE[c.id] || c.name[0])}</i><b>${esc(c.name)}</b><span>${esc(c.description)}</span></button>`).join('');
  $('#cats').querySelectorAll('.cat').forEach((b) => (b.onclick = () => play(mode, b.dataset.c)));
  const top = Object.values(board).filter((u) => u.games > 0).sort((a, b) => b.score - a.score).slice(0, 10);
  if (SERVER) { loadOnlineBoard(); $('#net-note').textContent = 'Düello ve XOX online: aynı mod ve kategoriyi seçen oyuncuyla eşleşirsin. 12 sn içinde rakip çıkmazsa bot gelir. Diğer modlar tek kişilik.'; }
  $('#lb').innerHTML = top.length ? top.map((u, i) => `<li class="${u.name === me.name ? 'me' : ''}"><span>${i + 1}. ${esc(u.name)}</span><b>${u.score} puan</b></li>`).join('') : '<li class="muted">Henüz oyun yok. İlk puanı sen yaz.</li>';
}

// ---------- eşleşme (demo: bot) ----------
let game = null, qTimer = null;
function play(m, cat) {
  sync();
  if (me.lives <= 0) return toast('Canın kalmadı. Reklam izleyerek can kazanabilirsin.');
  last = { m, cat };
  const c = window.CATS.get(cat);
  if (m === 'solo' || RAPID[m]) return start(m, c, false);
  if (SERVER) return onlinePlay(m, c);
  $('#q-info').textContent = `${MODES.find((x) => x.id === m).name} · ${c.name}`;
  show('queue');
  qTimer = setTimeout(() => start(m, c, true), rnd(1800, 3500));
}
$('#q-cancel').onclick = () => { clearTimeout(qTimer); if (net.sock) net.sock.emit('queue:leave'); net.want = null; show('lobby'); };

function start(m, cat, bot) {
  if (!spend()) return toast('Canın kalmadı.');
  const players = [{ name: me.name }];
  if (bot) players.push({ name: BOTS[Math.floor(Math.random() * BOTS.length)] + ' (bot)', bot: true });
  game = { mode: m, cat, players, timers: [], over: false };
  game.later = (fn, ms) => { const t = setTimeout(() => !game.over && fn(), ms); game.timers.push(t); return t; };
  g0();
  function g0() { if (RAPID[m]) rapidStart(); else (m === 'xox' ? xoxStart : duelStart)(); }
}
function stop() { if (game) { game.over = true; game.timers.forEach(clearTimeout); } }
const botAnswer = (q) => Math.random() < C.ACC ? q.answerIndex : [0, 1, 2, 3].filter((i) => i !== q.answerIndex)[Math.floor(Math.random() * 3)];

// ---------- düello / solo ----------
function duelStart() {
  const g = game;
  g.qs = g.cat.generate(C.QN); g.sc = g.players.map(() => 0); g.ok = g.players.map(() => 0); g.st = g.players.map(() => 0); g.qi = -1;
  scores('#d-score', g, g.sc);
  $('#d-n').textContent = g.cat.name; $('#d-t').textContent = g.players[1] ? 'Rakip bulundu. Hazırlan!' : 'Hazırlan!'; $('#d-img').innerHTML = ''; $('#d-o').innerHTML = '';
  show('duel');
  g.later(() => ask(0), 1500);
}
function ask(i) {
  const g = game, q = g.qs[i];
  g.qi = i; g.ans = g.players.map(() => null); g.t0 = Date.now(); g.rev = false;
  $('#d-n').textContent = `${g.cat.name} · Soru ${i + 1}/${g.qs.length}`;
  question('d', q);
  options('#d-o', q, (k, b) => { if (g.ans[0]) return; b.classList.add('pick'); $('#d-o').querySelectorAll('.opt').forEach((x) => (x.disabled = true)); answer(0, k); });
  timer('#d-bar', C.QT);
  if (g.players[1]) g.later(() => answer(1, botAnswer(q)), rnd(C.QT * 0.15, C.QT * 0.65));
  g.qt = g.later(reveal, C.QT + 200);
}
function answer(p, k) {
  const g = game;
  if (g.rev || g.ans[p]) return;
  g.ans[p] = { k, ms: Date.now() - g.t0 };
  if (g.ans.every(Boolean)) { clearTimeout(g.qt); reveal(); }
}
function reveal() {
  const g = game, q = g.qs[g.qi];
  if (g.rev) return; g.rev = true;
  freeze('#d-bar');
  const res = g.ans.map((a, i) => { const ok = !!a && a.k === q.answerIndex; g.st[i] = ok ? g.st[i] + 1 : 0; const pts = ok ? Math.round((100 + Math.round(Math.max(0, C.QT - a.ms) / 100)) * mult(g.st[i] - 1)) : 0; g.sc[i] += pts; if (ok) g.ok[i]++; return { ok, pts, k: a ? a.k : null }; });
  const bs = $('#d-o').querySelectorAll('.opt');
  bs.forEach((b, i) => { b.disabled = true; if (i === q.answerIndex) b.classList.add('ok'); else if (i === res[0].k) b.classList.add('no'); });
  if (res[1] && res[1].k != null) bs[res[1].k].insertAdjacentHTML('beforeend', '<em>rakip</em>');
  toast(res[0].ok ? `Doğru! +${res[0].pts}${g.st[0] >= 3 ? ` · Seri ${g.st[0]}` : ''}` : res[0].k == null ? 'Süre doldu, seri bozuldu' : 'Yanlış, seri bozuldu');
  scores('#d-score', g, g.sc);
  g.later(() => (g.qi >= g.qs.length - 1 ? duelEnd() : ask(g.qi + 1)), 2200);
}
function duelEnd(left = false) {
  const g = game; stop();
  const solo = !g.players[1];
  let out = 'done', pts = Math.round(g.sc[0] * 0.5);
  if (!solo) {
    out = left ? 'lose' : g.sc[0] === g.sc[1] ? 'draw' : g.sc[0] > g.sc[1] ? 'win' : 'lose';
    pts = left ? 0 : g.sc[0] + (out === 'win' ? 100 : 0);
  }
  finish(out, pts, `${g.ok[0]}/${g.qs.length} doğru · Skor ${g.sc.join(' - ')}`, solo ? 'solo' : 'duel');
}

// ---------- XOX ----------
function xoxStart() {
  const g = game;
  g.marks = ['X', 'O']; g.b = Array(9).fill(null); g.cl = [0, 0]; g.turn = Math.random() < 0.5 ? 0 : 1; g.n = 0; g.pool = [];
  $('#x-q').classList.add('hidden');
  drawBoard(); scores('#x-score', g, g.cl, null);
  $('#x-st').textContent = `${g.cat.name} · ${g.turn === 0 ? 'Sen başlıyorsun' : 'Rakip başlıyor'}`;
  show('xox');
  g.later(turn, 1500);
}
function drawBoard(wait = null, win = null) {
  const g = game, mine = g.phase === 'pick' && g.turn === (g.you ?? 0);
  $('#x-b').innerHTML = g.b.map((v, i) => `<button class="cell ${v || ''} ${i === wait ? 'wait' : ''} ${win && win.includes(i) ? 'win' : ''}" data-i="${i}" ${!mine || v ? 'disabled' : ''} aria-label="Kare ${i + 1}">${v || ''}</button>`).join('');
  $('#x-b').querySelectorAll('.cell').forEach((c) => (c.onclick = () => (g.online ? onlinePick(+c.dataset.i) : pick(0, +c.dataset.i))));
}
function turn() {
  const g = game;
  if (g.n >= 24) return xoxEnd(null);
  g.phase = 'pick';
  $('#x-q').classList.add('hidden');
  scores('#x-score', g, g.cl, g.turn);
  $('#x-st').textContent = g.turn === 0 ? 'Senin sıran: bir kare seç' : `${g.players[1].name} kare seçiyor…`;
  drawBoard(); timer('#x-bar', C.XPT);
  if (g.turn === 1) g.later(() => pick(1, botCell()), rnd(900, 2200));
  g.pt = g.later(() => { $('#x-st').textContent = g.turn === 0 ? 'Süre doldu, sıra rakipte.' : 'Rakip süreyi kaçırdı.'; next(); }, C.XPT + 200);
}
function winning(m) { for (const l of LINES) { const v = l.map((i) => game.b[i]); if (v.filter((x) => x === m).length === 2 && v.includes(null)) return l[v.indexOf(null)]; } return null; }
function botCell() {
  const b = game.b; let c = winning('O') ?? winning('X');
  if (c === null && !b[4]) c = 4;
  if (c === null) { const e = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); const k = [0, 2, 6, 8].filter((i) => !b[i]); const pool = k.length && Math.random() < 0.7 ? k : e; c = pool[Math.floor(Math.random() * pool.length)]; }
  return c;
}
function pick(p, cell) {
  const g = game;
  if (g.phase !== 'pick' || p !== g.turn || g.b[cell]) return;
  clearTimeout(g.pt);
  g.phase = 'q'; g.cell = cell;
  if (!g.pool.length) g.pool = g.cat.generate(20);
  const q = (g.q = g.pool.shift());
  drawBoard(cell);
  $('#x-st').textContent = p === 0 ? 'Bil ve kareyi kap!' : `${g.players[1].name} cevaplıyor…`;
  $('#x-q').classList.remove('hidden');
  question('x', q);
  options('#x-o', q, (k, b) => { if (g.phase !== 'q' || p !== 0) return; b.classList.add('pick'); resolve(k); });
  if (p === 1) { $('#x-o').querySelectorAll('.opt').forEach((x) => (x.disabled = true)); g.later(() => resolve(botAnswer(q)), rnd(C.XQT * 0.15, C.XQT * 0.6)); }
  timer('#x-bar', C.XQT);
  g.qt = g.later(() => resolve(null), C.XQT + 200);
}
function resolve(k) {
  const g = game;
  if (g.phase !== 'q') return;
  clearTimeout(g.qt); g.phase = 'r'; freeze('#x-bar');
  const ok = k === g.q.answerIndex;
  if (ok) { g.b[g.cell] = g.marks[g.turn]; g.cl[g.turn]++; }
  $('#x-o').querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (i === g.q.answerIndex) b.classList.add('ok'); else if (i === k) b.classList.add('no'); });
  const who = g.turn === 0 ? 'Sen' : g.players[1].name;
  $('#x-st').textContent = ok ? `${who} kareyi kaptı!` : `${who} bilemedi, kare boş kaldı.`;
  const w = LINES.find((l) => l.every((c) => g.b[c] === g.marks[g.turn]));
  drawBoard(null, w);
  scores('#x-score', g, g.cl, g.turn);
  if (w) return g.later(() => xoxEnd(g.turn), 1800);
  if (g.b.every(Boolean)) return g.later(() => xoxEnd(g.cl[0] === g.cl[1] ? null : g.cl[0] > g.cl[1] ? 0 : 1), 1800);
  next();
}
function next() { const g = game; g.turn = 1 - g.turn; g.n++; g.later(turn, 1800); }
function xoxEnd(w, left = false) {
  const g = game; stop();
  if (w === null && g.n >= 24) w = g.cl[0] === g.cl[1] ? null : g.cl[0] > g.cl[1] ? 0 : 1;
  const out = left ? 'lose' : w === null ? 'draw' : w === 0 ? 'win' : 'lose';
  const pts = left ? 0 : g.cl[0] * 30 + (out === 'win' ? 300 : out === 'draw' ? 100 : 0);
  finish(out, pts, `Kapılan kare ${g.cl.join(' - ')}`, 'xox');
}

// ---------- hızlı modlar: Hız Turu, Hayatta Kal, Doğru mu? ----------
function rapidStart() {
  const g = game;
  Object.assign(g, { sc: 0, st: 0, best: 0, ok: 0, n: 0, pool: [], lock: false, hp: 3, qtime: 10000, end: 0 });
  if (g.mode === 'blitz') g.end = Date.now() + 60000;
  if (g.mode === 'tf') g.end = Date.now() + 45000;
  $('#rp-l1').textContent = g.mode === 'survive' ? 'Hak' : 'Süre';
  $('#rp-sc').textContent = 0; $('#rp-combo').textContent = ''; $('#rp-o').innerHTML = ''; $('#rp-img').innerHTML = '';
  $('#rp-n').textContent = `${MODES.find((m) => m.id === g.mode).name} · ${g.cat.name}`;
  $('#rp-t').textContent = 'Hazır ol…';
  show('rapid');
  g.tick = setInterval(rapidTick, 200);
  g.later(() => { if (g.end) g.end += 1200; rapidNext(); }, 1200);
  rapidTick();
}
function rapidTick() {
  const g = game; if (!g || !RAPID[g.mode]) return;
  if (g.mode === 'survive') { $('#rp-v1').textContent = '♥'.repeat(g.hp) + '♡'.repeat(3 - g.hp); return; }
  const left = Math.max(0, g.end - Date.now());
  $('#rp-v1').textContent = Math.ceil(left / 1000);
  if (left <= 0) rapidEnd();
}
function nextQ() {
  const g = game;
  if (!g.pool.length) g.pool = g.cat.generate(25);
  let q = g.pool.shift();
  if (g.mode !== 'tf') return q;
  if (q.options.some((o) => o.img)) return nextQ();
  const truth = Math.random() < 0.5;
  const shown = truth ? q.answerIndex : [0, 1, 2, 3].filter((i) => i !== q.answerIndex)[Math.floor(Math.random() * 3)];
  return { text: `${q.text}\nCevap: ${q.options[shown].text}`, image: q.image, options: [{ text: 'Doğru' }, { text: 'Yanlış' }], answerIndex: truth ? 0 : 1 };
}
function rapidNext() {
  const g = game; if (g.over) return;
  const q = (g.q = nextQ()); g.lock = false; g.n++;
  $('#rp-n').textContent = `${MODES.find((m) => m.id === g.mode).name} · Soru ${g.n}`;
  question('rp', q);
  $('#rp-t').style.whiteSpace = 'pre-line';
  options('#rp-o', q, (k, b) => rapidAnswer(k, b));
  if (g.mode === 'tf') $('#rp-o').classList.add('img');
  if (g.mode === 'survive') { timer('#rp-bar', g.qtime); g.qt = g.later(() => rapidAnswer(null), g.qtime); }
  else timer('#rp-bar', Math.max(0, g.end - Date.now()));
}
function rapidAnswer(k, btn) {
  const g = game; if (g.lock || g.over) return; g.lock = true;
  clearTimeout(g.qt);
  const ok = k === g.q.answerIndex;
  const bs = $('#rp-o').querySelectorAll('.opt');
  bs.forEach((b, i) => { b.disabled = true; if (i === g.q.answerIndex) b.classList.add('ok'); else if (i === k) b.classList.add('no'); });
  const base = { blitz: 50, survive: 100, tf: 40 }[g.mode];
  if (ok) {
    const m = mult(g.st); g.st++; g.ok++; g.best = Math.max(g.best, g.st);
    g.sc += Math.round(base * m);
    if (g.mode === 'survive' && g.st % 3 === 0) g.qtime = Math.max(4000, g.qtime - 1000);
  } else {
    g.st = 0;
    if (g.mode === 'survive') g.hp--;
    else { g.end -= g.mode === 'blitz' ? 5000 : 3000; toast(g.mode === 'blitz' ? '-5 saniye' : '-3 saniye'); }
  }
  $('#rp-sc').textContent = g.sc;
  const c = $('#rp-combo');
  c.textContent = g.st >= 2 ? `Seri ${g.st} · x${mult(g.st)}` : ok ? '' : k == null ? 'Süre doldu' : 'Seri bozuldu';
  c.classList.add('pop'); setTimeout(() => c.classList.remove('pop'), 160);
  rapidTick();
  if (g.mode === 'survive' && g.hp <= 0) return g.later(rapidEnd, 900);
  g.later(rapidNext, ok ? 450 : 900);
}
function rapidEnd() {
  const g = game; if (!g || g.over) return;
  clearInterval(g.tick); stop();
  finish('done', g.sc, `${g.ok} doğru · En uzun seri ${g.best}`, g.mode);
}

// ---------- ONLINE (sunucu adresi varsa Düello ve XOX gerçek oyuncularla) ----------
const SERVER = (window.SERVER_URL === '.' ? location.origin : window.SERVER_URL || '').replace(/\/$/, '');
const net = { sock: null, token: load('bq_srv_token', null), want: null, connecting: null };
function loadScript(src) {
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
}
async function srv(path, body) {
  const r = await fetch(SERVER + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(net.token ? { Authorization: 'Bearer ' + net.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Sunucu hatası'), { status: r.status });
  return d;
}
async function loadOnlineBoard() {
  try {
    const { top } = await srv('/api/leaderboard');
    $('#olb-h').classList.remove('hidden'); $('#olb').classList.remove('hidden');
    $('#olb').innerHTML = top.length ? top.map((u) => `<li class="${u.name === me.name ? 'me' : ''}"><span>${u.rank}. ${esc(u.name)}</span><b>${u.score} puan</b></li>`).join('') : '<li class="muted">Henüz online maç yok.</li>';
  } catch {}
}
function connectOnline() {
  if (net.sock && net.sock.connected) return Promise.resolve();
  if (net.connecting) return net.connecting;
  net.connecting = (async () => {
    if (!window.io) await loadScript(SERVER + '/socket.io/socket.io.js');
    if (net.token) { try { await srv('/api/me'); } catch (e) { if (e.status === 401) net.token = null; else throw e; } }
    if (!net.token) { const r = await srv('/api/guest', { name: me.name.slice(0, 16) }); net.token = r.token; save('bq_srv_token', net.token); }
    if (net.sock) net.sock.disconnect();
    const s = (net.sock = window.io(SERVER, { auth: { token: net.token }, transports: ['websocket', 'polling'] }));
    bindOnline(s);
    await new Promise((ok, no) => { s.once('connect', ok); s.once('connect_error', no); });
  })().finally(() => { net.connecting = null; });
  return net.connecting;
}
async function onlinePlay(m, c) {
  $('#q-info').textContent = `${MODES.find((x) => x.id === m).name} · ${c.name} · Sunucuya bağlanılıyor…`;
  show('queue');
  net.want = { m, c };
  // Sunucu uyuyorsa (ücretsiz plan) uyanması ~1 dk sürebilir; 60 sn'de bağlanamazsa bot ile oyna.
  const fallback = setTimeout(() => { if (net.want) { net.want = null; toast('Sunucuya ulaşılamadı, bot ile oynuyorsun.'); start(m, c, true); } }, 60000);
  try {
    await connectOnline();
    if (!net.want) return clearTimeout(fallback);
    clearTimeout(fallback);
    $('#q-info').textContent = `${MODES.find((x) => x.id === m).name} · ${c.name} · Aynı mod ve kategoriyi seçen rakip aranıyor`;
    net.sock.emit('queue:join', { mode: m, category: c.id });
  } catch {
    clearTimeout(fallback);
    if (net.want) { net.want = null; toast('Sunucuya bağlanılamadı, bot ile oynuyorsun.'); start(m, c, true); }
  }
}
function onlinePick(i) {
  game.phase = 'waiting'; drawBoard(i);
  net.sock.emit('game:action', { type: 'pick', cell: i });
}
function bindOnline(s) {
  const G = () => (game && game.online ? game : null);
  const opp = () => game.players[1 - game.you].name;
  s.on('app:error', (e) => { toast(e.message); if (document.querySelector('#s-queue.on')) { net.want = null; show('lobby'); } });
  s.on('queue:left', () => {});
  s.on('match:start', (info) => {
    net.want = null;
    if (!spend()) { s.emit('game:leave'); return toast('Canın kalmadı.'); }
    const cat = window.CATS.get(info.category.id) || { name: info.category.name };
    game = { online: true, mode: info.mode, cat, you: info.you, marks: info.marks, over: false, timers: [], later: () => 0,
      players: info.players.map((p) => ({ name: p.name.replace(/\s*🤖$/, '') + (p.isBot ? ' (bot)' : ''), bot: p.isBot })), sc: [0, 0], st: [0, 0] };
    const vs = game.players[1 - game.you];
    if (info.mode === 'xox') {
      game.b = Array(9).fill(null); game.phase = 'start'; game.turn = -1;
      $('#x-q').classList.add('hidden'); drawBoard(); scores('#x-score', game, [0, 0], null);
      $('#x-st').textContent = vs.bot ? 'Rakip bulunamadı, bot ile eşleştin.' : `Rakip: ${vs.name}`;
      show('xox');
    } else {
      scores('#d-score', game, game.sc);
      $('#d-n').textContent = cat.name; $('#d-img').innerHTML = ''; $('#d-o').innerHTML = '';
      $('#d-t').textContent = vs.bot ? 'Rakip bulunamadı, bot ile eşleştin. Hazırlan!' : `Rakip: ${vs.name}. Hazırlan!`;
      show('duel');
    }
  });
  s.on('duel:question', (q) => {
    const g = G(); if (!g) return;
    g.qi = q.index; g.mine = null;
    $('#d-n').textContent = `${g.cat.name} · Soru ${q.index + 1}/${q.total}`;
    question('d', q);
    options('#d-o', q, (k, b) => { if (g.mine != null) return; g.mine = k; b.classList.add('pick'); $('#d-o').querySelectorAll('.opt').forEach((x) => (x.disabled = true)); s.emit('game:action', { type: 'answer', index: q.index, option: k }); });
    timer('#d-bar', q.timeMs);
  });
  s.on('duel:reveal', (r) => {
    const g = G(); if (!g) return;
    freeze('#d-bar');
    const me_ = r.results[g.you], op = r.results[1 - g.you];
    const bs = $('#d-o').querySelectorAll('.opt');
    bs.forEach((b, i) => { b.disabled = true; if (i === r.answerIndex) b.classList.add('ok'); else if (i === me_.choice) b.classList.add('no'); });
    if (op && op.choice != null && bs[op.choice]) bs[op.choice].insertAdjacentHTML('beforeend', '<em>rakip</em>');
    g.sc = r.scores; scores('#d-score', g, g.sc);
    toast(me_.correct ? `Doğru! +${me_.points}` : me_.choice == null ? 'Süre doldu' : 'Yanlış');
  });
  s.on('xox:state', (st) => {
    const g = G(); if (!g) return;
    Object.assign(g, { b: st.board, turn: st.turn, phase: st.phase });
    $('#x-q').classList.add('hidden');
    scores('#x-score', g, st.claimed, st.turn);
    $('#x-st').textContent = st.turn === g.you ? 'Senin sıran: bir kare seç' : `${opp()} kare seçiyor…`;
    drawBoard(); timer('#x-bar', st.timeMs);
  });
  s.on('xox:question', (q) => {
    const g = G(); if (!g) return;
    g.phase = 'q'; drawBoard(q.cell);
    const mine = q.player === g.you;
    $('#x-st').textContent = mine ? 'Bil ve kareyi kap!' : `${opp()} cevaplıyor…`;
    $('#x-q').classList.remove('hidden'); question('x', q);
    let done = false;
    options('#x-o', q, (k, b) => { if (!mine || done) return; done = true; b.classList.add('pick'); s.emit('game:action', { type: 'answer', option: k }); });
    if (!mine) $('#x-o').querySelectorAll('.opt').forEach((x) => (x.disabled = true));
    timer('#x-bar', q.timeMs);
  });
  s.on('xox:result', (r) => {
    const g = G(); if (!g) return;
    freeze('#x-bar'); g.b = r.board; g.phase = 'r'; drawBoard();
    const who = r.player === g.you ? 'Sen' : opp();
    if (r.phase === 'pick') { $('#x-st').textContent = r.player === g.you ? 'Süre doldu, sıra rakipte.' : 'Rakip süreyi kaçırdı.'; return; }
    $('#x-o').querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (i === r.answerIndex) b.classList.add('ok'); else if (i === r.chosen) b.classList.add('no'); });
    $('#x-st').textContent = r.correct ? `${who} kareyi kaptı!` : `${who} bilemedi, kare boş kaldı.`;
  });
  s.on('match:end', (r) => {
    const g = G(); if (!g) return;
    if (g.mode === 'xox' && r.winLine) drawBoard(null, r.winLine);
    let detail = g.mode === 'xox' ? `Kapılan kare ${r.scores.join(' - ')}` : `${r.stats ? r.stats.correct[g.you] + '/' + r.stats.total + ' doğru · ' : ''}Skor ${r.scores.join(' - ')}`;
    if (r.reason === 'forfeit') detail += r.outcome === 'win' ? ' · Rakip oyundan ayrıldı' : ' · Oyundan ayrıldın';
    if (r.me && r.me.rank) detail += ` · Online sıran: ${r.me.rank}`;
    g.over = true;
    setTimeout(() => finish(r.outcome, r.pointsEarned, detail, g.mode), g.mode === 'xox' ? 1200 : 0);
  });
  s.on('disconnect', () => { if (G()) { toast('Bağlantı koptu.'); game = null; show('lobby'); } });
}

// ---------- sonuç ----------
function finish(out, pts, detail, modeId) {
  const extra = [];
  if (me.lastDay !== today()) {
    me.dayStreak = me.lastDay === yesterday() ? (me.dayStreak || 0) + 1 : 1;
    me.lastDay = today();
    const bonus = 25 * Math.min(7, me.dayStreak);
    pts += bonus; extra.push(`Gün serisi ${me.dayStreak}: +${bonus} bonus`);
  }
  me.best = me.best || {};
  const rec = pts > (me.best[modeId] || 0) && pts > 0;
  if (rec) me.best[modeId] = pts;
  const L0 = lvlOf(me.xp || 0);
  me.xp = (me.xp || 0) + pts + 20;
  const L1 = lvlOf(me.xp);
  if (L1 > L0) extra.push(`Seviye atladın: ${L1}!`);
  me.score += pts; me.games++; if (out === 'win') me.wins++;
  persist();
  $('#r-x').innerHTML = (rec ? '<span class="rec">Yeni rekor!</span> ' : `Rekorun: ${me.best[modeId] || 0} · `) + esc(extra.join(' · '));
  $('#r-t').textContent = { win: 'Kazandın!', lose: 'Kaybettin', draw: 'Berabere', done: 'Test bitti' }[out];
  $('#r-d').textContent = detail;
  $('#r-p').textContent = `+${pts} puan`;
  game = null;
  show('res');
}
$('#r-again').onclick = () => { show('lobby'); if (last) play(last.m, last.cat); };
$('#r-lobby').onclick = () => show('lobby');
let back = null;
document.querySelectorAll('[data-leave]').forEach((b) => (b.onclick = () => { back = document.querySelector('.screen.on').id.slice(2); show('confirm'); }));
$('#c-no').onclick = () => { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === 's-' + back)); };
$('#c-yes').onclick = () => { if (!game) return show('lobby'); if (game.online) { net.sock.emit('game:leave'); return; } const solo = !game.players[1]; if (RAPID[game.mode]) rapidEnd(); else if (game.mode === 'xox') xoxEnd(1, true); else duelEnd(!solo); };

// ---------- reklam (demo) ----------
$('#ad-btn').onclick = () => {
  sync();
  if (me.lives >= C.MAX) return toast('Canın zaten dolu.');
  if (adsLeft() <= 0) return toast('Bugünlük reklam hakkın doldu.');
  let s = C.AD_MS / 1000; $('#ad-cd').textContent = s; $('#ad').classList.remove('hidden');
  const iv = setInterval(() => { s--; $('#ad-cd').textContent = Math.max(s, 0); if (s <= 0) { done(); me.adN++; me.lives = Math.min(C.MAX, me.lives + 1); if (me.lives >= C.MAX) me.at = Date.now(); persist(); hud(); toast(`+1 can! Bugün ${adsLeft()} reklam hakkın kaldı.`); } }, 1000);
  const done = () => { clearInterval(iv); $('#ad').classList.add('hidden'); };
  $('#ad-x').onclick = () => { done(); toast('Reklam yarıda kaldı, can verilmedi.'); };
};

// ---------- giriş ----------
$('#lf').onsubmit = (e) => {
  e.preventDefault();
  const n = $('#ln').value.trim().replace(/\s+/g, ' ');
  if (n.length < 2) return ($('#le').textContent = 'En az 2 karakter yaz.');
  me = { name: n, xp: 0, dayStreak: 0, lastDay: '', best: {}, lives: C.MAX, at: Date.now(), score: board[n]?.score || 0, games: board[n]?.games || 0, wins: board[n]?.wins || 0, adDay: '', adN: 0 };
  persist(); show('lobby');
};
if (me) show('lobby'); else show('login');
}
