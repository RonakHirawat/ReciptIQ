import { motion } from "framer-motion";
import { Sparkles, Repeat, AlertCircle } from "lucide-react";
import { useUser } from "../context/UserContext";
import { getUserSpend } from "../utils/receipt";
import { formatINR } from "../utils/format";

export function BehaviorInsightsCard() {
  const { receipts } = useUser();
  
  // Real Insights logic based on actual data
  const allItems = receipts.flatMap(r => r.items || []);
  
  const INSIGHTS = [];
  if (receipts.length === 0) {
    INSIGHTS.push({
      id: 0,
      icon: <Sparkles className="w-5 h-5 text-info" />,
      text: "Scan receipts to see your behavior insights.",
      color: "border-info/30 bg-info/5",
    });
  } else {
    // Find dominant persona
    const personas = {};
    receipts.forEach(r => {
      if (r.persona) {
        personas[r.persona] = (personas[r.persona] || 0) + 1;
      }
    });
    
    if (Object.keys(personas).length > 0) {
      const topPersona = Object.keys(personas).reduce((a, b) => personas[a] > personas[b] ? a : b);
      INSIGHTS.push({
        id: 1,
        icon: <Sparkles className="w-5 h-5 text-accent" />,
        text: `Your dominant spending persona is '${topPersona}'.`,
        color: "border-accent/30 bg-accent/5",
      });
    }
    
    // Find most frequent category
    const catCounts = {};
    allItems.forEach(i => {
      if (i.category) {
        catCounts[i.category] = (catCounts[i.category] || 0) + 1;
      }
    });
    
    if (Object.keys(catCounts).length > 0) {
      const topCat = Object.keys(catCounts).reduce((a, b) => catCounts[a] > catCounts[b] ? a : b);
      INSIGHTS.push({
        id: 2,
        icon: <Repeat className="w-5 h-5 text-info" />,
        text: `You frequently purchase items in the '${topCat}' category.`,
        color: "border-info/30 bg-info/5",
      });
    }

    if (receipts.length > 0) {
      const totalSpent = receipts.reduce((sum, r) => sum + getUserSpend(r), 0);
      INSIGHTS.push({
        id: 3,
        icon: <AlertCircle className="w-5 h-5 text-accent" />,
        text: `You have scanned ${receipts.length} receipts with a total tracked spend of ${formatINR(totalSpent)}.`,
        color: "border-accent/30 bg-accent/5",
      });
    }
  }
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full border-accent/20 relative overflow-hidden min-h-[280px]"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Sparkles className="w-16 h-16 sm:w-24 sm:h-24 text-accent" />
      </div>

      <div className="flex items-center gap-2 mb-4 sm:mb-6">
        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-accent animate-pulse shrink-0" />
        <h2 className="text-lg sm:text-xl text-text-primary text-glow">Behavior Insights</h2>
      </div>

      <div className="space-y-3 sm:space-y-4 flex-1">
        {INSIGHTS.map((insight, index) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + Math.min(index, 5) * 0.05 }}
            className={`flex items-start gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-xl border backdrop-blur-sm shadow-sm transition-all hover:scale-[1.01] ${insight.color}`}
          >
            <div className="mt-0.5 shrink-0 bg-surface p-1.5 rounded-lg border border-border">
              {insight.icon}
            </div>
            <p className="text-xs sm:text-sm text-text-primary leading-relaxed font-medium">
              {insight.text}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
