import { motion } from "framer-motion";
import { Flame, ShieldCheck } from "lucide-react";

export function GamificationLayer() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9 }}
      className="flex flex-col sm:flex-row gap-4"
    >
      <div className="glass-panel flex-1 p-4 flex items-center gap-4 relative overflow-hidden border-orange-500/20 group cursor-pointer hover:border-orange-500/50 transition-colors">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-orange-500/5 to-transparent pointer-events-none" />
        <div className="p-3 bg-orange-500/10 rounded-xl group-hover:scale-110 transition-transform">
          <Flame className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <p className="text-xs text-text-muted mb-0.5">Current Streak</p>
          <p className="font-bold text-text-primary">3 Days of balanced spending behavior <span className="text-orange-500 ml-1">🔥</span></p>
        </div>
      </div>

      <div className="glass-panel flex-1 p-4 flex items-center gap-4 relative overflow-hidden border-accent/20 group cursor-pointer hover:border-accent/50 transition-colors">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-accent/5 to-transparent pointer-events-none" />
        <div className="p-3 bg-accent/10 rounded-xl group-hover:scale-110 transition-transform">
          <ShieldCheck className="w-6 h-6 text-accent" />
        </div>
        <div>
          <p className="text-xs text-text-muted mb-0.5">Latest Badge</p>
          <p className="font-bold text-text-primary text-glow">Disciplined Spender 🏆</p>
        </div>
      </div>
    </motion.div>
  );
}
