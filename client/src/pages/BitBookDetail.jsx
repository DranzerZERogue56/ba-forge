import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { ActivityBlock } from '../components/BitBookActivities';

export default function BitBookDetail({ onComplete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bb, setBb] = useState(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [responses, setResponses] = useState({});
  const [meta, setMeta] = useState({});
  const [eventBanner, setEventBanner] = useState(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    api.getBitBook(id).then(data => {
      setBb(data);
      setResponses(data.state?.responses || {});
      setPageIdx(data.state?.currentPage || 0);
      setMeta(data.state?.meta || {});
    });
  }, [id]);

  // Save activity response. metaUpdate optional (used by HonorPledge).
  const saveResponse = async (activityId, response, metaUpdate) => {
    setResponses(prev => ({ ...prev, [activityId]: response }));
    if (metaUpdate?.pledgeAccepted) {
      setMeta(prev => ({ ...prev, pledgeAcceptedAt: new Date().toISOString() }));
    }
    try {
      await fetch('/api/bitbooks/' + id + '/response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityId, response, currentPage: pageIdx, metaUpdate }),
      });
    } catch { /* best effort */ }
  };

  // Anti-cheat event tracker
  const recordEvent = async (kind) => {
    const update = {};
    if (kind === 'paste') update.incrementPaste = true;
    else if (kind === 'copy') update.incrementCopy = true;
    else if (kind === 'context') update.incrementContextMenu = true;
    else return;

    setMeta(prev => {
      const next = { ...prev };
      if (kind === 'paste') next.pasteAttempts = (prev.pasteAttempts || 0) + 1;
      else if (kind === 'copy') next.copyAttempts = (prev.copyAttempts || 0) + 1;
      else if (kind === 'context') next.contextMenuAttempts = (prev.contextMenuAttempts || 0) + 1;
      return next;
    });

    const messages = {
      copy: '🚫 Copy blocked. Take notes by hand or use the Personal Notes panel — your reflections matter more than the source text.',
      context: '🚫 Right-click disabled in bit-book activities. Type your own thoughts.',
    };
    if (messages[kind]) {
      setEventBanner(messages[kind]);
      setTimeout(() => setEventBanner(null), 3500);
    }

    try { await api.recordBitBookEvent(id, update); } catch { /* best effort */ }
  };

  const goToPage = async (newIdx) => {
    setPageIdx(newIdx);
    try {
      await fetch('/api/bitbooks/' + id + '/response', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPage: newIdx }),
      });
    } catch { /* ignore */ }
  };

  const pageActivitiesCompleted = useMemo(() => {
    if (!bb) return { done: 0, total: 0, allDone: false };
    const page = bb.pages[pageIdx];
    if (!page) return { done: 0, total: 0, allDone: false };
    const interactive = page.blocks.filter(b => b.type !== 'text');
    let done = 0;
    interactive.forEach(b => {
      const r = responses[b.id];
      if (!r) return;
      if (b.type === 'short-answer' && r.text?.length > 0) done++;
      else if (b.type === 'step-reveal' && r.completed) done++;
      else if (b.type === 'honor-pledge' && r.accepted) done++;
      else if (r.submitted) done++;
    });
    return { done, total: interactive.length, allDone: done === interactive.length };
  }, [bb, pageIdx, responses]);

  const handleComplete = async () => {
    if (completing || bb?.completed) return;
    setCompleting(true);
    try {
      const { progress, xpEarned } = await api.completeBitBook(id);
      onComplete?.(xpEarned, progress);
      setBb(prev => ({ ...prev, completed: true }));
    } finally {
      setCompleting(false);
    }
  };

  if (!bb) return <div className="loading-state"><div className="spinner" /> Loading bit-book...</div>;

  const page = bb.pages[pageIdx];
  const isLastPage = pageIdx === bb.pages.length - 1;
  const isFirstPage = pageIdx === 0;

  // Total progress across whole bit-book
  const totalActivities = bb.pages.reduce((s, p) => s + p.blocks.filter(b => b.type !== 'text').length, 0);
  const totalDone = bb.pages.reduce((s, p) => s + p.blocks.filter(b => {
    if (b.type === 'text') return false;
    const r = responses[b.id];
    if (!r) return false;
    if (b.type === 'short-answer') return r.text?.length > 0;
    if (b.type === 'step-reveal') return r.completed;
    if (b.type === 'honor-pledge') return r.accepted;
    return r.submitted;
  }).length, 0);
  const overallPct = totalActivities ? Math.round((totalDone / totalActivities) * 100) : 0;

  // Integrity tally (lives in header)
  const integrityCount = (meta.pasteAttempts || 0) + (meta.copyAttempts || 0) + (meta.contextMenuAttempts || 0);

  return (
    <div>
      <button className="back-btn" onClick={() => navigate('/bitbooks')}>← Back to Bit-Books</button>

      {eventBanner && <div className="bb-event-banner">{eventBanner}</div>}

      <div className="bb-header">
        <div className="bb-header-top">
          <div>
            <div className="bb-header-meta">
              {bb.moduleLabel} · Bit-Book · {bb.difficulty}
            </div>
            <h1 className="bb-header-title">{bb.icon} {bb.title}</h1>
          </div>
          <div className="bb-header-stats">
            <div className="bb-stat">
              <div className="bb-stat-label">Page</div>
              <div className="bb-stat-value">{pageIdx + 1} / {bb.pages.length}</div>
            </div>
            <div className="bb-stat">
              <div className="bb-stat-label">Activities</div>
              <div className="bb-stat-value">{totalDone} / {totalActivities}</div>
            </div>
            <div className="bb-stat">
              <div className="bb-stat-label">XP</div>
              <div className="bb-stat-value gold">+{bb.xp}</div>
            </div>
            {integrityCount > 0 && (
              <div className="bb-stat" title="Paste / copy / right-click attempts blocked. Tracked for your reflection.">
                <div className="bb-stat-label">🛡️ Blocks</div>
                <div className="bb-stat-value" style={{ color: 'var(--red)' }}>{integrityCount}</div>
              </div>
            )}
          </div>
        </div>

        <div className="bb-progress-track">
          <div className="bb-progress-fill" style={{ width: `${overallPct}%` }} />
        </div>
        <div className="bb-progress-label">{overallPct}% complete</div>
      </div>

      {/* Page navigation pills */}
      <div className="bb-page-pills">
        {bb.pages.map((p, i) => (
          <button
            key={i}
            className={`bb-page-pill ${i === pageIdx ? 'active' : ''} ${i < pageIdx ? 'done' : ''}`}
            onClick={() => goToPage(i)}
            title={p.title}
          >
            <span className="bb-page-pill-num">{i + 1}</span>
            <span className="bb-page-pill-title">{p.title}</span>
          </button>
        ))}
      </div>

      {/* Page content */}
      <div className="bb-page">
        <div className="bb-page-header">
          <div className="bb-page-counter">Page {pageIdx + 1} of {bb.pages.length}</div>
          <h2 className="bb-page-title">{page.title}</h2>
        </div>

        <div className="bb-blocks">
          {page.blocks.map(block => (
            <ActivityBlock
              key={block.id}
              block={block}
              savedResponse={responses[block.id]}
              onSave={(resp, metaUpdate) => saveResponse(block.id, resp, metaUpdate)}
              onEvent={recordEvent}
            />
          ))}
        </div>

        <div className="bb-page-nav">
          <button
            className="btn btn-ghost"
            onClick={() => goToPage(Math.max(0, pageIdx - 1))}
            disabled={isFirstPage}
          >
            ← Previous Page
          </button>

          <div className="bb-page-nav-status">
            {pageActivitiesCompleted.total > 0 ? (
              <span className={pageActivitiesCompleted.allDone ? 'all-done' : 'in-progress'}>
                {pageActivitiesCompleted.done} / {pageActivitiesCompleted.total} activities done on this page
              </span>
            ) : (
              <span className="reading-page">Reading page</span>
            )}
          </div>

          {!isLastPage ? (
            <button
              className="btn btn-primary"
              onClick={() => goToPage(pageIdx + 1)}
              disabled={!pageActivitiesCompleted.allDone}
              title={!pageActivitiesCompleted.allDone ? 'Complete all activities on this page first' : ''}
            >
              Next Page →
            </button>
          ) : (
            bb.completed ? (
              <span className="completed-badge" style={{ padding: '10px 16px' }}>✓ Bit-book completed</span>
            ) : (
              <button
                className="btn btn-gold"
                onClick={handleComplete}
                disabled={!pageActivitiesCompleted.allDone || completing}
              >
                {completing ? 'Saving...' : `⭐ Complete Bit-Book (+${bb.xp} XP)`}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
