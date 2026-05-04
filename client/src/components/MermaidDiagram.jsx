import { useEffect, useState, useRef } from 'react';

let mermaidPromise = null;
let renderCounter = 0;

const themeVariables = {
  darkMode: true,
  background: '#0f0f20',
  primaryColor: '#1f1a3a',
  primaryTextColor: '#f0f0ff',
  primaryBorderColor: '#a78bfa',
  secondaryColor: '#143226',
  secondaryTextColor: '#e8fef5',
  secondaryBorderColor: '#34d399',
  tertiaryColor: '#3a2f0a',
  tertiaryTextColor: '#fef6d8',
  tertiaryBorderColor: '#fbbf24',
  lineColor: '#a78bfa',
  textColor: '#f0f0ff',
  mainBkg: '#1f1a3a',
  nodeBorder: '#a78bfa',
  nodeTextColor: '#f0f0ff',
  edgeLabelBackground: '#0f0f20',
  clusterBkg: '#0f0f20',
  clusterBorder: '#7c3aed',
  titleColor: '#f0f0ff',
  labelTextColor: '#f0f0ff',

  // ER diagram
  attributeBackgroundColorOdd: '#141428',
  attributeBackgroundColorEven: '#1a1a35',

  // Quadrant chart
  quadrant1Fill: 'rgba(139,92,246,0.18)',
  quadrant2Fill: 'rgba(96,165,250,0.15)',
  quadrant3Fill: 'rgba(100,116,139,0.12)',
  quadrant4Fill: 'rgba(52,211,153,0.15)',
  quadrant1TextFill: '#a78bfa',
  quadrant2TextFill: '#60a5fa',
  quadrant3TextFill: '#94a3b8',
  quadrant4TextFill: '#34d399',
  quadrantPointFill: '#fbbf24',
  quadrantPointTextFill: '#f0f0ff',
  quadrantTitleFill: '#f0f0ff',
  quadrantXAxisTextFill: '#8888bb',
  quadrantYAxisTextFill: '#8888bb',
  quadrantInternalBorderStrokeFill: '#374151',
  quadrantExternalBorderStrokeFill: '#7c3aed',
};

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        themeVariables,
        securityLevel: 'strict',
        fontFamily: 'Inter, system-ui, sans-serif',
        flowchart: { htmlLabels: true, curve: 'basis', useMaxWidth: true },
        er: { useMaxWidth: true },
        sequence: { useMaxWidth: true },
        quadrantChart: { useMaxWidth: true },
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

export default function MermaidDiagram({ chart }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState(null);
  const idRef = useRef(`mmd-${++renderCounter}`);

  useEffect(() => {
    let cancelled = false;
    if (!chart?.trim()) return;
    setError(null);
    setSvg('');
    loadMermaid().then(async (mermaid) => {
      try {
        const { svg } = await mermaid.render(idRef.current, chart.trim());
        if (!cancelled) setSvg(svg);
      } catch (err) {
        if (!cancelled) setError(err?.message || String(err));
      }
    });
    return () => { cancelled = true; };
  }, [chart]);

  if (error) {
    return (
      <div className="mermaid-error">
        <div className="mermaid-error-label">⚠️ Diagram render error</div>
        <pre>{error}</pre>
        <details>
          <summary>Source</summary>
          <pre>{chart}</pre>
        </details>
      </div>
    );
  }

  if (!svg) {
    return <div className="mermaid-loading">Rendering diagram…</div>;
  }

  return (
    <div className="mermaid-container" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
