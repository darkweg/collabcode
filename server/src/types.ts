export interface CursorPosition {
  lineNumber: number;
  column: number;
}

export interface User {
  socketId: string;
  username: string;
  color: string;
}

export interface Room {
  code: string;
  language: string;
  users: Map<string, User>;
}

export interface RoomJoinedPayload {
  code: string;
  language: string;
  users: User[];
}

export interface CursorUpdatePayload {
  socketId: string;
  position: CursorPosition;
}

export interface ServerToClientEvents {
  'room-joined': (payload: RoomJoinedPayload) => void;
  'users-update': (users: User[]) => void;
  'code-update': (newCode: string) => void;
  'language-update': (language: string) => void;
  'cursor-update': (payload: CursorUpdatePayload) => void;
}

export interface ClientToServerEvents {
  'join-room': (roomCode: string, username: string) => void;
  'code-change': (roomCode: string, newCode: string) => void;
  'language-change': (roomCode: string, language: string) => void;
  'cursor-update': (roomCode: string, position: CursorPosition) => void;
}
