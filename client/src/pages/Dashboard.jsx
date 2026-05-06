import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const MODULE_META = {
  'process-modeling': { label: 'Process Modeling', icon: '🗺️', color: 'module-pm', href: '/lessons' },
  'data-analysis': { label: 'Data Analysis', icon: '📊', color: 'module-da', href: '/lessons' },
  'stakeholder-management': { label: 'Stakeholder Management', icon: '🤝', color: 'module-sm', href: '/lessons' },
};

export default function Dashboard({ progress }) {
  const [lessons, setLessons] = useState([]);
  const [cases, setCases] = useState([]);
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    Promise.all([api.getLessons(), api.getCases(), api.getExercises()]).then(
      ([l, c, e]) => { setLessons(l); setCases(c); setExercises(e); }
    );
  }, []);

  const moduleStats = Object.entries(MODULE_META).map(([key, meta]) => {
    const total = lessons.filter(l => l.module === key).length;
    const done = lessons.filter(l => l.module === key && l.completed).length;
    return { ...meta, key, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  });

  const nextLesson = lessons.find(l => !l.completed);
  const nextCase = cases.find(c => !c.completed);
  const nextExercise = exercises.find(e => !e.completed);

  const totalXp = progress.xp;
  const badges = progress.badges || [];

  return (
    <div>
      <div className="dashboard-welcome">
        <div className="welcome-text">
          <h2>Welcome back, Analyst 👋</h2>
          <p>
            {progress.levelName} · {progress.streak}-day streak ·{' '}
            {(progress.completedLessons?.length || 0) + (progress.completedCases?.length || 0) + (progress.completedExercises?.length || 0)} items completed
          </p>
        </div>
        <div className="welcome-xp">
          <div className="big-xp">{totalXp}</div>
          <div className="xp-unit">total XP</div>
        </div>
      </div>

      <div className="card-grid card-grid-3" style={{ marginBottom: 28 }}>
        {moduleStats.map(mod => (
          <Link key={mod.key} to={mod.href} className={`card module-card ${mod.color}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="module-icon-wrap">{mod.icon}</div>
            <div className="module-info">
              <div className="module-name">{mod.label}</div>
              <div className="module-count">{mod.done} / {mod.total} lessons</div>
              <div className="module-progress-bar">
                <div className="module-progress-fill" style={{ width: `${mod.pct}%` }} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="card-grid card-grid-2" style={{ marginBottom: 28 }}>
        <div>
          <div className="section-title">⚡ Up Next</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {nextLesson && (
              <Link to={`/lessons/${nextLesson.id}`} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                <span style={{ fontSize: '1.4rem' }}>📖</span>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lesson</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{nextLesson.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>+{nextLesson.xp} XP · ~{nextLesson.estimatedMinutes} min</div>
                </div>
              </Link>
            )}
            {nextCase && (
              <Link to={`/cases/${nextCase.id}`} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                <span style={{ fontSize: '1.4rem' }}>📋</span>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Case Study</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{nextCase.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>+{nextCase.xp} XP · ~{nextCase.estimatedMinutes} min</div>
                </div>
              </Link>
            )}
            {nextExercise && (
              <Link to={`/exercises/${nextExercise.id}`} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                <span style={{ fontSize: '1.4rem' }}>⚡</span>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Exercise</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{nextExercise.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>+{nextExercise.xp} XP · ~{nextExercise.estimatedMinutes} min</div>
                </div>
              </Link>
            )}
            {!nextLesson && !nextCase && !nextExercise && (
              <div className="empty-state">
                <div className="empty-icon">🏆</div>
                <p>All content completed! Generate a new learning path for stretch goals.</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="section-title">🏅 Badges Earned</div>
          {badges.length > 0 ? (
            <div className="badges-grid">
              {badges.map(b => (
                <div key={b.id} className="badge-chip" title={b.desc}>
                  {b.icon} {b.name}
                </div>
              ))}
            </div>
          ) : (
            <div className="badge-empty">Complete content to earn badges — your first is waiting!</div>
          )}

          <div style={{ marginTop: 20 }}>
            <div className="section-title">📊 Quick Stats</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Lessons Done', value: progress.completedLessons?.length || 0, total: 10, icon: '📖' },
                { label: 'Cases Done', value: progress.completedCases?.length || 0, total: 3, icon: '📋' },
                { label: 'Exercises Done', value: progress.completedExercises?.length || 0, total: 9, icon: '⚡' },
                { label: 'Bit-Books Done', value: progress.completedBitBooks?.length || 0, total: 1, icon: '📘' },
                { label: 'Badges Earned', value: badges.length, total: 9, icon: '🏅' },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.icon} {s.label}</span>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--gold)' }}>{s.value}</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: 2 }}>of {s.total} total</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
