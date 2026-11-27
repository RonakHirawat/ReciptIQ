import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";

const LEFT_LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/upload", label: "Upload" },
  { to: "/insights", label: "Insights" },
  { to: "/history", label: "History" },
];

const RIGHT_LINKS = [
  { to: "/coach", label: "AI Coach" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const MOBILE_LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/upload", label: "Upload Receipt" },
  { to: "/insights", label: "Insights" },
  { to: "/history", label: "History" },
  { to: "/coach", label: "AI Financial Coach" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

function NavItem({ to, children, className = "" }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) => cn(
        "text-sm font-mono tracking-wide transition-colors px-3 py-2 lg:py-1.5 rounded-full flex items-center justify-center min-h-[44px] lg:min-h-0 whitespace-nowrap border",
        isActive
          ? "bg-accent/10 text-accent border-accent/20 font-bold"
          : "text-text-muted border-transparent hover:text-text-primary hover:bg-surface",
        className
      )}
    >
      {children}
    </NavLink>
  );
}

export function Header() {
  const location = useLocation();
  const { userProfile, clearProfile } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing UI to the router, not derived state
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleReset = () => {
    const ok = window.confirm(
      "Reset your financial profile? You'll be asked for your income, spending style and goal again. Your receipts are not deleted."
    );
    if (ok) {
      clearProfile();
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="py-3 lg:py-4 px-4 lg:px-8 border-b border-border/50 bg-background/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

        {/* Left desktop navigation */}
        <nav aria-label="Primary" className="hidden lg:flex flex-1 items-center gap-1 xl:gap-2">
          {LEFT_LINKS.map((l) => <NavItem key={l.to} to={l.to}>{l.label}</NavItem>)}
        </nav>

        {/* Logo */}
        <div className="flex flex-col items-start lg:items-center justify-center shrink-0">
          <Link to="/" className="text-2xl sm:text-3xl font-syne font-bold tracking-tight text-text-primary hover:scale-105 transition-transform">
            Receipt<span className="text-accent text-glow">IQ</span>
          </Link>
          <p className="text-text-muted text-[9px] sm:text-[10px] mt-0.5 font-mono uppercase tracking-widest hidden sm:block">
            Behavioral Intelligence
          </p>
        </div>

        {/* Right desktop navigation */}
        <nav aria-label="Secondary" className="hidden lg:flex flex-1 items-center justify-end gap-1 xl:gap-2">
          {RIGHT_LINKS.map((l) => <NavItem key={l.to} to={l.to}>{l.label}</NavItem>)}
          {userProfile && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-danger border border-danger/30 hover:bg-danger/10 px-2.5 py-1.5 rounded-full transition-colors ml-1 min-h-[36px] flex items-center"
              title="Reset financial profile"
            >
              Reset
            </button>
          )}
        </nav>

        {/* Mobile / tablet menu button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((v) => !v)}
          className="lg:hidden p-2 text-text-primary hover:bg-surface rounded-xl border border-border/50 focus:outline-none focus-visible:border-accent transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
        >
          {isMenuOpen ? <X className="w-6 h-6 text-accent" /> : <Menu className="w-6 h-6 text-text-primary" />}
        </button>
      </div>

      {/* Mobile / tablet navigation drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="lg:hidden overflow-hidden"
          >
            <nav aria-label="Mobile" className="max-w-7xl mx-auto border-t border-border/50 mt-3 pt-3 pb-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {MOBILE_LINKS.map((l) => (
                <NavItem key={l.to} to={l.to} className="w-full">{l.label}</NavItem>
              ))}

              {userProfile && (
                <div className="pt-2 border-t border-border/40 mt-1 sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full text-xs text-danger border border-danger/30 hover:bg-danger/10 px-4 py-2 rounded-full transition-colors font-mono min-h-[44px]"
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
