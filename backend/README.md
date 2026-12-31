# SkillAI Backend

## Run locally

From the repository root, install the backend dependencies and start the API:

```powershell
python -m pip install -r backend\requirements.txt
python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload --reload-dir backend
```

Ollama must be running at `http://127.0.0.1:11434` with the `qwen2.5:3b`
model available.

- `GET http://127.0.0.1:8000/health` returns `{"status":"ok"}`.
- `POST http://127.0.0.1:8000/api/tutor` accepts `{"question":"..."}` and
  returns `{"answer":"..."}`.

If Ollama cannot be reached, the tutor endpoint returns HTTP 503. Ollama error
responses are reported as HTTP 502.
