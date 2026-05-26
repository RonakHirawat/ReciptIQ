import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";

export function Header() {
  const location = useLocation();
  const { userProfile, clearProfile } = useUser();

  const NavLink = ({ to, children }) => (
    <Link 
      to={to} 
      className={cn(
        "text-sm font-mono tracking-wide transition-colors px-3 py-1.5 rounded-full",
        location.pathname === to 
          ? "bg-accent/10 text-accent border border-accent/20" 
          : "text-text-muted hover:text-text-primary hover:bg-surface"
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="py-4 px-4 md:px-8 border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Navigation */}
        <nav className="flex items-center gap-2">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/upload">Upload</NavLink>
          <NavLink to="/insights">Insights</NavLink>
          <NavLink to="/about">About Us</NavLink>
        </nav>

        {/* Center Title */}
        <div className="flex flex-col items-center justify-center">
          <Link to="/" className="text-3xl font-syne font-bold tracking-tight text-text-primary hover:scale-105 transition-transform">
            Receipt<span className="text-accent text-glow">IQ</span>
          </Link>
          <p className="text-text-muted text-[10px] mt-0.5 font-mono uppercase tracking-widest hidden md:block">
            Behavioral Intelligence
          </p>
        </div>

        {/* Right Navigation */}
        <nav className="flex items-center gap-2">
          <NavLink to="/coach">AI Coach</NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          
          {userProfile && (
            <button 
              onClick={clearProfile}
              className="text-xs text-danger border border-danger/30 hover:bg-danger/10 px-2 py-1 rounded-full transition-colors ml-2"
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

      </div>
    </header>
  );
}
