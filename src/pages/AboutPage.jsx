import { motion } from "framer-motion";
import { Users, Target, Rocket } from "lucide-react";
import { cn } from "../utils/cn";

const TEAM = [
  { name: "Ronak Hirawat", role: "Founder & CEO", emoji: "👨‍💻", desc: "Former fintech lead passionate about behavioral economics." },
  // { name: "Manas Dhawan", role: "Head of AI", emoji: "👩‍🔬", desc: "Machine learning expert focused on pattern recognition." },
  // { name: "Plakshi Sharma", role: "Lead Designer", emoji: "👨‍🎨", desc: "Creating intuitive and beautiful financial experiences." },
  // { name: "Sanidhya Srivastava", role: "Project Manager", emoji: "👩‍💼",desc:"Aligns teams, manages timelines, drives execution" },
  // { name: "Devanshi Karulia", role: "Mentor", emoji: "👩‍💼",desc:"Aligns teams, manages timelines, drives execution" },
  
];

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 w-full">
      
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 sm:p-8 md:p-10 text-center relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent/10 rounded-full blur-[80px] pointer-events-none" />
        
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-syne font-bold text-text-primary mb-3 sm:mb-4 relative z-10">
          Redefining <span className="text-accent text-glow">Financial</span> Intelligence
        </h1>
        <p className="text-text-muted max-w-2xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed relative z-10">
          ReceiptIQ is more than just an expense tracker. We believe that understanding your behavioral psychology is the key to true financial freedom.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Mission */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5 sm:p-8 border-info/20"
        >
          <div className="p-3 bg-info/10 rounded-xl w-fit mb-4">
            <Target className="w-6 h-6 text-info" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-3">Our Mission</h2>
          <p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed">
            To empower individuals by revealing the hidden patterns in their spending habits. We use advanced AI to turn ordinary receipts into actionable behavioral insights, helping you break bad habits and build wealth automatically.
          </p>
        </motion.div>

        {/* Vision */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-5 sm:p-8 border-accent/20"
        >
          <div className="p-3 bg-accent/10 rounded-xl w-fit mb-4">
            <Rocket className="w-6 h-6 text-accent" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-3">Our Vision</h2>
          <p className="text-text-muted text-xs sm:text-sm md:text-base leading-relaxed">
            A world where financial health is as actively monitored and easily understood as physical health. Where your financial dashboard acts as a personal coach, predicting pitfalls before they happen.
          </p>
        </motion.div>
      </div>

      {/* Team Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-5 sm:p-8"
      >
        <div className="flex items-center gap-3 mb-6 sm:mb-8">
          <div className="p-2 bg-secondary rounded-lg">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-text-primary" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Meet The Team</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {TEAM.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + (index * 0.1) }}
              className="glass-panel p-5 sm:p-6 text-center hover:border-info/50 transition-colors group"
            >
              <div className="text-4xl sm:text-5xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                {member.emoji}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-text-primary">{member.name}</h3>
              <p className="text-xs sm:text-sm font-medium text-accent mb-2 sm:mb-3">{member.role}</p>
              <p className="text-xs text-text-muted leading-relaxed">{member.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
