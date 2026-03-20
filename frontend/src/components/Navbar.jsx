import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Atom, Zap, Menu, X } from "lucide-react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-dark-800/95 backdrop-blur-xl border-b border-quantum-700/20 py-3" : "py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9">
            <div className="absolute inset-0 bg-quantum-500 rounded-lg opacity-20 group-hover:opacity-40 transition-opacity blur-sm" />
            <div className="relative flex items-center justify-center w-9 h-9 bg-dark-700 border border-quantum-500/40 rounded-lg">
              <Atom size={18} className="text-quantum-400" />
            </div>
          </div>
          <div>
            <span className="font-display font-700 text-white text-sm tracking-tight">
              Quantum<span className="gradient-text">Career</span>
            </span>
            <div className="text-[9px] text-quantum-400/60 font-mono tracking-widest uppercase">
              AI + Quantum
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {[
            { label: "Home", path: "/" },
            { label: "Analyze", path: "/profile" },
          ].map(({ label, path }) => (
            <Link
              key={path}
              to={path}
              className={`text-sm font-medium transition-colors ${
                location.pathname === path
                  ? "text-quantum-400"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-cyber-500/10 border border-cyber-500/20 rounded-full">
            <Zap size={12} className="text-cyber-400" />
            <span className="text-[11px] font-mono text-cyber-400">Quantum Ready</span>
          </div>
          <Link to="/profile" className="btn-primary text-sm py-2 px-5">
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white/70 hover:text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-dark-800 border-t border-quantum-700/20 px-6 py-4 space-y-3">
          <Link to="/" className="block text-sm text-white/70 hover:text-white py-2">Home</Link>
          <Link to="/profile" className="block text-sm text-white/70 hover:text-white py-2">Analyze Profile</Link>
          <Link to="/profile" className="btn-primary text-sm py-2 px-5 inline-block mt-2">Get Started →</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;