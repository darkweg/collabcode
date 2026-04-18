import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

/**
 * Creates a Socket.io connection on mount and exposes it together
 * with a `connected` flag so consumers can show "Reconnecting..." UI.
 *
 * The socket is created INSIDE the effect so it exists by the time
 * any listeners are attached, and is fully torn down on unmount.
 */
export function useSocket(): { socket: Socket | null; connected: boolean } {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const instance = io(SERVER_URL, { autoConnect: true });
    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onDisconnect);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onDisconnect);
    };
  }, [socket]);

  return { socket, connected };
}
