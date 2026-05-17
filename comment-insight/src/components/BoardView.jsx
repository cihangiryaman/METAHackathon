import { useState } from 'react';
import { videos, atomicNotes, channelAnalytics, SENTIMENT } from '../data/mockData.js';
import {
  ThumbsUp,
  MessageSquare,
  Youtube,
  TrendingUp,
  Lightbulb,
  Hash,
  Crown,
} from 'lucide-react';

// ─── Global CSS injected once ─────────────────────────────────────────────────

const BOARD_STYLES = `
  @keyframes bvPulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(0,255,136,0.55), 0 0 8px rgba(0,255,136,0.65);
      transform: scale(1);
    }
    50% {
      box-shadow: 0 0 0 6px rgba(0,255,136,0), 0 0 18px rgba(0,255,136,0.35);
      transform: scale(1.18);
    }
  }
  .bv-pulse { animation: bvPulse 2.2s ease-in-out infinite; }

  @keyframes bvBarIn {
    from { width: 0 !important; }
  }
  .bv-bar { animation: bvBarIn 1.1s cubic-bezier(0.4,0,0.2,1) both; }

  /* Thin scrollbar for dark theme */
  .bv-scroll::-webkit-scrollbar        { width: 4px; height: 4px; }
  .bv-scroll::-webkit-scrollbar-track  { background: transparent; }
  .bv-scroll::-webkit-scrollbar-thumb  { background: rgba(255,255,255,0.1); border-radius: 2px; }
  .bv-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.22); }
`;

// ─── Style constants (avoids repetition) ─────────────────────────────────────

const SECTION_LABEL = {
  fontSize: 10,
  fontWeight: 700,
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
};

const DIVIDER = {
  height: 1,
  background: 'rgba(255,255,255,0.05)',
  margin: '0 0 20px 0',
};

// ─── SentimentProgressBar ─────────────────────────────────────────────────────

function SentimentProgressBar({ sentimentKey, count, total }) {
  const s = SENTIMENT[sentimentKey];
  if (!s) return null;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div style={{ marginBottom: 11 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: s.color,
              boxShadow: `0 0 5px ${s.color}`,
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1 }}>{s.label}</span>
        </div>
        <span style={{ fontSize: 11, color: s.color, fontWeight: 700, letterSpacing: '0.02em' }}>
          {pct}%
        </span>
      </div>

      <div
        style={{
          height: 4,
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          className="bv-bar"
          style={{
            height: '100%',
            width: `${pct}%`,
            background: s.color,
            borderRadius: 2,
            boxShadow: `0 0 8px ${s.color}88`,
          }}
        />
      </div>
    </div>
  );
}

// ─── StatCell (used in the analytics strip) ───────────────────────────────────

function StatCell({ value, label, color }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontSize: 18,
          fontWeight: 700,
          color,
          letterSpacing: '-0.02em',
          lineHeight: 1,
          marginBottom: 4,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 9,
          color: '#475569',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
        }}
      >
        {label}
      </div>
    </div>
  );
}

// ─── NoteCard ─────────────────────────────────────────────────────────────────

function NoteCard({ note }) {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const s = SENTIMENT[note.sentiment] ?? SENTIMENT.neutral;

  return (
    <article
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={() => setExpanded(prev => !prev)}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setExpanded(prev => !prev)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${s.border}`,
        boxShadow: hovered
          ? `0 6px 24px ${s.color}28, 0 0 0 1px ${s.border}`
          : `0 0 8px ${s.color}14`,
        borderRadius: 8,
        padding: 12,
        cursor: 'pointer',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'transform 0.15s ease, box-shadow 0.18s ease',
        userSelect: 'none',
        outline: 'none',
        flexShrink: 0,
      }}
    >
      {/* ── Row 1: badges + vote count ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
          marginBottom: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          {/* Sentiment pill */}
          <span
            style={{
              background: s.bg,
              color: s.color,
              border: `1px solid ${s.border}`,
              borderRadius: 999,
              padding: '2px 8px',
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              lineHeight: 1.6,
            }}
          >
            {s.label}
          </span>

          {/* Owner badge */}
          {note.isOwner && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                background: 'rgba(0,229,255,0.1)',
                color: '#00e5ff',
                border: '1px solid rgba(0,229,255,0.28)',
                borderRadius: 999,
                padding: '2px 6px',
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '0.07em',
                lineHeight: 1.5,
              }}
            >
              <Crown size={8} />
              OWNER
            </span>
          )}
        </div>

        {/* Vote count */}
        {note.voteCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
            <ThumbsUp size={10} color="#475569" />
            <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>
              {note.voteCount.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* ── Row 2: atomic note text (3-line clamp when collapsed) ── */}
      <p
        style={{
          margin: '0 0 8px 0',
          fontSize: 12,
          lineHeight: 1.55,
          color: '#e2e8f0',
          ...(expanded
            ? {}
            : {
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 3,
              }),
        }}
      >
        {note.atomicNote}
      </p>

      {/* ── Row 3: expanded original comment ── */}
      {expanded && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 6,
            padding: '8px 10px',
            marginBottom: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              marginBottom: 5,
            }}
          >
            <MessageSquare size={9} color="#475569" />
            <span
              style={{
                fontSize: 9,
                color: '#475569',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              Original Comment
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 11,
              lineHeight: 1.62,
              color: '#94a3b8',
              fontStyle: 'italic',
            }}
          >
            "{note.originalComment}"
          </p>
        </div>
      )}

      {/* ── Row 4: author + timestamp ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: 10,
            color: '#475569',
            fontFamily: '"Courier New", Courier, monospace',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {note.author}
        </span>
        <span style={{ fontSize: 10, color: '#334155', flexShrink: 0 }}>
          {note.timestamp}
        </span>
      </div>
    </article>
  );
}

// ─── VideoColumn ──────────────────────────────────────────────────────────────

function VideoColumn({ video }) {
  const notes = atomicNotes.filter(n => n.videoId === video.id);

  return (
    <div
      style={{
        width: 272,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 12,
        borderTop: `3px solid ${video.color}`,
        maxHeight: '100%',
        overflow: 'hidden',
      }}
    >
      {/* ── Column header ── */}
      <div
        style={{
          padding: '12px 14px 10px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0,
        }}
      >
        {/* Title + platform badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 13,
              fontWeight: 600,
              color: '#e2e8f0',
              lineHeight: 1.35,
              flex: 1,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 2,
            }}
          >
            {video.title}
          </h3>

          {/* YT platform badge */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              background: `${video.color}1a`,
              color: video.color,
              border: `1px solid ${video.color}44`,
              borderRadius: 6,
              padding: '3px 7px',
              fontSize: 9,
              fontWeight: 700,
              flexShrink: 0,
              letterSpacing: '0.04em',
              lineHeight: 1,
            }}
          >
            <Youtube size={10} />
            YT
          </span>
        </div>

        {/* Channel name + comment count */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: '#64748b',
              fontFamily: '"Courier New", Courier, monospace',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {video.channel}
          </span>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: `${video.color}18`,
              color: video.color,
              borderRadius: 999,
              padding: '2px 8px',
              fontSize: 10,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            <MessageSquare size={9} />
            {video.commentsCount.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ── Scrollable notes area ── */}
      <div
        className="bv-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {notes.length === 0 ? (
          <p
            style={{
              margin: 0,
              textAlign: 'center',
              fontSize: 12,
              color: '#334155',
              paddingTop: 32,
            }}
          >
            No notes found
          </p>
        ) : (
          notes.map(note => <NoteCard key={note.id} note={note} />)
        )}
      </div>
    </div>
  );
}

// ─── AnalyticsPanel ───────────────────────────────────────────────────────────

function AnalyticsPanel() {
  const {
    trendSummary,
    sentimentDistribution,
    topThemes,
    contentSuggestions,
    reactionRates,
  } = channelAnalytics;

  const total = Object.values(sentimentDistribution).reduce((a, b) => a + b, 0);
  const { engagementRate, likeRatio, commentSentimentScore } = reactionRates;

  return (
    <div
      style={{
        width: 320,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(0,0,0,0.28)',
        borderLeft: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          padding: '16px 18px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexShrink: 0,
        }}
      >
        <div
          className="bv-pulse"
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#00ff88',
            flexShrink: 0,
          }}
        />
        <h2
          style={{
            margin: 0,
            fontSize: 13,
            fontWeight: 700,
            color: '#e2e8f0',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          Channel Intelligence
        </h2>
      </div>

      {/* ── Scrollable body ── */}
      <div
        className="bv-scroll"
        style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}
      >
        {/* ── Section: Audience Trend ── */}
        <section style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 9 }}>
            <TrendingUp size={12} color="#64748b" />
            <span style={SECTION_LABEL}>Audience Trend</span>
          </div>

          <div style={{ position: 'relative' }}>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: '#94a3b8',
                lineHeight: 1.65,
              }}
            >
              {trendSummary}
            </p>
            {/* Gradient fade at the bottom of the text block */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 28,
                background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.28))',
                pointerEvents: 'none',
              }}
            />
          </div>
        </section>

        <div style={DIVIDER} />

        {/* ── Section: Sentiment Distribution ── */}
        <section style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <Hash size={12} color="#64748b" />
            <span style={SECTION_LABEL}>Duygu Dağılımı</span>
          </div>

          {Object.entries(sentimentDistribution).map(([key, count]) => (
            <SentimentProgressBar
              key={key}
              sentimentKey={key}
              count={count}
              total={total}
            />
          ))}
        </section>

        <div style={DIVIDER} />

        {/* ── Section: Top Themes ── */}
        <section style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Hash size={12} color="#64748b" />
            <span style={SECTION_LABEL}>Top Themes</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {topThemes.slice(0, 5).map((theme, i) => (
              <div
                key={i}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  borderRadius: 999,
                  padding: '4px 10px',
                }}
              >
                <Hash size={9} color="#64748b" />
                <span style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1 }}>
                  {theme.label}
                </span>
                <span
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 999,
                    padding: '1px 5px',
                    fontSize: 9,
                    color: '#64748b',
                    fontWeight: 700,
                  }}
                >
                  {theme.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div style={DIVIDER} />

        {/* ── Section: Content Suggestions ── */}
        <section style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Lightbulb size={12} color="#64748b" />
            <span style={SECTION_LABEL}>Önerilen İçerik Fikirleri</span>
          </div>

          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}
          >
            {contentSuggestions.map((suggestion, i) => (
              <li
                key={i}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}
              >
                <span
                  style={{
                    color: '#bf5af2',
                    flexShrink: 0,
                    fontSize: 11,
                    marginTop: 1,
                    lineHeight: 1.55,
                  }}
                >
                  ▸
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    lineHeight: 1.55,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitBoxOrient: 'vertical',
                    WebkitLineClamp: 2,
                  }}
                >
                  {suggestion}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ── Stats strip ── */}
      <div
        style={{
          padding: '14px 18px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(0,0,0,0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          flexShrink: 0,
        }}
      >
        <StatCell value={`${engagementRate}%`} label="Engagement" color="#00ff88" />

        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.07)' }} />

        <StatCell value={`${likeRatio}%`} label="Like Ratio" color="#0a84ff" />

        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.07)' }} />

        <StatCell
          value={`${commentSentimentScore > 0 ? '+' : ''}${commentSentimentScore}`}
          label="Sentiment"
          color={commentSentimentScore >= 0 ? '#00ff88' : '#ff4560'}
        />
      </div>
    </div>
  );
}

// ─── BoardView (default export) ───────────────────────────────────────────────

export default function BoardView() {
  return (
    <>
      <style>{BOARD_STYLES}</style>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Left: horizontally scrollable Kanban columns */}
        <div
          className="bv-scroll"
          style={{
            flex: 1,
            overflowX: 'auto',
            overflowY: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: 16,
              padding: 20,
              minWidth: 'max-content',
              height: '100%',
              boxSizing: 'border-box',
            }}
          >
            {videos.map(video => (
              <VideoColumn key={video.id} video={video} />
            ))}
          </div>
        </div>

        {/* Right: fixed analytics panel */}
        <AnalyticsPanel />
      </div>
    </>
  );
}
