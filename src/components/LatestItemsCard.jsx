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
      className="glass-card p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl text-text-primary"> Item History</h2>
        <button className="text-xs text-info hover:text-info/80 transition-colors">View All</button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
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
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl shadow-inner border border-border/50 group-hover:scale-110 transition-transform">
                  {emoji}
                </div>
                <div>
                  <p className="font-medium text-text-primary text-sm">{item.name}</p>
                  <p className="text-xs text-text-muted">{item.category}</p>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1">
                <p className="font-bold text-text-primary">₹{item.price}</p>
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full border", tagColor)}>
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
