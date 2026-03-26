from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db, User, Topic, Course
from app.schemas import QuizBatchOut, QuizSubmitRequest, QuizSubmitResponse, StuckRequest
from app.security import get_current_user
from services.quiz_service import get_quiz_batch, submit_quiz
from services.ai_service import explain_stuck

router = APIRouter(prefix="/api/quiz", tags=["quiz"])


@router.get("/{topic_id}/batch", response_model=QuizBatchOut)
async def get_batch(
    topic_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic_result = await db.execute(select(Topic).where(Topic.id == topic_id))
    topic = topic_result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    # Verify course belongs to user
    course_result = await db.execute(select(Course).where(Course.id == topic.course_id))
    course = course_result.scalar_one_or_none()
    if not course or course.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    return await get_quiz_batch(db, current_user.id, topic_id, topic.course_id)


@router.post("/submit", response_model=QuizSubmitResponse)
async def submit(
    body: QuizSubmitRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic_result = await db.execute(select(Topic).where(Topic.id == body.topic_id))
    topic = topic_result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    return await submit_quiz(db, current_user.id, body.topic_id, topic.course_id, body.answers)


@router.post("/stuck")
async def stuck(
    body: StuckRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic_result = await db.execute(select(Topic).where(Topic.id == body.topic_id))
    topic = topic_result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    explanation = await explain_stuck(
        topic.title, topic.content, body.quiz_history or [], current_user.language
    )
    return {"explanation": explanation}
