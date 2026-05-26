import { motion } from "framer-motion";
import { Receipt, ChevronRight } from "lucide-react";
import { useUser } from "../context/UserContext";

const getReceiptTotal = (receipt) => receipt.user_share || receipt.total_amount || 0;

export function ReceiptHistory() {
  const { receipts } = useUser();
  console.log("HISTORY:", receipts);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="glass-card p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl text-text-primary">Recent Receipts</h2>
        <button className="text-xs text-text-muted hover:text-text-primary transition-colors">View All</button>
      </div>

      <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-2">
        {receipts.length === 0 && (
          <p className="text-text-muted text-sm text-center py-4">No receipts yet.</p>
        )}
        {receipts.map((receipt, index) => (
          <motion.div
            key={receipt.id || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 + (index * 0.1) }}
            className="group flex items-center justify-between p-3 rounded-xl bg-surface/50 border border-border/50 hover:bg-surface hover:border-info/30 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-secondary rounded-lg text-text-muted group-hover:text-info transition-colors">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-text-primary text-sm">Receipt {receipt.id ? `#${receipt.id.substring(0, 4)}` : ""}</p>
                <p className="text-[10px] text-text-muted">{receipt.date || "Just now"} • {receipt.items ? receipt.items.length : 0} items</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-text-primary text-sm">₹{getReceiptTotal(receipt).toFixed(2)}</span>
              <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-info group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
