from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse, ExtractedProfile, MatchedSchemeResult
from app.agents.graph import compiled_graph, NavigatorState
from typing import Dict, Any

router = APIRouter()

# In-memory session store
sessions: Dict[str, NavigatorState] = {}

@router.post("/api/chat", response_model=ChatResponse)
async def handle_chat(req: ChatRequest):
    session_id = req.session_id
    
    if session_id not in sessions:
        sessions[session_id] = {
            "session_id": session_id,
            "language": req.language, # type: ignore
            "messages": [],
            "current_question_index": 0,
            "extracted_profile": {},
            "matched_schemes": [],
            "active_scheme_id": None,
            "checklist_status": {},
            "next_action": "start",
            "next_question": "What is your monthly household income?"
        }

    current_state = sessions[session_id]
    current_state["language"] = req.language # type: ignore

    if req.message:
        current_state["messages"].append({"sender": "user", "text": req.message})

    # Run LangGraph state pipeline
    updated_state = compiled_graph.invoke(current_state)
    sessions[session_id] = updated_state

    is_complete = updated_state.get("next_action") == "complete" or updated_state.get("current_question_index", 0) >= 5
    response_text = updated_state.get("next_question", "")

    if is_complete and not response_text:
        response_text = f"Analyzed profile! Found {len(updated_state.get('matched_schemes', []))} schemes matching your criteria."

    return ChatResponse(
        session_id=session_id,
        response_text=response_text,
        current_step=min(5, updated_state.get("current_question_index", 0) + 1),
        total_steps=5,
        is_complete=is_complete,
        extracted_profile=ExtractedProfile(**updated_state.get("extracted_profile", {})),
        matched_schemes=updated_state.get("matched_schemes", [])
    )
