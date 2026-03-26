import io
from fastapi import UploadFile


async def extract_text(file: UploadFile) -> str:
    content = await file.read()
    fname = (file.filename or "").lower()

    if fname.endswith(".pdf"):
        return _extract_pdf(content)
    elif fname.endswith(".docx"):
        return _extract_docx(content)
    else:
        # assume plain text
        return content.decode("utf-8", errors="replace")


def _extract_pdf(content: bytes) -> str:
    try:
        import PyPDF2
        reader = PyPDF2.PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages)
    except Exception as e:
        raise ValueError(f"Failed to parse PDF: {e}")


def _extract_docx(content: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(content))
        return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    except Exception as e:
        raise ValueError(f"Failed to parse DOCX: {e}")
