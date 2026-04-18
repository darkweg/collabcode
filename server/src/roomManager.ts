import { Room, User } from './types';

const DEFAULT_CODE = '// Start coding here';
const DEFAULT_LANGUAGE = 'javascript';

const USER_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
];

function randomColor(): string {
  return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
}

export class RoomManager {
  private rooms: Map<string, Room> = new Map();

  getRoom(roomCode: string): Room | undefined {
    return this.rooms.get(roomCode);
  }

  getOrCreateRoom(roomCode: string): Room {
    let room = this.rooms.get(roomCode);
    if (!room) {
      room = {
        code: DEFAULT_CODE,
        language: DEFAULT_LANGUAGE,
        users: new Map<string, User>(),
      };
      this.rooms.set(roomCode, room);
    }
    return room;
  }

  addUser(roomCode: string, socketId: string, username: string): { room: Room; user: User } {
    const room = this.getOrCreateRoom(roomCode);
    const user: User = {
      socketId,
      username,
      color: randomColor(),
    };
    room.users.set(socketId, user);
    return { room, user };
  }

  updateCode(roomCode: string, newCode: string): void {
    const room = this.rooms.get(roomCode);
    if (room) {
      room.code = newCode;
    }
  }

  updateLanguage(roomCode: string, language: string): void {
    const room = this.rooms.get(roomCode);
    if (room) {
      room.language = language;
    }
  }

  /**
   * Removes a socket from every room it belongs to.
   * Returns the list of room codes that were affected so callers can
   * broadcast updates. Empty rooms are deleted from memory.
   */
  removeUserFromAllRooms(socketId: string): string[] {
    const affectedRooms: string[] = [];
    for (const [roomCode, room] of this.rooms.entries()) {
      if (room.users.delete(socketId)) {
        affectedRooms.push(roomCode);
        if (room.users.size === 0) {
          this.rooms.delete(roomCode);
        }
      }
    }
    return affectedRooms;
  }

  getUsersList(roomCode: string): User[] {
    const room = this.rooms.get(roomCode);
    if (!room) return [];
    return Array.from(room.users.values());
  }
}

export const roomManager = new RoomManager();
