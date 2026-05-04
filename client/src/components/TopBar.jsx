const LEVEL_XP = [0, 0, 250, 600, 1200, 2500, 5000];
const LEVEL_NAMES = ['', 'BA Trainee', 'BA Apprentice', 'BA Associate', 'BA Analyst', 'BA Senior Analyst', 'BA Lead'];

export default function TopBar({ progress }) {
  const level = progress?.level ?? 1;
  const xp = progress?.xp ?? 0;
  const streak = progress?.streak ?? 0;

  const currentLevelXp = LEVEL_XP[level] ?? 0;
  const nextLevelXp = LEVEL_XP[level + 1] ?? xp;
  const pct = nextLevelXp > currentLevelXp
    ? Math.min(100, ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100)
    : 100;

  return (
    <header className="topbar">
      <div className="topbar-level">
        <span className="level-badge">Lv.{level}</span>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          {LEVEL_NAMES[level]}
        </span>
      </div>

      <div className="xp-section">
        <div className="xp-info">
          <span className="xp-label">
            {level < 6 ? `Progress to ${LEVEL_NAMES[level + 1]}` : 'Max Level'}
          </span>
          <span className="xp-amount">
            {xp} / {nextLevelXp} XP
          </span>
        </div>
        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="streak-badge">
        🔥 {streak}-day streak
      </div>
    </header>
  );
}
