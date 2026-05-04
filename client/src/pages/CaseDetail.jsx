import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function CaseDetail({ onComplete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseStudy, setCaseStudy] = useState(null);
  const [stage, setStage] = useState(0);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    api.getCase(id).then(setCaseStudy);
    setStage(0);
  }, [id]);

  if (!caseStudy) return <div className="loading-state"><div className="spinner" /> Loading case study...</div>;

  const stages = caseStudy.stages || [];
  const current = stages[stage];
  const isLastStage = stage === stages.length - 1;
  const isKeyLessons = isLastStage;

  const handleComplete = async () => {
    if (completing || caseStudy.completed) return;
    setCompleting(true);
    try {
      const { progress, xpEarned } = await api.completeCase(id);
      onComplete(xpEarned, progress);
      setCaseStudy(prev => ({ ...prev, completed: true }));
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('/cases')}>
        ← Back to Case Studies
      </button>

      <div className="lesson-header" style={{ marginBottom: 24 }}>
        <div className="lesson-module-tag">{caseStudy.moduleLabel} · Case Study</div>
        <div className="lesson-title">{caseStudy.title}</div>
        <div className="lesson-meta">
          <span>⭐ {caseStudy.xp} XP</span>
          <span>⏱ ~{caseStudy.estimatedMinutes} min</span>
          <span>📑 {stages.length} stages</span>
          {caseStudy.completed && <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ Completed</span>}
        </div>
      </div>

      <div className="stage-progress">
        {stages.map((_, i) => (
          <div
            key={i}
            className={`stage-pip ${i === stage ? 'active' : i < stage ? 'done' : ''}`}
          />
        ))}
      </div>

      <div className="stage-card">
        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
          Stage {stage + 1} of {stages.length}
        </div>
        <div className="stage-title">{current.title}</div>
        <div className="stage-body">{current.content}</div>

        {current.analysis && (
          <div className="analysis-box">
            <div className="analysis-label">🧠 Analysis Prompt</div>
            <div className="analysis-text">{current.analysis}</div>
          </div>
        )}

        {current.guidance && (
          <div className="guidance-box">
            <div className="guidance-label">💡 BA Mentor Guidance</div>
            <div className="guidance-text">{current.guidance}</div>
          </div>
        )}
      </div>

      <div className="lesson-actions">
        <button
          className="btn btn-ghost"
          onClick={() => setStage(s => Math.max(0, s - 1))}
          disabled={stage === 0}
        >
          ← Previous Stage
        </button>

        {isKeyLessons ? (
          caseStudy.completed ? (
            <span className="completed-badge" style={{ padding: '10px 16px', fontSize: '0.88rem' }}>✓ Already Completed</span>
          ) : (
            <button className="btn btn-gold" onClick={handleComplete} disabled={completing}>
              {completing ? 'Saving...' : `⭐ Mark Complete (+${caseStudy.xp} XP)`}
            </button>
          )
        ) : (
          <button className="btn btn-primary" onClick={() => setStage(s => s + 1)}>
            Next Stage →
          </button>
        )}
      </div>
    </div>
  );
}
