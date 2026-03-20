"""
api_server.py — FastAPI Microservice
Exposes ML + Quantum prediction endpoints consumed by Node.js backend.
Run with: uvicorn api_server:app --host 0.0.0.0 --port 8000 --reload
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import numpy as np
import time
import logging

from model import CareerRecommendationModel
from quantum import QuantumCareerReranker
from preprocess import CareerFeatureExtractor

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s — %(levelname)s — %(message)s")
logger = logging.getLogger(__name__)

# ─── FastAPI App ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="Quantum AI Career Recommendation API",
    description="Hybrid Quantum-Classical ML system for career recommendations",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Global Model State ───────────────────────────────────────────────────────
career_model: CareerRecommendationModel = None
quantum_reranker: QuantumCareerReranker = None
feature_extractor: CareerFeatureExtractor = None


@app.on_event("startup")
async def startup_event():
    global career_model, quantum_reranker, feature_extractor
    logger.info("🚀 Loading ML models...")
    career_model = CareerRecommendationModel.load_or_train()
    quantum_reranker = QuantumCareerReranker(alpha=0.75)
    feature_extractor = career_model.feature_extractor
    logger.info("✅ All models ready")


# ─── Request/Response Schemas ─────────────────────────────────────────────────
class EducationInput(BaseModel):
    level: str = "undergraduate"
    field: Optional[str] = None
    gpa: Optional[float] = 7.0


class ExperienceInput(BaseModel):
    years: int = 0


class CareerGoalsInput(BaseModel):
    targetRoles: Optional[List[str]] = []
    preferredIndustries: Optional[List[str]] = []


class PredictRequest(BaseModel):
    skills: List[str] = Field(..., min_items=1)
    interests: List[str] = Field(default=[])
    education: EducationInput = EducationInput()
    experience: ExperienceInput = ExperienceInput()
    careerGoals: Optional[CareerGoalsInput] = None
    useQuantum: bool = True
    topK: int = Field(default=5, ge=1, le=10)


class SkillGapRequest(BaseModel):
    userSkills: List[str]
    targetCareer: str


# ─── Endpoints ────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "Quantum AI Career ML Service",
        "modelsLoaded": career_model is not None,
        "quantumBackend": quantum_reranker.scorer.backend_name if quantum_reranker else "none",
    }


@app.post("/predict")
async def predict(request: PredictRequest) -> Dict[str, Any]:
    if career_model is None:
        raise HTTPException(status_code=503, detail="Models not loaded yet")

    start = time.time()

    # Build profile dict for feature extractor
    profile = {
        "skills": request.skills,
        "interests": request.interests,
        "education": {
            "level": request.education.level,
            "gpa": request.education.gpa,
        },
        "experience": {"years": request.experience.years},
    }

    # Classical ML predictions
    logger.info(f"Running classical ML prediction for profile with {len(request.skills)} skills")
    classical_predictions = career_model.predict_top_k(profile, k=request.topK)

    quantum_result = None

    if request.useQuantum:
        # Encode features and run quantum circuit
        feature_vector = feature_extractor.profile_to_features(profile)
        logger.info("Running quantum circuit reranking...")
        classical_predictions, quantum_result = quantum_reranker.rerank(
            classical_predictions, feature_vector
        )

    elapsed_ms = round((time.time() - start) * 1000, 2)

    return {
        "predictions": classical_predictions,
        "quantumCircuitData": quantum_result or {
            "quantumConfidence": None,
            "circuitDepth": 0,
            "numQubits": 0,
            "quantumAdvantageScore": None,
            "backendUsed": "disabled",
        },
        "processingTimeMs": elapsed_ms,
        "modelVersion": "1.0.0",
        "featuresUsed": len(feature_extractor.all_skills) + len(feature_extractor.all_interests) + 3,
    }


@app.post("/skill-gap")
async def skill_gap(request: SkillGapRequest) -> Dict[str, Any]:
    CAREER_REQUIRED_SKILLS = {
        "Machine Learning Engineer": [
            {"skill": "Python", "priority": "critical"},
            {"skill": "TensorFlow", "priority": "critical"},
            {"skill": "PyTorch", "priority": "important"},
            {"skill": "MLOps", "priority": "important"},
            {"skill": "Docker", "priority": "important"},
            {"skill": "SQL", "priority": "important"},
            {"skill": "Statistics", "priority": "critical"},
            {"skill": "Git", "priority": "optional"},
        ],
        "Full Stack Developer": [
            {"skill": "JavaScript", "priority": "critical"},
            {"skill": "React", "priority": "critical"},
            {"skill": "Node.js", "priority": "important"},
            {"skill": "MongoDB", "priority": "important"},
            {"skill": "AWS", "priority": "important"},
            {"skill": "TypeScript", "priority": "important"},
            {"skill": "Redis", "priority": "optional"},
            {"skill": "Docker", "priority": "optional"},
        ],
        "Data Scientist": [
            {"skill": "Python", "priority": "critical"},
            {"skill": "R", "priority": "optional"},
            {"skill": "Tableau", "priority": "important"},
            {"skill": "SQL", "priority": "critical"},
            {"skill": "Statistics", "priority": "critical"},
            {"skill": "Machine Learning", "priority": "important"},
            {"skill": "Apache Spark", "priority": "optional"},
        ],
        "DevOps Engineer": [
            {"skill": "Kubernetes", "priority": "critical"},
            {"skill": "Terraform", "priority": "critical"},
            {"skill": "CI/CD", "priority": "critical"},
            {"skill": "AWS", "priority": "important"},
            {"skill": "Linux", "priority": "important"},
            {"skill": "Monitoring", "priority": "important"},
            {"skill": "Docker", "priority": "critical"},
        ],
        "AI Research Scientist": [
            {"skill": "Python", "priority": "critical"},
            {"skill": "PyTorch", "priority": "critical"},
            {"skill": "Mathematics", "priority": "critical"},
            {"skill": "Research Writing", "priority": "important"},
            {"skill": "NLP", "priority": "important"},
            {"skill": "Computer Vision", "priority": "optional"},
        ],
    }

    required_meta = CAREER_REQUIRED_SKILLS.get(
        request.targetCareer,
        [{"skill": s, "priority": "important"} for s in ["Python", "Communication", "Problem Solving"]],
    )

    required_skills = [r["skill"] for r in required_meta]
    normalized_user = [s.lower() for s in request.userSkills]

    matched = [r["skill"] for r in required_meta
               if any(r["skill"].lower() in u or u in r["skill"].lower() for u in normalized_user)]
    gaps = [r for r in required_meta
            if not any(r["skill"].lower() in u or u in r["skill"].lower() for u in normalized_user)]

    LEARN_TIME = {"critical": "3–6 weeks", "important": "2–4 weeks", "optional": "1–2 weeks"}
    RESOURCES_DB = {
        "Python": [{"title": "Python Official Docs", "url": "https://docs.python.org", "type": "docs"},
                   {"title": "Automate the Boring Stuff", "url": "https://automatetheboringstuff.com", "type": "book"}],
        "TensorFlow": [{"title": "TF Official Tutorial", "url": "https://tensorflow.org/tutorials", "type": "docs"}],
        "Docker": [{"title": "Docker Getting Started", "url": "https://docs.docker.com/get-started/", "type": "docs"}],
        "React": [{"title": "React Official Docs", "url": "https://react.dev", "type": "docs"}],
        "Kubernetes": [{"title": "Kubernetes.io", "url": "https://kubernetes.io/docs/home/", "type": "docs"}],
    }

    return {
        "targetCareer": request.targetCareer,
        "requiredSkills": required_skills,
        "matchedSkills": matched,
        "matchPercentage": round(len(matched) / len(required_skills) * 100, 1) if required_skills else 0,
        "skillGaps": [
            {
                "skill": gap["skill"],
                "priority": gap["priority"],
                "estimatedLearnTime": LEARN_TIME.get(gap["priority"], "2-4 weeks"),
                "resources": RESOURCES_DB.get(gap["skill"], [
                    {"title": f"Learn {gap['skill']} on Coursera", "url": "https://coursera.org", "type": "course"}
                ]),
            }
            for gap in gaps
        ],
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api_server:app", host="0.0.0.0", port=8000, reload=True, log_level="info")