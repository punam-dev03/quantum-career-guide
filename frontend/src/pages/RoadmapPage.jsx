import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { roadmapAPI } from "../utils/api";
import {
  CheckCircle2, Circle, Clock, BookOpen,
  ChevronLeft, Zap, Star, ExternalLink
} from "lucide-react";

const PHASE_COLORS = ["#4a5af5", "#00d4d0", "#a855f7", "#f59e0b", "#10b981"];

const RoadmapPage = () => {
  const { career } = useParams();
  const navigate = useNavigate();
  const decodedCareer = decodeURIComponent(career);

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedPhases, setCompletedPhases] = useState(new Set());
  const [activePhase, setActivePhase] = useState(0);

  useEffect(() => {
    roadmapAPI.generate(decodedCareer, [], "beginner")
      .then((res) => setRoadmap(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [decodedCareer]);

  const togglePhase = (idx) => {
    setCompletedPhases((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const progress = roadmap
    ? Math.round((completedPhases.size / roadmap.phases.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="w-14 h-14 border-2 border-t-quantum-500 border-quantum-500/20 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/40 font-mono text-sm">Generating roadmap...</p>
        </div>
      </div>
    );
  }

  if (!roadmap) return null;

  return (
    <div className="min-h-screen bg-dark-900 grid-bg pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-white/30 hover:text-white mb-8 transition-colors"
        >
          <ChevronLeft size={16} /> Back to Results
        </button>

        {/* Header */}
        <div className="glass-card p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-500/5 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} className="text-cyber-400" />
              <span className="text-xs font-mono text-cyber-400 uppercase tracking-widest">
                Personalized Roadmap
              </span>
            </div>
            <h1 className="font-display text-3xl font-700 mb-2">
              Road to{" "}
              <span className="gradient-text">{decodedCareer}</span>
            </h1>
            <p className="text-white/40 mb-6">
              {roadmap.phases.length} phases · Est. {roadmap.estimatedTotalTime}
            </p>

            {/* Progress */}
            <div className="flex items-center gap-4">
              <div className="flex-1 progress-bar h-3">
                <div className="progress-fill h-full" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-sm font-display font-700 gradient-text w-12 text-right">
                {progress}%
              </span>
            </div>
            <p className="text-xs text-white/20 font-mono mt-1">
              {completedPhases.size}/{roadmap.phases.length} phases completed
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-quantum-500/30 via-cyber-500/20 to-transparent" />

          <div className="space-y-6">
            {roadmap.phases.map((phase, idx) => {
              const isComplete = completedPhases.has(idx);
              const isActive = activePhase === idx;
              const color = PHASE_COLORS[idx % PHASE_COLORS.length];

              return (
                <div key={idx} className="relative pl-16">
                  {/* Phase Node */}
                  <button
                    onClick={() => togglePhase(idx)}
                    className="absolute left-0 w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all"
                    style={{
                      backgroundColor: isComplete ? `${color}20` : "#0d1225",
                      borderColor: isComplete ? color : "rgba(255,255,255,0.1)",
                    }}
                  >
                    {isComplete ? (
                      <CheckCircle2 size={20} style={{ color }} />
                    ) : (
                      <span className="font-display font-700 text-sm text-white/40">{idx + 1}</span>
                    )}
                  </button>

                  {/* Phase Card */}
                  <div
                    className={`glass-card transition-all duration-300 overflow-hidden cursor-pointer ${isActive ? "border-opacity-30" : ""}`}
                    style={{ borderColor: isActive ? `${color}30` : undefined }}
                    onClick={() => setActivePhase(isActive ? -1 : idx)}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: `${color}15`,
                                color,
                                border: `1px solid ${color}30`,
                              }}
                            >
                              Phase {phase.phase}
                            </span>
                            <span className="text-[10px] text-white/25 font-mono flex items-center gap-1">
                              <Clock size={9} /> {phase.duration}
                            </span>
                          </div>
                          <h3 className="font-display font-700 text-base">{phase.title}</h3>
                        </div>
                        {isComplete && (
                          <span className="text-[10px] font-mono text-green-400 flex items-center gap-1">
                            <Star size={9} fill="currentColor" /> Done
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Milestones & Resources (expanded) */}
                    {isActive && (
                      <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-4 fade-in-up">
                        <div>
                          <p className="text-xs font-mono text-white/25 uppercase mb-3">Milestones</p>
                          <div className="grid sm:grid-cols-2 gap-2">
                            {phase.milestones.map((m, mi) => (
                              <div key={mi} className="flex items-start gap-2 text-sm">
                                <Circle size={6} className="mt-1.5 flex-shrink-0" style={{ color }} />
                                <span className="text-white/60">{m}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {phase.resources?.length > 0 && (
                          <div>
                            <p className="text-xs font-mono text-white/25 uppercase mb-3">Resources</p>
                            <div className="flex flex-wrap gap-2">
                              {phase.resources.map((res, ri) => (
                                <span
                                  key={ri}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-dark-700 rounded-lg text-xs text-white/50 hover:text-white/80 transition-colors cursor-pointer"
                                >
                                  <BookOpen size={10} />
                                  {res}
                                  <ExternalLink size={8} className="opacity-30" />
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Mark Complete Button */}
                        <button
                          onClick={(e) => { e.stopPropagation(); togglePhase(idx); }}
                          className="w-full py-2.5 rounded-lg text-sm font-600 transition-all border mt-2"
                          style={{
                            backgroundColor: isComplete ? `${color}10` : `${color}08`,
                            color,
                            borderColor: `${color}25`,
                          }}
                        >
                          {isComplete ? "✓ Completed" : "Mark as Complete"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completion Banner */}
        {completedPhases.size === roadmap.phases.length && (
          <div className="mt-8 glass-card p-8 text-center border-cyber-500/20 fade-in-up">
            <div className="text-4xl mb-4">🎉</div>
            <h2 className="font-display text-2xl font-700 gradient-text mb-2">Roadmap Complete!</h2>
            <p className="text-white/40 text-sm">
              You've mastered all phases for {decodedCareer}. Time to apply!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoadmapPage;
