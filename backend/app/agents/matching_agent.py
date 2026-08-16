import logging
from typing import Dict, Any, List
from app.db.mongodb import SEED_SCHEMES

logger = logging.getLogger("uvicorn")

def matching_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    profile = state.get("extracted_profile", {})
    income = profile.get("income", 200000) or 200000
    is_student = profile.get("is_student", False)
    owns_land = profile.get("owns_land", False)
    state_name = profile.get("state", "")

    results: List[Dict[str, Any]] = []

    for sch in SEED_SCHEMES:
        crit = sch.get("eligibility_criteria", {})
        max_inc = crit.get("max_income")
        req_land = crit.get("requires_land_ownership")
        req_student = crit.get("is_student")

        eligible = True
        reasons = []

        if max_inc and income > max_inc:
            eligible = False
            reasons.append(f"Household annual income (₹{income:,}) exceeds eligibility threshold of ₹{max_inc:,}.")

        if req_land is True and not owns_land:
            eligible = False
            reasons.append("Requires land ownership proof.")

        if req_student is True and not is_student:
            eligible = False
            reasons.append("Requires active student status in family.")

        reason_text = " ".join(reasons) if not eligible else "Fully satisfies all income, land, and household criteria."

        results.append({
            "scheme": sch,
            "eligible": eligible,
            "reason": reason_text
        })

    state["matched_schemes"] = results
    state["next_action"] = "complete"
    return state
