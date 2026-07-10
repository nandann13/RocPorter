import { useState, useCallback } from 'react';
import NavBar from './components/NavBar';
import EditorPanel from './components/EditorPanel';
import MigrationReport from './components/MigrationReport';
import {
  analyzeSource,
  translateCudaSource,
  generateMigrationAssessment,
  generateReport,
} from './engine';
import type { DeveloperReport, SourceAnalysisResult } from './engine';

/**
 * Build a download filename from the pasted source.
 *
 * RocPorter currently accepts pasted CUDA source only — there is no file
 * upload, so no original filename is ever available to preserve. As the
 * closest equivalent, we use the name of the first __global__ kernel found
 * in the source (e.g. `vectorAdd` -> `vectorAdd.hip.cpp`), matching common
 * CUDA file-naming convention. Falls back to a generic name if no kernel
 * name can be found.
 */
function deriveDownloadFileName(source: string): string {
  const match = source.match(/__global__\s+(?:void|[\w:<>]+)\s+(\w+)\s*\(/);
  const base = match?.[1] || 'migrated_kernels';
  return `${base}.hip.cpp`;
}

export default function App() {
  const [cudaSource, setCudaSource] = useState('');
  const [hipOutput, setHipOutput] = useState('');
  const [report, setReport] = useState<DeveloperReport | null>(null);
  const [analysisResult, setAnalysisResult] = useState<SourceAnalysisResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = useCallback(() => {
    if (!cudaSource.trim()) return;

    setIsTranslating(true);
    setError(null);

    setTimeout(() => {
      try {
        const translateResult = translateCudaSource(cudaSource);
        const analysisResult = analyzeSource(cudaSource);
        const assessment = generateMigrationAssessment(analysisResult);
        const devReport = generateReport(analysisResult, assessment);

        setHipOutput(translateResult.translatedSource);
        setAnalysisResult(analysisResult);
        setReport(devReport);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred during translation.';
        setError(message);
        setHipOutput('');
        setReport(null);
        setAnalysisResult(null);
      } finally {
        setIsTranslating(false);
      }
    }, 50);
  }, [cudaSource]);

  const handleClear = useCallback(() => {
    setCudaSource('');
    setHipOutput('');
    setReport(null);
    setAnalysisResult(null);
    setError(null);
  }, []);

  const handleDownload = useCallback(() => {
    if (!hipOutput) return;

    const blob = new Blob([hipOutput], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = deriveDownloadFileName(cudaSource);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [hipOutput, cudaSource]);

  return (
    <div className="flex flex-col h-dvh w-screen overflow-hidden bg-bg-primary">
      {/* Top Navigation Bar */}
      <NavBar
        onTranslate={handleTranslate}
        onClear={handleClear}
        onDownload={handleDownload}
        hasInput={cudaSource.trim().length > 0}
        hasOutput={hipOutput.length > 0}
        isTranslating={isTranslating}
      />

      {/* Editor Workspace — dominant ~70% of viewport, never squeezed */}
      <div className="flex-1 flex flex-col min-h-[55vh] overflow-hidden">
        <EditorPanel
          cudaSource={cudaSource}
          hipOutput={hipOutput}
          onSourceChange={setCudaSource}
        />

        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 border-t border-destructive/30 animate-fade-in shrink-0">
            <span className="text-xs text-destructive flex-1">{error}</span>
            <button
              onClick={() => setError(null)}
              className="text-text-muted hover:text-text-primary transition-colors"
              aria-label="Dismiss error"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Panel — collapsible report or empty state, scrollable, capped */}
      <div className="shrink-0 overflow-y-auto border-t border-border" style={{ maxHeight: '35vh' }}>
        {report && analysisResult ? (
          <MigrationReport
            report={report}
            features={analysisResult}
          />
        ) : !error ? (
          <div className="bg-bg-secondary flex items-center justify-center gap-2 py-8 px-4">
            <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="text-xs text-text-muted">
              Click <span className="text-accent font-medium">Translate</span> to generate the migration report
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}