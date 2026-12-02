from datetime import datetime, timezone
from pathlib import Path
from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.core.config import settings
from app.db.mongo import get_db
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/documents", tags=["Documents"])


def serialize_document(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "filename": doc["filename"],
        "content_type": doc["content_type"],
        "size_bytes": doc["size_bytes"],
        "status": doc["status"],
        "owner_id": doc["owner_id"],
        "created_at": doc["created_at"],
    }


@router.get("")
async def list_documents(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.documents.find({"owner_id": current_user["id"]}).sort("created_at", -1)
    docs = await cursor.to_list(length=200)
    return [serialize_document(doc) for doc in docs]


@router.post("", status_code=201)
async def upload_document(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="A filename is required")
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc)
    doc_id = ObjectId()
    suffix = Path(file.filename).suffix
    stored_path = upload_dir / f"{doc_id}{suffix}"
    size = 0
    with stored_path.open("wb") as target:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            target.write(chunk)
    db = get_db()
    doc = {
        "_id": doc_id,
        "filename": file.filename,
        "content_type": file.content_type or "application/octet-stream",
        "size_bytes": size,
        "status": "uploaded",
        "stored_path": str(stored_path),
        "owner_id": current_user["id"],
        "created_at": now,
    }
    await db.documents.insert_one(doc)
    return serialize_document(doc)


@router.delete("/{document_id}", status_code=204)
async def delete_document(document_id: str, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(document_id):
        raise HTTPException(status_code=400, detail="Invalid document ID")
    db = get_db()
    oid = ObjectId(document_id)
    doc = await db.documents.find_one({"_id": oid, "owner_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    stored_path = doc.get("stored_path")
    if stored_path:
        Path(stored_path).unlink(missing_ok=True)
    await db.documents.delete_one({"_id": oid, "owner_id": current_user["id"]})
