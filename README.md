# LearnAI v2.0

Adaptive learning platform — upload your syllabus, get a full AI-generated course with adaptive quizzing and coding labs.

## Stack

- **Backend**: FastAPI + SQLAlchemy (async, SQLite) + Groq (Llama 3.3 70B)
- **Frontend**: React 18 + TypeScript + Vite + Tailwind + Framer Motion
- **Code Execution**: Judge0 CE (free public endpoint, no key needed for dev)
- **YouTube**: `youtube-transcript-api` (real captions, no hallucination)

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # add your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/api/docs

### Frontend

```bash
cd frontend
npm install
npm run dev    # runs on http://localhost:3000
```

### Full build (frontend served by backend)

```bash
cd frontend && npm run build   # outputs to backend/frontend_dist
cd ../backend && uvicorn main:app --port 8000
# visit http://localhost:8000
```

## Environment Variables (backend/.env)

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ | Get free at console.groq.com |
| `DATABASE_URL` | auto | SQLite by default, change to postgres for prod |
| `JWT_SECRET_KEY` | change in prod | Any random string |
| `JUDGE0_API_KEY` | ❌ | Optional RapidAPI key for higher rate limits. Works without it using free public endpoint. |

## Features

- **Course generation**: FULL (5 chapters) or ONESHOT (4 chapters, compact)
- **Adaptive quiz**: Hard pool by default → drops to Intermediate if score < 60%, stays Hard if ≥ 80%
- **Coding labs**: Auto-detected for programming subjects. Monaco editor + Judge0 execution
- **Document chat**: PDF/DOCX upload → grounded Q&A
- **Video chat**: Real YouTube captions (not hallucinated) → Q&A
- **Language toggle**: English or Hinglish explanations per user preference
- **Stuck button**: One click → personalised AI explanation based on your wrong answers

## Project Structure

```
learnai/
├── backend/
│   ├── app/
│   │   ├── config.py        # Settings
│   │   ├── database.py      # Models + DB init
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── security.py      # JWT + password
│   │   └── routers/         # auth, courses, quiz, coding, comprehension, progress
│   ├── services/
│   │   ├── ai_service.py    # All Groq calls
│   │   ├── course_service.py
│   │   ├── quiz_service.py  # Adaptive pool logic
│   │   ├── coding_service.py # Judge0 integration
│   │   └── youtube_service.py
│   ├── utils/
│   │   └── file_parser.py
│   └── main.py
└── frontend/
    └── src/
        ├── pages/           # Landing, Auth, Dashboard, CourseView, DocComprehension, VideoComprehension, Settings
        ├── components/      # Navbar, CreateCourseModal, ChapterQuiz, CodingLabPanel
        ├── store/           # Zustand auth store
        └── lib/             # API client, utils
```
