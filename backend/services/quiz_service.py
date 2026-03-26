import random
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.database import QuizQuestion, UserProgress
from app.schemas import QuizBatchOut, QuizQuestionOut, QuizSubmitResponse

BATCH_SIZE = 5
PROMOTE_THRESHOLD = 80.0   # score% to stay/promote hard
DEMOTE_THRESHOLD = 60.0    # score% below this → drop to intermediate


async def get_quiz_batch(
    db: AsyncSession, user_id: str, topic_id: str, course_id: str
) -> QuizBatchOut:
    # Get or create progress record
    prog_result = await db.execute(
        select(UserProgress).where(
            and_(UserProgress.user_id == user_id, UserProgress.topic_id == topic_id)
        )
    )
    progress = prog_result.scalar_one_or_none()
    if not progress:
        progress = UserProgress(
            user_id=user_id,
            topic_id=topic_id,
            course_id=course_id,
            current_pool="hard",
            seen_question_ids=[],
        )
        db.add(progress)
        await db.flush()

    # Get questions from current pool not yet seen
    pool = progress.current_pool
    seen = set(progress.seen_question_ids or [])

    qs_result = await db.execute(
        select(QuizQuestion).where(
            and_(QuizQuestion.topic_id == topic_id, QuizQuestion.difficulty == pool)
        )
    )
    all_pool_qs = qs_result.scalars().all()
    available = [q for q in all_pool_qs if q.id not in seen]

    # If less than BATCH_SIZE available, reset seen for this pool
    if len(available) < BATCH_SIZE:
        seen = set()
        progress.seen_question_ids = []
        available = list(all_pool_qs)

    # Pick random BATCH_SIZE
    batch = random.sample(available, min(BATCH_SIZE, len(available)))

    return QuizBatchOut(
        questions=[
            QuizQuestionOut(
                id=q.id,
                question=q.question,
                options=q.options,
                difficulty=q.difficulty,
            )
            for q in batch
        ],
        current_pool=pool,
        topic_id=topic_id,
    )


async def submit_quiz(
    db: AsyncSession,
    user_id: str,
    topic_id: str,
    course_id: str,
    answers: list[dict],  # [{question_id, answer}]
) -> QuizSubmitResponse:
    # Fetch all answered questions
    q_ids = [a["question_id"] for a in answers]
    qs_result = await db.execute(
        select(QuizQuestion).where(QuizQuestion.id.in_(q_ids))
    )
    qs_map = {q.id: q for q in qs_result.scalars().all()}

    results = []
    score = 0
    for ans in answers:
        q = qs_map.get(ans["question_id"])
        if not q:
            continue
        correct = ans["answer"] == q.correct_answer
        if correct:
            score += 1
        results.append({
            "question_id": q.id,
            "question": q.question,
            "your_answer": ans["answer"],
            "correct_answer": q.correct_answer,
            "explanation": q.explanation,
            "correct": correct,
        })

    total = len(results)
    percentage = (score / total * 100) if total > 0 else 0

    # Update progress
    prog_result = await db.execute(
        select(UserProgress).where(
            and_(UserProgress.user_id == user_id, UserProgress.topic_id == topic_id)
        )
    )
    progress = prog_result.scalar_one_or_none()
    if not progress:
        progress = UserProgress(
            user_id=user_id,
            topic_id=topic_id,
            course_id=course_id,
        )
        db.add(progress)

    prev_pool = progress.current_pool

    # Adaptive pool switching
    if percentage >= PROMOTE_THRESHOLD:
        next_pool = "hard"
        message = "🔥 Excellent! Staying in Hard mode." if prev_pool == "hard" else "🚀 Promoted to Hard pool!"
    elif percentage < DEMOTE_THRESHOLD:
        next_pool = "intermediate"
        message = "📚 Dropping to Intermediate pool to build foundation." if prev_pool == "hard" else "Keep practicing — you'll get there!"
    else:
        next_pool = prev_pool
        message = "👍 Decent attempt. Stay at current level."

    progress.last_score = score
    progress.last_total = total
    progress.current_pool = next_pool
    progress.is_completed = True
    # Track seen questions
    seen = set(progress.seen_question_ids or [])
    seen.update(q_ids)
    progress.seen_question_ids = list(seen)

    await db.commit()

    return QuizSubmitResponse(
        score=score,
        total=total,
        percentage=round(percentage, 1),
        next_pool=next_pool,
        results=results,
        message=message,
    )
