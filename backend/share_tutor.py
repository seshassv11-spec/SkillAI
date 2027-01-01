"""Local-only ASGI gateway for a temporary, invitation-only tutor demo."""
import asyncio
import secrets
from pathlib import Path
from time import monotonic

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from main import TutorRequest, tutor

origin = "https://seshassv11-spec.github.io"
token = secrets.token_urlsafe(32)
Path(__file__).resolve().parents[1].joinpath(".venv/live/token").write_text(token)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=[origin], allow_methods=["POST"],
                   allow_headers=["Authorization", "Content-Type"])
lock = asyncio.Lock()
recent = []


@app.post("/api/tutor")
async def answer(request: Request):
    if request.headers.get("origin") != origin or not secrets.compare_digest(
        request.headers.get("authorization", "").encode(), f"Bearer {token}".encode()
    ):
        raise HTTPException(403, "Open the latest invitation link.")
    if not 0 < int(request.headers.get("content-length", "0")) <= 8192:
        raise HTTPException(413, "Please shorten your question.")
    try:
        data = TutorRequest.model_validate_json(await request.body())
    except ValueError:
        raise HTTPException(400, "Please enter a question.")
    if len(data.question) > 1200:
        raise HTTPException(400, "Please limit questions to 1200 characters.")
    now = monotonic()
    recent[:] = [t for t in recent if now - t < 60]
    if lock.locked() or len(recent) >= 6:
        raise HTTPException(429, "Tutor is busy. Please try again shortly.")
    async with lock:
        recent.append(now)
        return await tutor(data)
