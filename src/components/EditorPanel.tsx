import { useRef, useCallback, useEffect, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';

interface EditorPanelProps {
  cudaSource: string;
  hipOutput: string;
  onSourceChange: (value: string) => void;
}

type Monaco = Parameters<OnMount>[1];

export default function EditorPanel({
  cudaSource,
  hipOutput,
  onSourceChange,
}: EditorPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [splitRatio, setSplitRatio] = useState(50);
  const isDragging = useRef(false);

  // Shared Monaco options
  const editorOptions = {
    fontSize: 13,
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    lineNumbers: 'on' as const,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    scrollbar: {
      vertical: 'visible' as const,
      horizontal: 'visible' as const,
      verticalScrollbarSize: 10,
      horizontalScrollbarSize: 10,
    },
    wordWrap: 'off' as const,
    renderLineHighlight: 'line' as const,
    cursorBlinking: 'smooth' as const,
    cursorSmoothCaretAnimation: 'on' as const,
    smoothScrolling: true,
    padding: { top: 12, bottom: 12 },
    automaticLayout: true,
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    overviewRulerBorder: false,
    folding: false,
    glyphMargin: false,
    lineDecorationsWidth: 8,
    lineNumbersMinChars: 3,
  };

  // Divider drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const ratio = Math.max(15, Math.min(85, (x / rect.width) * 100));
      setSplitRatio(ratio);
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div ref={containerRef} className="flex flex-1 min-h-0 relative">
      {/* Left Editor — CUDA Source */}
      <div
        className="flex flex-col min-w-0 relative"
        style={{ width: `${splitRatio}%` }}
      >
        {/* Tab bar */}
        <div className="flex items-center h-9 px-3 bg-bg-secondary border-b border-border shrink-0">
          <span className="text-[11px] font-medium text-text-primary">CUDA Source</span>
          <span className="ml-2 text-[10px] text-text-muted">— editable</span>
        </div>
        {/* Editor */}
        <div className="flex-1 relative editor-container">
          {!cudaSource && (
            <div className="editor-placeholder">
              Paste CUDA source code here...
            </div>
          )}
          <Editor
            height="100%"
            defaultLanguage="cpp"
            theme="vs-dark"
            value={cudaSource}
            onChange={(val) => onSourceChange(val ?? '')}
            options={{
              ...editorOptions,
              readOnly: false,
              language: 'cpp',
            }}
          />
        </div>
      </div>

      {/* Draggable divider */}
      <div
        className="divider-drag shrink-0"
        onMouseDown={handleMouseDown}
      />

      {/* Right Editor — HIP Output */}
      <div
        className="flex flex-col min-w-0 relative"
        style={{ width: `calc(${100 - splitRatio}% - 12px)` }}
      >
        {/* Tab bar */}
        <div className="flex items-center justify-between h-9 px-3 bg-bg-secondary border-b border-border shrink-0">
          <div className="flex items-center">
            <span className="text-[11px] font-medium text-text-primary">HIP Output</span>
            <span className="ml-2 text-[10px] text-text-muted">— read-only</span>
          </div>
        </div>
        {/* Editor */}
        <div className="flex-1 relative editor-container">
          {!hipOutput && (
            <div className="editor-placeholder">
              Translated HIP code will appear here...
            </div>
          )}
          <Editor
            height="100%"
            defaultLanguage="cpp"
            theme="vs-dark"
            value={hipOutput}
            options={{
              ...editorOptions,
              readOnly: true,
              language: 'cpp',
              domReadOnly: true,
            }}
          />
        </div>
      </div>
    </div>
  );
}