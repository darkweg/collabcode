import express, { Request, Response } from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { roomManager } from './roomManager';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  CursorPosition,
} from './types';

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

const httpServer = http.createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`[connect] socket=${socket.id}`);

  socket.on('join-room', (roomCode: string, username: string) => {
    if (!roomCode || !username) return;

    const { room } = roomManager.addUser(roomCode, socket.id, username);
    socket.join(roomCode);

    const users = roomManager.getUsersList(roomCode);

    socket.emit('room-joined', {
      code: room.code,
      language: room.language,
      users,
    });

    io.to(roomCode).emit('users-update', users);

    console.log(`[join-room] room=${roomCode} user=${username} socket=${socket.id}`);
  });

  socket.on('code-change', (roomCode: string, newCode: string) => {
    if (!roomCode) return;
    roomManager.updateCode(roomCode, newCode);
    socket.to(roomCode).emit('code-update', newCode);
  });

  socket.on('language-change', (roomCode: string, language: string) => {
    if (!roomCode) return;
    roomManager.updateLanguage(roomCode, language);
    io.to(roomCode).emit('language-update', language);
  });

  socket.on('cursor-update', (roomCode: string, position: CursorPosition) => {
    if (!roomCode || !position) return;
    socket.to(roomCode).emit('cursor-update', {
      socketId: socket.id,
      position,
    });
  });

  socket.on('disconnect', (reason) => {
    const affectedRooms = roomManager.removeUserFromAllRooms(socket.id);
    for (const roomCode of affectedRooms) {
      const users = roomManager.getUsersList(roomCode);
      io.to(roomCode).emit('users-update', users);
    }
    console.log(`[disconnect] socket=${socket.id} reason=${reason}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`CollabCode server listening on http://localhost:${PORT}`);
  console.log(`Allowed client origin: ${CLIENT_ORIGIN}`);
});
