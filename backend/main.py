import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.mongodb import init_db
from app.routes import health, chat, schemes, applications, admin, transcribe

app = FastAPI(
    title="YojanaMitra API",
    description="Government Scheme Eligibility & LangGraph Multi-Agent Backend",
    version="1.0.0"
)

# CORS Configuration for Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health.router)
app.include_router(chat.router)
app.include_router(schemes.router)
app.include_router(applications.router)
app.include_router(admin.router)
app.include_router(transcribe.router)

@app.on_event("startup")
async def startup_event():
    await init_db()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
