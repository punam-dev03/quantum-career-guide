"""
model.py — Career Recommendation ML Model
Ensemble: Random Forest + Gradient Boosting + Neural Network
Trained on synthetic data; swap with real data for production.
"""

import numpy as np
import joblib
import os
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
from preprocess import generate_synthetic_training_data, CareerFeatureExtractor

MODEL_DIR = Path(__file__).parent / "saved_models"
MODEL_DIR.mkdir(exist_ok=True)

MODEL_PATH = MODEL_DIR / "career_ensemble.joblib"
ENCODER_PATH = MODEL_DIR / "label_encoder.joblib"
EXTRACTOR_PATH = MODEL_DIR / "feature_extractor.joblib"


class CareerRecommendationModel:
    """
    Ensemble career recommendation model.
    Combines Random Forest + Gradient Boosting + MLP for robust predictions.
    Returns top-K careers with confidence scores.
    """

    def __init__(self):
        self.label_encoder = LabelEncoder()
        self.feature_extractor = CareerFeatureExtractor()
        self.model = self._build_ensemble()
        self.is_trained = False
        self.classes_ = None

    def _build_ensemble(self):
        rf = RandomForestClassifier(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1,
            class_weight="balanced",
        )
        gb = GradientBoostingClassifier(
            n_estimators=150,
            learning_rate=0.1,
            max_depth=5,
            subsample=0.8,
            random_state=42,
        )
        mlp = MLPClassifier(
            hidden_layer_sizes=(256, 128, 64),
            activation="relu",
            solver="adam",
            learning_rate_init=0.001,
            max_iter=500,
            early_stopping=True,
            validation_fraction=0.1,
            random_state=42,
        )
        return VotingClassifier(
            estimators=[("rf", rf), ("gb", gb), ("mlp", mlp)],
            voting="soft",
            weights=[2, 2, 1],
        )

    def train(self, X: np.ndarray, y: np.ndarray):
        print("🔄 Encoding labels...")
        y_encoded = self.label_encoder.fit_transform(y)
        self.classes_ = self.label_encoder.classes_

        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
        )

        print(f"📊 Training set: {X_train.shape[0]} samples | Test set: {X_test.shape[0]} samples")
        print("🚀 Training ensemble model (this may take a minute)...")
        self.model.fit(X_train, y_train)
        self.is_trained = True

        # Evaluation
        y_pred = self.model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        print(f"\n✅ Test Accuracy: {acc:.4f} ({acc*100:.2f}%)")
        print("\n📋 Classification Report:")
        print(classification_report(y_test, y_pred, target_names=self.classes_))

        # Cross-validation
        cv_scores = cross_val_score(self.model, X, y_encoded, cv=5, scoring="accuracy")
        print(f"📈 5-Fold CV Accuracy: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

        return acc

    def predict_top_k(self, profile: dict, k: int = 5) -> list:
        """
        Predict top-K career matches with confidence scores.
        Returns sorted list: [{ career, matchScore, matchedSkills }]
        """
        if not self.is_trained:
            raise RuntimeError("Model is not trained. Call train() first.")

        features = self.feature_extractor.profile_to_features(profile)
        features = features.reshape(1, -1)

        # Get probability distribution over all classes
        proba = self.model.predict_proba(features)[0]

        # Map probabilities to career names
        career_scores = [
            {
                "career": self.classes_[i],
                "matchScore": round(float(proba[i]) * 100, 2),
                "rawProba": float(proba[i]),
            }
            for i in range(len(self.classes_))
        ]

        # Sort and take top-K
        career_scores.sort(key=lambda x: x["matchScore"], reverse=True)
        top_k = career_scores[:k]

        # Normalize scores so top career is always ≥ 60
        if top_k and top_k[0]["matchScore"] < 60:
            scale = 75.0 / top_k[0]["matchScore"]
            for item in top_k:
                item["matchScore"] = min(97, round(item["matchScore"] * scale, 2))

        # Add rank
        for i, item in enumerate(top_k):
            item["rank"] = i + 1
            item["matchedSkills"] = _get_matched_skills(
                profile.get("skills", []), item["career"]
            )

        return top_k

    def save(self):
        joblib.dump(self.model, MODEL_PATH)
        joblib.dump(self.label_encoder, ENCODER_PATH)
        joblib.dump(self.feature_extractor, EXTRACTOR_PATH)
        print(f"💾 Model saved to {MODEL_DIR}")

    @classmethod
    def load(cls) -> "CareerRecommendationModel":
        instance = cls.__new__(cls)
        instance.model = joblib.load(MODEL_PATH)
        instance.label_encoder = joblib.load(ENCODER_PATH)
        instance.feature_extractor = joblib.load(EXTRACTOR_PATH)
        instance.classes_ = instance.label_encoder.classes_
        instance.is_trained = True
        print(f"✅ Model loaded from {MODEL_DIR}")
        return instance

    @classmethod
    def load_or_train(cls) -> "CareerRecommendationModel":
        if MODEL_PATH.exists() and ENCODER_PATH.exists():
            return cls.load()
        print("⚠️  No saved model found. Training from scratch...")
        instance = cls()
        X, y, extractor = generate_synthetic_training_data(2000)
        instance.feature_extractor = extractor
        instance.train(X, y)
        instance.save()
        return instance


# ─── Helpers ──────────────────────────────────────────────────────────────────
CAREER_SKILL_MAP = {
    "Machine Learning Engineer": ["python", "tensorflow", "pytorch", "scikit-learn", "docker", "mlops"],
    "Full Stack Developer": ["javascript", "react", "node.js", "sql", "docker", "aws"],
    "Data Scientist": ["python", "pandas", "sql", "scikit-learn", "tableau", "spark"],
    "DevOps Engineer": ["docker", "kubernetes", "aws", "terraform", "linux", "bash"],
    "Cybersecurity Analyst": ["python", "kali linux", "penetration testing", "networking", "cryptography"],
    "Blockchain Developer": ["solidity", "javascript", "ethereum", "smart contracts", "web3"],
    "AI Research Scientist": ["python", "pytorch", "tensorflow", "numpy", "r", "research"],
    "Product Manager": ["sql", "analytics", "agile", "user research", "roadmapping"],
}


def _get_matched_skills(user_skills: list, career: str) -> list:
    required = CAREER_SKILL_MAP.get(career, [])
    normalized_user = [s.lower() for s in user_skills]
    return [s for s in required if any(s in u or u in s for u in normalized_user)]


# ─── CLI Training Entry Point ─────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("  Quantum AI Career — ML Model Training")
    print("=" * 60)

    X, y, extractor = generate_synthetic_training_data(2000)
    model = CareerRecommendationModel()
    model.feature_extractor = extractor
    model.train(X, y)
    model.save()

    # Test prediction
    test_profile = {
        "skills": ["python", "tensorflow", "pytorch", "docker", "numpy"],
        "interests": ["machine learning", "artificial intelligence"],
        "education": {"level": "graduate", "gpa": 8.5},
        "experience": {"years": 2},
    }
    preds = model.predict_top_k(test_profile, k=3)
    print("\n🎯 Test Prediction:")
    for p in preds:
        print(f"  #{p['rank']} {p['career']}: {p['matchScore']}%")