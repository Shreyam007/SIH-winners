import os
import re
import logging
from typing import Dict, Any, TypedDict, Literal

logger = logging.getLogger("uvicorn")

QUESTIONS = [
    {
        "en": "What is your monthly household income?",
        "hi": "आपकी मासिक घरेलू आय क्या है?",
        "mr": "तुमचे मासिक कौटुंबिक उत्पन्न किती आहे?",
    },
    {
        "en": "How many members are in your household?",
        "hi": "आपके परिवार में कितने सदस्य हैं?",
        "mr": "तुमच्या कुटुंबात किती सदस्य आहेत?",
    },
    {
        "en": "Are you or a family member currently a student?",
        "hi": "क्या आप या आपके परिवार का कोई सदस्य छात्र है?",
        "mr": "तुम्ही किंवा तुमच्या कुटुंबातील कोणतीही व्यक्ती विद्यार्थी आहे का?",
    },
    {
        "en": "Do you own agricultural land?",
        "hi": "क्या आपके पास कृषि भूमि है?",
        "mr": "तुमच्याकडे शेतजमीन आहे का?",
    },
    {
        "en": "Which state do you live in?",
        "hi": "आप किस राज्य में रहते हैं?",
        "mr": "तुम्ही कोणत्या राज्यात राहता?",
    },
]

def parse_income(text: str) -> int | None:
    text_lower = text.lower()
    if "under 10" in text_lower or "10,000" in text_lower or "10000" in text_lower:
        return 120000
    if "25,000" in text_lower or "25000" in text_lower:
        return 240000
    if "50,000" in text_lower or "50000" in text_lower:
        return 450000
    numbers = re.findall(r'\d+', text.replace(',', ''))
    if numbers:
        val = int(numbers[0])
        return val * 12 if val < 100000 else val
    return 200000

def parse_boolean(text: str) -> bool:
    text_lower = text.lower()
    return any(w in text_lower for w in ["yes", "ha", "haan", "हाँ", "होय", "student", "farm", "small farm"])

def profile_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    messages = state.get("messages", [])
    current_index = state.get("current_question_index", 0)
    profile = state.get("extracted_profile", {})
    language = state.get("language", "en")

    if messages:
        last_msg = messages[-1].get("text", "")

        if current_index == 0:
            profile["income"] = parse_income(last_msg)
        elif current_index == 1:
            nums = re.findall(r'\d+', last_msg)
            profile["household_size"] = int(nums[0]) if nums else 4
        elif current_index == 2:
            profile["is_student"] = parse_boolean(last_msg)
        elif current_index == 3:
            profile["owns_land"] = parse_boolean(last_msg)
        elif current_index == 4:
            profile["state"] = last_msg.strip()

    next_index = current_index + 1 if messages else current_index

    if next_index >= 5:
        state["next_action"] = "matching"
        state["current_question_index"] = 5
        state["next_question"] = ""
    else:
        state["next_action"] = "ask_question"
        state["current_question_index"] = next_index
        q_dict = QUESTIONS[next_index]
        state["next_question"] = q_dict.get(language, q_dict["en"])

    state["extracted_profile"] = profile
    return state
