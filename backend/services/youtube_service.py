from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound, VideoUnavailable
import re


def extract_video_id(url: str) -> str | None:
    match = re.search(r"(?:v=|youtu\.be/|/embed/|/v/)([a-zA-Z0-9_-]{11})", url)
    return match.group(1) if match else None


async def get_transcript(url: str) -> dict:
    video_id = extract_video_id(url)
    if not video_id:
        return {"transcript": None, "error": "Could not extract video ID from URL."}

    try:
        # Try English first, then fall back to any available language
        try:
            entries = YouTubeTranscriptApi.get_transcript(video_id, languages=["en", "en-US", "en-GB"])
        except Exception:
            # Get whatever language is available
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            transcript = next(iter(transcript_list))
            entries = transcript.fetch()

        lines = []
        for entry in entries:
            if isinstance(entry, dict):
                start = int(entry.get("start", 0))
                text = entry.get("text", "")
            else:
                start = int(getattr(entry, "start", 0))
                text = getattr(entry, "text", str(entry))
            mins, secs = divmod(start, 60)
            lines.append(f"[{mins:02d}:{secs:02d}] {text}")

        if not lines:
            return {"transcript": None, "error": "Transcript was empty."}

        return {"transcript": "\n".join(lines), "title": None}

    except TranscriptsDisabled:
        return {"transcript": None, "error": "Transcripts are disabled for this video."}
    except NoTranscriptFound:
        return {"transcript": None, "error": "No transcript found for this video."}
    except VideoUnavailable:
        return {"transcript": None, "error": "Video is unavailable or private."}
    except Exception as e:
        return {"transcript": None, "error": f"Failed to fetch transcript: {str(e)}"}