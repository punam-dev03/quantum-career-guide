import { v4 as uuidv4 } from "uuid";
import UserProfile from "../models/UserProfile.js";
import Recommendation from "../models/Recommendation.js";
import { getPredictions, getSkillGapAnalysis } from "../services/mlService.js";
import { generateRoadmap } from "../services/roadmapService.js";
import logger from "../config/logger.js";

// Career domain mapping (enrichment data)
const CAREER_METADATA = {
  "Machine Learning Engineer": {
    domain: "Artificial Intelligence",
    avgSalary: 130000,
    growthRate: "22% (Much faster than average)",
    emoji: "🤖",
  },
  "Full Stack Developer": {
    domain: "Software Engineering",
    avgSalary: 115000,
    growthRate: "25% (Much faster than average)",
    emoji: "💻",
  },
  "Data Scientist": {
    domain: "Data & Analytics",
    avgSalary: 120000,
    growthRate: "36% (Explosive growth)",
    emoji: "📊",
  },
  "DevOps Engineer": {
    domain: "Cloud & Infrastructure",
    avgSalary: 125000,
    growthRate: "21% (Faster than average)",
    emoji: "☁️",
  },
  "Cybersecurity Analyst": {
    domain: "Security",
    avgSalary: 110000,
    growthRate: "35% (Much faster than average)",
    emoji: "🔐",
  },
  "Blockchain Developer": {
    domain: "Distributed Systems",
    avgSalary: 140000,
    growthRate: "30% (Very fast)",
    emoji: "⛓️",
  },
  "AI Research Scientist": {
    domain: "Research & Academia",
    avgSalary: 155000,
    growthRate: "40% (Explosive)",
    emoji: "🔬",
  },
  "Product Manager": {
    domain: "Product & Strategy",
    avgSalary: 130000,
    growthRate: "19% (Faster than average)",
    emoji: "🎯",
  },
};

export const generateRecommendations = async (req, res, next) => {
  const startTime = Date.now();

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: "userId is required" });
    }

    const profile = await UserProfile.findOne({ userId });
    if (!profile) {
      return res.status(404).json({ success: false, error: "Profile not found. Please analyze your profile first." });
    }

    const mlInput = {
      skills: [
        ...(profile.skills.technical || []),
        ...(profile.skills.tools || []),
        ...(profile.skills.languages || []),
      ],
      interests: profile.interests || [],
      education: {
        level: profile.education.level,
        field: profile.education.field,
        gpa: profile.education.gpa,
      },
      experience: {
        years: profile.experience?.years || 0,
      },
      careerGoals: profile.careerGoals || {},
    };

    logger.info(`Calling ML service for user: ${userId}`);
    const mlResults = await getPredictions(mlInput);

    const enrichedRecommendations = await Promise.all(
      mlResults.predictions.map(async (pred) => {
        const metadata = CAREER_METADATA[pred.career] || {
          domain: "Technology",
          avgSalary: 95000,
          growthRate: "15% (Average)",
          emoji: "💼",
        };

        const skillGapData = await getSkillGapAnalysis(mlInput.skills, pred.career);

        const roadmap = generateRoadmap(
          pred.career,
          skillGapData.skillGaps,
          profile.experience?.years > 2 ? "intermediate" : "beginner"
        );

        return {
          ...pred,
          ...metadata,
          description: getCareerDescription(pred.career),
          requiredSkills: skillGapData.requiredSkills || [],
          matchedSkills: skillGapData.matchedSkills || pred.matchedSkills || [],
          skillGaps: skillGapData.skillGaps || [],
          roadmap: roadmap.phases,
          estimatedRoadmapTime: roadmap.estimatedTotalTime,
        };
      })
    );

    const analysisId = uuidv4();
    const processingTime = Date.now() - startTime;

    const recommendation = await Recommendation.create({
      analysisId,
      userId,
      inputProfile: mlInput,
      recommendations: enrichedRecommendations,
      quantumCircuitData: mlResults.quantumCircuitData,
      processingTime,
      modelVersion: mlResults.modelVersion,
    });

    await UserProfile.findOneAndUpdate(
      { userId },
      {
        $push: {
          analysisHistory: {
            analysisId,
            timestamp: new Date(),
            recommendations: enrichedRecommendations
              .slice(0, 3)
              .map((r) => ({ career: r.career, score: r.matchScore })),
            quantumScore: mlResults.quantumCircuitData?.quantumAdvantageScore,
          },
        },
      }
    );

    logger.info(`Generated recommendations for ${userId} in ${processingTime}ms`);

    res.json({
      success: true,
      data: {
        analysisId,
        processingTime,
        quantumCircuitData: mlResults.quantumCircuitData,
        recommendations: enrichedRecommendations,
        generatedAt: new Date().toISOString(),
        modelVersion: mlResults.modelVersion,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getRecommendation = async (req, res, next) => {
  try {
    const rec = await Recommendation.findOne({ analysisId: req.params.analysisId });
    if (!rec) {
      return res.status(404).json({ success: false, error: "Analysis not found" });
    }
    res.json({ success: true, data: rec });
  } catch (err) {
    next(err);
  }
};

export const getUserHistory = async (req, res, next) => {
  try {
    const history = await Recommendation.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("analysisId recommendations.career recommendations.matchScore processingTime createdAt");

    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getCareerDescription = (career) => {
  const descriptions = {
    "Machine Learning Engineer":
      "Design, build, and deploy ML models and AI systems at scale.",
    "Full Stack Developer":
      "Build end-to-end web applications from frontend to backend.",
  };
  return descriptions[career] || `Career in ${career}`;
};