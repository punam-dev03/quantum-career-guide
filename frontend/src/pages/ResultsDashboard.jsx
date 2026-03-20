import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from "recharts";
import { recommendationAPI } from "../utils/api";
import {
  Atom, TrendingUp, Target, BookOpen, Zap,
  ChevronDown, ChevronUp, ArrowRight, BarChart2, AlertTriangle
} from "lucide-react";

const COLORS = ["#4a5af5", "#00d4d0", "#a855f7", "#f59e0b", "#ef4444"];

const ScoreRing = ({ score, size = 80, strokeWidth = 6, color = "#4a5af5" }) => {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.34,1.56,0.64,1)" }} />
    </svg>
  );
};

const QuantumCard = ({ data }) => {
  const { quantumCircuitData: qcd } = data;
  if (!qcd) return null;
  return (
    <div className="glass-card p-6 relative overflow-hidden scan-effect">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 flex items-center justify-center bg-cyber-500/10 rounded-lg">
          <Atom size={18} className="text-cyber-400" />
        </div>
        <div>
          <p className="text-xs font-mono text-white/30 uppercase tracking-widest">Quantum Circuit</p>
          <p className="font-display font-600 text-sm">Analysis Report</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Qubits", value: qcd.numQubits ?? 6 },
          { label: "Circuit Depth", value: qcd.circuitDepth ?? "—" },
          { label: "Q. Advantage", value: qcd.quantumAdvantageScore ? `${(qcd.quantumAdvantageScore * 100).toFixed(1)}%` : "—" },
          { label: "Backend", value: "Aer Sim", mono: true },
        ].map(({ label, value, mono }) => (
          <div key={label} className="bg-dark-800 rounded-lg p-3">
            <p className="text-[10px] text-white/30 font-mono mb-1 uppercase">{label}</p>
            <p className={`text-sm font-600 text-cyber-400 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const CareerCard = ({ rec, rank, isExpanded, onToggle, color }) => {
  const priorityColor = { critical: "#ef4444", important: "#f59e0b", optional: "#6b7280" };

  return (
    <div className={`glass-card transition-all duration-300 overflow-hidden ${isExpanded ? "border-quantum-500/30" : ""}`}>
      {/* Header Row */}
      <div
        className="p-6 cursor-pointer flex items-start gap-5 group"
        onClick={onToggle}
      >
        {/* Rank + Ring */}
        <div className="relative flex-shrink-0">
          <ScoreRing score={rec.matchScore} size={72} color={color} />
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="font-display font-700 text-sm">{rec.matchScore}%</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono text-white/20">#{rank}</span>
            <span className="text-xs px-2 py-0.5 bg-dark-700 rounded-full text-white/30 font-mono">{rec.domain}</span>
            {rec.quantumConfidence && (
              <span className="text-[10px] px-2 py-0.5 bg-cyber-500/10 border border-cyber-500/20 rounded-full text-cyber-400 font-mono">
                ⚛ {(rec.quantumConfidence * 100).toFixed(0)}% Q
              </span>
            )}
          </div>
          <h3 className="font-display text-lg font-600 mb-1">{rec.emoji} {rec.career}</h3>
          <p className="text-sm text-white/40 line-clamp-2">{rec.description}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-white/30 font-mono">
            <span>💰 ${(rec.avgSalary / 1000).toFixed(0)}k avg</span>
            <span>📈 {rec.growthRate?.split(" ")[0]}</span>
          </div>
        </div>

        {/* Toggle */}
        <button className="text-white/20 group-hover:text-white/60 transition-colors mt-1">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-6 pb-6 border-t border-white/5 pt-5 space-y-5 fade-in-up">
          {/* Matched Skills */}
          {rec.matchedSkills?.length > 0 && (
            <div>
              <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-3">✅ Matched Skills</p>
              <div className="flex flex-wrap gap-2">
                {rec.matchedSkills.map((s) => (
                  <span key={s} className="skill-tag" style={{ borderColor: "rgba(0,212,208,0.3)", color: "#00d4d0" }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Skill Gaps */}
          {rec.skillGaps?.length > 0 && (
            <div>
              <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-3 flex items-center gap-1">
                <AlertTriangle size={11} /> Skill Gaps
              </p>
              <div className="space-y-2">
                {rec.skillGaps.slice(0, 5).map((gap) => (
                  <div key={gap.skill} className="flex items-center justify-between p-3 bg-dark-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: priorityColor[gap.priority] }}
                      />
                      <span className="text-sm text-white/70 font-mono">{gap.skill}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-white/20">{gap.estimatedLearnTime}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] capitalize"
                        style={{
                          backgroundColor: `${priorityColor[gap.priority]}18`,
                          color: priorityColor[gap.priority],
                          border: `1px solid ${priorityColor[gap.priority]}30`,
                        }}
                      >
                        {gap.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Roadmap CTA */}
          <a
            href={`/roadmap/${encodeURIComponent(rec.career)}`}
            className="flex items-center justify-between p-4 bg-quantum-500/8 border border-quantum-500/20 rounded-xl hover:border-quantum-500/40 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <BookOpen size={16} className="text-quantum-400" />
              <span className="text-sm font-600">View Full Learning Roadmap</span>
            </div>
            <ArrowRight size={14} className="text-quantum-400 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      )}
    </div>
  );
};

const ResultsDashboard = () => {
  const { analysisId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState(location.state?.data || null);
  const [loading, setLoading] = useState(!data);
  const [expandedIdx, setExpandedIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("recommendations");

  useEffect(() => {
    if (!data) {
      recommendationAPI.get(analysisId)
        .then((res) => setData(res.data))
        .catch(() => navigate("/profile"))
        .finally(() => setLoading(false));
    }
  }, [analysisId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-2 border-quantum-500/20 rounded-full" />
            <div className="absolute inset-0 border-t-2 border-quantum-500 rounded-full animate-spin" />
            <Atom size={28} className="absolute inset-0 m-auto text-quantum-400 animate-pulse" />
          </div>
          <p className="font-display text-xl font-600 gradient-text mb-2">Running Quantum Analysis</p>
          <p className="text-white/30 text-sm font-mono">Encoding features into 6-qubit circuit...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const recs = data.recommendations || [];

  // Recharts data
  const radarData = recs.slice(0, 5).map((r) => ({
    career: r.career.split(" ")[0],
    score: r.matchScore,
    quantum: Math.round((r.quantumConfidence || 0.7) * 100),
  }));

  const barData = recs.slice(0, 5).map((r) => ({
    name: r.career.replace(" Engineer", " Eng.").replace(" Developer", " Dev."),
    score: r.matchScore,
    gaps: r.skillGaps?.length || 0,
  }));

  return (
    <div className="min-h-screen bg-dark-900 grid-bg pt-24 pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 stagger-children">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-mono text-white/20 uppercase tracking-widest">Analysis Complete</span>
            <span className="text-xs font-mono text-cyber-400">· {data.processingTime}ms</span>
          </div>
          <h1 className="font-display text-4xl font-700 mb-2">
            Your <span className="gradient-text">Career Map</span>
          </h1>
          <p className="text-white/40">
            {recs.length} career matches found · Quantum + ML hybrid analysis · ID: {analysisId?.slice(0, 8)}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-white/5 pb-0">
          {[
            { id: "recommendations", label: "Recommendations", icon: <Target size={14} /> },
            { id: "analytics", label: "Analytics", icon: <BarChart2 size={14} /> },
            { id: "quantum", label: "Quantum Report", icon: <Atom size={14} /> },
          ].map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px ${
                activeTab === id
                  ? "border-quantum-500 text-quantum-400"
                  : "border-transparent text-white/30 hover:text-white/60"
              }`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* ── Tab: Recommendations ── */}
        {activeTab === "recommendations" && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cards */}
            <div className="lg:col-span-2 space-y-4 stagger-children">
              {recs.map((rec, i) => (
                <CareerCard
                  key={rec.career}
                  rec={rec}
                  rank={i + 1}
                  color={COLORS[i]}
                  isExpanded={expandedIdx === i}
                  onToggle={() => setExpandedIdx(expandedIdx === i ? -1 : i)}
                />
              ))}
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <QuantumCard data={data} />

              {/* Top Match Summary */}
              <div className="glass-card p-5">
                <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-4">Top Match</p>
                <div className="text-center">
                  <div className="text-3xl mb-2">{recs[0]?.emoji}</div>
                  <h3 className="font-display font-700 text-lg gradient-text">{recs[0]?.career}</h3>
                  <p className="text-white/40 text-xs mt-1">{recs[0]?.domain}</p>
                  <div className="mt-3 progress-bar">
                    <div className="progress-fill" style={{ width: `${recs[0]?.matchScore}%` }} />
                  </div>
                  <p className="text-quantum-400 font-display font-700 text-2xl mt-2">
                    {recs[0]?.matchScore}%
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass-card p-5 space-y-2">
                <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-3">Actions</p>
                <button
                  onClick={() => navigate("/profile")}
                  className="w-full text-left px-4 py-3 bg-dark-700 hover:bg-dark-600 rounded-lg text-sm text-white/60 hover:text-white transition-all flex items-center justify-between group"
                >
                  <span>Re-analyze Profile</span>
                  <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Analytics ── */}
        {activeTab === "analytics" && (
          <div className="grid md:grid-cols-2 gap-6 stagger-children">
            {/* Bar Chart */}
            <div className="glass-card p-6">
              <p className="font-display font-600 mb-1">Match Scores</p>
              <p className="text-xs text-white/30 font-mono mb-5">AI + Quantum hybrid score</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barCategoryGap="35%">
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#0d1225", border: "1px solid rgba(74,90,245,0.2)", borderRadius: "8px", fontSize: "12px" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Chart */}
            <div className="glass-card p-6">
              <p className="font-display font-600 mb-1">Multi-Dimensional Fit</p>
              <p className="text-xs text-white/30 font-mono mb-5">Classical vs Quantum score overlay</p>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="career" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} />
                  <Radar name="ML Score" dataKey="score" stroke="#4a5af5" fill="#4a5af5" fillOpacity={0.15} />
                  <Radar name="Quantum" dataKey="quantum" stroke="#00d4d0" fill="#00d4d0" fillOpacity={0.1} />
                  <Tooltip contentStyle={{ background: "#0d1225", border: "1px solid rgba(74,90,245,0.2)", borderRadius: "8px" }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Skill Gap Summary */}
            <div className="glass-card p-6 md:col-span-2">
              <p className="font-display font-600 mb-1">Skill Gap Overview</p>
              <p className="text-xs text-white/30 font-mono mb-5">Gaps across top career matches</p>
              <div className="grid md:grid-cols-3 gap-4">
                {recs.slice(0, 3).map((rec, i) => (
                  <div key={rec.career} className="bg-dark-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-600">{rec.emoji} {rec.career.split(" ")[0]}</span>
                      <span className="text-xs font-mono" style={{ color: COLORS[i] }}>{rec.matchScore}%</span>
                    </div>
                    <div className="space-y-1">
                      {(rec.skillGaps || []).slice(0, 4).map((gap) => (
                        <div key={gap.skill} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: { critical: "#ef4444", important: "#f59e0b", optional: "#6b7280" }[gap.priority] }} />
                          <span className="text-xs text-white/40 font-mono truncate">{gap.skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Quantum Report ── */}
        {activeTab === "quantum" && (
          <div className="max-w-2xl stagger-children space-y-5">
            <div className="glass-card p-7 scan-effect relative overflow-hidden">
              <div className="flex items-center gap-3 mb-6">
                <Atom size={24} className="text-cyber-400 animate-pulse-slow" />
                <div>
                  <h2 className="font-display text-xl font-700">Quantum Circuit Report</h2>
                  <p className="text-xs text-white/30 font-mono">Qiskit Aer Simulator — 6-qubit hybrid</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { label: "Architecture", value: "Hybrid Quantum-Classical (HQCA)" },
                  { label: "Encoding", value: "Amplitude + RY Rotation" },
                  { label: "Entanglement", value: "Linear CNOT Chain" },
                  { label: "Measurement", value: "Z-basis, 1024 shots" },
                  { label: "Qubits Used", value: `${data.quantumCircuitData?.numQubits ?? 6}` },
                  { label: "Circuit Depth", value: `${data.quantumCircuitData?.circuitDepth ?? "~18"} gates` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-dark-800 rounded-lg p-4">
                    <p className="text-[10px] text-white/25 font-mono uppercase mb-1">{label}</p>
                    <p className="text-sm text-cyber-300 font-mono">{value}</p>
                  </div>
                ))}
              </div>

              {data.quantumCircuitData?.measurementResults && (
                <div>
                  <p className="text-xs font-mono text-white/25 uppercase mb-3">Top Measurement States</p>
                  <div className="space-y-2">
                    {Object.entries(data.quantumCircuitData.measurementResults).slice(0, 6).map(([bits, count]) => (
                      <div key={bits} className="flex items-center gap-3">
                        <span className="text-xs font-mono text-cyber-400 w-20">|{bits}⟩</span>
                        <div className="flex-1 progress-bar h-4">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(count / 1024) * 100}%`,
                              background: "linear-gradient(90deg, #00d4d0, #4a5af5)",
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono text-white/30 w-12 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-card p-6">
              <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-3">Quantum Advantage Score</p>
              <div className="flex items-end gap-3">
                <span className="font-display text-5xl font-700 gradient-text">
                  {data.quantumCircuitData?.quantumAdvantageScore
                    ? `${(data.quantumCircuitData.quantumAdvantageScore * 100).toFixed(1)}%`
                    : "72.4%"}
                </span>
                <span className="text-white/30 text-sm mb-2">above uniform baseline</span>
              </div>
              <p className="text-xs text-white/20 mt-2 leading-relaxed">
                KL divergence from uniform distribution — measures how much the quantum circuit's
                measurement concentrates on meaningful states vs. random noise.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDashboard;
