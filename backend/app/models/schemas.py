from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class EligibilityCriteria(BaseModel):
  max_income: Optional[int] = None
  min_age: Optional[int] = None
  max_age: Optional[int] = None
  occupation_type: Optional[str] = None
  state: Optional[str] = None
  requires_land_ownership: Optional[bool] = None
  is_student: Optional[bool] = None

class SchemeModel(BaseModel):
  id: str
  slug: str
  name: str
  description: str
  category: str
  eligibility_criteria: EligibilityCriteria
  documents_required: List[str]
  application_steps: List[str]
  benefit_amount: Optional[str] = None

class ExtractedProfile(BaseModel):
  income: Optional[int] = None
  household_size: Optional[int] = None
  is_student: Optional[bool] = None
  owns_land: Optional[bool] = None
  state: Optional[str] = None

class ChatRequest(BaseModel):
  session_id: str
  message: str
  language: str = "en"

class MatchedSchemeResult(BaseModel):
  scheme: SchemeModel
  eligible: bool
  reason: str

class ChatResponse(BaseModel):
  session_id: str
  response_text: str
  current_step: int
  total_steps: int = 5
  is_complete: bool
  extracted_profile: ExtractedProfile
  matched_schemes: List[MatchedSchemeResult] = []

class ApplicationDocument(BaseModel):
  name: str
  uploaded: bool = False
  url: Optional[str] = None

class ApplicationModel(BaseModel):
  id: str
  user_id: str
  scheme_id: str
  scheme_name: str
  category: str
  status: str  # "submitted", "under_review", "approved", "rejected"
  documents: List[ApplicationDocument] = []
  created_at: str
  updated_at: str
