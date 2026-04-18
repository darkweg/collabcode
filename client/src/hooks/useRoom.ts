import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';

export interface RemoteUser {
  socketId: string;
  username: string;
  color: string;
}

export interface CursorPosition {
  lineNumber: number;
  column: number;
}

export interface RemoteCursor {
  socketId: string;
  position: CursorPosition;
}

interface UseRoomOptions {
  socket: Socket | null;
  roomCode: string;
  username: string | null;
}

interface UseRoomResult {
  code: string;
  language: string;
  users: RemoteUser[];
  remoteCursors: Map<string, CursorPosition>;
  /** True when the next setCode() came from the network — consumers should not re-emit. */
  isRemoteUpdate: boolean;
  setLocalCode: (newCode: string) => void;
  setLocalLanguage: (lang: string) => void;
  sendCursor: (position: CursorPosition) => void;
}

const DEBOUNCE_MS = 50;

/**
 * Owns the room state synchronised over the socket.
 *
 * - Buffers outgoing `code-change` emits with a 50ms debounce.
 * - Tracks whether the latest `code` value originated from the network
 *   so the editor can avoid echoing it back as a local change.
 */
export function useRoom({ socket, roomCode, username }: UseRoomOptions): UseRoomResult {
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<string>('javascript');
  const [users, setUsers] = useState<RemoteUser[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Map<string, CursorPosition>>(new Map());
  const [isRemoteUpdate, setIsRemoteUpdate] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCode = useRef<string | null>(null);

  useEffect(() => {
    if (!socket || !username || !roomCode) return;

    const emitJoin = () => socket.emit('join-room', roomCode, username);

    if (socket.connected) {
      emitJoin();
    }
    socket.on('connect', emitJoin);

    const onRoomJoined = (payload: { code: string; language: string; users: RemoteUser[] }) => {
      setIsRemoteUpdate(true);
      setCode(payload.code);
      setLanguage(payload.language);
      setUsers(payload.users);
    };

    const onCodeUpdate = (newCode: string) => {
      setIsRemoteUpdate(true);
      setCode(newCode);
    };

    const onLanguageUpdate = (newLang: string) => {
      setLanguage(newLang);
    };

    const onUsersUpdate = (list: RemoteUser[]) => {
      setUsers(list);
      setRemoteCursors((prev) => {
        const next = new Map(prev);
        const stillThere = new Set(list.map((u) => u.socketId));
        for (const id of next.keys()) {
          if (!stillThere.has(id)) next.delete(id);
        }
        return next;
      });
    };

    const onCursorUpdate = (payload: RemoteCursor) => {
      setRemoteCursors((prev) => {
        const next = new Map(prev);
        next.set(payload.socketId, payload.position);
        return next;
      });
    };

    socket.on('room-joined', onRoomJoined);
    socket.on('code-update', onCodeUpdate);
    socket.on('language-update', onLanguageUpdate);
    socket.on('users-update', onUsersUpdate);
    socket.on('cursor-update', onCursorUpdate);

    return () => {
      socket.off('connect', emitJoin);
      socket.off('room-joined', onRoomJoined);
      socket.off('code-update', onCodeUpdate);
      socket.off('language-update', onLanguageUpdate);
      socket.off('users-update', onUsersUpdate);
      socket.off('cursor-update', onCursorUpdate);
    };
  }, [socket, roomCode, username]);

  /**
   * Called when the LOCAL editor produces a change.
   * Updates state immediately and debounces the network emit.
   */
  const setLocalCode = useCallback(
    (newCode: string) => {
      setIsRemoteUpdate(false);
      setCode(newCode);

      if (!socket) return;
      pendingCode.current = newCode;

      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        if (pendingCode.current !== null) {
          socket.emit('code-change', roomCode, pendingCode.current);
          pendingCode.current = null;
        }
      }, DEBOUNCE_MS);
    },
    [socket, roomCode],
  );

  const setLocalLanguage = useCallback(
    (lang: string) => {
      setLanguage(lang);
      socket?.emit('language-change', roomCode, lang);
    },
    [socket, roomCode],
  );

  const sendCursor = useCallback(
    (position: CursorPosition) => {
      socket?.emit('cursor-update', roomCode, position);
    },
    [socket, roomCode],
  );

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  return {
    code,
    language,
    users,
    remoteCursors,
    isRemoteUpdate,
    setLocalCode,
    setLocalLanguage,
    sendCursor,
  };
}
