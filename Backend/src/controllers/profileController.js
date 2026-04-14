import { v4 as uuidv4 } from "uuid";
import Joi from "joi";
import UserProfile from "../models/UserProfile.js";
import logger from "../config/logger.js";

import axios from "axios"; // ✅ ADD THIS

// ─── Validation Schema ────────────────────────────────────────────────────────
const profileSchema = Joi.object({
  personalInfo: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    age: Joi.number().min(10).max(100).optional(),
  }).required(),
  education: Joi.object({
    level: Joi.string()
      .valid("high_school", "undergraduate", "graduate", "postgraduate", "self_taught")
      .required(),
    field: Joi.string().optional(),
    institution: Joi.string().optional(),
    graduationYear: Joi.number().min(1980).max(2030).optional(),
    gpa: Joi.number().min(0).max(10).optional(),
  }).required(),
  skills: Joi.object({
    technical: Joi.array().items(Joi.string()).min(1).required(),
    soft: Joi.array().items(Joi.string()).optional(),
    languages: Joi.array().items(Joi.string()).optional(),
    tools: Joi.array().items(Joi.string()).optional(),
  }).required(),
  interests: Joi.array().items(Joi.string()).min(1).required(),
  experience: Joi.object({
    years: Joi.number().min(0).optional(),
    roles: Joi.array().optional(),
  }).optional(),
  careerGoals: Joi.object({
    targetRoles: Joi.array().items(Joi.string()).optional(),
    preferredIndustries: Joi.array().items(Joi.string()).optional(),
    salaryExpectation: Joi.number().optional(),
    workPreference: Joi.string().valid("remote", "hybrid", "onsite", "flexible").optional(),
  }).optional(),
});

// ─── Controller Methods ───────────────────────────────────────────────────────


export const analyzeProfile = async (req, res, next) => {
  try {
    const { error, value } = profileSchema.validate(req.body, { abortEarly: false });

    if (error) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.details.map((d) => d.message),
      });
    }

    // ✅ CALL PYTHON ML API
    const mlResponse = await axios.post(
      "http://localhost:8000/api/v1/profile/analyze",
      {
        skills: value.skills.technical,
        interests: value.interests,
        education: {
          level: value.education.level,
          gpa: value.education.gpa || 0,
        },
        experience: {
          years: value.experience?.years || 0,
        },
        useQuantum: true,
        topK: 5,
      }
    );

    const mlResult = mlResponse.data;

    // ✅ CHECK EXISTING USER
    let userProfile = await UserProfile.findOne({
      "personalInfo.email": value.personalInfo.email,
    });

    const userId = userProfile?.userId || uuidv4();

    if (userProfile) {
      Object.assign(userProfile, {
        ...value,
        userId,
        predictions: mlResult.predictions,
        quantumData: mlResult.quantumCircuitData,
      });
      await userProfile.save();
    } else {
      userProfile = await UserProfile.create({
        ...value,
        userId,
        predictions: mlResult.predictions,
        quantumData: mlResult.quantumCircuitData,
      });
    }

    // ✅ RETURN FULL DATA
    res.status(200).json({
      success: true,
      data: {
        userId,
        profileId: userProfile._id,
        predictions: mlResult.predictions,
        quantumData: mlResult.quantumCircuitData,
      },
    });

  } catch (err) {
    console.error("ERROR:", err.response?.data || err.message);
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.params.userId });
    if (!profile) {
      return res.status(404).json({ success: false, error: "Profile not found" });
    }
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ success: false, error: "Profile not found" });
    }
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const calculateCompleteness = (profile) => {
  let score = 0;
  if (profile.personalInfo?.name) score += 15;
  if (profile.personalInfo?.email) score += 10;
  if (profile.education?.level) score += 20;
  if (profile.skills?.technical?.length > 0) score += 25;
  if (profile.interests?.length > 0) score += 15;
  if (profile.experience?.years !== undefined) score += 10;
  if (profile.careerGoals?.targetRoles?.length > 0) score += 5;
  return score;
};