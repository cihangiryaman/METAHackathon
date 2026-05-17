import { useState, useEffect, useRef } from 'react';
import {
  Sparkles, X, Loader2, Check, AlertTriangle,
  ChevronRight, RotateCcw, Copy, CheckCheck, Clock, ArrowLeft
} from 'lucide-react';
import { ANALYSIS_TYPES, runAnalysis } from '../services/gemini';
import { atomicNotes } from '../data/mockData';

/* ─── Markdown Renderer ─── */
function renderMarkdown(text) {
  if (!text) return '';
  const lines = text.split('\n');
  let html = '';
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (line.startsWith('## ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h2 style="font-size:0.875rem;font-weight:700;color:var(--color-accent-primary);margin-top:20px;margin-bottom:8px;">${escapeHtml(line.substring(3))}</h2>`;
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3 style="font-size:0.80rem;font-weight:600;color:var(--color-text-primary);margin-top:14px;margin-bottom:6px;">${escapeHtml(line.substring(4))}</h3>`;
      continue;
    }
    if (line.startsWith('# ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h1 style="font-size:1rem;font-weight:700;color:var(--color-text-primary);margin-top:12px;margin-bottom:8px;">${escapeHtml(line.substring(2))}</h1>`;
      continue;
    }

    line = line.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:var(--color-text-primary);font-weight:600;">$1</strong>');
    line = line.replace(/\*([^*]+)\*/g, '<em style="color:var(--color-text-secondary);font-style:italic;">$1</em>');
    line = line.replace(/`([^`]+)`/g, '<code style="color:var(--color-accent-primary);background:var(--color-bg-primary);padding:1px 5px;border-radius:4px;font-size:0.75rem;font-family:var(--font-mono)">$1</code>');

    if (line.match(/^[-*] /)) {
      if (!inList) { html += '<ul style="margin-bottom:8px;">'; inList = true; }
      html += `<li style="font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6;display:flex;gap:8px;margin-bottom:4px;"><span style="color:var(--color-accent-primary);flex-shrink:0;margin-top:2px;">•</span><span>${line.substring(2)}</span></li>`;
      continue;
    }

    const numMatch = line.match(/^(\d+)\. /);
    if (numMatch) {
      if (!inList) { html += '<ol style="margin-bottom:8px;">'; inList = true; }
      html += `<li style="font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6;display:flex;gap:8px;margin-bottom:4px;"><span style="color:var(--color-accent-primary);font-family:var(--font-mono);flex-shrink:0;">${numMatch[1]}.</span><span>${line.substring(numMatch[0].length)}</span></li>`;
      continue;
    }

    if (inList) { html += '</ul>'; inList = false; }
    if (line.trim() === '') { html += '<div style="height:6px"></div>'; continue; }
    if (line.match(/^---+$/)) { html += '<hr style="border:none;border-top:1px solid var(--color-border-subtle);margin:12px 0;" />'; continue; }

    html += `<p style="font-size:0.80rem;color:var(--color-text-secondary);line-height:1.65;margin-bottom:6px;">${line}</p>`;
  }

  if (inList) html += '</ul>';
  return html;
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ─── Analysis Type Selector ─── */
function AnalysisTypeSelector({ selectedType, setSelectedType, disabled }) {
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2.5">
        <p className="section-label">Analiz Türü Seç</p>
        <span className="text-[10px]" style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
          {ANALYSIS_TYPES.length} seçenek
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ANALYSIS_TYPES.map(type => {
          const isSelected = selectedType === type.id;
          return (
            <button
              key={type.id}
              onClick={() => !disabled && setSelectedType(type.id)}
              disabled={disabled}
              className="p-3 rounded-xl text-left transition-all border outline-none"
              style={{
                background: isSelected ? 'var(--color-bg-card)' : 'var(--color-bg-secondary)',
                borderColor: isSelected ? 'var(--color-border-active)' : 'var(--color-border-subtle)',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-base leading-none">{type.icon}</span>
                <span
                  className="text-xs font-semibold flex-1"
                  style={{ color: isSelected ? 'var(--color-accent-primary)' : 'var(--color-text-primary)' }}
                >
                  {type.label}
                </span>
                {isSelected && (
                  <span
                    className="text-[8px] font-bold px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--color-accent-primary)', color: 'var(--text-on-accent)' }}
                  >
                    ✓
                  </span>
                )}
              </div>
              <p className="text-[10px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                {type.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Analysis Result ─── */
function AnalysisResult({ result, analysisType, onBack, onRerun }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { console.error('Copy failed', e); }
  };

  const typeInfo = ANALYSIS_TYPES.find(t => t.id === analysisType);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all"
            style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-muted)' }}
          >
            <ArrowLeft size={14} />
          </button>
          <span className="text-base leading-none">{typeInfo?.icon}</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {typeInfo?.label}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all"
            style={{
              background: 'var(--color-bg-card)',
              border: '1px solid var(--color-border-subtle)',
              color: copied ? 'var(--color-accent-teal)' : 'var(--color-text-muted)',
            }}
          >
            {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
            {copied ? 'Kopyalandı' : 'Kopyala'}
          </button>
          <button
            onClick={onRerun}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all"
            style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-muted)' }}
          >
            <RotateCcw size={12} />
            Tekrarla
          </button>
        </div>
      </div>

      {/* Content */}
      <div
        className="flex-1 overflow-y-auto pr-1"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(result) }}
      />
    </div>
  );
}

/* ─── History Item ─── */
function HistoryItem({ item, onClick }) {
  const typeInfo = ANALYSIS_TYPES.find(t => t.id === item.type);
  return (
    <button
      onClick={() => onClick(item)}
      className="w-full p-3 rounded-xl text-left transition-all border group"
      style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border-subtle)' }}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="text-sm leading-none">{typeInfo?.icon}</span>
          <span
            className="text-xs font-semibold transition-colors"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {typeInfo?.label}
          </span>
        </div>
        <ChevronRight size={12} style={{ color: 'var(--color-text-muted)' }} />
      </div>
      <div className="flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
        <Clock size={10} />
        {item.timestamp}
      </div>
    </button>
  );
}

/* ─── Main Panel ─── */
export default function AnalysisPanel({ isOpen, onClose }) {
  const [selectedType, setSelectedType] = useState('full');
  const [isRunning, setIsRunning] = useState(false);
  const [streamResult, setStreamResult] = useState('');
  const [finalResult, setFinalResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('notegraph_history') || '[]'); }
    catch { return []; }
  });
  const [viewingHistory, setViewingHistory] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef(null);
  const resultContainerRef = useRef(null);

  useEffect(() => {
    if (isRunning && resultContainerRef.current) {
      resultContainerRef.current.scrollTop = resultContainerRef.current.scrollHeight;
    }
  }, [streamResult, isRunning]);

  useEffect(() => {
    if (isRunning) {
      setElapsedTime(0);
      timerRef.current = setInterval(() => setElapsedTime(p => p + 0.1), 100);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  const handleRun = async () => {
    setIsRunning(true);
    setStreamResult('');
    setFinalResult(null);
    setError(null);
    setViewingHistory(null);

    try {
      const videoTitle = atomicNotes[0]?.videoTitle || 'YouTube Video';
      const result = await runAnalysis(selectedType, atomicNotes, videoTitle, partial => setStreamResult(partial));
      setFinalResult(result);

      const historyItem = {
        id: Date.now().toString(),
        type: selectedType,
        result,
        timestamp: new Date().toLocaleString('tr-TR'),
      };
      const newHistory = [historyItem, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('notegraph_history', JSON.stringify(newHistory));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleViewHistory = item => {
    setViewingHistory(item);
    setFinalResult(item.result);
    setStreamResult('');
    setError(null);
  };

  if (!isOpen) return null;

  const showResult = finalResult || streamResult;
  const showSetup = !showResult && !isRunning && !viewingHistory;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 backdrop-blur" />

      {/* Panel */}
      <div
        className="relative h-full flex flex-col animate-panel-slide modal-card"
        style={{ width: '520px', borderRadius: '0', borderRight: 'none', borderTop: 'none', borderBottom: 'none' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Panel Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--color-accent-primary)', color: 'var(--text-on-accent)' }}
            >
              <Sparkles size={15} />
            </div>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
                Gemini AI Analiz
              </h2>
              <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                100 yorumu yapay zeka ile derinlemesine analiz et
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all"
            style={{ background: 'transparent', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-muted)' }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">

          {/* Result view */}
          {(finalResult && !isRunning) ? (
            <AnalysisResult
              result={finalResult}
              analysisType={viewingHistory?.type || selectedType}
              onBack={() => { setFinalResult(null); setStreamResult(''); setViewingHistory(null); }}
              onRerun={handleRun}
            />
          ) : isRunning ? (
            /* Streaming */
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 mb-4 flex-shrink-0">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{ background: 'var(--color-accent-primary-faint)', border: '1px solid var(--color-border-active)' }}
                >
                  <Loader2 size={13} className="animate-spin" style={{ color: 'var(--color-accent-primary)' }} />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Analiz ediliyor</span>
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {elapsedTime.toFixed(1)}s
                  </span>
                </div>
              </div>
              <div
                ref={resultContainerRef}
                className="flex-1 overflow-y-auto pr-1"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(streamResult) }}
              />
            </div>
          ) : (
            /* Setup */
            <>
              <AnalysisTypeSelector
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                disabled={isRunning}
              />

              {/* Error */}
              {error && (
                <div
                  className="rounded-xl p-3 mb-4 flex items-start gap-2.5"
                  style={{ background: 'var(--negative-fill)', border: '1px solid rgba(251,113,133,0.20)' }}
                >
                  <AlertTriangle size={14} style={{ color: 'var(--color-accent-rose)', flexShrink: 0, marginTop: 1 }} />
                  <span className="text-xs leading-relaxed" style={{ color: 'var(--color-accent-rose)' }}>{error}</span>
                </div>
              )}

              {/* Data Summary */}
              <div
                className="rounded-xl p-4 mb-4"
                style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border-subtle)' }}
              >
                <p className="section-label mb-3">Analiz Edilecek Veri Seti</p>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { value: atomicNotes.length, label: 'Yorum' },
                    { value: new Set(atomicNotes.map(n => n.theme)).size, label: 'Tema' },
                    { value: 'Veritasium', label: 'Kanal' },
                  ].map(({ value, label }) => (
                    <div
                      key={label}
                      className="rounded-lg p-2.5 text-center"
                      style={{ background: 'var(--color-bg-primary)' }}
                    >
                      <div
                        className="font-bold leading-none mb-1"
                        style={{
                          fontSize: typeof value === 'number' ? '1.25rem' : '0.75rem',
                          color: 'var(--color-accent-primary)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {value}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{label}</div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                  Bir analiz türü seçip butona bas — Gemini AI yorumları okuyarak detaylı bir rapor hazırlayacak.
                </p>
              </div>

              {/* History */}
              {history.length > 0 && (
                <div className="mb-4">
                  <p className="section-label mb-2.5">Geçmiş Analizler</p>
                  <div className="flex flex-col gap-1.5">
                    {history.map(item => (
                      <HistoryItem key={item.id} item={item} onClick={handleViewHistory} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer CTA */}
        {showSetup && (
          <div
            className="px-5 py-4 flex-shrink-0"
            style={{ borderTop: '1px solid var(--color-border-subtle)' }}
          >
            <button
              onClick={handleRun}
              disabled={isRunning}
              className="btn-primary w-full py-3 rounded-xl text-sm font-bold"
              style={{ opacity: isRunning ? 0.4 : 1, cursor: isRunning ? 'not-allowed' : 'pointer' }}
            >
              {isRunning ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Analiz Ediliyor...
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  Analizi Başlat
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
