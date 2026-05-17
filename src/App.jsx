import { useState } from 'react';
import {
  LayoutDashboard, Network, Zap, ExternalLink, Sparkles,
  MessageSquare, HelpCircle, X, Info
} from 'lucide-react';
import BoardView from './components/BoardView';
import GraphView from './components/GraphView';
import AnalysisPanel from './components/AnalysisPanel';
import './index.css';

const HELP_ITEMS = [
  {
    icon: <LayoutDashboard size={13} />,
    title: 'Tema Görünümü',
    desc: 'Yorumlar 8 tema sütununda listelenir. Bir karta tıklayarak tam yorumu görebilirsiniz.',
  },
  {
    icon: <Network size={13} />,
    title: 'Bilgi Grafiği',
    desc: 'Tüm yorumlar ağ haritasında görselleştirilir. Düğümlere tıkla, ara çubuğuyla filtrele.',
  },
  {
    icon: <Sparkles size={13} />,
    title: 'AI Analiz',
    desc: '"AI ile Analiz Et" butonuyla Gemini ile derin yorum analizi başlatabilirsiniz.',
  },
  {
    icon: <MessageSquare size={13} />,
    title: 'Duygu Etiketleri',
    desc: 'Her yorum otomatik olarak Pozitif · Negatif · Soru · Öneri · Nötr olarak etiketlenir.',
  },
];

export default function App() {
  const [activeView, setActiveView] = useState('board');
  const [isAnalysisPanelOpen, setIsAnalysisPanelOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--surface-0)' }}>

      {/* ── Top Navigation ── */}
      <header className="glass border-b flex-shrink-0 z-20" style={{ borderColor: 'var(--color-border-subtle)' }}>
        <div className="flex items-center justify-between px-5 h-14">

          {/* Left: Brand + Nav */}
          <div className="flex items-center gap-5">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div
                className="flex items-center justify-center w-7 h-7 rounded-lg"
                style={{ background: 'var(--color-accent-primary)', color: 'var(--text-on-accent)' }}
              >
                <Zap size={14} strokeWidth={2.5} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold tracking-tight " style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
                  NoteGraph
                </span>
                <span className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)', letterSpacing: '0.04em' }}>
                  BETA
                </span>
              </div>
            </div>

            {/* Separator */}
            <div className="w-px h-4" style={{ background: 'var(--color-border-subtle)' }} />

            {/* Primary Nav */}
            <nav className="flex items-center gap-1">
              <button
                className={`nav-tab ${activeView === 'board' ? 'active' : ''}`}
                onClick={() => setActiveView('board')}
              >
                <LayoutDashboard size={14} />
                Tema Görünümü
              </button>
              <button
                className={`nav-tab ${activeView === 'graph' ? 'active' : ''}`}
                onClick={() => setActiveView('graph')}
              >
                <Network size={14} />
                Bilgi Grafiği
              </button>
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Source link */}
            <a
              href="https://www.youtube.com/watch?v=SVTPv4sI_Jc"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                color: 'var(--color-text-muted)',
                background: 'transparent',
                border: '1px solid var(--color-border-subtle)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = 'var(--color-text-secondary)';
                e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = 'var(--color-text-muted)';
                e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              Veritasium
              <ExternalLink size={10} />
            </a>

            {/* Help */}
            <button
              onClick={() => setShowHelp(p => !p)}
              className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
              style={{
                background: showHelp ? 'var(--color-bg-card)' : 'transparent',
                border: `1px solid ${showHelp ? 'var(--color-border-subtle)' : 'var(--color-border-subtle)'}`,
                color: showHelp ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              }}
              title="Nasıl kullanılır?"
            >
              <HelpCircle size={14} />
            </button>

            {/* CTA */}
            <button
              onClick={() => setIsAnalysisPanelOpen(true)}
              className="btn-primary"
            >
              <Sparkles size={14} />
              AI ile Analiz Et
            </button>
          </div>
        </div>
      </header>

      {/* ── Help Drawer ── */}
      {showHelp && (
        <div
          className="animate-help-in flex-shrink-0 border-b"
          style={{ background: 'var(--color-bg-primary)', borderColor: 'var(--color-border-subtle)' }}
        >
          <div className="flex items-start gap-8 px-5 py-3.5">
            <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
              <Info size={12} style={{ color: 'var(--color-text-muted)' }} />
              <span className="section-label">Nasıl Kullanılır</span>
            </div>
            <div className="flex flex-1 items-start gap-8 flex-wrap">
              {HELP_ITEMS.map(item => (
                <div key={item.title} className="flex items-start gap-2 min-w-0">
                  <span className="mt-0.5 flex-shrink-0" style={{ color: 'var(--color-accent-primary)' }}>{item.icon}</span>
                  <div>
                    <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{item.title}</p>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowHelp(false)}
              className="flex-shrink-0 mt-0.5"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Video Context Bar ── */}
      <div
        className="flex items-center gap-5 px-5 flex-shrink-0 border-b"
        style={{ height: '44px', background: 'var(--color-bg-primary)', borderColor: 'var(--color-border-subtle)' }}
      >
        {/* Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-1 h-4 rounded-full flex-shrink-0" style={{ background: 'var(--color-accent-primary)' }} />
          <span className="text-sm font-semibold truncate " style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
            The CIA's Worst New Tech Idea?
          </span>
        </div>

        {/* Separator */}
        <div className="w-px h-4 flex-shrink-0" style={{ background: 'var(--color-border-subtle)' }} />

        {/* Metrics */}
        <div className="flex items-center gap-5">
          {[
            { label: 'Toplam Yorum', value: '5.105' },
            { label: 'Analiz Edilen', value: '100' },
            { label: 'Tema Kümesi', value: '8' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-baseline gap-1.5">
              <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-mono)' }}>
                {value}
              </span>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Live indicator */}
        <div className="ml-auto flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#34d399' }}></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: '#34d399' }}></span>
          </span>
          <span className="text-[10px] font-semibold tracking-wider uppercase" style={{ color: 'var(--color-text-muted)' }}>
            Canlı
          </span>
        </div>
      </div>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {activeView === 'board' ? <BoardView /> : <GraphView />}
      </main>

      {/* ── Analysis Panel ── */}
      <AnalysisPanel
        isOpen={isAnalysisPanelOpen}
        onClose={() => setIsAnalysisPanelOpen(false)}
      />
    </div>
  );
}
