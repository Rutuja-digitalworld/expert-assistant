from datetime import datetime, timezone
from fastapi import Cookie, HTTPException, status
import jwt
from jwt import InvalidTokenError
from app.core.config import settings


async def get_current_user(access_token: str | None = Cookie(default=None)) -> dict:
    if not access_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    try:
        payload = jwt.decode(access_token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid session")
        return {"id": user_id}
    except InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
