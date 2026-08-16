from fastapi import APIRouter
from typing import Dict, Any
from app.routes.applications import USER_APPLICATIONS

router = APIRouter()

@router.post("/api/admin/update-status")
async def admin_update_status(payload: Dict[str, Any]):
    user_id = payload.get("user_id", "default_user")
    app_id = payload.get("app_id", "app-102")
    new_status = payload.get("new_status", "approved")

    apps = USER_APPLICATIONS.get(user_id, USER_APPLICATIONS["default_user"])
    updated = False
    for app in apps:
        if app["id"] == app_id or app["applicationId"] == app_id:
            app["status"] = new_status
            app["updatedAt"] = "Just now (Live Update)"
            updated = True
            break

    return {
        "success": updated,
        "user_id": user_id,
        "app_id": app_id,
        "new_status": new_status,
        "applications": apps
    }
