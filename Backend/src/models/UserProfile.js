import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    personalInfo: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      age: { type: Number, min: 10, max: 100 },
    },
    education: {
      level: {
        type: String,
        enum: ["high_school", "undergraduate", "graduate", "postgraduate", "self_taught"],
        required: true,
      },
      field: { type: String, trim: true },
      institution: { type: String, trim: true },
      graduationYear: { type: Number },
      gpa: { type: Number, min: 0, max: 10 },
    },
    skills: {
      technical: [{ type: String, trim: true }],
      soft: [{ type: String, trim: true }],
      languages: [{ type: String, trim: true }],
      tools: [{ type: String, trim: true }],
    },
    interests: [{ type: String, trim: true }],
    experience: {
      years: { type: Number, default: 0 },
      roles: [
        {
          title: String,
          company: String,
          duration: String,
          description: String,
        },
      ],
    },
    careerGoals: {
      targetRoles: [{ type: String }],
      preferredIndustries: [{ type: String }],
      salaryExpectation: { type: Number },
      workPreference: {
        type: String,
        enum: ["remote", "hybrid", "onsite", "flexible"],
      },
    },
    analysisHistory: [
      {
        analysisId: String,
        timestamp: { type: Date, default: Date.now },
        recommendations: [mongoose.Schema.Types.Mixed],
        quantumScore: Number,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: skill count
userProfileSchema.virtual("totalSkills").get(function () {
  return (
    (this.skills.technical?.length || 0) +
    (this.skills.soft?.length || 0) +
    (this.skills.tools?.length || 0)
  );
});

// Indexes
userProfileSchema.index({ "personalInfo.email": 1 });
userProfileSchema.index({ "skills.technical": 1 });

const UserProfile = mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;   // ✅