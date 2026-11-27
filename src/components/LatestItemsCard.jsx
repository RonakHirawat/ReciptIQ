import { useState } from "react";
import { motion } from "framer-motion";
import { useUser } from "../context/UserContext";
import { formatINR } from "../utils/format";

const PREVIEW_COUNT = 10;

export function LatestItemsCard() {
  const { receipts } = useUser();
  const [showAll, setShowAll] = useState(false);
  const allItems = receipts.flatMap((r) => (r.items || []).map((item, i) => ({ ...item, _key: `${r.id ?? "r"}-${i}` })));
  const visibleItems = showAll ? allItems : allItems.slice(0, PREVIEW_COUNT);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 min-h-[350px]"
    >
      <div className="flex justify-between items-baseline mb-4 sm:mb-6 shrink-0">
        <h2 className="text-lg sm:text-xl text-text-primary">Item History</h2>
        {allItems.length > PREVIEW_COUNT && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-xs text-info hover:text-info/80 transition-colors px-2 py-1 -mr-2 min-h-[32px]"
          >
            {showAll ? "Show less" : `View all (${allItems.length})`}
          </button>
        )}
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 sm:pr-2 custom-scrollbar flex-1 min-h-0">
        {allItems.length === 0 && (
          <p className="text-text-muted text-sm text-center py-4">No items yet.</p>
        )}
        {visibleItems.map((item, index) => (
          <motion.div
            key={item._key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + Math.min(index, 8) * 0.04 }}
            className="flex items-center justify-between p-3 rounded-xl bg-surface border border-border"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-secondary flex items-center justify-center text-lg sm:text-xl shadow-inner border border-border/50 shrink-0" aria-hidden="true">
                📦
              </div>
              <div className="min-w-0">
                <p className="font-medium text-text-primary text-xs sm:text-sm truncate">{item.name || "Unnamed item"}</p>
                <p className="text-[10px] sm:text-xs text-text-muted truncate">{item.category || "General"}</p>
              </div>
            </div>
            <p className="font-bold text-text-primary text-xs sm:text-sm shrink-0 ml-2">{formatINR(item.price)}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
