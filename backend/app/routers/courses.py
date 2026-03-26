from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db, User, Course, Topic
from app.schemas import CourseOut, CourseListItem
from app.security import get_current_user
from services.course_service import create_full_course, get_course_with_topics
from utils.file_parser import extract_text

router = APIRouter(prefix="/api/courses", tags=["courses"])


@router.post("/create", response_model=CourseOut, status_code=201)
async def create_course(
    file: UploadFile = File(...),
    course_type: str = Form("FULL"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if course_type not in ("FULL", "ONESHOT"):
        raise HTTPException(status_code=400, detail="course_type must be FULL or ONESHOT")

    try:
        syllabus_text = await extract_text(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not syllabus_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from uploaded file")

    course = await create_full_course(
        db=db,
        user_id=current_user.id,
        syllabus_text=syllabus_text,
        course_type=course_type,
        language=current_user.language,
    )
    return await get_course_with_topics(db, course.id)


@router.get("/", response_model=list[CourseListItem])
async def list_courses(
    course_type: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Course).where(Course.user_id == current_user.id)
    if course_type:
        query = query.where(Course.course_type == course_type)
    query = query.order_by(Course.created_at.desc())
    result = await db.execute(query)
    courses = result.scalars().all()

    items = []
    for c in courses:
        count_result = await db.execute(
            select(func.count()).select_from(Topic).where(Topic.course_id == c.id)
        )
        items.append(CourseListItem(
            id=c.id,
            title=c.title,
            course_type=c.course_type,
            is_coding=c.is_coding,
            created_at=c.created_at,
            topic_count=count_result.scalar_one(),
        ))
    return items


@router.get("/{course_id}", response_model=CourseOut)
async def get_course(
    course_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = await get_course_with_topics(db, course_id)
    if not course or course.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.delete("/{course_id}", status_code=204)
async def delete_course(
    course_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course or course.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Course not found")
    await db.delete(course)
    await db.commit()
