import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";
import { useUser } from "../context/UserContext";

export function AINarrative() {
  const { receipts } = useUser();
  
  const allItems = receipts.flatMap(r => r.items || []);
  const latestReceipt = receipts.length > 0 ? receipts[0] : null;  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.05 }}
      className="glass-card p-6 border-accent/30 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-[50px] group-hover:bg-accent/10 transition-colors duration-500" />
      
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className="p-2 bg-accent/10 rounded-lg">
          <BrainCircuit className="w-5 h-5 text-accent" />
        </div>
        <h2 className="text-lg text-text-primary font-syne font-bold">Behavior Analysis</h2>
      </div>

      <div className="relative z-10 space-y-3 text-text-primary/90 text-sm leading-relaxed font-mono">
        {receipts.length === 0 ? (
          <p>Start scanning receipts to generate an AI narrative.</p>
        ) : (
          <>
            <p>
              Based on your {receipts.length} recent receipts, you have tracked <span className="text-accent font-bold">{allItems.length} items</span> in total.
            </p>
            {latestReceipt && latestReceipt.persona ? (
              <>
                <p>
                  As a <span className="text-accent font-bold">{latestReceipt.persona}</span>, {latestReceipt.behavior_summary?.split(': ')[1] || "you're making intentional choices."}
                </p>
                {latestReceipt.behavior_score > 50 && (
                   <p className="text-info mt-2 pt-2 border-t border-border/50">
                     💡 Suggestion: Consider delaying non-essential purchases to see if they're truly needed.
                   </p>
                )}
              </>
            ) : (
              <p>
                We are actively analyzing your behavior to build a custom spending persona. Keep scanning!
              </p>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
