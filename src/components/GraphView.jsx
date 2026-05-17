import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Search, Maximize2, Info } from 'lucide-react';
import { atomicNotes, buildGraphData } from '../data/mockData';

// ===== Error Boundary =====
import { Component } from 'react';
class GraphErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex items-center justify-center text-[var(--color-text-muted)]">
          <div className="text-center">
            <p className="text-lg mb-2">Graf yüklenirken hata oluştu</p>
            <button
              className="text-sm text-[var(--color-accent-primary)] hover:underline"
              onClick={() => this.setState({ hasError: false })}
            >
              Tekrar dene
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ===== Tooltip Component =====
function GraphTooltip({ node, position }) {
  if (!node || node.type === 'center') return null;

  return (
    <div
      className="graph-tooltip fixed animate-fade-in-up"
      style={{
        left: Math.min(position.x + 15, window.innerWidth - 320),
        top: Math.min(position.y - 10, window.innerHeight - 200),
        zIndex: 1000,
      }}
    >
      {node.type === 'theme' ? (
        <>
          <div className="text-xs font-semibold mb-1" style={{ color: node.color }}>
            📂 {node.label}
          </div>
          <div className="text-[11px] text-[var(--color-text-muted)]">
            {node.noteCount} atomik not bu temada
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-[10px] font-mono" style={{ color: node.color }}>
              {node.author}
            </span>
            <span className={`badge badge-${node.sentiment}`}>
              {node.sentiment === 'positive' ? 'Pozitif' :
               node.sentiment === 'negative' ? 'Negatif' :
               node.sentiment === 'question' ? 'Soru' :
               node.sentiment === 'suggestion' ? 'Öneri' : 'Nötr'}
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
            {node.fullText && node.fullText.length > 200
              ? node.fullText.substring(0, 197) + '...'
              : node.fullText}
          </p>
          <div className="mt-1.5 pt-1.5 border-t border-[var(--color-border-subtle)]">
            <span className="text-[10px] text-[var(--color-text-muted)]">Tema: {node.theme}</span>
          </div>
        </>
      )}
    </div>
  );
}

// ===== Legend Component =====
function GraphLegend() {
  const items = [
    { label: 'Ana Düğüm', color: 'var(--color-accent-primary)', shape: '●' },
    { label: 'Tema Kümesi', color: 'var(--color-accent-primary)', shape: '◆' },
    { label: 'Pozitif', color: 'var(--color-accent-primary)', shape: '●' },
    { label: 'Negatif', color: 'var(--color-accent-primary)', shape: '●' },
    { label: 'Soru', color: 'var(--color-accent-primary)', shape: '●' },
    { label: 'Nötr', color: 'var(--color-accent-primary)', shape: '●' },
  ];

  return (
    <div className="absolute bottom-4 left-4 card-neon p-3 z-10" style={{ minWidth: 140 }}>
      <div className="flex items-center gap-1.5 mb-2">
        <Info size={12} className="text-[var(--color-text-muted)]" />
        <span className="text-[10px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Lejant</span>
      </div>
      <div className="space-y-1.5">
        {items.map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <span style={{ color: item.color, fontSize: 10 }}>{item.shape}</span>
            <span className="text-[11px] text-[var(--color-text-muted)]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== Stats Overlay =====
function GraphStats({ graphData }) {
  const themeNodes = graphData.nodes.filter(n => n.type === 'theme');
  const noteNodes = graphData.nodes.filter(n => n.type === 'note');

  return (
    <div className="absolute top-4 right-4 card-neon p-3 z-10" style={{ minWidth: 160 }}>
      <div className="text-[10px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider mb-2">
        Graf İstatistikleri
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-[var(--color-text-muted)]">Tema Kümeleri</span>
          <span className="font-mono text-[var(--color-accent-primary)]">{themeNodes.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--color-text-muted)]">Atomik Notlar</span>
          <span className="font-mono text-[var(--color-accent-primary)]">{noteNodes.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--color-text-muted)]">Bağlantılar</span>
          <span className="font-mono text-[var(--color-accent-primary)]">{graphData.links.length}</span>
        </div>
      </div>
    </div>
  );
}

// ===== Inner Graph Component =====
function ForceGraphInner() {
  const graphRef = useRef();
  const containerRef = useRef();
  const [hoveredNode, setHoveredNode] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [isReady, setIsReady] = useState(false);

  // Build graph data once - deep clone to avoid mutation issues
  const graphData = useMemo(() => {
    const data = buildGraphData(atomicNotes);
    return {
      nodes: data.nodes.map(n => ({ ...n })),
      links: data.links.map(l => ({ ...l })),
    };
  }, []);

  // Filter nodes by search
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return graphData;

    const lower = searchTerm.toLowerCase();
    const matchingNodeIds = new Set();
    matchingNodeIds.add('center');

    graphData.nodes.forEach(node => {
      if (
        node.label?.toLowerCase().includes(lower) ||
        node.fullText?.toLowerCase().includes(lower) ||
        node.author?.toLowerCase().includes(lower) ||
        node.theme?.toLowerCase().includes(lower)
      ) {
        matchingNodeIds.add(node.id);
        if (node.type === 'note' && node.theme) {
          matchingNodeIds.add(`theme-${node.theme}`);
        }
      }
      if (node.type === 'theme') {
        matchingNodeIds.add(node.id);
      }
    });

    return {
      nodes: graphData.nodes.filter(n => matchingNodeIds.has(n.id)).map(n => ({ ...n })),
      links: graphData.links.filter(l => {
        const srcId = typeof l.source === 'object' ? l.source.id : l.source;
        const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
        return matchingNodeIds.has(srcId) && matchingNodeIds.has(tgtId);
      }).map(l => ({
        source: typeof l.source === 'object' ? l.source.id : l.source,
        target: typeof l.target === 'object' ? l.target.id : l.target,
        color: l.color,
      })),
    };
  }, [graphData, searchTerm]);

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      handleResize();
      setIsReady(true);
    }, 100);

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, []);

  // Center graph after it renders
  useEffect(() => {
    if (isReady && graphRef.current) {
      const timer = setTimeout(() => {
        graphRef.current.zoomToFit(600, 80);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isReady]);

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  // Custom node painting
  const paintNode = useCallback((node, ctx, globalScale) => {
    // Guard: skip if coordinates aren't initialized yet
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) return;

    const fontSize = node.type === 'center' ? 14 / globalScale :
                     node.type === 'theme' ? 11 / globalScale :
                     8 / globalScale;

    const radius = node.type === 'center' ? 18 :
                   node.type === 'theme' ? 10 + (node.noteCount || 0) * 0.5 :
                   4 + (node.val || 4) * 0.3;

    // Glow effect
    if (node.type === 'center' || node.type === 'theme') {
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = `${node.color}15`;
      ctx.fill();
    }

    // Main circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

    if (node.type === 'center') {
      ctx.fillStyle = '#DCD7C9';
    } else if (node.type === 'theme') {
      ctx.fillStyle = `${node.color}cc`;
    } else {
      ctx.fillStyle = `${node.color}99`;
    }
    ctx.fill();

    // Border
    ctx.strokeStyle = `${node.color}66`;
    ctx.lineWidth = node.type === 'center' ? 2 : 1;
    ctx.stroke();

    // Labels for center and theme nodes
    if (node.type === 'center' || node.type === 'theme') {
      ctx.font = `${node.type === 'center' ? 'bold' : '500'} ${fontSize}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (node.type === 'center') {
        ctx.fillStyle = '#2C3639';
        ctx.fillText(node.label, node.x, node.y);
      } else {
        ctx.fillStyle = '#DCD7C9';
        ctx.fillText(node.label, node.x, node.y + radius + fontSize + 2);
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden"
      onMouseMove={handleMouseMove}
      style={{ background: 'var(--color-bg-primary)' }}
    >
      {/* Search Bar */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="card-neon flex items-center px-3 py-2 gap-2" style={{ minWidth: 240 }}>
          <Search size={14} className="text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Düğüm ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-sm text-[var(--color-text-primary)] outline-none flex-1 placeholder-[var(--color-text-muted)]"
          />
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute top-4 left-[280px] z-10 flex items-center gap-1">
        <button
          className="card-neon p-2 hover:bg-[var(--color-bg-card)] transition-colors"
          onClick={() => graphRef.current?.zoomToFit(400, 60)}
          title="Sığdır"
        >
          <Maximize2 size={14} className="text-[var(--color-text-muted)]" />
        </button>
      </div>

      {/* Graph */}
      {isReady && dimensions.width > 0 && (
        <ForceGraph2D
          ref={graphRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={filteredData}
          nodeCanvasObject={paintNode}
          nodePointerAreaPaint={(node, color, ctx) => {
            if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) return;
            const radius = node.type === 'center' ? 18 :
                           node.type === 'theme' ? 14 : 6;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
          }}
          linkColor={link => link.color || '#e2e8f0'}
          linkWidth={link => {
            const srcType = typeof link.source === 'object' ? link.source.type : null;
            return srcType === 'center' ? 1.5 : 0.6;
          }}
          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={1.5}
          linkDirectionalParticleSpeed={0.003}
          linkDirectionalParticleColor={link => link.color || '#94a3b8'}
          backgroundColor="transparent"
          onNodeHover={node => setHoveredNode(node || null)}
          onNodeClick={node => {
            if (graphRef.current && node) {
              graphRef.current.centerAt(node.x, node.y, 500);
              graphRef.current.zoom(3, 500);
            }
          }}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          cooldownTicks={100}
          warmupTicks={50}
          enableNodeDrag={true}
        />
      )}

      {/* Legend */}
      <GraphLegend />

      {/* Stats */}
      <GraphStats graphData={filteredData} />

      {/* Tooltip */}
      <GraphTooltip node={hoveredNode} position={mousePos} />

      {/* Grid Pattern Background */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.03]" style={{ zIndex: -1 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--color-border-subtle)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

// ===== Main Graph View (with Error Boundary) =====
export default function GraphView() {
  return (
    <GraphErrorBoundary>
      <ForceGraphInner />
    </GraphErrorBoundary>
  );
}
