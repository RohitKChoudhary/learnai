from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    language: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UpdateLanguageRequest(BaseModel):
    language: str  # english / hinglish


# ── Course ────────────────────────────────────────────────────────────────────
class CodingLabOut(BaseModel):
    id: str
    topic_id: str
    language: str
    concept_md: str
    syntax_code: str
    practice_problem: str
    starter_code: str
    test_cases: List[dict]
    solution_hint: str
    examples: List[dict] = []
    practice_problems: List[dict] = []

    class Config:
        from_attributes = True


class TopicOut(BaseModel):
    id: str
    course_id: str
    title: str
    content: str
    ai_summary: str
    order_index: int
    coding_lab: Optional[CodingLabOut] = None

    class Config:
        from_attributes = True


class CourseOut(BaseModel):
    id: str
    user_id: str
    title: str
    course_type: str
    is_coding: bool
    created_at: datetime
    topics: List[TopicOut] = []

    class Config:
        from_attributes = True


class CourseListItem(BaseModel):
    id: str
    title: str
    course_type: str
    is_coding: bool
    created_at: datetime
    topic_count: int = 0

    class Config:
        from_attributes = True


# ── Quiz ──────────────────────────────────────────────────────────────────────
class QuizQuestionOut(BaseModel):
    id: str
    question: str
    options: List[str]
    difficulty: str


class QuizBatchOut(BaseModel):
    questions: List[QuizQuestionOut]
    current_pool: str
    topic_id: str


class QuizSubmitRequest(BaseModel):
    topic_id: str
    answers: List[dict]  # [{question_id: str, answer: str}]


class QuizSubmitResponse(BaseModel):
    score: int
    total: int
    percentage: float
    next_pool: str
    results: List[dict]  # [{question_id, your_answer, correct_answer, explanation, correct: bool}]
    message: str


# ── Coding Lab ─────────────────────────────────────────────────────────────────
class CodeExecuteRequest(BaseModel):
    language: str
    code: str
    stdin: Optional[str] = ""


class CodeExecuteResponse(BaseModel):
    stdout: Optional[str]
    stderr: Optional[str]
    status: str
    time: Optional[str]
    memory: Optional[int]


# ── Comprehension ─────────────────────────────────────────────────────────────
class AskRequest(BaseModel):
    question: str
    context: str
    session_type: str = "document"  # document / video


class AskResponse(BaseModel):
    answer: str


class VideoExtractRequest(BaseModel):
    url: str


class VideoExtractResponse(BaseModel):
    transcript: str
    title: Optional[str] = None


# ── Progress ──────────────────────────────────────────────────────────────────
class ProgressOut(BaseModel):
    topic_id: str
    course_id: str
    is_completed: bool
    last_score: int
    last_total: int
    current_pool: str

    class Config:
        from_attributes = True


class StuckRequest(BaseModel):
    topic_id: str
    quiz_history: Optional[List[dict]] = []
