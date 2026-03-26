from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db, User, CodingLab, Topic, Course
from app.schemas import CodingLabOut, CodeExecuteRequest, CodeExecuteResponse
from app.security import get_current_user
from services.coding_service import execute_code

router = APIRouter(prefix="/api/coding", tags=["coding"])


@router.get("/{topic_id}", response_model=CodingLabOut)
async def get_lab(
    topic_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Verify ownership
    topic_result = await db.execute(select(Topic).where(Topic.id == topic_id))
    topic = topic_result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    course_result = await db.execute(select(Course).where(Course.id == topic.course_id))
    course = course_result.scalar_one_or_none()
    if not course or course.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    lab_result = await db.execute(select(CodingLab).where(CodingLab.topic_id == topic_id))
    lab = lab_result.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=404, detail="No coding lab for this topic")

    return lab


@router.post("/execute", response_model=CodeExecuteResponse)
async def run_code(
    body: CodeExecuteRequest,
    current_user: User = Depends(get_current_user),
):
    result = await execute_code(body.language, body.code, body.stdin or "")
    return CodeExecuteResponse(**result)
