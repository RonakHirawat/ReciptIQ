import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";

export function Header() {
  const location = useLocation();
  const { userProfile, clearProfile } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const NavLink = ({ to, children, className = "" }) => (
    <Link 
      to={to} 
      onClick={() => setIsMenuOpen(false)}
      className={cn(
        "text-sm font-mono tracking-wide transition-colors px-3 py-2 md:py-1.5 rounded-full inline-block min-h-[40px] md:min-h-0 flex items-center justify-center",
        location.pathname === to 
          ? "bg-accent/10 text-accent border border-accent/20 font-bold" 
          : "text-text-muted hover:text-text-primary hover:bg-surface",
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="py-3 md:py-4 px-4 md:px-8 border-b border-border/50 bg-background/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/upload">Upload</NavLink>
          <NavLink to="/insights">Insights</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>

        {/* Center / Left Logo */}
        <div className="flex flex-col items-start md:items-center justify-center">
          <Link to="/" className="text-2xl sm:text-3xl font-syne font-bold tracking-tight text-text-primary hover:scale-105 transition-transform">
            Receipt<span className="text-accent text-glow">IQ</span>
          </Link>
          <p className="text-text-muted text-[9px] sm:text-[10px] mt-0.5 font-mono uppercase tracking-widest hidden sm:block">
            Behavioral Intelligence
          </p>
        </div>

        {/* Right Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <NavLink to="/coach">AI Coach</NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          
          {userProfile && (
            <button 
              onClick={clearProfile}
              className="text-xs text-danger border border-danger/30 hover:bg-danger/10 px-2.5 py-1.5 rounded-full transition-colors ml-1 min-h-[36px] flex items-center"
              title="Reset Financial Profile"
            >
              Reset
            </button>
          )}

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ml-2 flex items-center gap-2 bg-surface border border-border px-3 py-1.5 rounded-full shadow-[0_0_15px_-3px_rgba(127,255,110,0.15)] hidden lg:flex"
          >
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent shadow-[0_0_8px_rgba(127,255,110,0.8)]"></span>
            </div>
            <span className="text-xs font-medium text-text-primary font-mono">
              Live
            </span>
          </motion.div>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 bg-surface border border-border px-2.5 py-1 rounded-full text-xs font-mono"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            <span className="text-[11px] text-text-primary">Live</span>
          </motion.div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-text-primary hover:bg-surface rounded-xl border border-border/50 focus:outline-none transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="w-6 h-6 text-accent" /> : <Menu className="w-6 h-6 text-text-primary" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-border/50 bg-background/95 backdrop-blur-xl mt-3 pt-3 pb-4 px-2"
          >
            <nav className="flex flex-col space-y-1.5">
              <NavLink to="/" className="w-full text-center">Dashboard</NavLink>
              <NavLink to="/upload" className="w-full text-center">Upload Receipt</NavLink>
              <NavLink to="/insights" className="w-full text-center">Insights</NavLink>
              <NavLink to="/coach" className="w-full text-center">AI Financial Coach</NavLink>
              <NavLink to="/history" className="w-full text-center">History</NavLink>
              <NavLink to="/about" className="w-full text-center">About Us</NavLink>
              <NavLink to="/contact" className="w-full text-center">Contact</NavLink>

              {userProfile && (
                <div className="pt-2 border-t border-border/40 mt-2 flex justify-center">
                  <button 
                    onClick={() => {
                      clearProfile();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-xs text-danger border border-danger/30 hover:bg-danger/10 px-4 py-2 rounded-full transition-colors font-mono min-h-[40px]"
                  >
                    Reset Profile Baseline
                  </button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

