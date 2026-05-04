import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function ExerciseDetail({ onComplete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [responses, setResponses] = useState([]);
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [saved, setSaved] = useState({});

  useEffect(() => {
    api.getExercise(id).then(ex => {
      setExercise(ex);
      const existing = ex.savedResponses || [];
      setResponses(existing);
      // Pre-fill saved map
      const s = {};
      existing.forEach((r, i) => { if (r?.response) s[i] = true; });
      setSaved(s);
      // Start at first unanswered prompt
      const firstUnanswered = ex.prompts?.findIndex((_, i) => !existing[i]?.response);
      setCurrentPrompt(firstUnanswered === -1 ? 0 : Math.max(0, firstUnanswered));
    });
  }, [id]);

  useEffect(() => {
    // Load draft from saved responses when switching prompts
    setDraft(responses[currentPrompt]?.response || '');
  }, [currentPrompt, responses]);

  if (!exercise) return <div className="loading-state"><div className="spinner" /> Loading exercise...</div>;

  const prompts = exercise.prompts || [];
  const answeredCount = prompts.filter((_, i) => saved[i]).length;
  const allAnswered = answeredCount === prompts.length;
  const prompt = prompts[currentPrompt];

  const handleSave = async () => {
    if (!draft.trim() || saving) return;
    setSaving(true);
    try {
      const { responses: updated } = await api.saveExerciseResponse(id, currentPrompt, draft.trim());
      setResponses(updated);
      setSaved(prev => ({ ...prev, [currentPrompt]: true }));
      // Auto-advance to next unanswered prompt
      const next = prompts.findIndex((_, i) => i > currentPrompt && !saved[i] && i !== currentPrompt);
      if (next !== -1) setTimeout(() => setCurrentPrompt(next), 300);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async () => {
    if (completing || exercise.completed) return;
    setCompleting(true);
    try {
      const { progress, xpEarned } = await api.completeExercise(id);
      onComplete(xpEarned, progress);
      setExercise(prev => ({ ...prev, completed: true }));
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('/exercises')}>
        ← Back to Exercises
      </button>

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
          {exercise.moduleLabel} · Exercise
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{exercise.title}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, minHeight: 'calc(100vh - 220px)' }}>

        {/* Left sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10 }}>📋 Scenario</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>{exercise.scenario}</div>
          </div>

          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10 }}>🎯 Objectives</div>
            {exercise.objectives?.map((obj, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 7, lineHeight: 1.5 }}>
                <span style={{ color: 'var(--primary-light)', flexShrink: 0 }}>→</span> {obj}
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 12 }}>📊 Progress</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {prompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPrompt(i)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    background: i === currentPrompt ? 'var(--primary-glow)' : 'transparent',
                    borderLeft: `3px solid ${i === currentPrompt ? 'var(--primary)' : saved[i] ? 'var(--green)' : 'var(--border)'}`,
                    textAlign: 'left', transition: 'all 0.15s'
                  }}
                >
                  <span style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    background: saved[i] ? 'var(--green-dark)' : i === currentPrompt ? 'var(--primary)' : 'var(--bg-input)',
                    border: `1px solid ${saved[i] ? 'var(--green)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', color: 'white', fontWeight: 700
                  }}>
                    {saved[i] ? '✓' : i + 1}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: i === currentPrompt ? 'var(--text)' : 'var(--text-muted)', fontWeight: i === currentPrompt ? 600 : 400 }}>
                    {p.label}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>{answeredCount} / {prompts.length} answered</span>
                <span>{Math.round((answeredCount / prompts.length) * 100)}%</span>
              </div>
              <div style={{ height: 4, background: 'var(--bg-input)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 2, transition: 'width 0.4s ease',
                  background: allAnswered ? 'var(--green)' : 'var(--primary)',
                  width: `${(answeredCount / prompts.length) * 100}%`
                }} />
              </div>
            </div>
          </div>

          <div style={{
            background: 'rgba(139,92,246,0.06)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '14px 16px', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6
          }}>
            <strong style={{ color: 'var(--primary-light)', display: 'block', marginBottom: 6 }}>💡 Your responses save to user-data.md</strong>
            Ask Claude Code to read your responses and generate personalized follow-up lessons.
          </div>
        </div>

        {/* Right: current prompt */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {prompt && (
            <>
              <div className="card" style={{ padding: '24px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary-light)' }}>
                    {prompt.label}
                  </div>
                  {saved[currentPrompt] && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--green)', fontWeight: 700, background: 'var(--green-glow)', border: '1px solid rgba(52,211,153,0.3)', padding: '2px 8px', borderRadius: 4 }}>
                      ✓ Saved
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.95rem', color: 'var(--text)', lineHeight: 1.75, whiteSpace: 'pre-wrap', marginBottom: 16 }}>
                  {prompt.question}
                </div>

                <div style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--gold)', marginBottom: 6 }}>💡 Hint</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{prompt.hint}</div>
                </div>
              </div>

              <div className="card" style={{ padding: '20px 24px', flex: 1 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10 }}>
                  Your Response
                </div>
                <textarea
                  style={{
                    width: '100%', minHeight: 220,
                    background: 'var(--bg-input)', border: '1px solid var(--border)',
                    borderRadius: 8, padding: '14px 16px',
                    color: 'var(--text)', fontFamily: 'Inter, sans-serif',
                    fontSize: '0.9rem', lineHeight: 1.7, resize: 'vertical', outline: 'none',
                    transition: 'border-color 0.15s'
                  }}
                  placeholder="Write your analysis here... Be specific and think through the scenario carefully."
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setCurrentPrompt(p => Math.max(0, p - 1))}
                      disabled={currentPrompt === 0}
                      style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                    >
                      ← Prev
                    </button>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setCurrentPrompt(p => Math.min(prompts.length - 1, p + 1))}
                      disabled={currentPrompt === prompts.length - 1}
                      style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                    >
                      Next →
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="btn btn-primary"
                      onClick={handleSave}
                      disabled={saving || !draft.trim()}
                      style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                    >
                      {saving ? 'Saving...' : saved[currentPrompt] ? '↻ Update Response' : '💾 Save Response'}
                    </button>
                    {allAnswered && (
                      exercise.completed ? (
                        <span className="completed-badge" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>✓ Completed</span>
                      ) : (
                        <button className="btn btn-gold" onClick={handleComplete} disabled={completing}>
                          {completing ? 'Saving...' : `⭐ Complete (+${exercise.xp} XP)`}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
