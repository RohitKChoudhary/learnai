import axios from 'axios'

export const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; full_name: string }) =>
    api.post('/auth/register', data).then(r => r.data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
  updateLanguage: (language: string) =>
    api.patch('/auth/language', { language }).then(r => r.data),
}

// ── Courses ───────────────────────────────────────────────────────────────────
export const courseApi = {
  create: (file: File, course_type: string) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('course_type', course_type)
    return api.post('/courses/create', fd).then(r => r.data)
  },
  list: (course_type?: string) =>
    api.get('/courses/', { params: course_type ? { course_type } : {} }).then(r => r.data),
  get: (id: string) => api.get(`/courses/${id}`).then(r => r.data),
  delete: (id: string) => api.delete(`/courses/${id}`),
}

// ── Quiz ──────────────────────────────────────────────────────────────────────
export const quizApi = {
  getBatch: (topicId: string) => api.get(`/quiz/${topicId}/batch`).then(r => r.data),
  submit: (topicId: string, answers: { question_id: string; answer: string }[]) =>
    api.post('/quiz/submit', { topic_id: topicId, answers }).then(r => r.data),
  getStuckExplanation: (topicId: string, quizHistory: any[]) =>
    api.post('/quiz/stuck', { topic_id: topicId, quiz_history: quizHistory }).then(r => r.data),
}

// ── Coding ────────────────────────────────────────────────────────────────────
export const codingApi = {
  getLab: (topicId: string) => api.get(`/coding/${topicId}`).then(r => r.data),
  execute: (language: string, code: string, stdin?: string) =>
    api.post('/coding/execute', { language, code, stdin }).then(r => r.data),
}

// ── Comprehension ─────────────────────────────────────────────────────────────
export const comprehensionApi = {
  uploadDoc: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/comprehension/doc/upload', fd).then(r => r.data)
  },
  askDoc: (question: string, context: string) =>
    api.post('/comprehension/doc/ask', { question, context, session_type: 'document' }).then(r => r.data),
  extractVideo: (url: string) =>
    api.post('/comprehension/video/extract', { url }).then(r => r.data),
  askVideo: (question: string, context: string) =>
    api.post('/comprehension/video/ask', { question, context, session_type: 'video' }).then(r => r.data),
}

// ── Progress ──────────────────────────────────────────────────────────────────
export const progressApi = {
  get: (courseId: string) => api.get(`/progress/${courseId}`).then(r => r.data),
}
