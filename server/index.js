import express from 'express';
import http from 'http';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { badgeForScore, createShuffledMemoryDeck, MIND_MATCH_QUESTIONS } from './gameData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const PORT = Number(process.env.PORT || 4000);
const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

const rooms = new Map();
const reports = [];
const lastMessageAt = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateCode() : code;
}

function sanitizeText(value, max = 200) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function publicRoomSummary(room) {
  return {
    code: room.code,
    name: room.name,
    game: room.game,
    mode: room.mode,
    isPrivate: room.isPrivate,
    maxPlayers: room.maxPlayers,
    playerCount: room.players.length,
    spectatorCount: room.spectators.length,
    phase: room.phase,
    hostName: room.players.find((p) => p.id === room.hostId)?.name || 'Host',
  };
}

function serializeRoomForClient(room) {
  const base = {
    code: room.code,
    name: room.name,
    game: room.game,
    mode: room.mode,
    isPrivate: room.isPrivate,
    maxPlayers: room.maxPlayers,
    hostId: room.hostId,
    phase: room.phase,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      ready: p.ready,
      submitted: Boolean(room.mindMatch?.guesses?.[p.id]),
      isHost: p.id === room.hostId,
    })),
    spectators: room.spectators.map((s) => ({ id: s.id, name: s.name })),
    chat: room.chat.slice(-40),
  };

  if (room.game === 'mind-match' && room.mindMatch) {
    const mm = room.mindMatch;
    base.mindMatch = {
      questions: MIND_MATCH_QUESTIONS,
      answererId: mm.answererId,
      answererSubmitted: Boolean(mm.hostAnswers),
      guessesCount: Object.keys(mm.guesses).length,
      expectedGuessers: Math.max(1, room.players.length - 1),
      // Only reveal answers & comparison after results phase starts
      results: room.phase === 'results' ? mm.results : null,
    };
  }

  if (room.game === 'memory-sync' && room.memorySync) {
    const ms = room.memorySync;
    base.memorySync = {
      turnPlayerId: ms.turnPlayerId,
      locked: ms.locked,
      matchedCount: ms.matchedUids.length / 2,
      totalPairs: ms.deck.length / 2,
      winnerIds: room.phase === 'results' ? ms.winnerIds : [],
      cards: ms.deck.map((card) => {
        const revealed = ms.matchedUids.includes(card.uid) || ms.flippedUids.includes(card.uid);
        return {
          uid: card.uid,
          matched: ms.matchedUids.includes(card.uid),
          flipped: revealed,
          emoji: revealed ? card.emoji : null,
        };
      }),
    };
  }

  return base;
}

function broadcastRoom(room) {
  io.to(room.code).emit('room:update', serializeRoomForClient(room));
  broadcastPublicRooms();
}

function broadcastPublicRooms() {
  const list = [...rooms.values()]
    .filter((r) => !r.isPrivate)
    .map(publicRoomSummary)
    .slice(0, 20);
  io.emit('rooms:list', list);
}

function initGameState(room) {
  room.players.forEach((p) => { p.score = 0; });
  if (room.game === 'mind-match') {
    room.phase = 'answering';
    room.mindMatch = {
      answererId: room.hostId,
      hostAnswers: null,
      guesses: {},
      results: null,
    };
    room.memorySync = null;
  } else {
    room.phase = 'playing';
    room.memorySync = {
      deck: createShuffledMemoryDeck(),
      flippedUids: [],
      matchedUids: [],
      turnPlayerId: room.players[0]?.id || room.hostId,
      locked: false,
      winnerIds: [],
    };
    room.mindMatch = null;
  }
}

function finalizeMindMatch(room) {
  const mm = room.mindMatch;
  if (!mm || !mm.hostAnswers) return;
  const guessers = Object.entries(mm.guesses);
  const comparisons = guessers.map(([playerId, picks]) => {
    const player = room.players.find((p) => p.id === playerId);
    let matches = 0;
    const perQuestion = MIND_MATCH_QUESTIONS.map((q, idx) => {
      const target = mm.hostAnswers[idx];
      const guess = picks[idx];
      const hit = target === guess;
      if (hit) matches += 1;
      return { qId: q.id, target, guess, hit };
    });
    const pct = Math.round((matches / MIND_MATCH_QUESTIONS.length) * 100);
    // Server-validated score update
    if (player) player.score += matches * 25;
    return {
      playerId,
      playerName: player?.name || 'Player',
      matches,
      total: MIND_MATCH_QUESTIONS.length,
      pct,
      badge: badgeForScore(pct),
      perQuestion,
    };
  });

  // Award host small participation XP
  const host = room.players.find((p) => p.id === mm.answererId);
  if (host) host.score += comparisons.length ? 30 : 0;

  mm.results = {
    answererId: mm.answererId,
    answererName: host?.name || 'Host',
    hostAnswers: mm.hostAnswers,
    comparisons,
  };
  room.phase = 'results';
}

function removeSocketFromRooms(socketId) {
  for (const [code, room] of rooms.entries()) {
    const pIdx = room.players.findIndex((p) => p.id === socketId);
    const sIdx = room.spectators.findIndex((s) => s.id === socketId);
    if (pIdx === -1 && sIdx === -1) continue;

    if (pIdx !== -1) {
      const [left] = room.players.splice(pIdx, 1);
      room.chat.push({
        id: `sys-${Date.now()}`,
        system: true,
        text: `${left.name} left the room`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
    if (sIdx !== -1) room.spectators.splice(sIdx, 1);

    if (room.players.length === 0) {
      rooms.delete(code);
      broadcastPublicRooms();
      continue;
    }

    if (room.hostId === socketId) {
      room.hostId = room.players[0].id;
    }
    if (room.memorySync && room.memorySync.turnPlayerId === socketId) {
      room.memorySync.turnPlayerId = room.players[0].id;
    }
    broadcastRoom(room);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, uptime: Math.round(process.uptime()) });
});

app.get('/api/rooms', (_req, res) => {
  const list = [...rooms.values()].filter((r) => !r.isPrivate).map(publicRoomSummary);
  res.json({ rooms: list });
});

app.get('/api/reports', (_req, res) => {
  res.json({ count: reports.length, recent: reports.slice(-10) });
});

// Serve built Vite frontend when running as a single web service (e.g. Render)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/socket.io/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

io.on('connection', (socket) => {
  socket.emit('rooms:list', [...rooms.values()].filter((r) => !r.isPrivate).map(publicRoomSummary));

  socket.on('room:create', (payload = {}, ack) => {
    removeSocketFromRooms(socket.id);
    const name = sanitizeText(payload.roomName, 36) || 'Mind Synk Room';
    const playerName = sanitizeText(payload.playerName, 24) || 'Player';
    const game = payload.game === 'memory-sync' ? 'memory-sync' : 'mind-match';
    const maxPlayers = Math.min(12, Math.max(2, Number(payload.maxPlayers) || 2));
    const mode = maxPlayers === 2 ? '1v1' : 'group';
    const isPrivate = Boolean(payload.isPrivate);
    const code = generateCode();

    const room = {
      code,
      name,
      game,
      mode,
      isPrivate,
      maxPlayers,
      hostId: socket.id,
      phase: 'lobby',
      players: [{ id: socket.id, name: playerName, score: 0, ready: true }],
      spectators: [],
      chat: [{
        id: `sys-${Date.now()}`,
        system: true,
        text: `${playerName} created room ${code}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }],
      mindMatch: null,
      memorySync: null,
    };

    rooms.set(code, room);
    socket.join(code);
    if (typeof ack === 'function') ack({ ok: true, code, room: serializeRoomForClient(room) });
    broadcastRoom(room);
  });

  socket.on('room:join', (payload = {}, ack) => {
    const code = sanitizeText(payload.code, 8).toUpperCase();
    const playerName = sanitizeText(payload.playerName, 24) || 'Player';
    const asSpectator = Boolean(payload.asSpectator);
    const room = rooms.get(code);
    if (!room) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Room not found' });
      return;
    }

    removeSocketFromRooms(socket.id);
    socket.join(code);

    if (!asSpectator && room.players.length < room.maxPlayers && room.phase === 'lobby') {
      room.players.push({ id: socket.id, name: playerName, score: 0, ready: true });
    } else if (!asSpectator && room.players.length < room.maxPlayers && room.game === 'mind-match' && room.phase === 'guessing') {
      room.players.push({ id: socket.id, name: playerName, score: 0, ready: true });
    } else {
      room.spectators.push({ id: socket.id, name: playerName });
    }

    room.chat.push({
      id: `sys-${Date.now()}`,
      system: true,
      text: `${playerName} joined`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    if (typeof ack === 'function') ack({ ok: true, code, room: serializeRoomForClient(room) });
    broadcastRoom(room);
  });

  socket.on('room:leave', (code) => {
    if (code) socket.leave(code);
    removeSocketFromRooms(socket.id);
  });

  socket.on('game:start', ({ code, game } = {}, ack) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room || room.hostId !== socket.id) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Only host can start' });
      return;
    }
    if (game === 'memory-sync' || game === 'mind-match') room.game = game;
    initGameState(room);
    if (typeof ack === 'function') ack({ ok: true });
    broadcastRoom(room);
  });

  socket.on('mindmatch:submit-answers', ({ code, answers } = {}, ack) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room || room.game !== 'mind-match' || !room.mindMatch) return;
    if (room.mindMatch.answererId !== socket.id || room.phase !== 'answering') return;
    if (!Array.isArray(answers) || answers.length !== MIND_MATCH_QUESTIONS.length) return;
    const valid = answers.every((idx, i) => Number.isInteger(idx) && idx >= 0 && idx < MIND_MATCH_QUESTIONS[i].options.length);
    if (!valid) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Invalid answers' });
      return;
    }
    room.mindMatch.hostAnswers = answers;
    room.phase = 'guessing';
    if (typeof ack === 'function') ack({ ok: true });
    broadcastRoom(room);
  });

  socket.on('mindmatch:submit-guesses', ({ code, guesses } = {}, ack) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room || room.game !== 'mind-match' || !room.mindMatch) return;
    if (room.phase !== 'guessing' || socket.id === room.mindMatch.answererId) return;
    if (!room.players.some((p) => p.id === socket.id)) return;
    if (!Array.isArray(guesses) || guesses.length !== MIND_MATCH_QUESTIONS.length) return;
    const valid = guesses.every((idx, i) => Number.isInteger(idx) && idx >= 0 && idx < MIND_MATCH_QUESTIONS[i].options.length);
    if (!valid) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Invalid guesses' });
      return;
    }
    room.mindMatch.guesses[socket.id] = guesses;
    const needed = Math.max(1, room.players.length - 1);
    if (Object.keys(room.mindMatch.guesses).length >= needed) {
      finalizeMindMatch(room);
    }
    if (typeof ack === 'function') ack({ ok: true });
    broadcastRoom(room);
  });

  socket.on('mindmatch:reveal', ({ code } = {}) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room || room.hostId !== socket.id || room.game !== 'mind-match') return;
    if (room.phase === 'guessing' && Object.keys(room.mindMatch.guesses).length > 0) {
      finalizeMindMatch(room);
      broadcastRoom(room);
    }
  });

  socket.on('memory:flip', ({ code, uid } = {}) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room || room.game !== 'memory-sync' || !room.memorySync || room.phase !== 'playing') return;
    const ms = room.memorySync;
    if (ms.locked) return;
    if (room.players.length > 1 && ms.turnPlayerId !== socket.id) return;
    if (ms.matchedUids.includes(uid) || ms.flippedUids.includes(uid)) return;
    if (!ms.deck.some((c) => c.uid === uid)) return;

    ms.flippedUids.push(uid);
    if (ms.flippedUids.length < 2) {
      broadcastRoom(room);
      return;
    }

    const [aUid, bUid] = ms.flippedUids;
    const cardA = ms.deck.find((c) => c.uid === aUid);
    const cardB = ms.deck.find((c) => c.uid === bUid);

    if (cardA && cardB && cardA.symbolId === cardB.symbolId) {
      ms.matchedUids.push(aUid, bUid);
      ms.flippedUids = [];
      const player = room.players.find((p) => p.id === socket.id);
      if (player) player.score += 20;

      if (ms.matchedUids.length === ms.deck.length) {
        const topScore = Math.max(...room.players.map((p) => p.score));
        ms.winnerIds = room.players.filter((p) => p.score === topScore).map((p) => p.id);
        room.phase = 'results';
      }
      broadcastRoom(room);
    } else {
      ms.locked = true;
      broadcastRoom(room);
      setTimeout(() => {
        if (!rooms.has(room.code) || !room.memorySync) return;
        ms.flippedUids = [];
        ms.locked = false;
        const currIdx = room.players.findIndex((p) => p.id === ms.turnPlayerId);
        if (room.players.length > 1) {
          ms.turnPlayerId = room.players[(currIdx + 1) % room.players.length].id;
        }
        broadcastRoom(room);
      }, 900);
    }
  });

  socket.on('chat:send', ({ code, text } = {}) => {
    const room = rooms.get(sanitizeText(code, 8).toUpperCase());
    if (!room) return;
    const now = Date.now();
    if (now - (lastMessageAt.get(socket.id) || 0) < 350) return;
    lastMessageAt.set(socket.id, now);
    const clean = sanitizeText(text, 240);
    if (!clean) return;
    const sender = room.players.find((p) => p.id === socket.id) || room.spectators.find((s) => s.id === socket.id);
    if (!sender) return;
    room.chat.push({
      id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
      fromId: socket.id,
      fromName: sender.name,
      text: clean,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    if (room.chat.length > 80) room.chat.shift();
    broadcastRoom(room);
  });

  socket.on('safety:report', ({ code, targetName, reason } = {}, ack) => {
    reports.push({
      code: sanitizeText(code, 8),
      targetName: sanitizeText(targetName, 32),
      reason: sanitizeText(reason, 120),
      time: new Date().toISOString(),
    });
    if (reports.length > 100) reports.shift();
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('disconnect', () => {
    lastMessageAt.delete(socket.id);
    removeSocketFromRooms(socket.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mind Synk multiplayer server listening on http://localhost:${PORT}`);
});
