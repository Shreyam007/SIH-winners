from fastapi import APIRouter, HTTPException
from app.db.mongodb import SEED_SCHEMES

router = APIRouter()

@router.get("/api/schemes/{scheme_id}/checklist")
async def get_scheme_checklist(scheme_id: str):
    target = None
    for sch in SEED_SCHEMES:
        if sch["id"] == scheme_id or sch["slug"] == scheme_id:
            target = sch
            break
            
    if not target:
        target = SEED_SCHEMES[0]

    return {
        "scheme_id": target["id"],
        "scheme_name": target["name"],
        "category": target["category"],
        "documents_required": [
            {
                "id": f"doc-{i+1}",
                "name": doc,
                "explanation": f"Official verified copy of your {doc}.",
                "uploaded": i % 2 == 0
            }
            for i, doc in enumerate(target.get("documents_required", []))
        ]
    }
