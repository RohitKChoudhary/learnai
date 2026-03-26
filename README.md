# 🎓 LearnAI v2.0 — Adaptive Learning Platform

AI-powered platform that turns any syllabus into a fully structured, personalized course with adaptive quizzing, coding labs, and real-time comprehension tools.

---

## ✨ Features

- 📚 **Course Generation** — FULL (5 chapters, deep content) or ONESHOT (4 chapters, revision-ready)
- 🧠 **Adaptive Quiz Engine** — Hard pool by default. Score < 60% drops to Intermediate. Score ≥ 80% stays Hard. Questions never repeat in a session.
- 💻 **Coding Labs** — Auto-detected for programming subjects. Monaco editor + Judge0 sandboxed execution. 3 practice problems per chapter with stdin support.
- 📄 **Document Chat** — Upload any PDF or DOCX and chat with it. Grounded answers only.
- 🎬 **Video Comprehension** — Paste a YouTube URL, extract real captions, then ask anything about the video.
- 🌐 **Hinglish Mode** — Toggle explanations to Hindi-English mix. Technical terms stay in English.
- 🆘 **Stuck Button** — One click sends your wrong answers to the AI and returns a personalised explanation targeting your weak points.
- 🔒 **JWT Auth** — Secure register/login with bcrypt password hashing.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | FastAPI, SQLAlchemy (async), SQLite / PostgreSQL |
| **AI** | Groq API — Llama 3.3 70B Versatile |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| **Code Execution** | Judge0 CE (sandboxed, supports Python, Java, C++, JS) |
| **Editor** | Monaco Editor (same engine as VS Code) |
| **Auth** | JWT + bcrypt |
| **YouTube** | youtube-transcript-api (real captions, no hallucination) |

---

## ⚡ Quick Start

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
cp .env.example .env         # add your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

API docs: `http://localhost:8000/api/docs`

### Frontend
```bash
cd frontend
npm install
npm run dev    # http://localhost:3000
```

### Production Build
```bash
cd frontend && npm run build   # outputs to backend/frontend_dist
cd ../backend && uvicorn main:app --port 8000
```

---

## 🔧 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ | Free at [console.groq.com](https://console.groq.com) |
| `DATABASE_URL` | auto | SQLite by default. Swap to PostgreSQL for production. |
| `JWT_SECRET_KEY` | change in prod | Any random string |
| `JUDGE0_API_KEY` | ❌ | Optional RapidAPI key for higher rate limits. |

---

## 🧠 Adaptive Quiz Logic
```
Course created → 20 questions per chapter (10 Intermediate + 10 Hard) stored in DB
                                    ↓
                        User starts quiz → Hard pool by default
                                    ↓
              Score ≥ 80%  →  Stay Hard
              Score 60-79% →  Stay current
              Score < 60%  →  Drop to Intermediate
                                    ↓
                  Seen questions tracked — no repeats in session
```

---

## 📁 Project Structure
```
learnai/
├── backend/
│   ├── app/
│   │   ├── config.py           # Pydantic settings
│   │   ├── database.py         # SQLAlchemy models
│   │   ├── schemas.py          # Request/response schemas
│   │   ├── security.py         # JWT + bcrypt
│   │   └── routers/            # auth, courses, quiz, coding, comprehension, progress
│   ├── services/
│   │   ├── ai_service.py       # All Groq LLM calls
│   │   ├── course_service.py   # Course generation orchestration
│   │   ├── quiz_service.py     # Adaptive pool logic
│   │   ├── coding_service.py   # Judge0 integration
│   │   └── youtube_service.py  # Real transcript extraction
│   ├── utils/
│   │   └── file_parser.py      # PDF / DOCX extraction
│   └── main.py
└── frontend/
    └── src/
        ├── pages/              # Landing, Auth, Dashboard, CourseView, DocComprehension, VideoComprehension, Settings
        ├── components/         # Navbar, CreateCourseModal, ChapterQuiz, CodingLabPanel
        ├── store/              # Zustand auth state
        └── lib/                # Axios API client, utils
```

---

## ⚠️ Known Limitations

- Groq free tier is 100k tokens/day. A full coding course uses ~15–20k tokens.
- Judge0 free public endpoint can be slow (~3–5s per run). Add a RapidAPI key for better speed.
- YouTube transcript extraction requires captions to be enabled on the video.

---

## 📧 Contact

**Rohit Kumar Choudhary**
- GitHub: [RohitKChoudhary](https://github.com/RohitKChoudhary)
- LinkedIn: [rohit-kumar-49a1a9331](https://www.linkedin.com/in/rohit-kumar-49a1a9331)

---

⭐ Star this repo if you found it useful!
