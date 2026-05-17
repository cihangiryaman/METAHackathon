import { useState } from 'react';
import {
  MessageSquare, ThumbsUp, Heart, Sparkles,
  TrendingUp, Lightbulb, BarChart3, User, X,
  BookOpen, Tag, Info, ChevronDown, ChevronUp
} from 'lucide-react';
import {
  atomicNotes, themeColumns, getSentimentStats, trendAnalysis, zettelkastenNotes
} from '../data/mockData';

// ===== Sentiment Badge =====
const SENTIMENT_LABELS = {
  positive: 'Pozitif',
  negative: 'Negatif',
  neutral: 'Nötr',
  question: 'Soru',
  suggestion: 'Öneri',
};

function SentimentBadge({ sentiment }) {
  return (
    <span className={`badge badge-${sentiment}`}>
      {SENTIMENT_LABELS[sentiment] || sentiment}
    </span>
  );
}

// ===== Comment Card (Accordion Panel) =====
function NoteCard({ note, index }) {
  const [isOpen, setIsOpen] = useState(false);

  const borderColors = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#94a3b8',
    question: '#f59e0b',
    suggestion: '#BBE1FA'
  };

  return (
    <div
      className={`card-neon p-4 cursor-pointer animate-fade-in-up transition-all duration-300 ${isOpen ? 'bg-[var(--surface-3)] border-[var(--accent)] shadow-none' : 'hover:border-[var(--accent)] hover:bg-[var(--surface-3)]'
        }`}
      style={{ animationDelay: `${index * 50}ms`, borderLeftColor: borderColors[note.sentiment] || 'transparent', borderLeftWidth: '3px' }}
      onClick={() => setIsOpen(!isOpen)}
      title={isOpen ? "Daralt" : "Genişlet"}
    >
      {/* Card Header: Author + Sentiment */}
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-[var(--surface-3)] border border-[var(--line-1)] flex items-center justify-center flex-shrink-0">
            <User size={12} className="text-[var(--text-3)]" />
          </div>
          <span className="text-sm text-[var(--accent)] truncate font-semibold">
            {note.author}
          </span>
        </div>
        <SentimentBadge sentiment={note.sentiment} />
      </div>

      {/* Comment Summary / Full Text */}
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[1000px]' : 'max-h-[4rem]'}`}>
        <p className={`text-xs text-[var(--text-3)] leading-relaxed mb-3 ${!isOpen && 'line-clamp-3'}`}>
          {note.fullText}
        </p>
      </div>

      {/* Footer: Engagement Metrics + Time */}
      <div className="flex items-center justify-between border-t border-[var(--line-1)] pt-3 mt-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-sm text-[var(--text-3)]" title="Beğeni sayısı">
            <ThumbsUp size={14} />
            <span className="font-mono">{note.voteCount}</span>
          </span>
          <span className="flex items-center gap-1.5 text-sm text-[var(--text-3)]" title="Yanıt sayısı">
            <MessageSquare size={14} />
            <span className="font-mono">{note.replyCount}</span>
          </span>
          {note.hasCreatorHeart && (
            <span className="flex items-center gap-1 text-xs text-[var(--accent)]" title="Kanal sahibi beğendi">
              <Heart size={12} fill="currentColor" />
              <span>Kanal sahibi</span>
            </span>
          )}
        </div>
        <span className="text-[10px] opacity-50 text-[var(--text-1)] flex items-center gap-1">
          {note.publishedTimeText}
          <span className="text-[var(--accent)] ml-1 transition-transform duration-300 opacity-100">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </span>
      </div>
    </div>
  );
}

// ===== Progress Bar =====
function ProgressBar({ value, max, color, label, percentage }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between mb-1.5">
        <span className="text-xs text-[var(--text-2)]">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[var(--text-3)]">({value} yorum)</span>
          <span className="text-xs font-mono font-bold" style={{ color }}>{Math.round(pct)}%</span>
        </div>
      </div>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}



// ===== Summary Panel (Right Column) =====
function SummaryPanel() {
  const stats = getSentimentStats(atomicNotes);
  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  const sentimentItems = [
    { label: 'Pozitif', value: stats.positive, color: 'var(--accent)' },
    { label: 'Negatif', value: stats.negative, color: 'var(--accent)' },
    { label: 'Nötr', value: stats.neutral, color: 'var(--accent)' },
    { label: 'Soru', value: stats.question, color: 'var(--accent)' },
    { label: 'Öneri', value: stats.suggestion, color: 'var(--accent)' },
  ];

  return (
    <div className="h-full flex flex-col gap-4 pr-4 animate-slide-in-right">
      {/* Panel Title */}
      <div className="flex items-center gap-2 px-1">
        <Info size={13} className="text-[var(--text-3)]" />
        <span className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider">Özet & İçgörüler</span>
      </div>

      {/* Trend Card */}
      <div className="card-neon p-4 border border-[var(--accent)]">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={15} className="text-[var(--accent)]" />
          <h3 className="text-sm font-semibold text-[var(--text-1)]">Kitle Trendi</h3>
          <span className="text-[10px] text-[var(--text-3)] ml-auto">100 yorum</span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl font-bold text-[var(--accent)]">
            {trendAnalysis.overallSentiment}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-[var(--surface-1)] rounded-lg p-2.5 text-center">
            <div className="text-[var(--accent)] font-bold text-lg leading-none mb-1">{trendAnalysis.engagement.totalComments}</div>
            <div className="text-[var(--text-3)] text-[10px]">Analiz Edilen</div>
          </div>
          <div className="bg-[var(--surface-1)] rounded-lg p-2.5 text-center">
            <div className="text-[var(--accent)] font-bold text-lg leading-none mb-1">{trendAnalysis.engagement.avgVotes}</div>
            <div className="text-[var(--text-3)] text-[10px]">Ort. Beğeni</div>
          </div>
          <div className="bg-[var(--surface-1)] rounded-lg p-2.5 text-center">
            <div className="text-[var(--accent)] font-bold text-lg leading-none mb-1">{trendAnalysis.engagement.withReplies}</div>
            <div className="text-[var(--text-3)] text-[10px]">Yanıtlı Yorum</div>
          </div>
          <div className="bg-[var(--surface-1)] rounded-lg p-2.5 text-center">
            <div className="text-[var(--accent)] font-bold text-lg leading-none mb-1">{trendAnalysis.engagement.channelOwner}</div>
            <div className="text-[var(--text-3)] text-[10px]">Kanal Sahibi</div>
          </div>
        </div>
      </div>

      {/* Sentiment Distribution */}
      <div className="card-neon p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 size={15} className="text-[var(--accent)]" />
          <h3 className="text-sm font-semibold text-[var(--text-1)]">Duygu Dağılımı</h3>
        </div>
        <p className="text-[10px] text-[var(--text-3)] mb-3 leading-relaxed">
          Yorumların duygusal tonuna göre dağılımı
        </p>
        {sentimentItems.map(item => (
          <ProgressBar
            key={item.label}
            label={item.label}
            value={item.value}
            max={total}
            color={item.color}
          />
        ))}
      </div>

      {/* Top Themes */}
      <div className="card-neon p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={15} className="text-[var(--accent)]" />
          <h3 className="text-sm font-semibold text-[var(--text-1)]">En Çok Konuşulan</h3>
        </div>
        <p className="text-[10px] text-[var(--text-3)] mb-3">Yorum sayısına göre sıralı temalar</p>
        <div className="space-y-2">
          {trendAnalysis.topThemes.map(([theme, count], i) => (
            <div key={theme} className="flex items-center justify-between text-xs bg-[var(--surface-1)] rounded-lg px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className="text-[var(--accent)] font-mono font-bold w-4 text-[10px]">#{i + 1}</span>
                <span className="text-[var(--text-2)]">{theme}</span>
              </div>
              <span className="font-mono text-[var(--accent)] bg-[var(--surface-3)] px-1.5 py-0.5 rounded text-[10px]">
                {count} yorum
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Content Ideas */}
      <div className="card-neon p-4 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb size={15} className="text-[var(--accent)]" />
          <h3 className="text-sm font-semibold text-[var(--text-1)]">Önerilen İçerik Fikirleri</h3>
        </div>
        <p className="text-[10px] text-[var(--text-3)] mb-3 leading-relaxed">
          Yorumların örüntülerine dayanarak AI tarafından üretilmiştir
        </p>
        <div className="space-y-2.5">
          {trendAnalysis.contentIdeas.map((idea, i) => (
            <div key={i} className="bg-[var(--surface-1)] rounded-lg p-3 group hover:bg-[var(--surface-3)] transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)]">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-base">{idea.icon}</span>
                <span className="text-xs font-semibold text-[var(--text-1)] group-hover:text-[var(--accent)] transition-colors">
                  {idea.title}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-3)] leading-relaxed pl-6">
                {idea.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== Column Header Colors =====
const COLUMN_COLORS = {
  'Bilimsel Şüphecilik': 'var(--accent)',
  'İçerik Kalitesi': 'var(--accent)',
  'Kanal Sahipliği': 'var(--accent)',
  'Teknik Tartışma': 'var(--accent)',
  'Askeri / İstihbarat': 'var(--accent)',
  'Kişisel Deneyim': 'var(--accent)',
  'Sponsorluk / Reklam': 'var(--accent)',
  'Genel Yorum': 'var(--accent)',
};

const THEME_ICONS = {
  'Bilimsel Şüphecilik': '🔬',
  'İçerik Kalitesi': '🎬',
  'Kanal Sahipliği': '🏢',
  'Teknik Tartışma': '⚛️',
  'Askeri / İstihbarat': '🎖️',
  'Kişisel Deneyim': '💭',
  'Sponsorluk / Reklam': '📢',
  'Genel Yorum': '💬',
};

// ===== Zettelkasten Note Box =====
function ZettelkastenBox({ note }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-xl p-3.5 mb-3 bg-[var(--surface-3)] border border-[var(--line-1)]">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <BookOpen size={12} className="text-[var(--accent)] flex-shrink-0" />
        <span className="text-[10px] font-mono font-bold text-[var(--accent)] px-1.5 py-0.5 rounded bg-[var(--surface-1)]">
          {note.id}
        </span>
        <span className="text-[10px] text-[var(--text-3)] uppercase tracking-wider">Atomik Not</span>
      </div>
      <h3 className="text-xs font-bold text-[var(--text-1)] mb-1.5">{note.title}</h3>
      <p className={`text-[11px] text-[var(--text-2)] leading-relaxed mb-2.5 ${!expanded ? 'line-clamp-2' : ''}`}>
        {note.concept}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {note.tags.map(tag => (
            <span key={tag} className="flex items-center gap-0.5 text-[9px] font-mono text-[var(--accent)] bg-[var(--surface-1)] border border-[var(--line-1)] px-1.5 py-0.5 rounded">
              <Tag size={7} />
              {tag.replace('#', '')}
            </span>
          ))}
        </div>
        <button
          onClick={() => setExpanded(p => !p)}
          className="text-[10px] text-[var(--accent)] hover:underline ml-2 flex-shrink-0"
        >
          {expanded ? 'Daralt' : 'Genişlet'}
        </button>
      </div>
    </div>
  );
}

// ===== Main Board View =====
export default function BoardView() {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  const columns = Object.entries(themeColumns)
    .sort((a, b) => b[1].notes.length - a[1].notes.length);

  const [selectedTheme, setSelectedTheme] = useState(columns[0][0]);

  const currentData = themeColumns[selectedTheme];
  const currentZettelkasten = zettelkastenNotes[selectedTheme];

  return (
    <div className="flex-1 flex overflow-hidden bg-[var(--surface-1)]">

      {/* Left Sidebar: Theme List */}
      <div className="w-[300px] border-r border-[var(--line-1)] flex flex-col bg-[var(--surface-2)] flex-shrink-0 z-10">
        <div className="p-5 border-b border-[var(--line-1)]">
          <h2 className="text-xs font-bold text-[var(--text-3)] uppercase tracking-widest">Temalar</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1.5">
          {columns.map(([theme, data]) => (
            <button
              key={theme}
              onClick={() => setSelectedTheme(theme)}
              className={`flex items-center justify-between p-3 rounded-xl transition-all border outline-none text-left ${selectedTheme === theme
                  ? 'bg-[var(--surface-3)] border-[var(--accent)] shadow-sm'
                  : 'bg-transparent border-transparent hover:bg-[var(--surface-3)] hover:border-[var(--line-1)]'
                }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-lg flex-shrink-0">{THEME_ICONS[theme] || '📝'}</span>
                <span className={`text-sm font-semibold truncate ${selectedTheme === theme ? 'text-[var(--text-1)]' : 'text-[var(--text-2)]'}`}>
                  {theme}
                </span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md flex-shrink-0 ml-2 ${selectedTheme === theme
                  ? 'bg-[var(--accent)] text-[var(--surface-1)] font-bold'
                  : 'bg-[var(--surface-1)] border border-[var(--line-1)] text-[var(--text-3)]'
                }`}>
                {data.notes.length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Middle: Theme Content Feed */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[var(--surface-1)] relative">
        {/* Theme Header */}
        <div className="px-8 py-6 border-b border-[var(--line-1)] bg-[var(--surface-1)] flex-shrink-0 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--surface-3)] border border-[var(--line-1)] flex items-center justify-center text-2xl shadow-sm">
              {THEME_ICONS[selectedTheme] || '📝'}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-display text-[var(--text-1)]">{selectedTheme}</h1>
              <p className="text-xs text-[var(--text-3)] mt-1 font-medium">{currentData.notes.length} yorum filtrelendi</p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <div className="max-w-3xl mx-auto w-full flex flex-col gap-10 pb-12">

            {/* AI Synthesis (Zettelkasten) */}
            {currentZettelkasten && (
              <div className="animate-fade-in-up">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={16} className="text-[var(--accent)]" />
                  <h3 className="text-xs font-bold text-[var(--text-1)] uppercase tracking-widest">AI Sentezi</h3>
                </div>
                <ZettelkastenBox note={currentZettelkasten} />
              </div>
            )}

            {/* Comments Feed */}
            <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-2 mb-4 border-b border-[var(--line-1)] pb-2">
                <MessageSquare size={16} className="text-[var(--text-3)]" />
                <h3 className="text-xs font-bold text-[var(--text-3)] uppercase tracking-widest">Yorumlar</h3>
              </div>
              <div className="flex flex-col gap-4">
                {currentData.notes.map((note, i) => (
                  <NoteCard key={note.id} note={note} index={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Summary Toggle & Drawer */}
      {!isSummaryOpen && (
        <button
          onClick={() => setIsSummaryOpen(true)}
          className="bg-[var(--surface-2)] border-l border-[var(--line-1)] px-2 hover:bg-[var(--surface-3)] transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer z-20"
          title="Özet ve İçgörüleri Aç"
        >
          <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }} className="text-[10px] text-[var(--text-3)] tracking-widest uppercase group-hover:text-[var(--text-1)] transition-colors">
            Özet & İçgörüler
          </span>
        </button>
      )}

      {isSummaryOpen && (
        <div className="border-l border-[var(--line-1)] w-[360px] flex-shrink-0 bg-[var(--surface-1)] flex flex-col h-full animate-slide-in-right relative shadow-2xl z-20">
          <button
            onClick={() => setIsSummaryOpen(false)}
            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--surface-3)] text-[var(--text-3)] transition-colors z-10"
            title="Kapat"
          >
            <X size={16} />
          </button>
          <div className="overflow-y-auto pl-4 py-4 pr-2 flex-1 mt-6">
            <SummaryPanel />
          </div>
        </div>
      )}

    </div>
  );
}
