import os

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

OLLAMA_CHAT_URL = os.getenv("OLLAMA_CHAT_URL", "http://127.0.0.1:11434/api/chat")
OLLAMA_MODEL = "qwen2.5:3b"

app = FastAPI(title="SkillAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class TutorRequest(BaseModel):
    question: str = Field(min_length=1)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/tutor")
async def tutor(request: TutorRequest) -> dict[str, str]:
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [{"role": "user", "content": request.question}],
        "stream": False,
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(OLLAMA_CHAT_URL, json=payload)
            response.raise_for_status()
            answer = response.json()["message"]["content"]
            if not isinstance(answer, str):
                raise ValueError("Ollama returned a non-text answer")
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Ollama is unavailable. Make sure it is running locally.",
        ) from exc
    except (httpx.HTTPStatusError, ValueError, KeyError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an invalid response.",
        ) from exc

    return {"answer": answer}
