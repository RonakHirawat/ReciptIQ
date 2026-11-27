import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Receipt, ChevronDown, Users } from "lucide-react";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";
import { getUserSpend } from "../utils/receipt";
import { formatDateTime, formatINR } from "../utils/format";

export function ReceiptHistory() {
  const { receipts } = useUser();
  const [openId, setOpenId] = useState(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 min-h-[350px]"
    >
      <div className="flex justify-between items-baseline mb-4 sm:mb-6 shrink-0">
        <h2 className="text-lg sm:text-xl text-text-primary">Recent Receipts</h2>
        <span className="text-xs text-text-muted">{receipts.length} total</span>
      </div>

      <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1 sm:pr-2 min-h-0">
        {receipts.length === 0 && (
          <p className="text-text-muted text-sm text-center py-4">No receipts yet. Scan one from the Upload page.</p>
        )}
        {receipts.map((receipt, index) => {
          const id = receipt.id ?? `idx-${index}`;
          const isOpen = openId === id;
          const items = receipt.items || [];
          const showFullTotal = receipt.is_group_expense && receipt.total_amount != null && receipt.total_amount !== getUserSpend(receipt);

          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + Math.min(index, 8) * 0.04 }}
              className={cn(
                "rounded-xl border transition-colors",
                isOpen ? "bg-surface border-info/30" : "bg-surface/50 border-border/50 hover:bg-surface hover:border-info/30"
              )}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : id)}
                aria-expanded={isOpen}
                className="group w-full flex items-center justify-between p-3 text-left min-h-[56px]"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="p-2 bg-secondary rounded-lg text-text-muted group-hover:text-info transition-colors shrink-0">
                    {receipt.is_group_expense ? <Users className="w-4 h-4 sm:w-5 sm:h-5" /> : <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary text-xs sm:text-sm truncate">
                      {receipt.persona || "Receipt"}
                    </p>
                    <p className="text-[10px] sm:text-xs text-text-muted truncate">
                      {formatDateTime(receipt.date)} • {items.length} item{items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2">
                  <div className="text-right">
                    <span className="block font-bold text-text-primary text-xs sm:text-sm">{formatINR(getUserSpend(receipt))}</span>
                    {showFullTotal && (
                      <span className="block text-[10px] text-text-muted">of {formatINR(receipt.total_amount)}</span>
                    )}
                  </div>
                  <ChevronDown className={cn("w-4 h-4 text-text-muted group-hover:text-info transition-transform", isOpen && "rotate-180 text-info")} />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 space-y-2 border-t border-border/50 pt-3 mx-3 -mt-0">
                      {items.length === 0 ? (
                        <p className="text-xs text-text-muted">No line items recorded.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {items.map((item, i) => (
                            <li key={i} className="flex justify-between gap-3 text-xs">
                              <span className="text-text-primary truncate">
                                {item.name || "Unnamed item"}
                                {item.category && <span className="text-text-muted"> · {item.category}</span>}
                              </span>
                              <span className="text-text-muted shrink-0">{formatINR(item.price)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {receipt.behavior_signals?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {receipt.behavior_signals.map((s) => (
                            <span key={s} className="text-[10px] px-2 py-0.5 rounded-full border border-info/30 bg-info/10 text-info">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
