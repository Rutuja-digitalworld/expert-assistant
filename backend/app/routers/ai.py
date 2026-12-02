import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, model_validator

from app.core.config import settings
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/ai", tags=["AI Assistant"])


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=10000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)

    @model_validator(mode="after")
    def last_message_must_be_from_user(self):
        if self.messages[-1].role != "user":
            raise ValueError("The latest message must be from the user.")
        return self


class ChatResponse(BaseModel):
    reply: str


@router.post("/chat", response_model=ChatResponse)
async def chat(
    payload: ChatRequest,
    _: dict = Depends(get_current_user),
) -> ChatResponse:
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Gemini is not configured. Add GEMINI_API_KEY to backend/.env and restart the backend.",
        )

    request_body = {
        "systemInstruction": {
            "parts": [
                {
                    "text": (
                        "You are Expert Assistant, a helpful study and productivity assistant. "
                        "Do not claim to know the user's tasks, notes, or uploaded documents unless "
                        "they provide that information in the conversation."
                    )
                }
            ]
        },
        "contents": [
            {
                "role": "model" if message.role == "assistant" else "user",
                "parts": [{"text": message.content}],
            }
            for message in payload.messages
        ],
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 1024},
    }

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent"
    )
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                headers={"x-goog-api-key": settings.GEMINI_API_KEY},
                json=request_body,
            )
        response.raise_for_status()
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Gemini timed out. Please try again.") from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                f"Gemini returned HTTP {exc.response.status_code}. "
                "Check the API key, model access, and quota."
            ),
        ) from exc
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Gemini. Check the backend's internet connection.",
        ) from exc

    try:
        parts = response.json()["candidates"][0]["content"]["parts"]
        reply = "".join(
            part.get("text", "") for part in parts if not part.get("thought", False)
        ).strip()
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Gemini returned an invalid response. Please try again.",
        ) from exc

    if not reply:
        raise HTTPException(status_code=502, detail="Gemini returned an empty response.")

    return ChatResponse(reply=reply)
