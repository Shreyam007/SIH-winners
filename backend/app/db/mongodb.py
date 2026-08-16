import os
import logging
from typing import List, Dict, Any
from motor.motor_asyncio import AsyncIOMotorClient
from app.models.schemas import SchemeModel, EligibilityCriteria

logger = logging.getLogger("uvicorn")

MONGODB_URI = os.getenv("MONGODB_URI", "")
client: AsyncIOMotorClient | None = None
db = None

# Initial 4 verified seed schemes
SEED_SCHEMES: List[Dict[str, Any]] = [
  {
    "id": "sch-1",
    "slug": "national-health-protection-scheme",
    "name": "National Health Protection Scheme",
    "category": "Health",
    "description": "Financial coverage up to ₹5 Lakh per family per year for secondary and tertiary hospitalization care across empaneled hospitals.",
    "eligibility_criteria": {
      "max_income": 500000,
      "requires_land_ownership": None,
      "is_student": None,
      "occupation_type": None,
      "state": None,
    },
    "documents_required": [
      "Aadhaar Card",
      "Ration Card (NFSA)",
      "Income Certificate",
    ],
    "application_steps": [
      "Verify Aadhaar biometrics at nearest CSC",
      "Upload e-KYC document",
      "Receive Golden Health Card",
    ],
    "benefit_amount": "Up to ₹5,00,000 / year",
  },
  {
    "id": "sch-2",
    "slug": "farmer-income-support",
    "name": "Farmer Income Support (PM-KISAN)",
    "category": "Agriculture",
    "description": "Direct income support of ₹6,000 per year transferred directly into the bank accounts of land-holding farmer families.",
    "eligibility_criteria": {
      "max_income": 300000,
      "requires_land_ownership": True,
      "is_student": False,
      "occupation_type": "farmer",
      "state": None,
    },
    "documents_required": [
      "Land Ownership Document (7/12 extract)",
      "Aadhaar Card",
      "Bank Account Passbook",
    ],
    "application_steps": [
      "Self-registration on PM-KISAN portal",
      "Upload land record document",
      "State nodal officer approval",
    ],
    "benefit_amount": "₹6,000 / year in 3 installments",
  },
  {
    "id": "sch-3",
    "slug": "rural-employment-guarantee",
    "name": "Rural Employment Guarantee (MGNREGA)",
    "category": "Employment",
    "description": "Guarantees 100 days of wage employment in a financial year to at least one member of every rural household whose adult members volunteer to do unskilled manual work.",
    "eligibility_criteria": {
      "max_income": 400000,
      "requires_land_ownership": False,
      "is_student": False,
      "occupation_type": None,
      "state": None,
    },
    "documents_required": [
      "Job Card Application",
      "Aadhaar Card",
      "Passport size photos",
    ],
    "application_steps": [
      "Submit application to Gram Panchayat",
      "Job card issued within 15 days",
      "Demand work via application",
    ],
    "benefit_amount": "100 days guaranteed wage labor",
  },
  {
    "id": "sch-4",
    "slug": "pre-matric-scholarship-scheme",
    "name": "Pre-Matric Scholarship Scheme",
    "category": "Education",
    "description": "Financial assistance for minority and economically weaker section students studying in classes 1 to 10 to encourage school attendance.",
    "eligibility_criteria": {
      "max_income": 250000,
      "requires_land_ownership": False,
      "is_student": True,
      "occupation_type": None,
      "state": None,
    },
    "documents_required": [
      "Student ID Card",
      "Income Certificate",
      "Previous Year Marksheet",
      "Bank Account details",
    ],
    "application_steps": [
      "Apply on National Scholarship Portal (NSP)",
      "Institute level verification",
      "District officer approval & DBT transfer",
    ],
    "benefit_amount": "Tuition fee waiver + monthly stipend",
  },
]

async def init_db():
  global client, db
  if MONGODB_URI:
    try:
      client = AsyncIOMotorClient(MONGODB_URI)
      db = client.get_database("yojanamitra")
      # Check connection
      await client.admin.command('ping')
      logger.info("Successfully connected to MongoDB Atlas!")
      return True
    except Exception as e:
      logger.warning(f"MongoDB connection failed: {e}. Falling back to in-memory store.")
      client = None
      db = None
      return False
  else:
    logger.info("No MONGODB_URI found. Using built-in seed store.")
    return False

async def get_all_schemes() -> List[Dict[str, Any]]:
  if db is not None:
    try:
      cursor = db.schemes.find({})
      schemes = await cursor.to_list(length=100)
      if schemes:
        return schemes
    except Exception as e:
      logger.error(f"Error fetching from MongoDB: {e}")
  return SEED_SCHEMES
