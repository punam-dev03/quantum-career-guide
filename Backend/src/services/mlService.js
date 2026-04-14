import axios from "axios";
import logger from "../config/logger.js";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000/api/v1";

export const getPredictions = async (profileData) => {
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/profile/analyze`,
      profileData,
      {
        timeout: 30000,
        headers: { "Content-Type": "application/json" },
      }
    );
    return response.data.data || response.data;
  } catch (error) {
    logger.error(`ML Service error: ${error.message}`);

    if (process.env.NODE_ENV === "development" && error.code === "ECONNREFUSED") {
      logger.warn("ML Service unavailable — using mock predictions");
      return getMockPredictions(profileData);
    }

    throw new Error(`ML Service unavailable: ${error.message}`);
  }
};

const getMockPredictions = (profileData) => {
  const { skills = [], interests = [] } = profileData;
  const allInput = [...skills, ...interests].map((s) => s.toLowerCase());

  const careerMap = {
    "Machine Learning Engineer": ["python", "ml", "tensorflow", "ai", "data"],
    "Full Stack Developer": ["javascript", "react", "node", "web", "frontend"],
  };

  const scored = Object.entries(careerMap).map(([career, keywords]) => {
    const matches = keywords.filter((k) =>
      allInput.some((i) => i.includes(k))
    );
    return {
      career,
      matchScore: Math.min(95, 40 + matches.length * 12),
      matchedSkills: matches,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  return {
    predictions: scored.map((item, idx) => ({
      rank: idx + 1,
      career: item.career,
      matchScore: item.matchScore,
      quantumConfidence: 0.75,
      matchedSkills: item.matchedSkills,
    })),
    quantumCircuitData: { quantumAdvantageScore: 0.8 },
    modelVersion: "mock",
  };
};

export const getSkillGapAnalysis = async (userSkills, targetCareer) => {
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/skill-gap`,
      { userSkills, targetCareer }
    );
    return response.data;
  } catch (error) {
    // ❌ remove error spam
    return { requiredSkills: [], skillGaps: [] };
  }
};