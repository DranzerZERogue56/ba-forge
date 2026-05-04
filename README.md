# BA Forge

A gamified, AI-augmented platform for teaching Business Analyst skills to a CS-background learner. Built as a single-user personal tool that runs on `localhost:3000` (or any cloud Node host).

## Features

- **10 guided lessons** across Process Modeling, Data Analysis, and Stakeholder Management — every lesson has CS-to-BA analogies and inline diagrams
- **3 in-depth case studies** (hospital scheduling, retail churn analysis, post-merger integration)
- **3 interactive exercises** with guided prompts that save your responses to `user-data.md`
- **Mermaid diagrams** rendered inline (BPMN flowcharts, DFDs, ERDs, swim lanes, stakeholder onion, Power/Interest grid, and more)
- **Gamification** — XP, 6 levels (BA Trainee → BA Lead), 8 badges, daily streak tracking
- **Resizable Personal Notes panel** that slides in from the right, persists notes to `user-data.md`
- **Claude Code integration** — your progress, exercise responses, and notes all flow into `user-data.md` so Claude Code (or any AI assistant) can read them and generate personalized follow-up lessons in `learning-path.md` and `generated-lessons.md`

## Tech Stack

- **Backend:** Node.js + Express, file-based persistence (no database)
- **Frontend:** React 18 + Vite, React Router, Mermaid for diagrams, ReactMarkdown
- **Styling:** Plain CSS (custom dark theme)

## Run Locally

```bash
# install deps for both backend and client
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

## File-Based State

The app maintains four key markdown files in the project root:

| File | Purpose |
|---|---|
| `user-data.md` | Auto-regenerated profile of your learning journey (progress, completed content, exercise responses, personal notes). Read this with Claude Code. |
| `learning-path.md` | Where Claude Code writes your personalized week-by-week study plan. |
| `generated-lessons.md` | Where Claude Code writes custom follow-up lessons based on your data. |
| `data/notes.json` | Your personal notes (also embedded in user-data.md). |

## Workflow with Claude Code

1. Use the app — complete lessons, work through exercises, jot notes
2. Open a Claude Code session in the project directory
3. Ask: *"Read user-data.md and generate personalized lessons targeting my gaps"*
4. Claude Code writes to `generated-lessons.md`
5. Refresh the Learning Path tab in the app — your custom content appears

## Deploy

The repo includes a `render.yaml` for one-click deploys to [Render](https://render.com). Just connect this repo as a new web service.

## License

Personal project. Lesson content is original; built for self-learning.
