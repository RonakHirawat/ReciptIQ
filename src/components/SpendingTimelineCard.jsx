import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot } from "recharts";
import { cn } from "../utils/cn";

import { useUser } from "../context/UserContext";
import { getUserSpend } from "../utils/receipt";

const processTimelineData = (receipts) => {
  if (!receipts || receipts.length === 0) return [];
  
  // Group by date
  const grouped = {};
  receipts.forEach(r => {
    // Assuming date is ISO string, grab just the YYYY-MM-DD or parse it
    const dateObj = new Date(r.date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const spend = getUserSpend(r);
    const hasBehavior = r.behavior_score > 50;
    
    if (!grouped[dayName]) {
      grouped[dayName] = { name: dayName, spend: 0, behavior_spike: false };
    }
    grouped[dayName].spend += spend;
    grouped[dayName].behavior_spike = grouped[dayName].behavior_spike || hasBehavior;
  });

  return Object.values(grouped);
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const isBehaviorSpike = payload[0].payload.behavior_spike;
    return (
      <div className={cn(
        "glass-panel p-3 border shadow-xl",
        isBehaviorSpike ? "border-info/50 bg-info/10" : "border-border"
      )}>
        <p className="text-sm text-text-muted mb-1">{label}</p>
        <p className={cn("text-lg font-bold", isBehaviorSpike ? "text-info" : "text-text-primary")}>
          ₹{payload[0].value}
        </p>
        {isBehaviorSpike && <p className="text-xs text-info mt-1">Behavioral Shift Detected!</p>}
      </div>
    );
  }
  return null;
};

export function SpendingTimelineCard() {
  const { receipts } = useUser();
  const data = processTimelineData(receipts);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glass-card p-4 sm:p-6 flex flex-col h-full hover:glow-border transition-shadow duration-300 min-h-[280px] sm:min-h-[300px]"
    >
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl text-text-primary">Spending Timeline</h2>
        <select className="bg-surface border border-border text-xs text-text-muted rounded-md px-2 py-1 outline-none min-h-[32px]">
          <option>This Week</option>
          <option>Last Week</option>
          <option>This Month</option>
        </select>
      </div>

      <div className="flex-1 w-full relative min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7fff6e" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#7fff6e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="#6b6b80" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b6b80" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#2a2a3d', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area 
              type="monotone" 
              dataKey="spend" 
              stroke="#7fff6e" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorSpend)" 
              activeDot={{ r: 6, fill: "#7fff6e", stroke: "#13131a", strokeWidth: 2 }}
            />
            {data.map((entry, index) => (
              entry.behavior_spike && (
                <ReferenceDot 
                  key={`dot-${index}`}
                  x={entry.name} 
                  y={entry.spend} 
                  r={5} 
                  fill="#6eb5ff" 
                  stroke="#13131a"
                  strokeWidth={2}
                />
              )
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
