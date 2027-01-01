"""Local-only ASGI gateway for a temporary, OAuth-authenticated tutor."""
import asyncio
import httpx
from pathlib import Path
from time import monotonic

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from main import TutorRequest, tutor

origin = "https://seshassv11-spec.github.io"
config = dict(line.split("=", 1) for line in
              (Path(__file__).resolve().parents[1] / "project/.env.local").read_text().splitlines()
              if line.startswith("VITE_SUPABASE_") and "=" in line)
auth_url = config["VITE_SUPABASE_URL"].strip().rstrip("/") + "/auth/v1/user"
public_key = config["VITE_SUPABASE_ANON_KEY"].strip()
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=[origin], allow_methods=["POST"],
                   allow_headers=["Authorization", "Content-Type"])
lock = asyncio.Lock()
recent = []


@app.post("/api/tutor")
async def answer(request: Request):
    if request.headers.get("origin") != origin:
        raise HTTPException(403, "Open SkillAI to continue.")
    authorization = request.headers.get("authorization", "")
    if not authorization.startswith("Bearer ") or authorization.count(".") != 2:
        raise HTTPException(401, "Sign in with Google or GitHub to continue.")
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
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                result = await client.get(auth_url, headers={
                    "apikey": public_key, "Authorization": authorization
                })
        except httpx.HTTPError:
            raise HTTPException(503, "Sign-in verification is unavailable.")
        if result.status_code != 200:
            raise HTTPException(401, "Please sign in again.")
        user = result.json()
        if not user.get("id") or user.get("app_metadata", {}).get("provider") not in {"google", "github"}:
            raise HTTPException(403, "Sign in with Google or GitHub to continue.")
        recent.append(now)
        return await tutor(data)
