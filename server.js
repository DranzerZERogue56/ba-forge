const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/dist')));

const dataPath = (file) => path.join(__dirname, 'data', file);
const readData = (file) => JSON.parse(fs.readFileSync(dataPath(file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(dataPath(file), JSON.stringify(data, null, 2));

// ── USER DATA MD GENERATOR ────────────────────────────────────────────────────

function generateUserDataMd() {
  const progress = readData('progress.json');
  const lessons = readData('lessons.json');
  const cases = readData('cases.json');
  const exercises = readData('exercises.json');
  const responsesPath = dataPath('exercise-responses.json');
  const responses = fs.existsSync(responsesPath) ? readData('exercise-responses.json') : [];
  const notesPath = dataPath('notes.json');
  const notes = fs.existsSync(notesPath) ? readData('notes.json') : { content: '' };
  const bitbooksPath = dataPath('bitbooks.json');
  const bitbooks = fs.existsSync(bitbooksPath) ? readData('bitbooks.json') : [];
  const bbProgressPath = dataPath('bitbook-progress.json');
  const bbProgress = fs.existsSync(bbProgressPath) ? readData('bitbook-progress.json') : {};

  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  let md = `# BA Forge — User Learning Profile\n\n*Last updated: ${now}*\n\n---\n\n`;

  // Status table
  const completedBitBooks = progress.completedBitBooks || [];
  const totalDone = progress.completedLessons.length + progress.completedCases.length + progress.completedExercises.length + completedBitBooks.length;
  md += `## 📊 Current Status\n\n`;
  md += `| Field | Value |\n|-------|-------|\n`;
  md += `| Level | ${progress.levelName} (Level ${progress.level}) |\n`;
  md += `| XP | ${progress.xp} |\n`;
  md += `| Streak | ${progress.streak} day(s) |\n`;
  const totalItems = lessons.length + cases.length + exercises.length;
  md += `| Items Completed | ${totalDone} / ${totalItems} |\n\n---\n\n`;

  // Badges
  if (progress.badges?.length) {
    md += `## 🏅 Earned Badges\n\n`;
    progress.badges.forEach(b => { md += `- ${b.icon} **${b.name}**: ${b.desc}\n`; });
    md += '\n---\n\n';
  }

  // Personal notes
  if (notes.content?.trim()) {
    const updatedAt = notes.updatedAt
      ? new Date(notes.updatedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
      : 'unknown';
    md += `## 📝 Personal Notes\n\n*Last edited: ${updatedAt}*\n\n`;
    md += notes.content.trim() + '\n\n---\n\n';
  }

  // Completed lessons (with objectives for context)
  md += `## ✅ Completed Lessons (${progress.completedLessons.length} / ${lessons.length})\n\n`;
  if (progress.completedLessons.length === 0) {
    md += `*No lessons completed yet.*\n\n`;
  } else {
    progress.completedLessons.forEach(id => {
      const lesson = lessons.find(l => l.id === id);
      if (!lesson) return;
      md += `### ${lesson.title}\n`;
      md += `- **Module:** ${lesson.moduleLabel}\n`;
      md += `- **XP Earned:** ${lesson.xp}\n`;
      md += `- **Objectives Covered:**\n`;
      lesson.objectives?.forEach(obj => { md += `  - ${obj}\n`; });
      md += '\n';
    });
  }

  md += `---\n\n`;

  // Completed cases
  md += `## 📋 Completed Case Studies (${progress.completedCases.length} / 3)\n\n`;
  if (progress.completedCases.length === 0) {
    md += `*No case studies completed yet.*\n\n`;
  } else {
    progress.completedCases.forEach(id => {
      const c = cases.find(c => c.id === id);
      if (!c) return;
      md += `### ${c.title}\n- **Module:** ${c.moduleLabel}\n- **XP Earned:** ${c.xp}\n\n`;
    });
  }

  md += `---\n\n`;

  // Bit-book completions and short-answer responses
  if (bitbooks.length) {
    md += `## 📘 Bit-Books (${completedBitBooks.length} / ${bitbooks.length})\n\n`;
    if (completedBitBooks.length === 0) {
      md += `*No bit-books completed yet.*\n\n`;
    } else {
      completedBitBooks.forEach(id => {
        const bb = bitbooks.find(b => b.id === id);
        if (!bb) return;
        md += `### ${bb.title}\n- **Topic:** ${bb.moduleLabel}\n- **XP Earned:** ${bb.xp}\n- **Activities:** ${bb.pages?.reduce((s,p) => s + (p.blocks?.filter(bl => bl.type !== 'text').length || 0), 0) || 0}\n\n`;
      });
    }

    // Integrity log — paste/copy attempts across bit-books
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
      md += `### 🛡️ Integrity Log\n\n`;
      md += `*Tracking AI-shortcut attempts so you can spot patterns in your own engagement.*\n\n`;
      md += `| Bit-Book | Paste blocks | Copy blocks | Right-click blocks | Pledged |\n`;
      md += `|----------|-------------:|------------:|-------------------:|:-------:|\n`;
      integrityRows.forEach(r => {
        md += `| ${r.title} | ${r.paste} | ${r.copy} | ${r.ctx} | ${r.pledged ? '✓' : '—'} |\n`;
      });
      md += '\n';
    }

    // Short-answer responses across all bit-books — high value for personalization
    const shortAnswers = [];
    Object.entries(bbProgress).forEach(([bbId, st]) => {
      const bb = bitbooks.find(b => b.id === bbId);
      if (!bb) return;
      Object.entries(st.responses || {}).forEach(([actId, resp]) => {
        if (resp?.text) {
          // Find activity prompt for context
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

  // Exercise responses (most valuable for personalization)
  md += `## ⚡ Exercise Responses\n\n`;
  if (responses.length === 0) {
    md += `*No exercise responses yet.*\n\n`;
  } else {
    responses.forEach(r => {
      md += `### ${r.exerciseTitle}\n*Completed: ${r.date}*\n\n`;
      r.responses?.forEach((resp, i) => {
        md += `**Prompt ${i + 1}: ${resp.label}**\n\n`;
        md += `> ${resp.question.replace(/\n/g, '\n> ')}\n\n`;
        md += `**Student Response:**\n${resp.response || '*Not answered*'}\n\n`;
        md += `---\n\n`;
      });
    });
  }

  // Remaining content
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

  md += `---\n\n`;
  md += `## 💡 For Claude Code\n\n`;
  md += `This file captures everything about the student's BA learning journey. `;
  md += `Their background: **Junior CS student** (strong technical foundation, beginner to BA). `;
  md += `Use their exercise responses to understand their thinking patterns, strengths, and gaps. `;
  md += `Write any personalized lessons to \`generated-lessons.md\` in the same directory.\n\n`;
  md += `Suggested prompts for generating content:\n`;
  md += `- *"Generate follow-up lessons targeting gaps revealed in my exercise responses"*\n`;
  md += `- *"Write 3 mini case studies on topics I haven't completed yet"*\n`;
  md += `- *"Create additional BPMN practice exercises based on my process modeling responses"*\n`;

  fs.writeFileSync(path.join(__dirname, 'user-data.md'), md);
}

// ── LESSONS ───────────────────────────────────────────────────────────────────

app.get('/api/lessons', (req, res) => {
  const lessons = readData('lessons.json');
  const progress = readData('progress.json');
  res.json(lessons.map(({ sections, ...l }) => ({
    ...l, completed: progress.completedLessons.includes(l.id)
  })));
});

app.get('/api/lessons/:id', (req, res) => {
  const lesson = readData('lessons.json').find(l => l.id === req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  res.json({ ...lesson, completed: progress.completedLessons.includes(lesson.id) });
});

app.post('/api/lessons/:id/complete', (req, res) => {
  const lesson = readData('lessons.json').find(l => l.id === req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  let xpEarned = 0;
  if (!progress.completedLessons.includes(lesson.id)) {
    progress.completedLessons.push(lesson.id);
    progress.xp += lesson.xp;
    xpEarned = lesson.xp;
    progress.level = calculateLevel(progress.xp);
    progress.levelName = getLevelName(progress.level);
    progress.badges = checkBadges(progress);
    updateStreak(progress);
    writeData('progress.json', progress);
    generateUserDataMd();
  }
  res.json({ progress, xpEarned });
});

// ── CASES ─────────────────────────────────────────────────────────────────────

app.get('/api/cases', (req, res) => {
  const cases = readData('cases.json');
  const progress = readData('progress.json');
  res.json(cases.map(({ stages, ...c }) => ({
    ...c, completed: progress.completedCases.includes(c.id)
  })));
});

app.get('/api/cases/:id', (req, res) => {
  const c = readData('cases.json').find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  res.json({ ...c, completed: progress.completedCases.includes(c.id) });
});

app.post('/api/cases/:id/complete', (req, res) => {
  const caseStudy = readData('cases.json').find(c => c.id === req.params.id);
  if (!caseStudy) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  let xpEarned = 0;
  if (!progress.completedCases.includes(caseStudy.id)) {
    progress.completedCases.push(caseStudy.id);
    progress.xp += caseStudy.xp;
    xpEarned = caseStudy.xp;
    progress.level = calculateLevel(progress.xp);
    progress.levelName = getLevelName(progress.level);
    progress.badges = checkBadges(progress);
    updateStreak(progress);
    writeData('progress.json', progress);
    generateUserDataMd();
  }
  res.json({ progress, xpEarned });
});

// ── EXERCISES ─────────────────────────────────────────────────────────────────

app.get('/api/exercises', (req, res) => {
  const exercises = readData('exercises.json');
  const progress = readData('progress.json');
  res.json(exercises.map(e => ({ ...e, completed: progress.completedExercises.includes(e.id) })));
});

app.get('/api/exercises/:id', (req, res) => {
  const exercise = readData('exercises.json').find(e => e.id === req.params.id);
  if (!exercise) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  // Load existing responses for this exercise
  const allResponses = readData('exercise-responses.json');
  const saved = allResponses.find(r => r.exerciseId === exercise.id);
  res.json({ ...exercise, completed: progress.completedExercises.includes(exercise.id), savedResponses: saved?.responses || [] });
});

// Save a single prompt response
app.post('/api/exercises/:id/response', (req, res) => {
  const exercise = readData('exercises.json').find(e => e.id === req.params.id);
  if (!exercise) return res.status(404).json({ error: 'Not found' });
  const { promptIndex, response } = req.body;

  const allResponses = readData('exercise-responses.json');
  let entry = allResponses.find(r => r.exerciseId === exercise.id);
  if (!entry) {
    entry = {
      exerciseId: exercise.id,
      exerciseTitle: exercise.title,
      date: new Date().toISOString().split('T')[0],
      responses: []
    };
    allResponses.push(entry);
  }

  const prompt = exercise.prompts[promptIndex];
  entry.responses[promptIndex] = {
    label: prompt.label,
    question: prompt.question,
    response,
    savedAt: new Date().toISOString()
  };
  entry.date = new Date().toISOString().split('T')[0];

  writeData('exercise-responses.json', allResponses);
  generateUserDataMd();
  res.json({ saved: true, responses: entry.responses });
});

app.post('/api/exercises/:id/complete', (req, res) => {
  const exercise = readData('exercises.json').find(e => e.id === req.params.id);
  if (!exercise) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  let xpEarned = 0;
  if (!progress.completedExercises.includes(exercise.id)) {
    progress.completedExercises.push(exercise.id);
    progress.xp += exercise.xp;
    xpEarned = exercise.xp;
    progress.level = calculateLevel(progress.xp);
    progress.levelName = getLevelName(progress.level);
    progress.badges = checkBadges(progress);
    updateStreak(progress);
    writeData('progress.json', progress);
    generateUserDataMd();
  }
  res.json({ progress, xpEarned });
});

// ── BIT-BOOKS ─────────────────────────────────────────────────────────────────

app.get('/api/bitbooks', (req, res) => {
  const bitbooks = readData('bitbooks.json');
  const progress = readData('progress.json');
  const completed = progress.completedBitBooks || [];
  res.json(bitbooks.map(({ pages, ...b }) => ({
    ...b,
    pageCount: pages?.length || 0,
    activityCount: pages?.reduce((s, p) => s + (p.blocks?.filter(bl => bl.type !== 'text').length || 0), 0) || 0,
    completed: completed.includes(b.id),
  })));
});

app.get('/api/bitbooks/:id', (req, res) => {
  const bb = readData('bitbooks.json').find(b => b.id === req.params.id);
  if (!bb) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  const allBbProgress = readData('bitbook-progress.json');
  res.json({
    ...bb,
    completed: (progress.completedBitBooks || []).includes(bb.id),
    state: allBbProgress[bb.id] || { responses: {}, currentPage: 0 }
  });
});

// Save a single activity response (incremental) + meta updates
app.post('/api/bitbooks/:id/response', (req, res) => {
  const bb = readData('bitbooks.json').find(b => b.id === req.params.id);
  if (!bb) return res.status(404).json({ error: 'Not found' });
  const { activityId, response, currentPage, metaUpdate } = req.body;

  const all = readData('bitbook-progress.json');
  if (!all[bb.id]) all[bb.id] = { responses: {}, currentPage: 0, meta: {} };
  if (!all[bb.id].meta) all[bb.id].meta = {};

  if (activityId) all[bb.id].responses[activityId] = { ...response, savedAt: new Date().toISOString() };
  if (typeof currentPage === 'number') all[bb.id].currentPage = currentPage;

  if (metaUpdate) {
    const m = all[bb.id].meta;
    if (metaUpdate.incrementPaste) m.pasteAttempts = (m.pasteAttempts || 0) + 1;
    if (metaUpdate.incrementCopy) m.copyAttempts = (m.copyAttempts || 0) + 1;
    if (metaUpdate.incrementContextMenu) m.contextMenuAttempts = (m.contextMenuAttempts || 0) + 1;
    if (metaUpdate.pledgeAccepted) m.pledgeAcceptedAt = new Date().toISOString();
    m.lastEventAt = new Date().toISOString();
  }

  writeData('bitbook-progress.json', all);
  // Skip md regen on pure meta updates (paste-storms) to reduce churn
  if (activityId || metaUpdate?.pledgeAccepted) generateUserDataMd();
  res.json({ saved: true, state: all[bb.id] });
});

app.post('/api/bitbooks/:id/complete', (req, res) => {
  const bb = readData('bitbooks.json').find(b => b.id === req.params.id);
  if (!bb) return res.status(404).json({ error: 'Not found' });
  const progress = readData('progress.json');
  if (!progress.completedBitBooks) progress.completedBitBooks = [];
  let xpEarned = 0;
  if (!progress.completedBitBooks.includes(bb.id)) {
    progress.completedBitBooks.push(bb.id);
    progress.xp += bb.xp;
    xpEarned = bb.xp;
    progress.level = calculateLevel(progress.xp);
    progress.levelName = getLevelName(progress.level);
    progress.badges = checkBadges(progress);
    updateStreak(progress);
    writeData('progress.json', progress);
    generateUserDataMd();
  }
  res.json({ progress, xpEarned });
});

// ── PROGRESS ──────────────────────────────────────────────────────────────────

app.get('/api/progress', (req, res) => res.json(readData('progress.json')));

// ── MD FILES ──────────────────────────────────────────────────────────────────

app.get('/api/learning-path', (req, res) => {
  try {
    res.json({ content: fs.readFileSync(path.join(__dirname, 'learning-path.md'), 'utf8') });
  } catch {
    res.json({ content: '# No Learning Path Yet\n\nAsk Claude Code to generate one based on your `user-data.md`.' });
  }
});

app.get('/api/generated-lessons', (req, res) => {
  try {
    res.json({ content: fs.readFileSync(path.join(__dirname, 'generated-lessons.md'), 'utf8') });
  } catch {
    res.json({ content: '# No Generated Lessons Yet' });
  }
});

app.get('/api/user-data', (req, res) => {
  try {
    res.json({ content: fs.readFileSync(path.join(__dirname, 'user-data.md'), 'utf8') });
  } catch {
    res.json({ content: '' });
  }
});

// ── PERSONAL NOTES ────────────────────────────────────────────────────────────

app.get('/api/notes', (req, res) => {
  try {
    const notesPath = dataPath('notes.json');
    if (!fs.existsSync(notesPath)) {
      writeData('notes.json', { content: '', updatedAt: null });
    }
    res.json(readData('notes.json'));
  } catch {
    res.json({ content: '', updatedAt: null });
  }
});

app.post('/api/notes', (req, res) => {
  const { content } = req.body;
  const updatedAt = new Date().toISOString();
  writeData('notes.json', { content: content ?? '', updatedAt });
  generateUserDataMd();
  res.json({ saved: true, updatedAt });
});

// ── HELPERS ───────────────────────────────────────────────────────────────────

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

function checkBadges(progress) {
  const badges = [...(progress.badges || [])];
  const add = (b) => { if (!badges.find(x => x.id === b.id)) badges.push(b); };
  const lessons = readData('lessons.json');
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

// ── CATCH-ALL ─────────────────────────────────────────────────────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist', 'index.html'));
});

app.listen(PORT, () => {
  generateUserDataMd();
  console.log(`\n🎯  Build-a-BA → http://localhost:${PORT}`);
  console.log(`📄  User data → user-data.md`);
  console.log(`✨  Generated lessons → generated-lessons.md\n`);
});
