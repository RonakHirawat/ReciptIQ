import { motion } from "framer-motion";
import { useUser } from "../context/UserContext";
import { getUserSpend } from "../utils/receipt";
import { formatINRWhole } from "../utils/format";

const COLORS = [
  { color: "bg-danger", shadow: "shadow-[0_0_10px_#ff6b6b]" },
  { color: "bg-accent", shadow: "shadow-[0_0_10px_#7fff6e]" },
  { color: "bg-info", shadow: "shadow-[0_0_10px_#6eb5ff]" },
  { color: "bg-purple-400", shadow: "shadow-[0_0_10px_#c084fc]" },
  { color: "bg-yellow-400", shadow: "shadow-[0_0_10px_#facc15]" },
];

export function CategoryBreakdownCard() {
  const { receipts } = useUser();
  
  // Compute category totals
  const categoryTotals = {};
  
  receipts.forEach(r => {
    const receiptTotal = getUserSpend(r);
    const itemsSum = (r.items || []).reduce((sum, item) => sum + (item.price || 0), 0);
    
    if (itemsSum > 0) {
      const scale = receiptTotal / itemsSum;
      (r.items || []).forEach(item => {
        const cat = item.category || "General";
        const adjustedPrice = (item.price || 0) * scale;
        categoryTotals[cat] = (categoryTotals[cat] || 0) + adjustedPrice;
      });
    } else if (receiptTotal > 0) {
      categoryTotals["Uncategorized"] = (categoryTotals["Uncategorized"] || 0) + receiptTotal;
    }
  });

  const totalSpent = receipts.reduce((sum, r) => sum + getUserSpend(r), 0);

  const CATEGORIES = Object.keys(categoryTotals)
    .map((cat, idx) => ({
      name: cat,
      amount: Math.round(categoryTotals[cat]),
      percentage: totalSpent > 0 ? Math.round((categoryTotals[cat] / totalSpent) * 100) : 0,
      color: COLORS[idx % COLORS.length].color,
      shadow: COLORS[idx % COLORS.length].shadow
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 min-h-[280px]"
    >
      <h2 className="text-lg sm:text-xl mb-4 sm:mb-6 text-text-primary">Category Breakdown</h2>
      
      <div className="space-y-5 flex-1 justify-center flex flex-col">
        {CATEGORIES.length === 0 && (
          <p className="text-text-muted text-sm text-center">No categories yet.</p>
        )}
        {CATEGORIES.map((cat, index) => (
          <div key={cat.name} className="space-y-2">
            <div className="flex justify-between items-end text-sm">
              <span className="text-text-primary font-medium">{cat.name}</span>
              <span className="text-text-muted">{formatINRWhole(cat.amount)} ({cat.percentage}%)</span>
            </div>
            <div className="h-2 w-full bg-surface rounded-full overflow-hidden border border-border/50">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${cat.percentage}%` }}
                transition={{ duration: 0.8, delay: 0.2 + Math.min(index, 5) * 0.05, ease: "easeOut" }}
                className={`h-full rounded-full ${cat.color} ${cat.shadow}`}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
