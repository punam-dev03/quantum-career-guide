 /**
 * Roadmap generation service
 * Generates structured learning roadmaps based on career target and skill gaps
 */

const CAREER_ROADMAPS = {
  "Machine Learning Engineer": [
    {
      phase: 1,
      title: "Foundations",
      duration: "4-6 weeks",
      milestones: ["Python mastery", "NumPy & Pandas", "Linear Algebra basics", "Statistics fundamentals"],
      resources: ["Python Crash Course", "Kaggle Python Course", "3Blue1Brown Linear Algebra", "Khan Academy Statistics"],
    },
    {
      phase: 2,
      title: "Core ML",
      duration: "6-8 weeks",
      milestones: ["Supervised Learning", "Unsupervised Learning", "Scikit-learn projects", "Model evaluation"],
      resources: ["Hands-On ML (Aurélien Géron)", "fast.ai course", "Kaggle competitions", "Google ML Crash Course"],
    },
    {
      phase: 3,
      title: "Deep Learning",
      duration: "8-10 weeks",
      milestones: ["Neural Networks", "CNNs & RNNs", "Transformers", "PyTorch/TensorFlow"],
      resources: ["Deep Learning Specialization (Coursera)", "PyTorch docs", "Hugging Face tutorials"],
    },
    {
      phase: 4,
      title: "Production ML",
      duration: "4-6 weeks",
      milestones: ["MLOps fundamentals", "Docker & Kubernetes", "Model deployment", "Monitoring"],
      resources: ["MLOps Specialization", "Made With ML", "Full Stack Deep Learning"],
    },
    {
      phase: 5,
      title: "Portfolio & Job Prep",
      duration: "4 weeks",
      milestones: ["3 end-to-end projects", "GitHub portfolio", "System design prep", "Interview prep"],
      resources: ["LeetCode", "ML System Design", "Glassdoor insights"],
    },
  ],
  "Full Stack Developer": [
    {
      phase: 1, title: "Frontend Basics", duration: "4 weeks",
      milestones: ["HTML5 & CSS3", "JavaScript ES6+", "Responsive design", "Git & GitHub"],
      resources: ["The Odin Project", "CSS Tricks", "JavaScript.info"],
    },
    {
      phase: 2, title: "React Ecosystem", duration: "5 weeks",
      milestones: ["React fundamentals", "State management", "React Router", "Testing"],
      resources: ["React Official Docs", "Epic React", "Testing Library"],
    },
    {
      phase: 3, title: "Backend Development", duration: "6 weeks",
      milestones: ["Node.js & Express", "REST API design", "MongoDB & SQL", "Authentication/JWT"],
      resources: ["Node.js docs", "MongoDB University", "JWT.io"],
    },
    {
      phase: 4, title: "Cloud & DevOps", duration: "4 weeks",
      milestones: ["AWS basics", "Docker", "CI/CD", "Deployment"],
      resources: ["AWS Free Tier", "Docker docs", "GitHub Actions"],
    },
    {
      phase: 5, title: "Advanced & Portfolio", duration: "4 weeks",
      milestones: ["TypeScript", "System design", "3 full projects", "Open source"],
      resources: ["TypeScript handbook", "System Design Primer"],
    },
  ],
  "Data Scientist": [
    {
      phase: 1, title: "Python for Data", duration: "3 weeks",
      milestones: ["Python advanced", "Pandas mastery", "Data cleaning", "Matplotlib/Seaborn"],
      resources: ["Python Data Science Handbook", "Kaggle courses"],
    },
    {
      phase: 2, title: "Statistics & Math", duration: "5 weeks",
      milestones: ["Probability theory", "Hypothesis testing", "Bayesian thinking", "Linear algebra"],
      resources: ["StatQuest YouTube", "Think Stats", "Khan Academy"],
    },
    {
      phase: 3, title: "Machine Learning", duration: "8 weeks",
      milestones: ["Classical ML algorithms", "Feature engineering", "Model selection", "Ensembles"],
      resources: ["Kaggle ML courses", "Elements of Statistical Learning"],
    },
    {
      phase: 4, title: "Big Data & Cloud", duration: "4 weeks",
      milestones: ["SQL advanced", "Spark basics", "Data warehousing", "BI tools"],
      resources: ["Mode SQL Tutorial", "Spark docs", "Tableau training"],
    },
  ],
};

export const generateRoadmap = (targetCareer, skillGaps = [], userLevel = "beginner") => {
  const baseRoadmap = CAREER_ROADMAPS[targetCareer] || generateGenericRoadmap(targetCareer);

  const personalizedRoadmap = baseRoadmap.map((phase) => ({
    ...phase,
    personalizedFocus: skillGaps
      .filter((gap) =>
        phase.milestones.some((m) =>
          m.toLowerCase().includes(gap.skill?.toLowerCase())
        )
      )
      .map((gap) => gap.skill),
    completed: false,
    progress: 0,
  }));

  return {
    targetCareer,
    userLevel,
    estimatedTotalTime: calculateTotalTime(baseRoadmap),
    phases: personalizedRoadmap,
    generatedAt: new Date().toISOString(),
  };
};

const generateGenericRoadmap = (career) => [
  {
    phase: 1, title: "Core Foundations", duration: "4-6 weeks",
    milestones: [`Research ${career} requirements`, "Build foundational skills", "Set up development environment"],
    resources: ["LinkedIn Learning", "Coursera", "YouTube tutorials"],
  },
  {
    phase: 2, title: "Skill Building", duration: "6-8 weeks",
    milestones: ["Complete online courses", "Build practice projects", "Join communities"],
    resources: ["Udemy", "edX", "Stack Overflow"],
  },
  {
    phase: 3, title: "Real Projects", duration: "6-8 weeks",
    milestones: ["Build 2-3 portfolio projects", "Contribute to open source", "Get feedback"],
    resources: ["GitHub", "Hashnode blog", "Dev.to"],
  },
  {
    phase: 4, title: "Job Readiness", duration: "4 weeks",
    milestones: ["Polish resume", "Practice interviews", "Apply to jobs", "Network"],
    resources: ["LinkedIn", "Glassdoor", "LeetCode"],
  },
];

const calculateTotalTime = (roadmap) => {
  const weeks = roadmap.reduce((total, phase) => {
    const match = phase.duration.match(/(\d+)/);
    return total + (match ? parseInt(match[1]) : 4);
  }, 0);
  return `${weeks}-${weeks + 8} weeks`;
};