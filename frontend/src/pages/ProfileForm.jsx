import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileAPI, recommendationAPI } from "../utils/api";
import {
  User, GraduationCap, Code2, Heart, Target,
  ChevronRight, ChevronLeft, Plus, X, Loader2, Atom
} from "lucide-react";

const STEPS = ["Personal", "Education", "Skills", "Interests", "Goals"];

const SKILL_SUGGESTIONS = {
  technical: ["Python", "JavaScript", "React", "Node.js", "TensorFlow", "PyTorch",
    "SQL", "MongoDB", "Docker", "Kubernetes", "AWS", "Git", "Java", "TypeScript",
    "Pandas", "NumPy", "Scikit-learn", "C++", "Rust", "Go", "Solidity", "Linux"],
  soft: ["Communication", "Leadership", "Problem Solving", "Team Work", "Critical Thinking",
    "Time Management", "Adaptability", "Creativity"],
  tools: ["VS Code", "Figma", "JIRA", "Tableau", "GitHub", "Postman", "Jupyter", "Terraform"],
};

const INTEREST_OPTIONS = [
  "Machine Learning", "Artificial Intelligence", "Web Development", "Mobile Development",
  "Data Science", "Cybersecurity", "Cloud Computing", "DevOps", "Blockchain",
  "Research & Academia", "Startup / Entrepreneurship", "Product Management",
  "Computer Vision", "NLP", "Quantum Computing", "Robotics",
];

const initialForm = {
  personalInfo: { name: "", email: "", age: "" },
  education: { level: "undergraduate", field: "", institution: "", graduationYear: "", gpa: "" },
  skills: { technical: [], soft: [], tools: [], languages: [] },
  interests: [],
  careerGoals: { targetRoles: [], preferredIndustries: [], workPreference: "hybrid" },
};

const ProfileForm = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [skillInput, setSkillInput] = useState({ technical: "", soft: "", tools: "" });

  // ─── Helpers ────────────────────────────────────────────────────────────────
  const addSkill = (category, value) => {
    const v = value.trim();
    if (!v || form.skills[category].includes(v)) return;
    setForm((f) => ({ ...f, skills: { ...f.skills, [category]: [...f.skills[category], v] } }));
    setSkillInput((s) => ({ ...s, [category]: "" }));
  };

  const removeSkill = (category, skill) => {
    setForm((f) => ({
      ...f,
      skills: { ...f.skills, [category]: f.skills[category].filter((s) => s !== skill) },
    }));
  };

  const toggleInterest = (interest) => {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter((i) => i !== interest)
        : [...f.interests, interest],
    }));
  };

  // ─── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const payload = {
        personalInfo: {
          name: form.personalInfo.name,
          email: form.personalInfo.email,
        },

        education: {
          ...form.education,
          gpa: Number(form.education.gpa),
          graduationYear: Number(form.education.graduationYear),
          institution: form.education.institution || undefined,
        },

        skills: {
          technical: form.skills.technical || [],
          tools: form.skills.tools || [],
          languages: form.skills.languages || [],
          soft: form.skills.soft || [],
        },

        interests: form.interests || [],

        experience: {                     // ✅ FIXED
          years: Number(form.experience?.years || 0),
        },

        careerGoals: form.careerGoals,
      };
      console.log("FINAL PAYLOAD:", payload);

      const profileRes = await profileAPI.analyze(payload);
      if (!profileRes?.data?.userId) {
        setError("userId not received");
        setLoading(false);
        return;
      }

      const userId = profileRes?.data?.userId;

      const recRes = await recommendationAPI.generate(userId);

      navigate(`/results/${recRes?.data?.analysisId}`, {
        state: { data: recRes?.data }
      });

    } catch (err) {
      console.error("ERROR:", err.message);   // ✅ CHANGE

      setError(err.message || "Analysis failed.");  // ✅ CHANGE

      setLoading(false);
    }
  };

  // ─── Step Validation ─────────────────────────────────────────────────────────
  const canProceed = () => {
    if (step === 0) return form.personalInfo.name && form.personalInfo.email;
    if (step === 1) return form.education.level;
    if (step === 2) return form.skills.technical.length > 0;
    if (step === 3) return form.interests.length > 0;
    return true;
  };

  const stepIcons = [<User size={16} />, <GraduationCap size={16} />, <Code2 size={16} />, <Heart size={16} />, <Target size={16} />];

  return (
    <div className="min-h-screen bg-dark-900 grid-bg pt-24 pb-16 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl font-700 mb-2">
            Build Your <span className="gradient-text">Quantum Profile</span>
          </h1>
          <p className="text-white/40 text-sm">
            The AI analyzes your profile across {">"}50 dimensions
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 px-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${i < step
                    ? "bg-quantum-500 border-quantum-500 text-white"
                    : i === step
                      ? "bg-dark-700 border-quantum-500 text-quantum-400"
                      : "bg-dark-800 border-dark-600 text-white/20"
                    }`}
                >
                  {i < step ? "✓" : stepIcons[i]}
                </div>
                <span className={`text-[10px] font-mono ${i === step ? "text-quantum-400" : "text-white/20"}`}>
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-2 ${i < step ? "bg-quantum-500" : "bg-dark-600"}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <div className="glass-card p-8">
          {/* ── Step 0: Personal ── */}
          {step === 0 && (
            <div className="space-y-5 fade-in-up">
              <h2 className="font-display text-xl font-600 mb-6 flex items-center gap-2">
                <User size={18} className="text-quantum-400" /> Personal Information
              </h2>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Full Name *</label>
                <input className="quantum-input" placeholder="e.g. Arjun Sharma" value={form.personalInfo.name}
                  onChange={(e) => setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, name: e.target.value } }))} />
              </div>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Email *</label>
                <input className="quantum-input" type="email" placeholder="arjun@example.com" value={form.personalInfo.email}
                  onChange={(e) => setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, email: e.target.value } }))} />
              </div>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Age</label>
                <input className="quantum-input" type="number" placeholder="22" min="15" max="60" value={form.personalInfo.age}
                  onChange={(e) => setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, age: e.target.value } }))} />
              </div>
            </div>
          )}

          {/* ── Step 1: Education ── */}
          {step === 1 && (
            <div className="space-y-5 fade-in-up">
              <h2 className="font-display text-xl font-600 mb-6 flex items-center gap-2">
                <GraduationCap size={18} className="text-quantum-400" /> Education
              </h2>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Education Level *</label>
                <select className="quantum-input" value={form.education.level}
                  onChange={(e) => setForm((f) => ({ ...f, education: { ...f.education, level: e.target.value } }))}>
                  <option value="high_school">High School</option>
                  <option value="self_taught">Self-Taught</option>
                  <option value="undergraduate">Undergraduate (B.Tech / B.E / B.Sc)</option>
                  <option value="graduate">Graduate (M.Tech / M.Sc)</option>
                  <option value="postgraduate">Postgraduate (PhD)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Field of Study</label>
                <input className="quantum-input" placeholder="e.g. Computer Science, Electronics" value={form.education.field}
                  onChange={(e) => setForm((f) => ({ ...f, education: { ...f.education, field: e.target.value } }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Graduation Year</label>
                  <input className="quantum-input" type="number" placeholder="2025" min="2000" max="2030" value={form.education.graduationYear}
                    onChange={(e) => setForm((f) => ({ ...f, education: { ...f.education, graduationYear: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">GPA / CGPA (out of 10)</label>
                  <input className="quantum-input" type="number" placeholder="8.5" min="0" max="10" step="0.1" value={form.education.gpa}
                    onChange={(e) => setForm((f) => ({ ...f, education: { ...f.education, gpa: e.target.value } }))} />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Skills ── */}
          {step === 2 && (
            <div className="space-y-6 fade-in-up">
              <h2 className="font-display text-xl font-600 mb-6 flex items-center gap-2">
                <Code2 size={18} className="text-quantum-400" /> Skills
              </h2>
              {["technical", "soft", "tools"].map((cat) => (
                <div key={cat}>
                  <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-3 block">
                    {cat === "technical" ? "Technical Skills *" : cat === "soft" ? "Soft Skills" : "Tools & Platforms"}
                  </label>
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-3 min-h-[32px]">
                    {form.skills[cat].map((skill) => (
                      <span key={skill} className="skill-tag group">
                        {skill}
                        <button onClick={() => removeSkill(cat, skill)} className="opacity-50 hover:opacity-100">
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                  {/* Input */}
                  <div className="flex gap-2">
                    <input
                      className="quantum-input flex-1"
                      placeholder={`Add ${cat} skill...`}
                      value={skillInput[cat]}
                      onChange={(e) => setSkillInput((s) => ({ ...s, [cat]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") addSkill(cat, skillInput[cat]); }}
                    />
                    <button onClick={() => addSkill(cat, skillInput[cat])}
                      className="px-3 py-2 bg-quantum-500/20 border border-quantum-500/30 rounded-lg text-quantum-400 hover:bg-quantum-500/30 transition-colors">
                      <Plus size={16} />
                    </button>
                  </div>
                  {/* Suggestions */}
                  {cat !== "soft" && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {SKILL_SUGGESTIONS[cat].filter((s) => !form.skills[cat].includes(s)).slice(0, 8).map((s) => (
                        <button key={s} onClick={() => addSkill(cat, s)}
                          className="text-[10px] px-2 py-1 bg-dark-700 hover:bg-dark-600 border border-white/5 rounded text-white/30 hover:text-white/60 transition-colors font-mono">
                          + {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Step 3: Interests ── */}
          {step === 3 && (
            <div className="fade-in-up">
              <h2 className="font-display text-xl font-600 mb-6 flex items-center gap-2">
                <Heart size={18} className="text-quantum-400" /> Areas of Interest
              </h2>
              <p className="text-sm text-white/40 mb-5">Select all that genuinely excite you</p>
              <div className="flex flex-wrap gap-3">
                {INTEREST_OPTIONS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${form.interests.includes(interest)
                      ? "bg-quantum-500/20 border-quantum-500/50 text-quantum-300"
                      : "bg-dark-700 border-white/5 text-white/40 hover:border-white/20 hover:text-white/60"
                      }`}
                  >
                    {form.interests.includes(interest) && "✓ "}
                    {interest}
                  </button>
                ))}
              </div>
              <p className="text-xs text-white/20 mt-4 font-mono">{form.interests.length} selected</p>
            </div>
          )}

          {/* ── Step 4: Goals ── */}
          {step === 4 && (
            <div className="space-y-5 fade-in-up">
              <h2 className="font-display text-xl font-600 mb-6 flex items-center gap-2">
                <Target size={18} className="text-quantum-400" /> Career Goals
              </h2>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Work Preference</label>
                <div className="grid grid-cols-2 gap-3">
                  {["remote", "hybrid", "onsite", "flexible"].map((pref) => (
                    <button key={pref}
                      onClick={() => setForm((f) => ({ ...f, careerGoals: { ...f.careerGoals, workPreference: pref } }))}
                      className={`py-3 rounded-lg text-sm capitalize border transition-all ${form.careerGoals.workPreference === pref
                        ? "bg-quantum-500/20 border-quantum-500/50 text-quantum-300"
                        : "bg-dark-700 border-white/5 text-white/40 hover:border-white/20"
                        }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 block">Years of Experience</label>
                <select className="quantum-input"
                  onChange={(e) => setForm((f) => ({ ...f, experience: { years: parseInt(e.target.value) } }))}>
                  <option value="0">0 — Student / Fresher</option>
                  <option value="1">1 year</option>
                  <option value="2">2 years</option>
                  <option value="3">3–4 years</option>
                  <option value="5">5+ years</option>
                </select>
              </div>

              {/* Review Summary */}
              <div className="mt-6 p-5 bg-dark-800 border border-quantum-500/10 rounded-xl">
                <p className="text-xs font-mono text-white/30 mb-3 uppercase tracking-widest">Profile Summary</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-white/30">Name: </span><span className="text-white/70">{form.personalInfo.name}</span></div>
                  <div><span className="text-white/30">Education: </span><span className="text-white/70">{form.education.level}</span></div>
                  <div><span className="text-white/30">Tech Skills: </span><span className="text-quantum-400">{form.skills.technical.length}</span></div>
                  <div><span className="text-white/30">Interests: </span><span className="text-cyber-400">{form.interests.length}</span></div>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-white/5">
            <button
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              className="flex items-center gap-2 text-sm text-white/40 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canProceed()}
                className="btn-primary flex items-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary flex items-center gap-2 text-sm min-w-[160px] justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Atom size={16} />
                    Run Quantum Analysis
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 progress-bar">
          <div className="progress-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <p className="text-center text-xs text-white/20 font-mono mt-2">
          Step {step + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
};

export default ProfileForm;
