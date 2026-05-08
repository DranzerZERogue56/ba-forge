// Client-side adapter — replaces the Express server with localStorage + static JSON.
// Mirrors the contracts from server.js so callers don't need to change.

const LS_KEYS = {
  progress: 'baforge.progress',
  exerciseResponses: 'baforge.exerciseResponses',
  bitbookProgress: 'baforge.bitbookProgress',
  notes: 'baforge.notes',
};

const DATA_BASE = `${import.meta.env.BASE_URL}data`;

const _cache = {};
async function loadStatic(name) {
  if (_cache[name]) return _cache[name];
  const res = await fetch(`${DATA_BASE}/${name}.json`);
  if (!res.ok) throw new Error(`Failed to load ${name}.json`);
  _cache[name] = await res.json();
  return _cache[name];
}

const lsGet = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

const seedProgress = () => ({
  xp: 0,
  level: 1,
  levelName: 'BA Trainee',
  streak: 0,
  lastActive: null,
  completedLessons: [],
  completedCases: [],
  completedExercises: [],
  completedBitBooks: [],
  badges: [],
});

const getProgress = () => lsGet(LS_KEYS.progress, null) ?? seedProgress();
const setProgress = (p) => lsSet(LS_KEYS.progress, p);
const getExerciseResponses = () => lsGet(LS_KEYS.exerciseResponses, []);
const setExerciseResponses = (v) => lsSet(LS_KEYS.exerciseResponses, v);
const getBitbookProgress = () => lsGet(LS_KEYS.bitbookProgress, {});
const setBitbookProgress = (v) => lsSet(LS_KEYS.bitbookProgress, v);
const getNotes = () => lsGet(LS_KEYS.notes, { content: '', updatedAt: null });
const setNotes = (v) => lsSet(LS_KEYS.notes, v);

function calculateLevel(xp) {
  if (xp >= 5000) return 6;
  if (xp >= 2500) return 5;
  if (xp >= 1200) return 4;
  if (xp >= 600) return 3;
  if (xp >= 250) return 2;
  return 1;
}
function getLevelName(level) {
  return ['', 'BA Trainee', 'BA Apprentice', 'BA Associate', 'BA Analyst', 'BA Senior Analyst', 'BA Lead'][level] ?? 'Unknown';
}
function checkBadges(progress, lessons) {
  const badges = [...(progress.badges || [])];
  const add = (b) => { if (!badges.find(x => x.id === b.id)) badges.push(b); };
  const modules = new Set(progress.completedLessons.map(id => lessons.find(l => l.id === id)?.module).filter(Boolean));
  if (modules.has('process-modeling')) add({ id: 'process-pioneer', name: 'Process Pioneer', icon: '🗺️', desc: 'Mastered Process Modeling' });
  if (modules.has('data-analysis')) add({ id: 'data-detective', name: 'Data Detective', icon: '🔍', desc: 'Mastered Data Analysis' });
  if (modules.has('stakeholder-management')) add({ id: 'stakeholder-sage', name: 'Stakeholder Sage', icon: '🤝', desc: 'Mastered Stakeholder Management' });
  if (progress.completedCases.length >= 1) add({ id: 'case-cracker', name: 'Case Cracker', icon: '📋', desc: 'Completed first case study' });
  if (progress.completedExercises.length >= 1) add({ id: 'problem-solver', name: 'Problem Solver', icon: '⚡', desc: 'Completed first exercise' });
  if ((progress.completedBitBooks || []).length >= 1) add({ id: 'bit-builder', name: 'Bit Builder', icon: '📘', desc: 'Completed first bit-book' });
  if (modules.size >= 3) add({ id: 'triple-threat', name: 'Triple Threat', icon: '🏆', desc: 'Mastered all 3 modules' });
  if (progress.streak >= 3) add({ id: 'on-fire', name: 'On Fire', icon: '🔥', desc: '3-day streak' });
  if (progress.streak >= 7) add({ id: 'dedicated', name: 'Dedicated', icon: '💎', desc: '7-day streak' });
  return badges;
}
function updateStreak(progress) {
  const today = new Date().toISOString().split('T')[0];
  if (progress.lastActive === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  progress.streak = (progress.lastActive === yesterday) ? (progress.streak || 0) + 1 : 1;
  progress.lastActive = today;
}

async function awardCompletion(itemId, xp, listKey) {
  const progress = getProgress();
  let xpEarned = 0;
  if (!progress[listKey].includes(itemId)) {
    progress[listKey].push(itemId);
    progress.xp += xp;
    xpEarned = xp;
    progress.level = calculateLevel(progress.xp);
    progress.levelName = getLevelName(progress.level);
    const lessons = await loadStatic('lessons');
    progress.badges = checkBadges(progress, lessons);
    updateStreak(progress);
    setProgress(progress);
  }
  return { progress, xpEarned };
}

export const api = {
  getProgress: async () => getProgress(),

  getLessons: async () => {
    const lessons = await loadStatic('lessons');
    const progress = getProgress();
    return lessons.map(({ sections, ...l }) => ({
      ...l, completed: progress.completedLessons.includes(l.id),
    }));
  },
  getLesson: async (id) => {
    const lessons = await loadStatic('lessons');
    const lesson = lessons.find(l => l.id === id);
    if (!lesson) return null;
    const progress = getProgress();
    return { ...lesson, completed: progress.completedLessons.includes(lesson.id) };
  },
  completeLesson: async (id) => {
    const lessons = await loadStatic('lessons');
    const lesson = lessons.find(l => l.id === id);
    if (!lesson) return { progress: getProgress(), xpEarned: 0 };
    return awardCompletion(id, lesson.xp, 'completedLessons');
  },

  getCases: async () => {
    const cases = await loadStatic('cases');
    const progress = getProgress();
    return cases.map(({ stages, ...c }) => ({
      ...c, completed: progress.completedCases.includes(c.id),
    }));
  },
  getCase: async (id) => {
    const cases = await loadStatic('cases');
    const c = cases.find(c => c.id === id);
    if (!c) return null;
    const progress = getProgress();
    return { ...c, completed: progress.completedCases.includes(c.id) };
  },
  completeCase: async (id) => {
    const cases = await loadStatic('cases');
    const c = cases.find(c => c.id === id);
    if (!c) return { progress: getProgress(), xpEarned: 0 };
    return awardCompletion(id, c.xp, 'completedCases');
  },

  getExercises: async () => {
    const exercises = await loadStatic('exercises');
    const progress = getProgress();
    return exercises.map(e => ({ ...e, completed: progress.completedExercises.includes(e.id) }));
  },
  getExercise: async (id) => {
    const exercises = await loadStatic('exercises');
    const exercise = exercises.find(e => e.id === id);
    if (!exercise) return null;
    const progress = getProgress();
    const all = getExerciseResponses();
    const saved = all.find(r => r.exerciseId === exercise.id);
    return { ...exercise, completed: progress.completedExercises.includes(exercise.id), savedResponses: saved?.responses || [] };
  },
  saveExerciseResponse: async (id, promptIndex, response) => {
    const exercises = await loadStatic('exercises');
    const exercise = exercises.find(e => e.id === id);
    if (!exercise) return { saved: false, responses: [] };
    const all = getExerciseResponses();
    let entry = all.find(r => r.exerciseId === exercise.id);
    if (!entry) {
      entry = {
        exerciseId: exercise.id,
        exerciseTitle: exercise.title,
        date: new Date().toISOString().split('T')[0],
        responses: [],
      };
      all.push(entry);
    }
    const prompt = exercise.prompts[promptIndex];
    entry.responses[promptIndex] = {
      label: prompt.label,
      question: prompt.question,
      response,
      savedAt: new Date().toISOString(),
    };
    entry.date = new Date().toISOString().split('T')[0];
    setExerciseResponses(all);
    return { saved: true, responses: entry.responses };
  },
  completeExercise: async (id) => {
    const exercises = await loadStatic('exercises');
    const e = exercises.find(e => e.id === id);
    if (!e) return { progress: getProgress(), xpEarned: 0 };
    return awardCompletion(id, e.xp, 'completedExercises');
  },

  getBitBooks: async () => {
    const bitbooks = await loadStatic('bitbooks');
    const progress = getProgress();
    const completed = progress.completedBitBooks || [];
    return bitbooks.map(({ pages, ...b }) => ({
      ...b,
      pageCount: pages?.length || 0,
      activityCount: pages?.reduce((s, p) => s + (p.blocks?.filter(bl => bl.type !== 'text').length || 0), 0) || 0,
      completed: completed.includes(b.id),
    }));
  },
  getBitBook: async (id) => {
    const bitbooks = await loadStatic('bitbooks');
    const bb = bitbooks.find(b => b.id === id);
    if (!bb) return null;
    const progress = getProgress();
    const allBb = getBitbookProgress();
    return {
      ...bb,
      completed: (progress.completedBitBooks || []).includes(bb.id),
      state: allBb[bb.id] || { responses: {}, currentPage: 0 },
    };
  },
  saveBitBookResponse: async (id, activityId, response, currentPage) => {
    const all = getBitbookProgress();
    if (!all[id]) all[id] = { responses: {}, currentPage: 0, meta: {} };
    if (!all[id].meta) all[id].meta = {};
    if (activityId) all[id].responses[activityId] = { ...response, savedAt: new Date().toISOString() };
    if (typeof currentPage === 'number') all[id].currentPage = currentPage;
    setBitbookProgress(all);
    return { saved: true, state: all[id] };
  },
  recordBitBookEvent: async (id, metaUpdate) => {
    const all = getBitbookProgress();
    if (!all[id]) all[id] = { responses: {}, currentPage: 0, meta: {} };
    if (!all[id].meta) all[id].meta = {};
    const m = all[id].meta;
    if (metaUpdate?.incrementPaste) m.pasteAttempts = (m.pasteAttempts || 0) + 1;
    if (metaUpdate?.incrementCopy) m.copyAttempts = (m.copyAttempts || 0) + 1;
    if (metaUpdate?.incrementContextMenu) m.contextMenuAttempts = (m.contextMenuAttempts || 0) + 1;
    if (metaUpdate?.pledgeAccepted) m.pledgeAcceptedAt = new Date().toISOString();
    m.lastEventAt = new Date().toISOString();
    setBitbookProgress(all);
    return { saved: true, state: all[id] };
  },
  completeBitBook: async (id) => {
    const bitbooks = await loadStatic('bitbooks');
    const bb = bitbooks.find(b => b.id === id);
    if (!bb) return { progress: getProgress(), xpEarned: 0 };
    return awardCompletion(id, bb.xp, 'completedBitBooks');
  },

  getLearningPath: async () => ({
    content: '# Learning Path\n\nOn the static (GitHub Pages) build, this tab is informational. ' +
      'Use **Download Profile** below to export your progress as a Markdown file you can hand to ' +
      'Claude Code locally for personalized lessons.',
  }),
  getGeneratedLessons: async () => ({
    content: '# Generated Lessons\n\nServer-mode runs Claude Code against your `user-data.md` to ' +
      'author personalized lessons here. On the static build, generate them locally and paste back in.',
  }),
  getUserData: async () => ({ content: await buildUserDataMd() }),

  getNotes: async () => getNotes(),
  saveNotes: async (content) => {
    const updatedAt = new Date().toISOString();
    setNotes({ content: content ?? '', updatedAt });
    return { saved: true, updatedAt };
  },

  downloadUserData: async () => {
    const md = await buildUserDataMd();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user-data.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  resetAll: () => {
    Object.values(LS_KEYS).forEach(k => localStorage.removeItem(k));
  },
};

async function buildUserDataMd() {
  const [lessons, cases, exercises, bitbooks] = await Promise.all([
    loadStatic('lessons'), loadStatic('cases'), loadStatic('exercises'), loadStatic('bitbooks'),
  ]);
  const progress = getProgress();
  const responses = getExerciseResponses();
  const notes = getNotes();
  const bbProgress = getBitbookProgress();
  const completedBitBooks = progress.completedBitBooks || [];

  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const totalDone = progress.completedLessons.length + progress.completedCases.length
    + progress.completedExercises.length + completedBitBooks.length;
  const totalItems = lessons.length + cases.length + exercises.length;

  let md = `# BA Forge — User Learning Profile\n\n*Last updated: ${now}*\n\n---\n\n`;
  md += `## 📊 Current Status\n\n| Field | Value |\n|-------|-------|\n`;
  md += `| Level | ${progress.levelName} (Level ${progress.level}) |\n`;
  md += `| XP | ${progress.xp} |\n`;
  md += `| Streak | ${progress.streak} day(s) |\n`;
  md += `| Items Completed | ${totalDone} / ${totalItems} |\n\n---\n\n`;

  if (progress.badges?.length) {
    md += `## 🏅 Earned Badges\n\n`;
    progress.badges.forEach(b => { md += `- ${b.icon} **${b.name}**: ${b.desc}\n`; });
    md += '\n---\n\n';
  }

  if (notes.content?.trim()) {
    const updatedAt = notes.updatedAt
      ? new Date(notes.updatedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
      : 'unknown';
    md += `## 📝 Personal Notes\n\n*Last edited: ${updatedAt}*\n\n${notes.content.trim()}\n\n---\n\n`;
  }

  md += `## ✅ Completed Lessons (${progress.completedLessons.length} / ${lessons.length})\n\n`;
  if (progress.completedLessons.length === 0) md += `*No lessons completed yet.*\n\n`;
  else progress.completedLessons.forEach(id => {
    const lesson = lessons.find(l => l.id === id);
    if (!lesson) return;
    md += `### ${lesson.title}\n- **Module:** ${lesson.moduleLabel}\n- **XP Earned:** ${lesson.xp}\n- **Objectives Covered:**\n`;
    lesson.objectives?.forEach(o => { md += `  - ${o}\n`; });
    md += '\n';
  });
  md += `---\n\n`;

  md += `## 📋 Completed Case Studies (${progress.completedCases.length} / ${cases.length})\n\n`;
  if (progress.completedCases.length === 0) md += `*No case studies completed yet.*\n\n`;
  else progress.completedCases.forEach(id => {
    const c = cases.find(c => c.id === id);
    if (!c) return;
    md += `### ${c.title}\n- **Module:** ${c.moduleLabel}\n- **XP Earned:** ${c.xp}\n\n`;
  });
  md += `---\n\n`;

  if (bitbooks.length) {
    md += `## 📘 Bit-Books (${completedBitBooks.length} / ${bitbooks.length})\n\n`;
    if (completedBitBooks.length === 0) md += `*No bit-books completed yet.*\n\n`;
    else completedBitBooks.forEach(id => {
      const bb = bitbooks.find(b => b.id === id);
      if (!bb) return;
      const activities = bb.pages?.reduce((s, p) => s + (p.blocks?.filter(bl => bl.type !== 'text').length || 0), 0) || 0;
      md += `### ${bb.title}\n- **Topic:** ${bb.moduleLabel}\n- **XP Earned:** ${bb.xp}\n- **Activities:** ${activities}\n\n`;
    });

    const integrityRows = [];
    Object.entries(bbProgress).forEach(([bbId, st]) => {
      const bb = bitbooks.find(b => b.id === bbId);
      if (!bb || !st.meta) return;
      const m = st.meta;
      if (m.pasteAttempts || m.copyAttempts || m.contextMenuAttempts) {
        integrityRows.push({
          title: bb.title,
          paste: m.pasteAttempts || 0,
          copy: m.copyAttempts || 0,
          ctx: m.contextMenuAttempts || 0,
          pledged: m.pledgeAcceptedAt || null,
        });
      }
    });
    if (integrityRows.length) {
      md += `### 🛡️ Integrity Log\n\n*Tracking AI-shortcut attempts so you can spot patterns in your own engagement.*\n\n`;
      md += `| Bit-Book | Paste blocks | Copy blocks | Right-click blocks | Pledged |\n`;
      md += `|----------|-------------:|------------:|-------------------:|:-------:|\n`;
      integrityRows.forEach(r => {
        md += `| ${r.title} | ${r.paste} | ${r.copy} | ${r.ctx} | ${r.pledged ? '✓' : '—'} |\n`;
      });
      md += '\n';
    }

    const shortAnswers = [];
    Object.entries(bbProgress).forEach(([bbId, st]) => {
      const bb = bitbooks.find(b => b.id === bbId);
      if (!bb) return;
      Object.entries(st.responses || {}).forEach(([actId, resp]) => {
        if (resp?.text) {
          let prompt = '';
          bb.pages?.forEach(p => p.blocks?.forEach(bl => { if (bl.id === actId && bl.type === 'short-answer') prompt = bl.question; }));
          if (prompt) shortAnswers.push({ bbTitle: bb.title, prompt, response: resp.text });
        }
      });
    });
    if (shortAnswers.length) {
      md += `### Bit-Book Short-Answer Responses\n\n`;
      shortAnswers.forEach(sa => {
        md += `**[${sa.bbTitle}] ${sa.prompt}**\n\n${sa.response}\n\n---\n\n`;
      });
    }
    md += '\n';
  }

  md += `## ⚡ Exercise Responses\n\n`;
  if (responses.length === 0) md += `*No exercise responses yet.*\n\n`;
  else responses.forEach(r => {
    md += `### ${r.exerciseTitle}\n*Completed: ${r.date}*\n\n`;
    r.responses?.forEach((resp, i) => {
      md += `**Prompt ${i + 1}: ${resp.label}**\n\n> ${resp.question.replace(/\n/g, '\n> ')}\n\n`;
      md += `**Student Response:**\n${resp.response || '*Not answered*'}\n\n---\n\n`;
    });
  });

  const remaining = {
    lessons: lessons.filter(l => !progress.completedLessons.includes(l.id)),
    cases: cases.filter(c => !progress.completedCases.includes(c.id)),
    exercises: exercises.filter(e => !progress.completedExercises.includes(e.id)),
    bitbooks: bitbooks.filter(b => !completedBitBooks.includes(b.id)),
  };
  md += `## 📚 Remaining Content\n\n`;
  if (remaining.lessons.length) {
    md += `### Lessons\n`;
    remaining.lessons.forEach(l => { md += `- **${l.title}** (${l.moduleLabel}, +${l.xp} XP)\n`; });
    md += '\n';
  }
  if (remaining.cases.length) {
    md += `### Case Studies\n`;
    remaining.cases.forEach(c => { md += `- **${c.title}** (${c.moduleLabel}, +${c.xp} XP)\n`; });
    md += '\n';
  }
  if (remaining.exercises.length) {
    md += `### Exercises\n`;
    remaining.exercises.forEach(e => { md += `- **${e.title}** (${e.moduleLabel}, +${e.xp} XP)\n`; });
    md += '\n';
  }
  if (remaining.bitbooks.length) {
    md += `### Bit-Books\n`;
    remaining.bitbooks.forEach(b => { md += `- **${b.title}** (${b.moduleLabel}, +${b.xp} XP)\n`; });
    md += '\n';
  }
  md += `---\n\n## 💡 For Claude Code\n\nThis file captures the student's BA learning journey. `;
  md += `Background: **Junior CS student**. Use exercise responses to gauge thinking patterns, strengths, and gaps.\n`;
  return md;
}
