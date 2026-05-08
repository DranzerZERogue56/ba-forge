# Build-a-BA

A gamified, AI-augmented platform for teaching Business Analyst skills to a CS-background learner. Self-paced, file-based, and integrates with Claude Code for personalized lessons.

---

## 🚀 Run the live app on GitHub (no install)

This repo is configured for **GitHub Codespaces**. One click and you have a live, publicly-accessible Build-a-BA instance running in the cloud:

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/DranzerZERogue56/ba-forge)

**Steps:**
1. Click the badge above (or visit `https://codespaces.new/DranzerZERogue56/ba-forge`)
2. Wait ~2 minutes — Codespaces installs deps and builds the client automatically
3. In the terminal, run: `node server.js`
4. Port 3000 auto-forwards as a **public URL**. The "Ports" tab in VS Code shows the URL
5. Click the URL — your live app is on the internet

The codespace persists for 30 days of inactivity. Free tier: 60 hours/month of compute.

---

## 💻 Run locally

```bash
# install both backend and client deps
npm run install:all

# build the client
npm run build

# start the server (serves built client + API)
npm start
```

Visit `http://localhost:3000`.

For development with hot reload:

```bash
npm run dev
```

This runs the API on port 3001 and Vite on port 3000 with proxy.

---

## ✨ Features

- **10 guided lessons** across Process Modeling, Data Analysis, and Stakeholder Management — every lesson has CS-to-BA analogies and inline mermaid diagrams
- **3 in-depth case studies** (hospital scheduling, retail churn analysis, post-merger integration)
- **9 interactive exercises** in three difficulty tiers per module — Beginner (3 prompts) → Standard (5) → Long Intermediate (10)
- **Bit-Books** — zyBooks-inspired interactive lessons with concept-checks, drag-and-drop, step-by-step diagram reveals, and short-answer reflection. See [`BIT-BOOKS.md`](BIT-BOOKS.md).
- **Anti-AI defense** for bit-books — blocked paste/copy, hidden prompt injection, integrity log, honor pledge
- **Mermaid diagrams** rendered inline (BPMN flowcharts, DFDs, ERDs, swim lanes, stakeholder onion, Power/Interest grid)
- **Gamification** — XP, 6 levels (BA Trainee → BA Lead), 9 badges, daily streak
- **Resizable Personal Notes panel** — slides in from the right, persists notes to `user-data.md`
- **Claude Code integration** — your progress, exercise responses, and notes flow into `user-data.md` so any AI assistant can read them and generate personalized follow-up content

## 🛠️ Tech Stack

- **Backend:** Node.js + Express, file-based persistence (no database)
- **Frontend:** React 18 + Vite, React Router, Mermaid for diagrams, ReactMarkdown
- **Styling:** Plain CSS (custom dark theme, purple/gold accents)
- **Deploy:** GitHub Codespaces (zero-setup) or any Node host

## 📁 File-Based State

Build-a-BA maintains four key markdown files in the project root:

| File | Purpose |
|---|---|
| `user-data.md` | Auto-regenerated profile of your learning journey (progress, completed content, exercise responses, personal notes, integrity log). Read this with Claude Code. |
| `learning-path.md` | Where Claude Code writes your personalized week-by-week study plan. |
| `generated-lessons.md` | Where Claude Code writes custom follow-up lessons based on your data. |
| `BIT-BOOKS.md` | Architecture reference for the bit-books interactive learning format. |

## 🤖 Workflow with Claude Code

1. Use the app — complete lessons, work through exercises, jot notes
2. Open a Claude Code session in the project directory
3. Ask: *"Read user-data.md and generate personalized lessons targeting my gaps"*
4. Claude Code writes to `generated-lessons.md`
5. Refresh the Learning Path tab in the app — your custom content appears

## 📜 License

Personal project. Lesson content is original; built for self-learning.
