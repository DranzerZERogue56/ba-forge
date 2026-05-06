import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const MODULE_META = {
  'process-modeling': { colorClass: 'module-pm', icon: '🗺️', label: 'Process Modeling' },
  'data-analysis': { colorClass: 'module-da', icon: '📊', label: 'Data Analysis' },
  'stakeholder-management': { colorClass: 'module-sm', icon: '🤝', label: 'Stakeholder Mgmt' },
};

const DIFFICULTY_STYLE = {
  'Beginner':     { color: '#34d399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.35)' },
  'Intermediate': { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', border: 'rgba(96,165,250,0.35)' },
  'Advanced':     { color: '#f87171', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.35)' },
};

export default function BitBooks() {
  const [bitbooks, setBitbooks] = useState([]);

  useEffect(() => { api.getBitBooks().then(setBitbooks); }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📘 Bit-Books</h1>
        <p className="page-subtitle">Hands-on interactive lessons — read a bit, do a bit, learn deeply</p>
      </div>

      <div style={{
        background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(251,191,36,0.08) 100%)',
        border: '1px solid var(--border-bright)',
        borderRadius: 12,
        padding: '18px 22px',
        marginBottom: 28,
        fontSize: '0.88rem',
        color: 'var(--text-muted)',
        lineHeight: 1.65
      }}>
        <strong style={{ color: 'var(--primary-light)', fontSize: '0.95rem' }}>📖 What's a bit-book?</strong>
        <br/><br/>
        Inspired by zyBooks. A bit-book is a multi-page interactive lesson where reading is interleaved with hands-on activities — multiple choice, drag-and-drop ordering, drag-into-categories, step-by-step diagram building, and short-answer reflection. You can't skim a bit-book; you have to *do* things to advance.
        <br/><br/>
        <span style={{ color: 'var(--green)' }}>● Concept Checks</span> · &nbsp;
        <span style={{ color: 'var(--blue)' }}>● Order the Steps</span> · &nbsp;
        <span style={{ color: 'var(--gold)' }}>● Sort into Categories</span> · &nbsp;
        <span style={{ color: 'var(--primary-light)' }}>● Step-by-step Reveals</span> · &nbsp;
        <span style={{ color: 'var(--text)' }}>● Reflection (saves to user-data.md)</span>
      </div>

      {bitbooks.length === 0 ? (
        <div className="loading-state"><div className="spinner" /> Loading bit-books...</div>
      ) : (
        <div className="card-grid card-grid-2">
          {bitbooks.map(bb => {
            const meta = MODULE_META[bb.module] || {};
            const diff = DIFFICULTY_STYLE[bb.difficulty] || DIFFICULTY_STYLE['Intermediate'];
            return (
              <Link
                key={bb.id}
                to={`/bitbooks/${bb.id}`}
                className={`card content-card ${meta.colorClass}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="content-card-header">
                  <div style={{ fontSize: '2.2rem' }}>{bb.icon || meta.icon}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    {bb.completed && <span className="completed-badge">✓ Done</span>}
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 700,
                      color: diff.color, background: diff.bg, border: `1px solid ${diff.border}`,
                      padding: '3px 9px', borderRadius: 4,
                      textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap',
                    }}>{bb.difficulty}</span>
                  </div>
                </div>
                <div className="content-card-title" style={{ fontSize: '1.1rem' }}>{bb.title}</div>
                <div className="content-card-desc">{bb.description}</div>
                <div style={{ marginTop: 4 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: 4 }}>
                    What you'll do:
                  </div>
                  {bb.objectives?.slice(0, 3).map((obj, i) => (
                    <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 3, display: 'flex', gap: 6 }}>
                      <span style={{ color: 'var(--primary-light)' }}>→</span> {obj}
                    </div>
                  ))}
                </div>
                <div className="content-card-footer">
                  <span className={`tag ${meta.colorClass}`}>{bb.moduleLabel}</span>
                  <span className="tag">{bb.pageCount} pages</span>
                  <span className="tag">{bb.activityCount} activities</span>
                  <span className="tag">~{bb.estimatedMinutes} min</span>
                  <span className="xp-tag">⭐ +{bb.xp} XP</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
