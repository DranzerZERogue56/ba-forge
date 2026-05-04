import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import MermaidDiagram from '../components/MermaidDiagram';

const MODULE_COLORS = {
  'process-modeling': 'module-pm',
  'data-analysis': 'module-da',
  'stakeholder-management': 'module-sm',
};

function renderContent(text) {
  if (!text) return null;
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3).replace(/^\n/, '');
      // Detect mermaid blocks by language hint
      const mermaidMatch = inner.match(/^mermaid\n([\s\S]*)$/);
      if (mermaidMatch) {
        return <MermaidDiagram key={i} chart={mermaidMatch[1]} />;
      }
      return <pre key={i}><code>{inner}</code></pre>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

export default function LessonDetail({ onComplete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [visited, setVisited] = useState(new Set([0]));
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    api.getLesson(id).then(setLesson);
    setCurrentSection(0);
    setVisited(new Set([0]));
  }, [id]);

  if (!lesson) return <div className="loading-state"><div className="spinner" /> Loading lesson...</div>;

  const colorClass = MODULE_COLORS[lesson.module] || '';
  const sections = lesson.sections || [];
  const section = sections[currentSection];
  const allVisited = sections.every((_, i) => visited.has(i));

  const goToSection = (idx) => {
    setCurrentSection(idx);
    setVisited(prev => new Set([...prev, idx]));
  };

  const handleNext = () => {
    if (currentSection < sections.length - 1) {
      goToSection(currentSection + 1);
    }
  };

  const handleComplete = async () => {
    if (completing || lesson.completed) return;
    setCompleting(true);
    try {
      const { progress, xpEarned } = await api.completeLesson(id);
      onComplete(xpEarned, progress);
      setLesson(prev => ({ ...prev, completed: true }));
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('/lessons')}>
        ← Back to Lessons
      </button>

      <div className={`lesson-header ${colorClass}`} style={{ '--module-glow': `var(--module-${lesson.module === 'process-modeling' ? 'pm' : lesson.module === 'data-analysis' ? 'da' : 'sm'}-glow)` }}>
        <div className="lesson-module-tag">{lesson.moduleLabel}</div>
        <div className="lesson-title">{lesson.title}</div>
        <div className="lesson-meta">
          <span>⭐ {lesson.xp} XP</span>
          <span>⏱ ~{lesson.estimatedMinutes} min</span>
          <span>📄 {sections.length} sections</span>
          {lesson.completed && <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ Completed</span>}
        </div>
        {lesson.objectives?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginBottom: 8 }}>
              Learning Objectives
            </div>
            <ul className="objectives-list">
              {lesson.objectives.map((obj, i) => <li key={i}>{obj}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center' }}>
        {sections.map((s, i) => (
          <button
            key={i}
            onClick={() => goToSection(i)}
            className="section-dot"
            title={s.title}
            style={{
              background: i === currentSection ? 'var(--primary-light)' : visited.has(i) ? 'var(--green)' : 'var(--border)',
              transform: i === currentSection ? 'scale(1.4)' : 'scale(1)',
            }}
          />
        ))}
        <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginLeft: 8 }}>
          {currentSection + 1} / {sections.length}
        </span>
      </div>

      {section && (
        <div className={`lesson-section ${section.type}`}>
          <div className="section-type-label">
            {section.type === 'text' ? '📝 Content' :
             section.type === 'tip' ? '💡 CS Translation' :
             section.type === 'example' ? '🔍 Real-World Example' :
             section.type === 'activity' ? '🎯 Practice Activity' :
             section.type === 'definition' ? '📌 Definition' : section.type}
          </div>
          <div className="section-heading">{section.title}</div>
          <div className="section-content">{renderContent(section.content)}</div>
        </div>
      )}

      <div className="lesson-actions">
        <button
          className="btn btn-ghost"
          onClick={() => goToSection(Math.max(0, currentSection - 1))}
          disabled={currentSection === 0}
        >
          ← Previous
        </button>

        <div style={{ display: 'flex', gap: 10 }}>
          {currentSection < sections.length - 1 ? (
            <button className="btn btn-primary" onClick={handleNext}>
              Next Section →
            </button>
          ) : lesson.completed ? (
            <span className="completed-badge" style={{ padding: '10px 16px', fontSize: '0.88rem' }}>✓ Already Completed</span>
          ) : (
            <button
              className="btn btn-gold"
              onClick={handleComplete}
              disabled={completing}
            >
              {completing ? 'Saving...' : `⭐ Complete Lesson (+${lesson.xp} XP)`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
