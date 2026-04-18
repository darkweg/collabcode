import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface TopbarProps {
  roomCode: string;
  language: string;
  onLanguageChange: (lang: string) => void;
}

const LANGUAGES: { value: string; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
];

export default function Topbar({ roomCode, language, onLanguageChange }: TopbarProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard might be unavailable in non-secure contexts; ignore
    }
  };

  return (
    <header className="h-14 shrink-0 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent hover:opacity-80"
        >
          CollabCode
        </button>
        <span className="text-slate-600">/</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 uppercase tracking-wider">Room</span>
          <code className="px-2 py-1 bg-slate-800 rounded text-sm font-mono tracking-widest text-indigo-300">
            {roomCode}
          </code>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded px-3 py-1.5 focus:outline-none focus:border-indigo-500"
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleCopy}
          className="px-3 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 transition-colors rounded font-medium"
        >
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>
    </header>
  );
}
