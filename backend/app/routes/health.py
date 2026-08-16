from fastapi import APIRouter
from app.db.mongodb import client

router = APIRouter()

@router.get("/health")
async def health_check():
    db_connected = client is not None
    return {
        "status": "ok",
        "service": "YojanaMitra API",
        "db_connected": db_connected
    }
