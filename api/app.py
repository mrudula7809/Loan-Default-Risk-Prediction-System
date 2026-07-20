from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="AI Credit Risk Assessment API",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
from src.service import analyze_applicant
from api.schemas import PredictionRequest, PredictionResponse
@app.get("/")
def home():
    return {
        "message": "AI Credit Risk Assessment API Running"
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(applicant: PredictionRequest):

    result = analyze_applicant(
        applicant.model_dump()
    )

    return result

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": True
    }