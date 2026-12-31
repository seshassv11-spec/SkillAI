import json
import unittest
from unittest.mock import patch

import httpx
from fastapi import HTTPException

from main import OLLAMA_CHAT_URL, OLLAMA_MODEL, TutorRequest, app, tutor


class TutorEndpointTests(unittest.IsolatedAsyncioTestCase):
    async def test_cors_allows_the_vite_localhost_origin(self) -> None:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://testserver",
        ) as client:
            response = await client.options(
                "/api/tutor",
                headers={
                    "Origin": "http://localhost:5173",
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://localhost:5173",
        )

    async def test_sends_question_to_ollama_and_returns_answer(self) -> None:
        captured: dict[str, object] = {}

        def respond(request: httpx.Request) -> httpx.Response:
            captured["url"] = str(request.url)
            captured["payload"] = json.loads(request.content)
            return httpx.Response(
                200,
                json={"message": {"content": "Here is the answer."}},
            )

        transport = httpx.MockTransport(respond)
        client = httpx.AsyncClient(transport=transport)
        with patch("main.httpx.AsyncClient", return_value=client):
            result = await tutor(TutorRequest(question="What is a variable?"))

        self.assertEqual(result, {"answer": "Here is the answer."})
        self.assertEqual(captured["url"], OLLAMA_CHAT_URL)
        self.assertEqual(
            captured["payload"],
            {
                "model": OLLAMA_MODEL,
                "messages": [
                    {"role": "user", "content": "What is a variable?"}
                ],
                "stream": False,
            },
        )

    async def test_reports_ollama_connection_error(self) -> None:
        request = httpx.Request("POST", OLLAMA_CHAT_URL)
        with patch(
            "main.httpx.AsyncClient",
            side_effect=httpx.ConnectError("Connection refused", request=request),
        ):
            with self.assertRaises(HTTPException) as raised:
                await tutor(TutorRequest(question="Hello"))

        self.assertEqual(raised.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
