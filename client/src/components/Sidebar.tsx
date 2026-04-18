import type { RemoteUser } from '../hooks/useRoom';

interface SidebarProps {
  users: RemoteUser[];
  mySocketId: string | null;
  connected: boolean;
}

export default function Sidebar({ users, mySocketId, connected }: SidebarProps) {
  return (
    <aside className="w-[200px] shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col">
      <div className="px-4 py-3 border-b border-slate-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Connected ({users.length})
        </h2>
      </div>

      {!connected && (
        <div className="px-4 py-2 bg-amber-900/40 border-b border-amber-800/40 text-amber-200 text-xs flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          Reconnecting...
        </div>
      )}

      <ul className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {users.length === 0 && (
          <li className="text-slate-500 text-sm px-2 py-1">No one here yet</li>
        )}
        {users.map((u) => {
          const isMe = u.socketId === mySocketId;
          return (
            <li
              key={u.socketId}
              className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800/60"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: u.color }}
              />
              <span className="truncate text-sm text-slate-200">
                {u.username}
                {isMe && <span className="text-slate-500 text-xs ml-1">(you)</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
