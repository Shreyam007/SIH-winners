from typing import TypedDict, Literal, List, Dict, Any
from langgraph.graph import StateGraph, END
from app.agents.profile_agent import profile_agent_node
from app.agents.matching_agent import matching_agent_node
from app.agents.application_agent import application_agent_node

class NavigatorState(TypedDict):
    session_id: str
    language: Literal["en", "hi", "mr"]
    messages: List[Dict[str, str]]
    current_question_index: int
    extracted_profile: Dict[str, Any]
    matched_schemes: List[Dict[str, Any]]
    active_scheme_id: str | None
    checklist_status: Dict[str, Any]
    next_action: str
    next_question: str

def route_after_profile(state: NavigatorState) -> str:
    if state.get("next_action") == "matching":
        return "matching_agent"
    return END

graph = StateGraph(NavigatorState)
graph.add_node("profile_agent", profile_agent_node)
graph.add_node("matching_agent", matching_agent_node)
graph.add_node("application_agent", application_agent_node)

graph.set_entry_point("profile_agent")
graph.add_conditional_edges("profile_agent", route_after_profile)
graph.add_edge("matching_agent", END)
graph.add_edge("application_agent", END)

compiled_graph = graph.compile()
