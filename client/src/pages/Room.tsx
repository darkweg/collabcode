import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Editor from '../components/Editor';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import UsernameModal from '../components/UsernameModal';
import { useSocket } from '../hooks/useSocket';
import { useRoom } from '../hooks/useRoom';

const USERNAME_KEY = 'collabcode:username';

export default function Room() {
  const { roomCode = '' } = useParams<{ roomCode: string }>();
  const [username, setUsername] = useState<string | null>(() =>
    localStorage.getItem(USERNAME_KEY),
  );

  const { socket, connected } = useSocket();
  const {
    code,
    language,
    users,
    remoteCursors,
    isRemoteUpdate,
    setLocalCode,
    setLocalLanguage,
    sendCursor,
  } = useRoom({ socket, roomCode, username });

  useEffect(() => {
    document.title = `CollabCode · ${roomCode}`;
  }, [roomCode]);

  const handleUsernameSubmit = (name: string) => {
    localStorage.setItem(USERNAME_KEY, name);
    setUsername(name);
  };

  if (!username) {
    return <UsernameModal onSubmit={handleUsernameSubmit} />;
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <Topbar
        roomCode={roomCode}
        language={language}
        onLanguageChange={setLocalLanguage}
      />

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 min-w-0">
          <Editor
            value={code}
            language={language}
            isRemoteUpdate={isRemoteUpdate}
            onLocalChange={setLocalCode}
            onCursorChange={sendCursor}
            users={users}
            remoteCursors={remoteCursors}
            mySocketId={socket?.id ?? null}
          />
        </div>

        <Sidebar
          users={users}
          mySocketId={socket?.id ?? null}
          connected={connected}
        />
      </div>
    </div>
  );
}
