"""
preprocess.py — Feature Engineering & NLP Preprocessing
Handles skill extraction, text normalization, and feature vector creation
"""

import re
import numpy as np
import pandas as pd
from sklearn.preprocessing import MultiLabelBinarizer, LabelEncoder, StandardScaler
from sklearn.feature_extraction.text import TfidfVectorizer
import nltk
import json
from pathlib import Path

# Download NLTK data (run once)
try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt", quiet=True)
    nltk.download("stopwords", quiet=True)
    nltk.download("wordnet", quiet=True)

# ─── Canonical Skill Taxonomy ─────────────────────────────────────────────────
SKILL_CATEGORIES = {
    "languages": [
        "python", "javascript", "typescript", "java", "c++", "c#", "go",
        "rust", "kotlin", "swift", "r", "matlab", "scala", "ruby", "php",
    ],
    "ml_ai": [
        "tensorflow", "pytorch", "keras", "scikit-learn", "opencv", "huggingface",
        "nlp", "computer vision", "deep learning", "reinforcement learning",
        "transformers", "llm", "generative ai", "neural networks",
    ],
    "web": [
        "react", "vue", "angular", "node.js", "express", "django", "flask",
        "fastapi", "graphql", "rest api", "next.js", "tailwind",
    ],
    "data": [
        "pandas", "numpy", "sql", "spark", "hadoop", "kafka", "airflow",
        "dbt", "tableau", "power bi", "bigquery", "snowflake", "dask",
    ],
    "cloud_devops": [
        "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ansible",
        "ci/cd", "jenkins", "github actions", "linux", "bash",
    ],
    "security": [
        "penetration testing", "ethical hacking", "siem", "soc", "kali linux",
        "metasploit", "wireshark", "cryptography", "owasp", "zero trust",
    ],
    "blockchain": [
        "solidity", "ethereum", "web3", "smart contracts", "defi", "nft",
        "hardhat", "truffle", "ipfs", "polygon",
    ],
}

EDUCATION_ENCODING = {
    "high_school": 0,
    "self_taught": 1,
    "undergraduate": 2,
    "graduate": 3,
    "postgraduate": 4,
}

INTEREST_KEYWORDS = {
    "ai_ml": ["machine learning", "artificial intelligence", "deep learning", "nlp", "ai"],
    "web_dev": ["web development", "frontend", "backend", "fullstack", "react"],
    "data": ["data science", "analytics", "statistics", "visualization"],
    "security": ["cybersecurity", "hacking", "security", "privacy"],
    "research": ["research", "academia", "publications", "innovation"],
    "entrepreneurship": ["startup", "product", "entrepreneurship", "business"],
    "blockchain": ["blockchain", "crypto", "web3", "decentralized"],
    "devops": ["cloud", "devops", "infrastructure", "kubernetes", "automation"],
}


class CareerFeatureExtractor:
    """
    Transforms raw user profile into numerical feature vectors for ML + Quantum models.
    Applies NLP-based skill normalization and multi-hot encoding.
    """

    def __init__(self):
        self.skill_mlb = MultiLabelBinarizer()
        self.interest_mlb = MultiLabelBinarizer()
        self.scaler = StandardScaler()
        self.tfidf = TfidfVectorizer(max_features=50, ngram_range=(1, 2))
        self.is_fitted = False

        # All known skills (canonical set)
        all_skills = []
        for skills in SKILL_CATEGORIES.values():
            all_skills.extend(skills)
        self.all_skills = sorted(set(all_skills))
        self.all_interests = sorted(INTEREST_KEYWORDS.keys())

    def normalize_skill(self, skill: str) -> str:
        """Normalize skill names to canonical form."""
        skill = skill.lower().strip()
        skill = re.sub(r"[.\-_]", " ", skill)
        skill = re.sub(r"\s+", " ", skill)
        # Map aliases
        aliases = {
            "js": "javascript", "ts": "typescript", "py": "python",
            "nodejs": "node.js", "react.js": "react", "vue.js": "vue",
            "tf": "tensorflow", "sklearn": "scikit-learn", "k8s": "kubernetes",
            "ml": "machine learning", "dl": "deep learning",
        }
        return aliases.get(skill, skill)

    def extract_skill_categories(self, skills: list) -> list:
        """Map raw skills to canonical skill categories."""
        normalized = [self.normalize_skill(s) for s in skills]
        matched = []
        for skill in normalized:
            for canonical in self.all_skills:
                if skill in canonical or canonical in skill:
                    matched.append(canonical)
                    break
            else:
                # Keep unknown skill if it looks valid
                if len(skill) > 2:
                    matched.append(skill)
        return list(set(matched))

    def extract_interest_categories(self, interests: list) -> list:
        """Map interest strings to categorical interest labels."""
        normalized = [i.lower() for i in interests]
        categories = []
        for cat, keywords in INTEREST_KEYWORDS.items():
            if any(kw in " ".join(normalized) for kw in keywords):
                categories.append(cat)
        return categories or ["general_tech"]

    def profile_to_features(self, profile: dict) -> np.ndarray:
        """
        Convert user profile dict to numerical feature vector.
        
        Feature vector structure:
        [skill_features(N), interest_features(M), education(1), experience(1), gpa(1)]
        """
        # Extract & normalize
        skills = self.extract_skill_categories(
            profile.get("skills", []) + profile.get("tools", [])
        )
        interests = self.extract_interest_categories(profile.get("interests", []))

        # Skill multi-hot encoding
        skill_vector = np.zeros(len(self.all_skills))
        for skill in skills:
            if skill in self.all_skills:
                idx = self.all_skills.index(skill)
                skill_vector[idx] = 1.0

        # Interest multi-hot encoding
        interest_vector = np.zeros(len(self.all_interests))
        for interest in interests:
            if interest in self.all_interests:
                idx = self.all_interests.index(interest)
                interest_vector[idx] = 1.0

        # Scalar features
        edu_level = EDUCATION_ENCODING.get(
            profile.get("education", {}).get("level", "undergraduate"), 2
        )
        experience_years = min(profile.get("experience", {}).get("years", 0), 20) / 20.0
        gpa = profile.get("education", {}).get("gpa", 7.0) / 10.0

        scalar_features = np.array([edu_level / 4.0, experience_years, gpa])

        # Combine into final feature vector
        feature_vector = np.concatenate([skill_vector, interest_vector, scalar_features])
        return feature_vector.astype(np.float32)

    def get_feature_dim(self) -> int:
        return len(self.all_skills) + len(self.all_interests) + 3


# ─── Training Data Generator ──────────────────────────────────────────────────
def generate_synthetic_training_data(n_samples: int = 2000) -> tuple:
    """
    Generates synthetic labeled training data for career classification.
    In production, replace with real labeled data from career survey datasets.
    """
    career_profiles = {
        "Machine Learning Engineer": {
            "skills": ["python", "tensorflow", "pytorch", "scikit-learn", "numpy", "docker"],
            "interests": ["machine learning", "artificial intelligence", "deep learning"],
            "edu_levels": ["undergraduate", "graduate", "postgraduate"],
        },
        "Full Stack Developer": {
            "skills": ["javascript", "react", "node.js", "sql", "docker", "aws"],
            "interests": ["web development", "frontend", "backend"],
            "edu_levels": ["high_school", "undergraduate", "self_taught"],
        },
        "Data Scientist": {
            "skills": ["python", "pandas", "sql", "scikit-learn", "tableau", "spark"],
            "interests": ["data science", "analytics", "statistics"],
            "edu_levels": ["undergraduate", "graduate", "postgraduate"],
        },
        "DevOps Engineer": {
            "skills": ["docker", "kubernetes", "aws", "terraform", "linux", "bash"],
            "interests": ["cloud", "devops", "infrastructure"],
            "edu_levels": ["undergraduate", "self_taught"],
        },
        "Cybersecurity Analyst": {
            "skills": ["python", "kali linux", "penetration testing", "networking", "cryptography"],
            "interests": ["cybersecurity", "hacking", "security"],
            "edu_levels": ["undergraduate", "graduate"],
        },
        "Blockchain Developer": {
            "skills": ["solidity", "javascript", "ethereum", "smart contracts", "web3"],
            "interests": ["blockchain", "crypto", "web3"],
            "edu_levels": ["undergraduate", "self_taught"],
        },
        "AI Research Scientist": {
            "skills": ["python", "pytorch", "tensorflow", "numpy", "r", "latex"],
            "interests": ["machine learning", "research", "deep learning", "nlp"],
            "edu_levels": ["graduate", "postgraduate"],
        },
        "Product Manager": {
            "skills": ["python", "sql", "javascript"],
            "interests": ["startup", "product", "entrepreneurship"],
            "edu_levels": ["undergraduate", "graduate"],
        },
    }

    extractor = CareerFeatureExtractor()
    X, y = [], []
    np.random.seed(42)

    for career, template in career_profiles.items():
        per_class = n_samples // len(career_profiles)
        for _ in range(per_class):
            # Sample skills with noise
            n_skills = np.random.randint(3, len(template["skills"]) + 1)
            sampled_skills = list(np.random.choice(template["skills"], n_skills, replace=False))
            # Add some random unrelated skills
            all_extra = [s for skills in SKILL_CATEGORIES.values() for s in skills]
            extra = list(np.random.choice(all_extra, np.random.randint(0, 3), replace=False))

            profile = {
                "skills": sampled_skills + extra,
                "interests": template["interests"],
                "education": {
                    "level": np.random.choice(template["edu_levels"]),
                    "gpa": np.random.uniform(6.0, 9.5),
                },
                "experience": {"years": np.random.randint(0, 8)},
            }

            features = extractor.profile_to_features(profile)
            X.append(features)
            y.append(career)

    return np.array(X), np.array(y), extractor


if __name__ == "__main__":
    X, y, extractor = generate_synthetic_training_data(1600)
    print(f"✅ Generated training data: X={X.shape}, y={y.shape}")
    print(f"Feature dimension: {extractor.get_feature_dim()}")
    print(f"Career classes: {np.unique(y)}")
    print(f"Sample feature vector (first 10 dims): {X[0][:10]}")