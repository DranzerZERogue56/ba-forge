const BASE = '/api';

const get = (path) => fetch(`${BASE}${path}`).then(r => r.json());
const post = (path, body) =>
  fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.json());

export const api = {
  getProgress: () => get('/progress'),
  getLessons: () => get('/lessons'),
  getLesson: (id) => get(`/lessons/${id}`),
  completeLesson: (id) => post(`/lessons/${id}/complete`),
  getCases: () => get('/cases'),
  getCase: (id) => get(`/cases/${id}`),
  completeCase: (id) => post(`/cases/${id}/complete`),
  getExercises: () => get('/exercises'),
  getExercise: (id) => get(`/exercises/${id}`),
  saveExerciseResponse: (id, promptIndex, response) =>
    post(`/exercises/${id}/response`, { promptIndex, response }),
  completeExercise: (id) => post(`/exercises/${id}/complete`),
  getLearningPath: () => get('/learning-path'),
  getGeneratedLessons: () => get('/generated-lessons'),
  getUserData: () => get('/user-data'),
  getNotes: () => get('/notes'),
  saveNotes: (content) => post('/notes', { content }),
};
