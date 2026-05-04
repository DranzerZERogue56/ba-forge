import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const MODULE_META = {
  'process-modeling': { label: 'Process Modeling', icon: '🗺️', colorClass: 'module-pm' },
  'data-analysis': { label: 'Data Analysis', icon: '📊', colorClass: 'module-da' },
  'stakeholder-management': { label: 'Stakeholder Management', icon: '🤝', colorClass: 'module-sm' },
};

export default function LessonPage() {
  const [lessons, setLessons] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => { api.getLessons().then(setLessons); }, []);

  const modules = ['all', 'process-modeling', 'data-analysis', 'stakeholder-management'];
  const displayed = filter === 'all' ? lessons : lessons.filter(l => l.module === filter);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📖 Lessons</h1>
        <p className="page-subtitle">9 guided lessons across 3 modules — each tailored to your CS background</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {modules.map(m => (
          <button
            key={m}
            onClick={() => setFilter(m)}
            className={`btn ${filter === m ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '6px 14px', fontSize: '0.82rem' }}
          >
            {m === 'all' ? 'All Modules' : MODULE_META[m]?.label}
          </button>
        ))}
      </div>

      {['process-modeling', 'data-analysis', 'stakeholder-management']
        .filter(m => filter === 'all' || filter === m)
        .map(module => {
          const meta = MODULE_META[module];
          const moduleLessons = displayed.filter(l => l.module === module);
          if (!moduleLessons.length) return null;

          return (
            <div key={module} style={{ marginBottom: 32 }}>
              <div className="section-title">
                {meta.icon} {meta.label}
                <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {moduleLessons.filter(l => l.completed).length} / {moduleLessons.length} complete
                </span>
              </div>
              <div className="card-grid card-grid-3">
                {moduleLessons.map(lesson => (
                  <Link key={lesson.id} to={`/lessons/${lesson.id}`} className={`card content-card ${meta.colorClass}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="content-card-header">
                      <div className="content-card-title">{lesson.title}</div>
                      {lesson.completed && <span className="completed-badge">✓ Done</span>}
                    </div>
                    <div className="content-card-desc">{lesson.description}</div>
                    <div className="content-card-footer">
                      <span className={`tag ${meta.colorClass}`}>{meta.label}</span>
                      <span className="tag">~{lesson.estimatedMinutes} min</span>
                      <span className="xp-tag">⭐ +{lesson.xp} XP</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
}
