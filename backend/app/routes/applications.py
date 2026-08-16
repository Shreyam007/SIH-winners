import asyncio
import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from typing import List, Dict, Any

router = APIRouter()

# In-memory storage for user applications (Phase 11 real-time sync target)
USER_APPLICATIONS: Dict[str, List[Dict[str, Any]]] = {
    "default_user": [
        {
            "id": "app-101",
            "applicationId": "YM-2026-9042",
            "schemeName": "National Health Protection Scheme",
            "category": "Health",
            "status": "approved",
            "updatedAt": "Just now",
        },
        {
            "id": "app-102",
            "applicationId": "YM-2026-8841",
            "schemeName": "Farmer Income Support (PM-KISAN)",
            "category": "Agriculture",
            "status": "under_review",
            "updatedAt": "14 Aug 2026",
        },
        {
            "id": "app-103",
            "applicationId": "YM-2026-7219",
            "schemeName": "Pre-Matric Scholarship Scheme",
            "category": "Education",
            "status": "submitted",
            "updatedAt": "10 Aug 2026",
        },
    ]
}

@router.get("/api/users/{user_id}/applications")
async def get_user_applications(user_id: str):
    apps = USER_APPLICATIONS.get(user_id, USER_APPLICATIONS["default_user"])
    return {"applications": apps}

@router.post("/api/applications")
async def create_application(data: Dict[str, Any]):
    user_id = data.get("user_id", "default_user")
    new_app = {
        "id": f"app-{len(USER_APPLICATIONS.get(user_id, [])) + 101}",
        "applicationId": f"YM-2026-{1000 + len(USER_APPLICATIONS.get(user_id, []))}",
        "schemeName": data.get("scheme_name", "Government Benefit"),
        "category": data.get("category", "General"),
        "status": "submitted",
        "updatedAt": "Just now",
    }
    if user_id not in USER_APPLICATIONS:
        USER_APPLICATIONS[user_id] = []
    USER_APPLICATIONS[user_id].insert(0, new_app)
    return {"status": "success", "application": new_app}

@router.get("/api/applications/stream/{user_id}")
async def stream_application_updates(user_id: str):
    """Phase 11 Real-Time Server-Sent Events (SSE) Stream"""
    async def event_generator():
        last_hash = ""
        while True:
            apps = USER_APPLICATIONS.get(user_id, USER_APPLICATIONS["default_user"])
            current_hash = json.dumps(apps, sort_keys=True)
            if current_hash != last_hash:
                last_hash = current_hash
                yield f"data: {json.dumps({'applications': apps})}\n\n"
            await asyncio.sleep(2)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
