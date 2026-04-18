import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function Home() {
  const navigate = useNavigate();
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  const handleCreate = () => {
    const code = generateRoomCode();
    navigate(`/room/${code}`);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length === 0) return;
    navigate(`/room/${code}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black text-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold tracking-tight mb-3 bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            CollabCode
          </h1>
          <p className="text-slate-400">Real-time collaborative code editor</p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-6 shadow-2xl">
          {!showJoin ? (
            <div className="space-y-3">
              <button
                onClick={handleCreate}
                className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 transition-colors font-semibold"
              >
                Create Room
              </button>
              <button
                onClick={() => setShowJoin(true)}
                className="w-full py-3 rounded-lg bg-slate-800 hover:bg-slate-700 active:bg-slate-900 transition-colors font-semibold border border-slate-700"
              >
                Join Room
              </button>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">
                Enter room code
              </label>
              <input
                autoFocus
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-700 text-center text-2xl tracking-[0.4em] uppercase font-mono focus:outline-none focus:border-indigo-500"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoin(false);
                    setJoinCode('');
                  }}
                  className="flex-1 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors font-semibold border border-slate-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={joinCode.trim().length === 0}
                  className="flex-1 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  Join
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          Code together. Live. From anywhere.
        </p>
      </div>
    </div>
  );
}
