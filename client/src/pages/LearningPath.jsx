import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { api } from '../api';

const TABS = ['learning-path', 'generated-lessons', 'user-data'];

const TAB_META = {
  'learning-path': { label: '🗺️ Learning Path', file: 'learning-path.md' },
  'generated-lessons': { label: '✨ Generated Lessons', file: 'generated-lessons.md' },
  'user-data': { label: '📄 My Data', file: 'user-data.md' },
};

export default function LearningPath({ progress }) {
  const [tab, setTab] = useState('learning-path');
  const [contents, setContents] = useState({});
  const [loading, setLoading] = useState({});

  const fetchTab = async (key) => {
    if (contents[key]) return;
    setLoading(l => ({ ...l, [key]: true }));
    try {
      let data;
      if (key === 'learning-path') data = await api.getLearningPath();
      else if (key === 'generated-lessons') data = await api.getGeneratedLessons();
      else if (key === 'user-data') data = await api.getUserData();
      setContents(c => ({ ...c, [key]: data.content }));
    } finally {
      setLoading(l => ({ ...l, [key]: false }));
    }
  };

  useEffect(() => { fetchTab('learning-path'); }, []);
  useEffect(() => { fetchTab(tab); }, [tab]);

  const currentContent = contents[tab] || '';
  const isLoading = loading[tab];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🗺️ Learning Path & Data</h1>
        <p className="page-subtitle">
          All files live in your project folder — Claude Code reads and writes them directly
        </p>
      </div>

      {/* How-to banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(251,191,36,0.08) 100%)',
        border: '1px solid var(--border-bright)',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 24,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: 16,
      }}>
        {[
          {
            num: '1',
            title: 'Use the app',
            body: 'Complete lessons, case studies, and exercises. Every action writes to user-data.md automatically.',
          },
          {
            num: '2',
            title: 'Ask Claude Code',
            body: 'In your terminal: say "Read user-data.md and generate personalized lessons based on my progress."',
          },
          {
            num: '3',
            title: 'See it here',
            body: 'Claude Code writes to learning-path.md or generated-lessons.md — refresh this page to see new content.',
          },
        ].map(step => (
          <div key={step.num} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
              background: 'var(--primary)', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 800,
            }}>
              {step.num}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>{step.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>{step.body}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Prompt suggestions */}
      <div style={{ marginBottom: 24 }}>
        <div className="section-title">💬 Suggested Claude Code Prompts</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            'Read user-data.md and write a week-by-week learning path to learning-path.md',
            'Read user-data.md and generate 2 follow-up lessons targeting my gaps, write to generated-lessons.md',
            'Read user-data.md and review my exercise responses — give me detailed feedback in generated-lessons.md',
            'Read user-data.md and write a custom case study on a topic I haven\'t covered yet',
          ].map((prompt, i) => (
            <div key={i} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '8px 14px', fontSize: '0.8rem',
              color: 'var(--text-muted)', cursor: 'default', lineHeight: 1.4,
              maxWidth: 340,
            }}>
              <span style={{ color: 'var(--primary-light)', fontWeight: 600 }}>→ </span>
              <em>"{prompt}"</em>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {TABS.map(key => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              padding: '10px 18px',
              border: 'none', cursor: 'pointer',
              fontSize: '0.85rem', fontWeight: 600,
              borderBottom: tab === key ? '2px solid var(--primary-light)' : '2px solid transparent',
              color: tab === key ? 'var(--primary-light)' : 'var(--text-muted)',
              background: 'transparent',
              transition: 'all 0.15s',
              marginBottom: -1,
            }}
          >
            {TAB_META[key].label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 10 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            📁 {TAB_META[tab].file}
          </span>
          <button
            className="btn btn-ghost"
            onClick={() => { setContents(c => ({ ...c, [tab]: undefined })); fetchTab(tab); }}
            style={{ padding: '4px 12px', fontSize: '0.75rem' }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="loading-state"><div className="spinner" /> Loading {TAB_META[tab].file}...</div>
      ) : tab === 'user-data' ? (
        <UserDataView content={currentContent} progress={progress} />
      ) : (
        <div className="learning-path-content">
          <ReactMarkdown>{currentContent || '*No content yet.*'}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

function UserDataView({ content, progress }) {
  const [showRaw, setShowRaw] = useState(false);

  const total = (progress?.completedLessons?.length || 0) +
                (progress?.completedCases?.length || 0) +
                (progress?.completedExercises?.length || 0);

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'XP', value: progress?.xp ?? 0, color: 'var(--gold)' },
          { label: 'Level', value: progress?.levelName ?? '—', color: 'var(--primary-light)' },
          { label: 'Streak', value: `${progress?.streak ?? 0} days`, color: 'var(--green)' },
          { label: 'Completed', value: `${total} / 15`, color: 'var(--blue)' },
          { label: 'Badges', value: progress?.badges?.length ?? 0, color: 'var(--gold-light)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '12px 16px', minWidth: 100 }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          This file is auto-updated whenever you complete content or save exercise responses.
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-ghost"
            onClick={() => api.downloadUserData()}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
            title="Download user-data.md to feed into Claude Code locally"
          >
            ⬇ Download Profile
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => setShowRaw(r => !r)}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
          >
            {showRaw ? 'Rendered' : 'Raw Markdown'}
          </button>
        </div>
      </div>

      {showRaw ? (
        <pre style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 12, padding: 24, fontSize: '0.8rem',
          color: 'var(--text-muted)', lineHeight: 1.7,
          overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {content}
        </pre>
      ) : (
        <div className="learning-path-content">
          <ReactMarkdown>{content || '*No data yet.*'}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
