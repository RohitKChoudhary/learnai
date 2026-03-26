import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import Course, Topic, QuizQuestion, CodingLab
from services.ai_service import generate_course_outline, generate_quiz_questions, generate_coding_lab

# Groq free tier: 12k TPM. Add a small delay between topics to avoid hitting it.
INTER_TOPIC_DELAY = 3  # seconds


async def create_full_course(
    db: AsyncSession,
    user_id: str,
    syllabus_text: str,
    course_type: str,
    language: str,
) -> Course:
    # 1. Generate outline + content
    outline = await generate_course_outline(syllabus_text, course_type, language)

    course = Course(
        user_id=user_id,
        title=outline["title"],
        course_type=course_type,
        is_coding=outline.get("is_coding", False),
    )
    db.add(course)
    await db.flush()

    coding_lang = outline.get("coding_language", "python")

    for i, t in enumerate(outline["topics"]):
        # Small delay after first topic to stay under TPM
        if i > 0:
            await asyncio.sleep(INTER_TOPIC_DELAY)

        topic = Topic(
            course_id=course.id,
            title=t["title"],
            content=t["content"],
            ai_summary=t["ai_summary"],
            order_index=i + 1,
        )
        db.add(topic)
        await db.flush()

        # Generate quiz questions
        try:
            quiz_data = await generate_quiz_questions(t["title"], t["content"], language)
            for q in quiz_data.get("intermediate", []):
                db.add(QuizQuestion(
                    topic_id=topic.id,
                    question=q["question"],
                    options=q["options"],
                    correct_answer=q["correct_answer"],
                    explanation=q["explanation"],
                    difficulty="intermediate",
                ))
            for q in quiz_data.get("hard", []):
                db.add(QuizQuestion(
                    topic_id=topic.id,
                    question=q["question"],
                    options=q["options"],
                    correct_answer=q["correct_answer"],
                    explanation=q["explanation"],
                    difficulty="hard",
                ))
        except Exception as e:
            print(f"Quiz generation failed for topic {topic.title}: {e}")

        # Generate coding lab
        if course.is_coding and coding_lang != "none":
            try:
                lab_data = await generate_coding_lab(t["title"], t["content"], coding_lang, language)
                db.add(CodingLab(
                    topic_id=topic.id,
                    language=coding_lang,
                    concept_md=lab_data["concept_md"],
                    syntax_code=lab_data["syntax_code"],
                    examples=lab_data.get("examples", []),
                    practice_problems=lab_data.get("practice_problems", []),
                    test_cases=lab_data.get("test_cases", []),
                    solution_hint=lab_data["solution_hint"],
                    starter_code=lab_data.get("practice_problems", [{}])[0].get("starter_code", ""),
                    practice_problem=lab_data.get("practice_problems", [{}])[0].get("description", ""),
                ))
            except Exception as e:
                print(f"Coding lab generation failed for topic {topic.title}: {e}")

    await db.commit()
    return await get_course_with_topics(db, course.id)


async def get_course_with_topics(db: AsyncSession, course_id: str) -> Course | None:
    # Use selectinload to eagerly load all relationships in a single async-safe query
    result = await db.execute(
        select(Course)
        .where(Course.id == course_id)
        .options(
            selectinload(Course.topics).selectinload(Topic.quiz_questions),
            selectinload(Course.topics).selectinload(Topic.coding_lab),
        )
    )
    return result.scalar_one_or_none()
