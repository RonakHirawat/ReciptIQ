import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { cn } from "../utils/cn";

import { useUser } from "../context/UserContext";

export function HealthScoreCard() {
  const { receipts, financialHealth } = useUser();
  const score = financialHealth?.score || 100;
  
  const avgBehavior = financialHealth?.behavior_score || 0;
  const grade = financialHealth?.grade || 'A';
  const getStatus = (score) => {
    if (score >= 80) return { label: "Healthy Spender", color: "text-accent", stroke: "#7fff6e" };
    if (score >= 60) return { label: "Watch Your Habits", color: "text-info", stroke: "#6eb5ff" };
    return { label: "Needs Attention", color: "text-danger", stroke: "#ff6b6b" };
  };

  const status = getStatus(score);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 relative overflow-hidden"
    >
      {/* Decorative background glow */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full blur-[80px] opacity-20 pointer-events-none"
        style={{ backgroundColor: status.stroke }}
      />

      <h2 className="text-xl mb-6 text-text-primary">Financial Health</h2>
      
      <div className="flex-1 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Animated Ring */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg className="w-40 h-40 transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-border"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Progress circle */}
            <motion.circle
              cx="80"
              cy="80"
              r={radius}
              stroke={status.stroke}
              strokeWidth="12"
              fill="transparent"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
              style={{ filter: `drop-shadow(0 0 8px ${status.stroke}80)` }}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-4xl font-syne font-bold text-text-primary">{score}</span>
            <span className="text-xs text-text-muted mt-1">/ 100</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 w-full space-y-4">
          <div>
            <h3 className={cn("text-lg font-bold mb-1", status.color)}>{status.label}</h3>
            <div className="flex items-center gap-2 text-sm text-text-muted bg-surface/50 p-2 rounded-lg border border-border/50">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span>Based on your {receipts.length} scanned receipts</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="glass-panel p-3">
              <p className="text-xs text-text-muted mb-1">Behavior Score</p>
              <p className="text-lg font-bold text-accent">{avgBehavior.toFixed(1)} / 100</p>
            </div>
            <div className="glass-panel p-3">
              <p className="text-xs text-text-muted mb-1">Spending Grade</p>
              <p className="text-lg font-bold text-info">{grade}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
