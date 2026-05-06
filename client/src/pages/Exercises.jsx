import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const MODULE_META = {
  'process-modeling': { colorClass: 'module-pm', icon: '🗺️', label: 'Process Modeling' },
  'data-analysis': { colorClass: 'module-da', icon: '📊', label: 'Data Analysis' },
  'stakeholder-management': { colorClass: 'module-sm', icon: '🤝', label: 'Stakeholder Mgmt' },
};

const DIFFICULTY_STYLE = {
  'Beginner':          { color: '#34d399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.35)' },
  'Standard':          { color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', border: 'rgba(96,165,250,0.35)' },
  'Long Intermediate': { color: '#f87171', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.35)' },
};

const DIFFICULTY_ORDER = { 'Beginner': 0, 'Standard': 1, 'Long Intermediate': 2 };

export default function Exercises() {
  const [exercises, setExercises] = useState([]);

  useEffect(() => { api.getExercises().then(setExercises); }, []);

  const modules = ['process-modeling', 'data-analysis', 'stakeholder-management'];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⚡ Interactive Exercises</h1>
        <p className="page-subtitle">Guided worksheet exercises across three difficulty tiers — your responses save to user-data.md</p>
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
        <strong style={{ color: 'var(--primary-light)' }}>How exercises work:</strong> Each exercise gives you a scenario and a sequence of guided prompts. Write your response to each, save as you go — every answer is appended to <code style={{ color: 'var(--primary-light)', background: 'var(--bg-input)', padding: '1px 5px', borderRadius: 3, fontSize: '0.82rem' }}>user-data.md</code> so Claude Code can build personalized lessons from your thinking.
        <br /><br />
        <span style={{ color: 'var(--green)' }}>● Beginner</span> — 3 prompts, ~15 min · &nbsp;
        <span style={{ color: 'var(--blue)' }}>● Standard</span> — 5 prompts, ~30 min · &nbsp;
        <span style={{ color: 'var(--red)' }}>● Long Intermediate</span> — 10 prompts, ~90 min
      </div>

      {modules.map(modKey => {
        const meta = MODULE_META[modKey];
        const inModule = exercises
          .filter(e => e.module === modKey)
          .sort((a, b) => (DIFFICULTY_ORDER[a.difficulty] ?? 99) - (DIFFICULTY_ORDER[b.difficulty] ?? 99));

        if (inModule.length === 0) return null;

        return (
          <div key={modKey} style={{ marginBottom: 32 }}>
            <div className="section-title">
              {meta.icon} {meta.label}
              <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                {inModule.filter(e => e.completed).length} / {inModule.length} done
              </span>
            </div>

            <div className="card-grid card-grid-3">
              {inModule.map(ex => {
                const diffStyle = DIFFICULTY_STYLE[ex.difficulty] || DIFFICULTY_STYLE['Standard'];
                return (
                  <Link
                    key={ex.id}
                    to={`/exercises/${ex.id}`}
                    className={`card content-card ${meta.colorClass}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="content-card-header">
                      <div style={{ fontSize: '1.6rem' }}>{meta.icon}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        {ex.completed && <span className="completed-badge">✓ Done</span>}
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: diffStyle.color,
                          background: diffStyle.bg,
                          border: `1px solid ${diffStyle.border}`,
                          padding: '3px 9px',
                          borderRadius: 4,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          whiteSpace: 'nowrap',
                        }}>
                          {ex.difficulty || 'Standard'}
                        </span>
                      </div>
                    </div>
                    <div className="content-card-title">{ex.title}</div>
                    <div className="content-card-desc">{ex.description}</div>
                    <div style={{ marginTop: 4 }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: 4 }}>Objectives:</div>
                      {ex.objectives?.slice(0, 2).map((obj, i) => (
                        <div key={i} style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 2, display: 'flex', gap: 6 }}>
                          <span style={{ color: 'var(--primary-light)' }}>→</span> {obj}
                        </div>
                      ))}
                    </div>
                    <div className="content-card-footer">
                      <span className="tag">{ex.prompts?.length ?? 0} prompts</span>
                      <span className="tag">~{ex.estimatedMinutes} min</span>
                      <span className="xp-tag">⭐ +{ex.xp} XP</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
