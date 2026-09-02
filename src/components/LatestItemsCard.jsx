import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";

export function LatestItemsCard() {
  const { receipts } = useUser();
  const allItems = receipts.flatMap(r => r.items || []).slice(0, 10);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 min-h-[350px]"
    >
      <div className="flex justify-between items-center mb-4 sm:mb-6 shrink-0">
        <h2 className="text-lg sm:text-xl text-text-primary">Item History</h2>
        <button className="text-xs text-info hover:text-info/80 transition-colors">View All</button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 sm:pr-2 custom-scrollbar flex-1 min-h-0">
        {allItems.length === 0 && (
          <p className="text-text-muted text-sm text-center py-4">No items yet.</p>
        )}
        {allItems.map((item, index) => {
          const isHighlight = item.price > 500;
          const tagColor = isHighlight ? "text-info bg-info/10 border-info/20" : "text-accent bg-accent/10 border-accent/20";
          const tag = isHighlight ? "Notable" : "Tracked";
          const emoji = "📦";

          return (
            <motion.div 
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + (index * 0.1) }}
              className="flex items-center justify-between p-3 rounded-xl bg-surface border border-border hover:border-border/80 transition-colors group"
            >
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-secondary flex items-center justify-center text-lg sm:text-xl shadow-inner border border-border/50 group-hover:scale-110 transition-transform shrink-0">
                  {emoji}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-text-primary text-xs sm:text-sm truncate">{item.name}</p>
                  <p className="text-[10px] sm:text-xs text-text-muted truncate">{item.category}</p>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                <p className="font-bold text-text-primary text-xs sm:text-sm">₹{item.price}</p>
                <span className={cn("text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full border", tagColor)}>
                  {tag}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
