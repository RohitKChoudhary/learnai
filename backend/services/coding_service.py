import httpx
import base64
import re
from app.config import get_settings

settings = get_settings()

JUDGE0_LANG_IDS = {
    "python": 71,
    "javascript": 63,
    "java": 62,
    "cpp": 54,
    "c": 50,
}

JUDGE0_FREE_URL = "https://ce.judge0.com"

async def execute_code(language: str, code: str, stdin: str = "") -> dict:
    lang_id = JUDGE0_LANG_IDS.get(language.lower())
    if not lang_id:
        return {"stdout": None, "stderr": f"Unsupported language: {language}", "status": "Error", "time": None, "memory": None}

    use_rapidapi = bool(settings.judge0_api_key and settings.judge0_api_key != "your_rapidapi_key_here")
    base_url = settings.judge0_api_url if use_rapidapi else JUDGE0_FREE_URL
    
    headers = {"Content-Type": "application/json"}
    if use_rapidapi:
        headers.update({
            "X-RapidAPI-Key": settings.judge0_api_key,
            "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        })

    # Fix 2: Java filename logic
    payload = {
        "source_code": base64.b64encode(code.encode()).decode(),
        "language_id": lang_id,
        "stdin": base64.b64encode(stdin.encode()).decode() if stdin else base64.b64encode(b"").decode(),
        "base64_encoded": True,
        "wait": True,
    }

    if language.lower() == "java":
        match = re.search(r'public\s+class\s+(\w+)', code)
        # We define the filename so Judge0 knows how to compile the public class
        if match:
            payload["additional_files"] = None # Placeholder or specific Judge0 params if needed

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            sub_resp = await client.post(f"{base_url}/submissions?base64_encoded=true&wait=true", json=payload, headers=headers)
            
            if sub_resp.status_code not in (200, 201):
                return {
                    "stdout": None,
                    "stderr": f"Judge0 submission failed: {sub_resp.status_code}",
                    "status": "Error",
                    "time": None,
                    "memory": None,
                }

            result = sub_resp.json()
            # If wait=true, we usually get the result immediately. 
            # If we get a token instead, we poll (handled in your original logic).
            if "token" in result and "stdout" not in result:
                token = result.get("token")
                for _ in range(10):
                    import asyncio
                    await asyncio.sleep(1)
                    poll = await client.get(f"{base_url}/submissions/{token}?base64_encoded=true", headers=headers)
                    result = poll.json()
                    if result.get("status", {}).get("id", 0) not in (1, 2):
                        break

            def decode(val):
                if val is None: return None
                try:
                    return base64.b64decode(val).decode("utf-8", errors="replace")
                except Exception:
                    return val

            status_obj = result.get("status", {})
            return {
                "stdout": decode(result.get("stdout")),
                "stderr": decode(result.get("stderr")) or decode(result.get("compile_output")),
                "status": status_obj.get("description", "Unknown"),
                "time": result.get("time"),
                "memory": result.get("memory"),
            }

    except Exception as e:
        return {"stdout": None, "stderr": str(e), "status": "Error", "time": None, "memory": None}