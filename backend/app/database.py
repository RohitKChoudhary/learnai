import uuid
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, mapped_column, Mapped, relationship
from sqlalchemy import String, Boolean, Integer, Text, ForeignKey, DateTime, JSON, func
from app.config import get_settings

settings = get_settings()

engine = create_async_engine(settings.database_url, echo=settings.debug)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    language: Mapped[str] = mapped_column(String(20), default="english")  # english / hinglish
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    courses: Mapped[list["Course"]] = relationship("Course", back_populates="user", cascade="all, delete")


class Course(Base):
    __tablename__ = "courses"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    course_type: Mapped[str] = mapped_column(String(20), nullable=False)  # FULL / ONESHOT
    is_coding: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    user: Mapped["User"] = relationship("User", back_populates="courses")
    topics: Mapped[list["Topic"]] = relationship("Topic", back_populates="course", cascade="all, delete", order_by="Topic.order_index")


class Topic(Base):
    __tablename__ = "topics"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    course_id: Mapped[str] = mapped_column(String(36), ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    ai_summary: Mapped[str] = mapped_column(Text, nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    course: Mapped["Course"] = relationship("Course", back_populates="topics")
    quiz_questions: Mapped[list["QuizQuestion"]] = relationship("QuizQuestion", back_populates="topic", cascade="all, delete")
    coding_lab: Mapped["CodingLab"] = relationship("CodingLab", back_populates="topic", cascade="all, delete", uselist=False)


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[list] = mapped_column(JSON, nullable=False)  # ["A", "B", "C", "D"]
    correct_answer: Mapped[str] = mapped_column(String(10), nullable=False)  # "A" / "B" / "C" / "D"
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)  # intermediate / hard
    topic: Mapped["Topic"] = relationship("Topic", back_populates="quiz_questions")


class UserProgress(Base):
    __tablename__ = "user_progress"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic_id: Mapped[str] = mapped_column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False)
    course_id: Mapped[str] = mapped_column(String(36), ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    last_score: Mapped[int] = mapped_column(Integer, default=0)
    last_total: Mapped[int] = mapped_column(Integer, default=0)
    current_pool: Mapped[str] = mapped_column(String(20), default="hard")  # intermediate / hard
    seen_question_ids: Mapped[list] = mapped_column(JSON, default=list)


class CodingLab(Base):
    __tablename__ = "coding_labs"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id: Mapped[str] = mapped_column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, unique=True)
    language: Mapped[str] = mapped_column(String(20), nullable=False)  # python / java / cpp / javascript
    concept_md: Mapped[str] = mapped_column(Text, nullable=False)
    syntax_code: Mapped[str] = mapped_column(Text, nullable=False)
    practice_problem: Mapped[str] = mapped_column(Text, nullable=False)
    starter_code: Mapped[str] = mapped_column(Text, nullable=False)
    test_cases: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    solution_hint: Mapped[str] = mapped_column(Text, nullable=False)
    examples: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    practice_problems: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    topic: Mapped["Topic"] = relationship("Topic", back_populates="coding_lab")


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
