import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User } from "lucide-react";
import { cn } from "../utils/cn";

const INITIAL_MESSAGES = [
  { id: 1, sender: "ai", text: "Hi! I noticed a spike in late-night food deliveries. Want to talk about it?" }
];

const SUGGESTIONS = [
  "Where am I overspending?",
  "How can I save ₹2000?",
  "Analyze my spending behavior"
];

export function AICoachChat() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (text) => {
    if (!text.trim()) return;
    
    const userMsg = { id: Date.now(), sender: "user", text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        sender: "ai", 
        text: "I see that your convenience spending has been rising late at night. Setting a small rule like 'no food orders after 10 PM' could easily save you that ₹2000 you asked about!" 
      }]);
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="glass-card p-0 flex flex-col h-full min-h-[440px] border-info/20 overflow-hidden"
    >
      <div className="p-3 sm:p-4 border-b border-border flex items-center gap-3 bg-surface/50 rounded-t-2xl shrink-0">
        <div className="w-8 h-8 rounded-full bg-info/20 flex items-center justify-center border border-info/50 shadow-[0_0_10px_rgba(110,181,255,0.3)] shrink-0">
          <Bot className="w-4 h-4 text-info" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-text-primary">AI Finance Coach</h2>
          <p className="text-[10px] text-text-muted flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block animate-pulse" /> Online
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 custom-scrollbar flex flex-col min-h-0">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex max-w-[90%] sm:max-w-[85%] text-xs sm:text-sm p-3 rounded-2xl leading-relaxed",
                msg.sender === "ai" 
                  ? "bg-secondary text-text-primary self-start rounded-tl-sm border border-border/50" 
                  : "bg-info/10 text-info self-end rounded-tr-sm border border-info/20"
              )}
            >
              {msg.text}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-secondary text-text-muted self-start rounded-2xl rounded-tl-sm border border-border/50 p-3 max-w-[85%] flex items-center gap-1"
          >
            <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </motion.div>
        )}
      </div>

      <div className="p-3 border-t border-border bg-surface/30 rounded-b-2xl shrink-0">
        {messages.length === 1 && (
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2 mb-2">
            {SUGGESTIONS.map((s, i) => (
              <button 
                key={i}
                onClick={() => handleSend(s)}
                className="whitespace-nowrap text-[10px] sm:text-xs bg-secondary border border-border px-3 py-1.5 rounded-full text-text-muted hover:text-text-primary hover:border-info/50 transition-colors min-h-[32px]"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex items-center gap-2"
        >
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your spending..."
            className="flex-1 bg-surface border border-border rounded-xl px-3 sm:px-4 py-2.5 text-base sm:text-sm text-text-primary focus:outline-none focus:border-info/50 transition-colors placeholder:text-text-muted/50 min-h-[44px]"
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="p-2.5 bg-info text-[#000] rounded-xl hover:bg-info/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_10px_rgba(110,181,255,0.3)] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            aria-label="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </motion.div>
  );
}
