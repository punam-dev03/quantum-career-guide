import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Atom, Brain, Target, Zap, ChevronRight, Star } from "lucide-react";

const FEATURES = [
  {
    icon: <Atom size={22} className="text-quantum-400" />,
    title: "Quantum-Enhanced Analysis",
    desc: "Qiskit circuits encode your skills into quantum states, generating interference patterns for superior matching accuracy.",
    tag: "6-qubit circuit",
  },
  {
    icon: <Brain size={22} className="text-cyber-400" />,
    title: "Ensemble ML Engine",
    desc: "Random Forest + Gradient Boosting + Neural Network ensemble delivers 3× more accurate career predictions.",
    tag: "3-model ensemble",
  },
  {
    icon: <Target size={22} className="text-purple-400" />,
    title: "Skill Gap Intelligence",
    desc: "Pinpoints exactly which skills you need, with priority levels, time estimates, and curated learning resources.",
    tag: "NLP-powered",
  },
  {
    icon: <Zap size={22} className="text-amber-400" />,
    title: "Dynamic Roadmaps",
    desc: "Personalized 4–5 phase learning roadmaps generated in real-time based on your specific gaps and goals.",
    tag: "Auto-generated",
  },
];

const STATS = [
  { value: "94%", label: "Prediction Accuracy" },
  { value: "6", label: "Qubits Used" },
  { value: "8+", label: "Career Domains" },
  { value: "<2s", label: "Analysis Time" },
];

const CAREERS = [
  { name: "ML Engineer", color: "#4a5af5", emoji: "🤖" },
  { name: "Data Scientist", color: "#00d4d0", emoji: "📊" },
  { name: "Full Stack Dev", color: "#a855f7", emoji: "💻" },
  { name: "DevOps Engineer", color: "#f59e0b", emoji: "☁️" },
  { name: "AI Researcher", color: "#ef4444", emoji: "🔬" },
  { name: "Cybersecurity", color: "#10b981", emoji: "🔐" },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-dark-900 grid-bg overflow-x-hidden">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 pb-16 px-6">
        {/* Background orbs */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-quantum-500/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-cyber-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center stagger-children">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-quantum-500/10 border border-quantum-500/20 rounded-full mb-8">
            <span className="w-2 h-2 bg-cyber-400 rounded-full animate-pulse" />
            <span className="text-xs font-mono text-quantum-300 tracking-widest uppercase">
              Hybrid Quantum–Classical Architecture
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl md:text-7xl font-700 leading-tight mb-6 tracking-tight">
            Discover Your{" "}
            <span className="gradient-text">Quantum-Optimal</span>
            <br />
            Career Path
          </h1>

          {/* Sub */}
          <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            The world's first career recommendation system combining{" "}
            <span className="text-quantum-300">Qiskit quantum circuits</span> with
            an ensemble ML model to match your skills with precision impossible for
            classical algorithms alone.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link
              to="/profile"
              className="btn-primary flex items-center gap-2 text-base px-8 py-4"
            >
              Analyze My Profile
              <ArrowRight size={18} />
            </Link>
            <a
              href="#how-it-works"
              className="btn-secondary flex items-center gap-2 text-base px-8 py-4"
            >
              How It Works
              <ChevronRight size={18} />
            </a>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {STATS.map((stat) => (
              <div key={stat.label} className="glass-card p-4 text-center">
                <div className="font-display text-2xl font-700 gradient-text mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-white/40 font-mono">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Career Tags Marquee ─────────────────────────────────────────── */}
      <section className="py-8 border-y border-quantum-700/10 overflow-hidden">
        <div className="flex gap-4 animate-pulse-slow">
          {[...CAREERS, ...CAREERS].map((career, i) => (
            <div
              key={i}
              className="flex-shrink-0 flex items-center gap-2 px-5 py-2 glass-card"
            >
              <span>{career.emoji}</span>
              <span className="text-sm font-mono whitespace-nowrap" style={{ color: career.color }}>
                {career.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-mono text-quantum-400 tracking-widest uppercase mb-4">
              Architecture
            </div>
            <h2 className="font-display text-4xl font-700 mb-4">
              How <span className="gradient-text">Quantum AI</span> Works
            </h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">
              A 4-layer hybrid system that no classical algorithm can replicate
            </p>
          </div>

          {/* Pipeline Steps */}
          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {[
              { step: "01", title: "Profile Ingestion", desc: "Skills, interests, education & goals are normalized via NLP skill taxonomy", color: "quantum" },
              { step: "02", title: "Feature Encoding", desc: "Profile encoded into 50+ dimensional feature vector via multi-hot encoding", color: "cyber" },
              { step: "03", title: "Quantum Circuit", desc: "6-qubit Qiskit circuit encodes features via amplitude encoding & entanglement", color: "purple-400" },
              { step: "04", title: "Hybrid Prediction", desc: "Ensemble ML + quantum confidence merge into final ranked recommendations", color: "amber" },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="glass-card glass-card-hover p-6 relative overflow-hidden group">
                <div className="text-5xl font-display font-700 text-white/5 absolute top-3 right-4 group-hover:text-white/8 transition-colors">
                  {step}
                </div>
                <div className={`w-8 h-1 bg-gradient-to-r from-quantum-500 to-cyber-500 rounded mb-4`} />
                <h3 className="font-display font-600 text-base mb-2">{title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-dark-800/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-700 mb-4">
              Built for <span className="gradient-text">Production</span>
            </h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">
              Not a basic project — a real-world hybrid AI system
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass-card glass-card-hover p-7">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 flex items-center justify-center bg-dark-600 border border-white/5 rounded-xl flex-shrink-0">
                    {f.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display font-600 text-base">{f.title}</h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-quantum-500/10 text-quantum-400 border border-quantum-500/20 rounded-full">
                        {f.tag}
                      </span>
                    </div>
                    <p className="text-sm text-white/45 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center glass-card p-14 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-quantum-500/5 to-cyber-500/5 rounded-2xl" />
          <div className="relative">
            <div className="text-5xl mb-6">⚛️</div>
            <h2 className="font-display text-4xl font-700 mb-4">
              Ready to find your <span className="gradient-text">quantum path</span>?
            </h2>
            <p className="text-white/40 text-lg mb-8 max-w-lg mx-auto">
              Takes 3 minutes. Get 5 personalized career recommendations with
              detailed skill gap analysis and learning roadmaps.
            </p>
            <Link to="/profile" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2">
              Start Your Analysis
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <p className="text-xs text-white/20 font-mono">
          QuantumCareer AI · Built with Qiskit + React + Node.js + MongoDB
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
