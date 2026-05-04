import { useState, useEffect, useRef } from 'react';
import { api } from '../api';

const MIN_WIDTH = 300;
const MAX_WIDTH_MARGIN = 280; // leave at least this much room for main content
const STORAGE_WIDTH = 'baforge.notesWidth';
const STORAGE_OPEN = 'baforge.notesOpen';

function formatTime(date) {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 5) return 'just now';
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function NotesPanel() {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState(400);
  const [content, setContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [savedAt, setSavedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resizing, setResizing] = useState(false);
  const widthRef = useRef(width);

  // Initial load
  useEffect(() => {
    api.getNotes().then(({ content, updatedAt }) => {
      setContent(content || '');
      setSavedContent(content || '');
      if (updatedAt) setSavedAt(updatedAt);
      setLoading(false);
    });

    const storedW = parseInt(localStorage.getItem(STORAGE_WIDTH), 10);
    if (Number.isFinite(storedW)) {
      const clamped = Math.max(MIN_WIDTH, Math.min(storedW, window.innerWidth - MAX_WIDTH_MARGIN));
      setWidth(clamped);
      widthRef.current = clamped;
    }
    setOpen(localStorage.getItem(STORAGE_OPEN) === 'true');
  }, []);

  // Keep widthRef in sync
  useEffect(() => { widthRef.current = width; }, [width]);

  // Re-clamp width on window resize
  useEffect(() => {
    const onResize = () => {
      const max = window.innerWidth - MAX_WIDTH_MARGIN;
      if (widthRef.current > max) setWidth(Math.max(MIN_WIDTH, max));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Resize drag handler
  useEffect(() => {
    if (!resizing) return;
    const onMove = (e) => {
      const newW = window.innerWidth - e.clientX;
      const clamped = Math.max(MIN_WIDTH, Math.min(newW, window.innerWidth - MAX_WIDTH_MARGIN));
      setWidth(clamped);
    };
    const onUp = () => {
      setResizing(false);
      localStorage.setItem(STORAGE_WIDTH, String(widthRef.current));
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, [resizing]);

  const dirty = content !== savedContent;

  const handleSave = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    try {
      const { updatedAt } = await api.saveNotes(content);
      setSavedContent(content);
      setSavedAt(updatedAt || new Date().toISOString());
    } finally {
      setSaving(false);
    }
  };

  const handleKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    localStorage.setItem(STORAGE_OPEN, String(next));
  };

  return (
    <>
      <button
        className={`notes-toggle ${open ? 'open' : ''}`}
        onClick={toggle}
        style={{ right: open ? width : 0 }}
        title={open ? 'Close notes (saved to user-data.md)' : 'Open personal notes'}
      >
        <span className="notes-toggle-icon">{open ? '›' : '📝'}</span>
        {!open && <span className="notes-toggle-label">Notes</span>}
      </button>

      <aside
        className={`notes-panel ${open ? 'open' : ''}`}
        style={{ width }}
        aria-hidden={!open}
      >
        <div
          className={`notes-resize-handle ${resizing ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); setResizing(true); }}
          title="Drag to resize"
        />

        <div className="notes-header">
          <div>
            <h3>📝 Personal Notes</h3>
            <div className="notes-subtitle">Saves to <code>user-data.md</code></div>
          </div>
          <span className={`notes-status ${dirty ? 'dirty' : 'clean'}`}>
            {loading
              ? 'Loading…'
              : dirty
                ? '● Unsaved changes'
                : savedAt
                  ? `Saved ${formatTime(savedAt)}`
                  : 'Saved'}
          </span>
        </div>

        <textarea
          className="notes-textarea"
          value={content}
          onChange={e => setContent(e.target.value)}
          onKeyDown={handleKey}
          placeholder={loading ? 'Loading...' : 'Write your thoughts, questions, insights, or follow-up ideas here.\n\nMarkdown is supported. Use Cmd/Ctrl + S to save.\n\nThis content gets embedded into user-data.md so Claude Code can use it when generating personalized lessons.'}
          spellCheck={true}
          disabled={loading}
        />

        <div className="notes-footer">
          <span className="notes-help">
            <kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}</kbd>+<kbd>S</kbd> to save
          </span>
          <button
            className={`btn ${dirty ? 'btn-gold' : 'btn-ghost'}`}
            onClick={handleSave}
            disabled={saving || !dirty}
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
          >
            {saving ? 'Saving…' : dirty ? '💾 Save Notes' : '✓ Saved'}
          </button>
        </div>
      </aside>
    </>
  );
}
