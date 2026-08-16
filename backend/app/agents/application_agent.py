import logging
from typing import Dict, Any, List
from app.db.mongodb import SEED_SCHEMES

logger = logging.getLogger("uvicorn")

def application_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    active_id = state.get("active_scheme_id")
    language = state.get("language", "en")

    target_scheme = None
    for sch in SEED_SCHEMES:
        if sch["id"] == active_id or sch["slug"] == active_id:
            target_scheme = sch
            break

    if not target_scheme:
        target_scheme = SEED_SCHEMES[0]

    docs = target_scheme.get("documents_required", [])
    checklist = []

    for doc in docs:
        checklist.append({
            "name": doc,
            "uploaded": doc == "Aadhaar Card",
            "explanation": f"Official document required for {doc} verification."
        })

    state["checklist_status"] = {
        "scheme_id": target_scheme["id"],
        "scheme_name": target_scheme["name"],
        "checklist": checklist
    }
    return state
