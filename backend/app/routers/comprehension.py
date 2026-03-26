from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db, User
from app.schemas import AskRequest, AskResponse, VideoExtractRequest, VideoExtractResponse
from app.security import get_current_user
from services.ai_service import answer_comprehension
from services.youtube_service import get_transcript
from utils.file_parser import extract_text

router = APIRouter(prefix="/api/comprehension", tags=["comprehension"])


@router.post("/doc/upload")
async def upload_doc(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    try:
        text = await extract_text(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")
    return {"text": text, "filename": file.filename}


@router.post("/doc/ask", response_model=AskResponse)
async def ask_doc(
    body: AskRequest,
    current_user: User = Depends(get_current_user),
):
    answer = await answer_comprehension(body.question, body.context, "document", current_user.language)
    return AskResponse(answer=answer)


@router.post("/video/extract", response_model=VideoExtractResponse)
async def extract_video(
    body: VideoExtractRequest,
    current_user: User = Depends(get_current_user),
):
    result = await get_transcript(body.url)
    if result.get("error"):
        raise HTTPException(status_code=400, detail=result["error"])
    return VideoExtractResponse(transcript=result["transcript"], title=result.get("title"))


@router.post("/video/ask", response_model=AskResponse)
async def ask_video(
    body: AskRequest,
    current_user: User = Depends(get_current_user),
):
    answer = await answer_comprehension(body.question, body.context, "video", current_user.language)
    return AskResponse(answer=answer)
