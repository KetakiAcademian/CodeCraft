import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { RotateCcw, Code2, Copy, Check, FileCode } from 'lucide-react';
import { Button, Badge } from './';

export function CodeEditor({
  language = 'javascript',
  value = '',
  onChange,
  onLanguageChange,
  onResetCode,
  height = '440px',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  // Map language to Monaco language identifier
  const getMonacoLanguage = (lang) => {
    switch (lang?.toLowerCase()) {
      case 'java':
        return 'java';
      case 'python':
        return 'python';
      case 'javascript':
      case 'js':
        return 'javascript';
      default:
        return 'javascript';
    }
  };

  // Define custom dark theme matching platform palette
  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme('codecraft-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'keyword', foreground: '818cf8', fontStyle: 'bold' },
        { token: 'number', foreground: 'f59e0b' },
        { token: 'string', foreground: '34d399' },
        { token: 'type', foreground: '38bdf8' },
        { token: 'identifier', foreground: 'e2e8f0' },
      ],
      colors: {
        'editor.background': '#020617',
        'editor.foreground': '#f8fafc',
        'editorCursor.foreground': '#818cf8',
        'editor.lineHighlightBackground': '#0f172a',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#94a3b8',
        'editor.selectionBackground': '#312e81',
        'editor.inactiveSelectionBackground': '#1e1b4b',
      },
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col justify-between ${className}`}>
      
      {/* Top Editor Toolbar */}
      <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Code2 className="w-4 h-4 text-indigo-400" />
            <span>Monaco Editor</span>
          </div>

          {/* Language Selector Dropdown */}
          {onLanguageChange ? (
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-indigo-500 font-mono"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>
          ) : (
            <Badge variant={language}>{language}</Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={copied ? Check : Copy}
            onClick={handleCopyCode}
            title="Copy code to clipboard"
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>

          {onResetCode && (
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={onResetCode}
              title="Reset to starter code template"
            >
              Reset Code
            </Button>
          )}
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-1 w-full bg-[#020617] relative min-h-[350px]">
        <Editor
          height={height}
          language={getMonacoLanguage(language)}
          theme="codecraft-dark"
          value={value}
          onChange={(val) => onChange && onChange(val || '')}
          beforeMount={handleEditorWillMount}
          loading={
            <div className="h-full flex items-center justify-center text-xs text-slate-400 gap-2 bg-[#020617]">
              <FileCode className="w-4 h-4 animate-bounce text-indigo-400" />
              <span>Loading Monaco Editor engine...</span>
            </div>
          }
          options={{
            fontSize: 13,
            fontFamily: "'Fira Code', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            padding: { top: 12, bottom: 12 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            formatOnPaste: true,
            wordWrap: 'on',
          }}
        />
      </div>

      {/* Bottom Status Bar */}
      <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <span>Language: <strong className="text-indigo-400 capitalize">{language}</strong></span>
          <span>&bull;</span>
          <span>Lines: <strong className="text-slate-200">{value ? value.split('\n').length : 0}</strong></span>
          <span>&bull;</span>
          <span>Chars: <strong className="text-slate-200">{value ? value.length : 0}</strong></span>
        </div>
        <div className="text-slate-500 hidden sm:block">
          VS-Dark Theme Active
        </div>
      </div>

    </div>
  );
}
