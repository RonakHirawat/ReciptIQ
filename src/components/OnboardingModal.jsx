import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, Target, Activity } from "lucide-react";
import { useUser } from "../context/UserContext";
import { cn } from "../utils/cn";

export function OnboardingModal() {
  const { userProfile, saveProfile } = useUser();
  const [step, setStep] = useState(1);
  
  const [income, setIncome] = useState("");
  const [spendingStyle, setSpendingStyle] = useState("");
  const [financialGoal, setFinancialGoal] = useState("");

  if (userProfile) return null; // Already onboarded

  const handleComplete = () => {
    saveProfile({
      income: parseFloat(income),
      spendingStyle,
      financialGoal
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 max-w-lg w-full relative overflow-hidden"
        >
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
              <div className="p-4 bg-accent/10 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <Wallet className="w-8 h-8 text-accent" />
              </div>
              <h2 className="text-2xl font-syne font-bold text-text-primary mb-2">Financial Baseline</h2>
              <p className="text-text-muted mb-6">To provide personalized insights, ReceiptIQ needs to understand your financial context. What is your estimated monthly income?</p>
              
              <div className="mb-8">
                <label className="block text-sm text-text-muted mb-2">Monthly Income ($)</label>
                <input 
                  type="number" 
                  value={income}
                  onChange={e => setIncome(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full bg-surface border border-border rounded-lg p-4 text-text-primary focus:outline-none focus:border-accent text-lg"
                />
              </div>

              <button 
                disabled={!income || isNaN(parseFloat(income))}
                onClick={() => setStep(2)}
                className="w-full py-4 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 shadow-[0_0_15px_rgba(127,255,110,0.3)] disabled:opacity-50 transition-all mt-auto"
              >
                Continue
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
              <div className="p-4 bg-info/10 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <Activity className="w-8 h-8 text-info" />
              </div>
              <h2 className="text-2xl font-syne font-bold text-text-primary mb-2">Spending Style</h2>
              <p className="text-text-muted mb-6">How would you describe your typical spending behavior?</p>
              
              <div className="space-y-3 mb-8">
                {[
                  { id: 'conservative', label: 'Conservative', desc: 'Strictly budgeting, rarely splurging.' },
                  { id: 'balanced', label: 'Balanced', desc: 'Mindful but allows room for enjoyment.' },
                  { id: 'flexible', label: 'Flexible', desc: 'Spontaneous and lifestyle-driven.' }
                ].map(style => (
                  <button
                    key={style.id}
                    onClick={() => setSpendingStyle(style.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border transition-all",
                      spendingStyle === style.id 
                        ? "border-info bg-info/10" 
                        : "border-border hover:border-info/50 hover:bg-surface"
                    )}
                  >
                    <div className={cn("font-medium mb-1", spendingStyle === style.id ? "text-info" : "text-text-primary")}>
                      {style.label}
                    </div>
                    <div className="text-sm text-text-muted">{style.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex gap-4 mt-auto">
                <button onClick={() => setStep(1)} className="py-4 px-6 rounded-lg border border-border text-text-primary hover:bg-surface">Back</button>
                <button 
                  disabled={!spendingStyle}
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 rounded-lg bg-info text-[#000] font-syne font-bold hover:bg-info/90 shadow-[0_0_15px_rgba(88,166,255,0.3)] disabled:opacity-50 transition-all"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
              <div className="p-4 bg-accent/10 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-accent" />
              </div>
              <h2 className="text-2xl font-syne font-bold text-text-primary mb-2">Financial Goals</h2>
              <p className="text-text-muted mb-6">What is your primary financial objective right now?</p>
              
              <div className="space-y-3 mb-8">
                {[
                  { id: 'save', label: 'Save more', desc: 'Aggressive wealth building & cutting costs.' },
                  { id: 'maintain', label: 'Maintain balance', desc: 'Keeping expenses steady and predictable.' },
                  { id: 'enjoy', label: 'Enjoy lifestyle', desc: 'Maximizing experiences while tracking.' }
                ].map(goal => (
                  <button
                    key={goal.id}
                    onClick={() => setFinancialGoal(goal.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border transition-all",
                      financialGoal === goal.id 
                        ? "border-accent bg-accent/10" 
                        : "border-border hover:border-accent/50 hover:bg-surface"
                    )}
                  >
                    <div className={cn("font-medium mb-1", financialGoal === goal.id ? "text-accent" : "text-text-primary")}>
                      {goal.label}
                    </div>
                    <div className="text-sm text-text-muted">{goal.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex gap-4 mt-auto">
                <button onClick={() => setStep(2)} className="py-4 px-6 rounded-lg border border-border text-text-primary hover:bg-surface">Back</button>
                <button 
                  disabled={!financialGoal}
                  onClick={handleComplete}
                  className="flex-1 py-4 rounded-lg bg-accent text-[#000] font-syne font-bold hover:bg-accent/90 shadow-[0_0_15px_rgba(127,255,110,0.3)] disabled:opacity-50 transition-all"
                >
                  Complete Setup
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
