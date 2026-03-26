from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.database import get_db, User, UserProgress, Course
from app.schemas import ProgressOut
from app.security import get_current_user

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("/{course_id}", response_model=list[ProgressOut])
async def get_progress(
    course_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course_result = await db.execute(select(Course).where(Course.id == course_id))
    course = course_result.scalar_one_or_none()
    if not course or course.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Course not found")

    result = await db.execute(
        select(UserProgress).where(
            and_(UserProgress.user_id == current_user.id, UserProgress.course_id == course_id)
        )
    )
    return result.scalars().all()
