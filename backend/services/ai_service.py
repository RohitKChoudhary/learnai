import json
import re
from groq import AsyncGroq
from app.config import get_settings

settings = get_settings()
groq_client = AsyncGroq(api_key=settings.groq_api_key)

MODEL = "llama-3.3-70b-versatile"


def _clean_json(raw: str) -> str:
    """Strip markdown code fences if LLM wraps response."""
    raw = raw.strip()
    raw = re.sub(r"^```(?:json)?\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)
    return raw.strip()


async def _chat(system: str, user: str, max_tokens: int = 6000) -> str:
    resp = await groq_client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        response_format={"type": "json_object"},
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return resp.choices[0].message.content


async def _chat_text(system: str, user: str, max_tokens: int = 2000) -> str:
    resp = await groq_client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return resp.choices[0].message.content


async def generate_course_outline(syllabus: str, course_type: str, language: str) -> dict:
    """
    Returns: {title, is_coding, coding_language, topics: [{title, content, ai_summary}]}
    """
    lang_instruction = (
        "Use Hinglish (mix of Hindi and English) for explanations while keeping technical terms in English."
        if language == "hinglish"
        else "Use clear, academic English."
    )
    n_topics = 5 if course_type == "FULL" else 4
    word_target = "800-1200 words" if course_type == "FULL" else "400-600 words"

    system = f"""You are an expert curriculum designer. Generate a structured course from the given syllabus.

{lang_instruction}

Detect if this is a coding/programming subject (arrays, algorithms, machine learning, web dev, etc.).
If coding subject, set is_coding=true and pick the most appropriate language: python, java, cpp, or javascript.

Return ONLY valid JSON (no markdown fences):
{{
  "title": "...",
  "is_coding": true/false,
  "coding_language": "python|java|cpp|javascript|none",
  "topics": [
    {{
      "title": "...",
      "content": "detailed markdown content ({word_target})",
      "ai_summary": "exactly 2 sentences: what this chapter covers and why it matters"
    }}
  ]
}}

CONTENT REQUIREMENTS per topic:
- Minimum {word_target} of markdown
- Use ## and ### headings to structure content
- Include key concepts, real-world analogies
- For coding subjects: include 2-3 fenced code examples with syntax highlighting (```python, ```java, etc.)
- Add "Key Takeaways" section at end
- For FULL courses: also add "Common Pitfalls" section
Generate exactly {n_topics} topics."""

    raw = await _chat(system, f"Syllabus:\n{syllabus}", max_tokens=8000)
    return json.loads(_clean_json(raw))


async def generate_quiz_questions(topic_title: str, topic_content: str, language: str) -> dict:
    """
    Returns: {intermediate: [10 questions], hard: [10 questions]}
    Each question: {question, options: [A,B,C,D], correct_answer: "A"|"B"|"C"|"D", explanation}
    """
    lang_instruction = (
        "Write questions in Hinglish (Hindi-English mix) for better understanding by Indian students."
        if language == "hinglish"
        else "Write questions in clear English."
    )

    system = f"""You are an expert quiz maker for university-level courses.
{lang_instruction}

Generate exactly 10 intermediate and 10 hard quiz questions for the given chapter.

INTERMEDIATE: Tests basic understanding and recall. Students who read once should get 60-70%.
HARD: Tests deep understanding, application, and edge cases. Only well-prepared students score 80%+.

Return ONLY valid JSON (no markdown fences):
{{
  "intermediate": [
    {{
      "question": "...",
      "options": ["option text A", "option text B", "option text C", "option text D"],
      "correct_answer": "A",
      "explanation": "why this is correct and why others are wrong (2-3 sentences)"
    }}
  ],
  "hard": [ ... same structure ... ]
}}

RULES:
- Options must be full text, not just A/B/C/D labels
- correct_answer is "A", "B", "C", or "D" corresponding to options[0], [1], [2], [3]
- Distribute correct answers across A/B/C/D (don't always pick A)
- No trick questions, but hard ones should require genuine understanding
- For coding subjects: include code snippet questions"""

    raw = await _chat(system, f"Chapter: {topic_title}\n\nContent:\n{topic_content[:3000]}", max_tokens=4000)
    return json.loads(_clean_json(raw))


async def generate_coding_lab(topic_title: str, topic_content: str, language: str, language_pref: str) -> dict:
    """
    Returns coding lab content for a chapter.
    language: programming language (python/java/cpp/javascript)
    language_pref: user language preference (english/hinglish)
    """
    lang_instruction = (
        "Write explanations in Hinglish (Hindi-English mix). Keep code comments in English."
        if language_pref == "hinglish"
        else "Write all content in clear English."
    )

    system = f"""You are an expert programming instructor creating a hands-on coding lab.
{lang_instruction}

Generate a coding lab for the given chapter using {language}.

Return ONLY valid JSON (no markdown fences):
{{
  "concept_md": "markdown explanation (150-200 words)",
  "syntax_code": "2-3 complete runnable {language} examples showing different usage patterns with inline comments",
  "examples": [
    {{"title": "Basic Example", "code": "...", "explanation": "one line"}},
    {{"title": "Intermediate Example", "code": "...", "explanation": "one line"}},
    {{"title": "Real-world Example", "code": "...", "explanation": "one line"}}
  ],
  "practice_problems": [
    {{
      "title": "Problem title",
      "description": "clear problem statement",
      "starter_code": "starter {language} code with TODO comments, class named Main for Java",
      "test_cases": [{{"input": "none", "expected": "expected output"}}],
      "hint": "one-line hint"
    }},
    {{ second problem same structure }},
    {{ third problem same structure }}
  ],
  "test_cases": [{{"input": "none", "expected": "expected output"}}],
  "solution_hint": "hint for first problem"
}}
CRITICAL:
- For Java: ALWAYS name the public class 'Main'. Never use Scanner or any stdin — hardcode values or use method parameters.
- For Python: never use input() — hardcode values or use function parameters.
- starter_code public class must also be named 'Main'.
- All code must run without any user interaction.
RULES:
- syntax_code must be self-contained and actually runnable
- starter_code must have the function signature + TODO comments
- test_cases should be realistic for the practice_problem
- For algorithms: include time/space complexity in concept_md"""

    raw = await _chat(system, f"Chapter: {topic_title}\n\nContent:\n{topic_content[:2000]}", max_tokens=3000)
    return json.loads(_clean_json(raw))


async def answer_comprehension(question: str, context: str, session_type: str, language: str) -> str:
    lang_instruction = (
        "Answer in Hinglish (Hindi-English mix) for better understanding."
        if language == "hinglish"
        else "Answer in clear, concise English."
    )
    context_label = "video transcript" if session_type == "video" else "document"
    system = f"""You are a helpful AI assistant. Answer based ONLY on the provided {context_label}.
{lang_instruction}
If the answer is not in the {context_label}, say "I couldn't find this in the {context_label}."
Keep answers focused and cite relevant parts when possible."""

    return await _chat_text(system, f"{context_label.capitalize()}:\n{context[:4000]}\n\nQuestion: {question}")


async def explain_stuck(topic_title: str, topic_content: str, quiz_history: list, language: str) -> str:
    lang_instruction = (
        "Explain in Hinglish (Hindi-English mix) like a helpful senior student."
        if language == "hinglish"
        else "Explain in clear, friendly English like a helpful senior student."
    )
    history_str = ""
    if quiz_history:
        wrong = [q for q in quiz_history if not q.get("correct")]
        if wrong:
            history_str = f"\n\nThe student got these wrong: {json.dumps(wrong[:5])}"

    system = f"""You are a patient, friendly tutor helping a student who is stuck.
{lang_instruction}
Give a personalized explanation that addresses where they seem to be struggling.
Be encouraging, use simple analogies, and break down complex parts.
Keep it under 300 words."""

    return await _chat_text(
        system,
        f"Chapter: {topic_title}\nContent summary: {topic_content[:1000]}{history_str}\n\nHelp me understand this chapter better."
    )
