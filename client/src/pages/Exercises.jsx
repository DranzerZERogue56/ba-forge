import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const MODULE_META = {
  'process-modeling': { colorClass: 'module-pm', icon: '🗺️' },
  'data-analysis': { colorClass: 'module-da', icon: '📊' },
  'stakeholder-management': { colorClass: 'module-sm', icon: '🤝' },
};

export default function Exercises() {
  const [exercises, setExercises] = useState([]);

  useEffect(() => { api.getExercises().then(setExercises); }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⚡ Interactive Exercises</h1>
        <p className="page-subtitle">AI-guided hands-on practice — chat with a BA mentor to work through real challenges</p>
      </div>

      <div style={{
        background: 'rgba(139,92,246,0.08)',
        border: '1px solid var(--border-bright)',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 24,
        fontSize: '0.88rem',
        color: 'var(--text-muted)',
        lineHeight: 1.6
      }}>
        <strong style={{ color: 'var(--primary-light)' }}>How exercises work:</strong> Each exercise opens a chat with an AI BA mentor who guides you through a real-world scenario. There are no right/wrong answers — the goal is to think, discuss, and develop your BA reasoning. Complete at least 6 exchanges before marking done.
      </div>

      <div className="card-grid card-grid-3">
        {exercises.map(ex => {
          const meta = MODULE_META[ex.module] || {};
          return (
            <Link key={ex.id} to={`/exercises/${ex.id}`} className={`card content-card ${meta.colorClass}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="content-card-header">
                <div style={{ fontSize: '2rem' }}>{meta.icon}</div>
                {ex.completed && <span className="completed-badge">✓ Done</span>}
              </div>
              <div className="content-card-title">{ex.title}</div>
              <div className="content-card-desc">{ex.description}</div>
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: 6 }}>Objectives:</div>
                {ex.objectives?.slice(0, 2).map((obj, i) => (
                  <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 3, display: 'flex', gap: 6 }}>
                    <span style={{ color: 'var(--primary-light)' }}>→</span> {obj}
                  </div>
                ))}
              </div>
              <div className="content-card-footer">
                <span className={`tag ${meta.colorClass}`}>{ex.moduleLabel}</span>
                <span className="tag">AI-Guided</span>
                <span className="xp-tag">⭐ +{ex.xp} XP</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
