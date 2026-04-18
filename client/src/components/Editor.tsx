import { useEffect, useRef } from 'react';
import MonacoEditor, { OnMount } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import type { CursorPosition, RemoteUser } from '../hooks/useRoom';

interface EditorProps {
  value: string;
  language: string;
  isRemoteUpdate: boolean;
  onLocalChange: (value: string) => void;
  onCursorChange: (position: CursorPosition) => void;
  users: RemoteUser[];
  remoteCursors: Map<string, CursorPosition>;
  mySocketId: string | null;
}

export default function Editor({
  value,
  language,
  isRemoteUpdate,
  onLocalChange,
  onCursorChange,
  users,
  remoteCursors,
  mySocketId,
}: EditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const styleElRef = useRef<HTMLStyleElement | null>(null);
  const suppressChangeRef = useRef(false);

  const handleMount: OnMount = (ed, monaco) => {
    editorRef.current = ed;
    monacoRef.current = monaco;

    ed.onDidChangeCursorPosition((e) => {
      onCursorChange({
        lineNumber: e.position.lineNumber,
        column: e.position.column,
      });
    });
  };

  /**
   * When `value` arrives from the network, update Monaco's model directly
   * while suppressing the resulting onChange so we don't echo it back.
   */
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    if (!isRemoteUpdate) return;
    if (ed.getValue() === value) return;

    suppressChangeRef.current = true;
    const position = ed.getPosition();
    ed.setValue(value);
    if (position) ed.setPosition(position);
    suppressChangeRef.current = false;
  }, [value, isRemoteUpdate]);

  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;

    const userById = new Map(users.map((u) => [u.socketId, u]));

    if (!styleElRef.current) {
      const el = document.createElement('style');
      document.head.appendChild(el);
      styleElRef.current = el;
    }

    const cssRules: string[] = [];
    const newDecorations: editor.IModelDeltaDecoration[] = [];

    for (const [socketId, pos] of remoteCursors.entries()) {
      if (socketId === mySocketId) continue;
      const user = userById.get(socketId);
      if (!user) continue;

      const safeId = socketId.replace(/[^a-zA-Z0-9]/g, '');
      const cursorClass = `remote-cursor-${safeId}`;
      const labelClass = `remote-cursor-label-${safeId}`;

      cssRules.push(`
        .${cursorClass} {
          background: ${user.color};
          width: 2px !important;
          margin-left: -1px;
        }
        .${labelClass}::after {
          content: '${user.username.replace(/'/g, "\\'")}';
          position: absolute;
          top: -1.2em;
          left: 0;
          background: ${user.color};
          color: #fff;
          font-size: 11px;
          padding: 1px 6px;
          border-radius: 3px;
          white-space: nowrap;
          z-index: 10;
        }
      `);

      newDecorations.push({
        range: new monaco.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column),
        options: {
          className: cursorClass,
          afterContentClassName: labelClass,
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      });
    }

    styleElRef.current.textContent = cssRules.join('\n');
    decorationsRef.current = ed.deltaDecorations(decorationsRef.current, newDecorations);
  }, [remoteCursors, users, mySocketId]);

  useEffect(() => {
    return () => {
      styleElRef.current?.remove();
      styleElRef.current = null;
    };
  }, []);

  return (
    <MonacoEditor
      height="100%"
      width="100%"
      theme="vs-dark"
      language={language}
      value={value}
      onMount={handleMount}
      onChange={(newValue) => {
        if (suppressChangeRef.current) return;
        onLocalChange(newValue ?? '');
      }}
      options={{
        fontSize: 14,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        smoothScrolling: true,
      }}
    />
  );
}
