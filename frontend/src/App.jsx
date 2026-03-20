import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import ProfileForm from "./pages/ProfileForm.jsx";
import ResultsDashboard from "./pages/ResultsDashboard.jsx";
import RoadmapPage from "./pages/RoadmapPage.jsx";
import Navbar from "./components/Navbar.jsx";
import "./index.css";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark-900 text-white font-body">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/profile" element={<ProfileForm />} />
          <Route path="/results/:analysisId" element={<ResultsDashboard />} />
          <Route path="/roadmap/:career" element={<RoadmapPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;