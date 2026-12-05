const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const cfg = require('./config');
const store = require('./store');
const lobby = require('./lobby');
const ads = require('./ads');
const categories = require('./categories');

const app = express();
app.use(express.json({ limit: '10kb' }));
// Mobil uygulama (Capacitor) farklı bir origin'den bağlandığı için CORS açık.
app.use((req, res, next) => {
  res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
// web-demo/build.js ile üretilen yeni arayüz varsa önce o sunulur, yoksa eski istemci.
app.use(express.static(path.join(__dirname, '..', 'web')));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/flags', express.static(path.join(__dirname, '..', 'node_modules', 'flag-icons', 'flags', '4x3'), { maxAge: '7d' }));

const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const user = store.getUserByToken(token);
  if (!user) return res.status(401).json({ error: 'Oturum bulunamadı.' });
  req.user = user;
  next();
};

app.post('/api/guest', (req, res) => {
  const name = String(req.body?.name || '').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 16) return res.status(400).json({ error: 'Takma ad 2-16 karakter olmalı.' });
  const user = store.createUser(name);
  res.json({ token: user.token, me: lobby.publicMe(user) });
});

app.get('/healthz', (_req, res) => res.send('ok'));

app.get('/api/me', auth, (req, res) => res.json({ me: lobby.publicMe(req.user) }));

app.get('/api/meta', (_req, res) =>
  res.json({
    categories: categories.list(),
    modes: Object.entries(lobby.MODES).map(([id, m]) => ({ id, name: m.name, online: m.online })),
  }),
);

app.get('/api/leaderboard', (_req, res) => res.json({ top: store.leaderboard(20) }));

app.post('/api/ads/start', auth, async (req, res) => {
  const r = await ads.start(req.user);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

app.post('/api/ads/complete', auth, async (req, res) => {
  const r = await ads.complete(req.user, req.body?.sessionId, req.body?.proof);
  if (r.error) return res.status(400).json(r);
  store.save();
  res.json({ ...r, me: lobby.publicMe(req.user) });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.use((socket, next) => {
  const user = store.getUserByToken(socket.handshake.auth?.token);
  if (!user) return next(new Error('unauthorized'));
  socket.data.userId = user.id;
  next();
});

io.on('connection', (socket) => {
  const user = () => store.getUser(socket.data.userId);
  socket.emit('me:update', lobby.publicMe(user()));
  socket.on('queue:join', (d) => lobby.joinQueue(user(), socket, d));
  socket.on('queue:leave', () => lobby.leaveQueue(user()));
  socket.on('game:action', (d = {}) => lobby.action(user(), d.type, d));
  socket.on('game:leave', () => lobby.leaveGame(user()));
  socket.on('disconnect', () => lobby.disconnect(user(), socket));
});

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { store.flush(); process.exit(0); });

if (require.main === module) {
  server.listen(cfg.PORT, () => console.log(`Bilgi Yarışması: http://localhost:${cfg.PORT}`));
}

module.exports = { app, server, io };
