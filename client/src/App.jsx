import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import NotesPanel from './components/NotesPanel';
import Dashboard from './pages/Dashboard';
import LessonPage from './pages/LessonPage';
import LessonDetail from './pages/LessonDetail';
import CaseStudies from './pages/CaseStudies';
import CaseDetail from './pages/CaseDetail';
import Exercises from './pages/Exercises';
import ExerciseDetail from './pages/ExerciseDetail';
import BitBooks from './pages/BitBooks';
import BitBookDetail from './pages/BitBookDetail';
import LearningPath from './pages/LearningPath';
import { api } from './api';

export default function App() {
  const [progress, setProgress] = useState(null);
  const [xpToast, setXpToast] = useState(null);

  useEffect(() => {
    api.getProgress().then(setProgress);
  }, []);

  const handleXpEarned = (amount, updatedProgress) => {
    setProgress(updatedProgress);
    setXpToast(`+${amount} XP`);
    setTimeout(() => setXpToast(null), 2500);
  };

  if (!progress) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="loading-state"><div className="spinner" /> Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar progress={progress} />
      <div className="main-content">
        <TopBar progress={progress} />
        <div className="page">
          <Routes>
            <Route path="/" element={<Dashboard progress={progress} />} />
            <Route path="/lessons" element={<LessonPage />} />
            <Route path="/lessons/:id" element={<LessonDetail onComplete={handleXpEarned} />} />
            <Route path="/cases" element={<CaseStudies />} />
            <Route path="/cases/:id" element={<CaseDetail onComplete={handleXpEarned} />} />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/exercises/:id" element={<ExerciseDetail onComplete={handleXpEarned} />} />
            <Route path="/bitbooks" element={<BitBooks />} />
            <Route path="/bitbooks/:id" element={<BitBookDetail onComplete={handleXpEarned} />} />
            <Route path="/learning-path" element={<LearningPath progress={progress} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
      {xpToast && <div className="xp-toast">⭐ {xpToast} earned!</div>}
      <NotesPanel />
    </div>
  );
}
