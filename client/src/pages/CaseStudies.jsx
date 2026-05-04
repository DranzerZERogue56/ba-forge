import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const DIFFICULTY_COLOR = { Intermediate: 'var(--blue)', Advanced: 'var(--red)' };

export default function CaseStudies() {
  const [cases, setCases] = useState([]);

  useEffect(() => { api.getCases().then(setCases); }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📋 Case Studies</h1>
        <p className="page-subtitle">Real-world business scenarios — analyze, reason, and apply your BA skills</p>
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: '1fr' }}>
        {cases.map(c => (
          <Link key={c.id} to={`/cases/${c.id}`} className="card content-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="content-card-header">
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                  {c.moduleLabel}
                </div>
                <div className="content-card-title" style={{ fontSize: '1.1rem' }}>{c.title}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                {c.completed && <span className="completed-badge">✓ Done</span>}
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: DIFFICULTY_COLOR[c.difficulty] || 'var(--text-muted)',
                  background: 'var(--bg-input)',
                  border: `1px solid ${DIFFICULTY_COLOR[c.difficulty] || 'var(--border)'}33`,
                  padding: '3px 8px',
                  borderRadius: 4
                }}>
                  {c.difficulty}
                </span>
              </div>
            </div>
            <div className="content-card-desc">{c.description}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {c.tags?.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
              <span className="xp-tag">⭐ +{c.xp} XP</span>
              <span className="tag">~{c.estimatedMinutes} min</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
