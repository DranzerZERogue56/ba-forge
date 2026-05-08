import { NavLink, useLocation } from 'react-router-dom';

const LEVELS = ['', 'BA Trainee', 'BA Apprentice', 'BA Associate', 'BA Analyst', 'BA Senior Analyst', 'BA Lead'];

export default function Sidebar({ progress }) {
  const location = useLocation();

  const navItems = [
    { to: '/', icon: '🏠', label: 'Dashboard', exact: true },
    { to: '/lessons', icon: '📖', label: 'Lessons' },
    { to: '/cases', icon: '📋', label: 'Case Studies' },
    { to: '/exercises', icon: '⚡', label: 'Exercises' },
    { to: '/bitbooks', icon: '📘', label: 'Bit-Books' },
    { to: '/learning-path', icon: '🗺️', label: 'Learning Path' },
  ];

  const isActive = (to, exact) => {
    if (exact) return location.pathname === to;
    return location.pathname.startsWith(to);
  };

  const totalItems = 10 + 3 + 9 + 1; // lessons + cases + exercises + bitbooks
  const completed = (progress?.completedLessons?.length || 0) +
                    (progress?.completedCases?.length || 0) +
                    (progress?.completedExercises?.length || 0) +
                    (progress?.completedBitBooks?.length || 0);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Build-a-BA</h1>
        <p>Business Analyst Training</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Navigation</div>
        {navItems.map(({ to, icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            className={`nav-link ${isActive(to, exact) ? 'active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-stats">
        <div className="stat-row">
          <span className="stat-label">Level</span>
          <span className="stat-value">{LEVELS[progress?.level] || '—'}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Total XP</span>
          <span className="stat-value gold">{progress?.xp ?? 0} XP</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Streak</span>
          <span className="stat-value green">🔥 {progress?.streak ?? 0} days</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{completed} / {totalItems}</span>
        </div>
      </div>
    </aside>
  );
}
