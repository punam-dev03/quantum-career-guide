import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
  {
    analysisId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    inputProfile: {
      skills: [String],
      interests: [String],
      education: mongoose.Schema.Types.Mixed,
      experience: mongoose.Schema.Types.Mixed,
    },
    recommendations: [
      {
        rank: { type: Number, required: true },
        career: { type: String, required: true },
        domain: { type: String },
        matchScore: { type: Number, min: 0, max: 100 },
        quantumConfidence: { type: Number, min: 0, max: 1 },
        description: String,
        avgSalary: { type: Number },
        growthRate: { type: String },
        requiredSkills: [String],
        matchedSkills: [String],
        skillGaps: [
          {
            skill: String,
            priority: { type: String, enum: ["critical", "important", "optional"] },
            estimatedLearnTime: String,
            resources: [{ title: String, url: String, type: String }],
          },
        ],
        roadmap: [
          {
            phase: Number,
            title: String,
            duration: String,
            milestones: [String],
            resources: [String],
          },
        ],
      },
    ],
    quantumCircuitData: {
      circuitDepth: Number,
      numQubits: Number,
      measurementResults: mongoose.Schema.Types.Mixed,
      quantumAdvantageScore: Number,
    },
    processingTime: { type: Number },
    modelVersion: { type: String, default: "1.0.0" },
  },
  { timestamps: true }
);

const Recommendation = mongoose.model("Recommendation", recommendationSchema);

export default Recommendation;   // ✅