import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot } from "recharts";
import { cn } from "../utils/cn";
import { useUser } from "../context/UserContext";
import { getUserSpend } from "../utils/receipt";
import { dayKey, formatINR, formatINRCompact, parseDate } from "../utils/format";

const PERIODS = {
  this_week: "This Week",
  last_week: "Last Week",
  this_month: "This Month",
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Monday-based week, matching how most Indian users read a calendar week.
const startOfWeek = (d) => {
  const day = startOfDay(d);
  const offset = (day.getDay() + 6) % 7; // Mon=0 … Sun=6
  day.setDate(day.getDate() - offset);
  return day;
};

/** [start, endExclusive) for the chosen period, in local time */
const getRange = (period, now = new Date()) => {
  if (period === "this_month") {
    return [new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 1)];
  }
  const thisWeek = startOfWeek(now);
  if (period === "last_week") {
    const start = new Date(thisWeek);
    start.setDate(start.getDate() - 7);
    return [start, thisWeek];
  }
  const end = new Date(thisWeek);
  end.setDate(end.getDate() + 7);
  return [thisWeek, end];
};

/** One point per calendar day in the range (zero-filled), in date order. */
const buildTimeline = (receipts, period) => {
  const [start, end] = getRange(period);
  const days = new Map();
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    days.set(dayKey(d), {
      key: dayKey(d),
      label: period === "this_month"
        ? String(d.getDate())
        : d.toLocaleDateString("en-IN", { weekday: "short" }),
      fullLabel: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      spend: 0,
      count: 0,
      behavior_spike: false,
    });
  }

  receipts.forEach((r) => {
    const d = parseDate(r.date);
    if (!d || d < start || d >= end) return;
    const point = days.get(dayKey(d));
    if (!point) return;
    point.spend += getUserSpend(r);
    point.count += 1;
    point.behavior_spike = point.behavior_spike || (r.behavior_score ?? 0) > 50;
  });

  return [...days.values()].map((p) => ({ ...p, spend: Math.round(p.spend * 100) / 100 }));
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className={cn(
      "glass-panel p-3 border shadow-xl",
      point.behavior_spike ? "border-info/50 bg-info/10" : "border-border"
    )}>
      <p className="text-xs text-text-muted mb-1">{point.fullLabel}</p>
      <p className={cn("text-base font-bold", point.behavior_spike ? "text-info" : "text-text-primary")}>
        {formatINR(point.spend)}
      </p>
      <p className="text-[11px] text-text-muted mt-0.5">
        {point.count} receipt{point.count === 1 ? "" : "s"}
      </p>
      {point.behavior_spike && <p className="text-xs text-info mt-1">Behavioral shift detected</p>}
    </div>
  );
};

export function SpendingTimelineCard() {
  const { receipts } = useUser();
  const [period, setPeriod] = useState("this_week");
  const data = useMemo(() => buildTimeline(receipts, period), [receipts, period]);
  const periodTotal = data.reduce((sum, p) => sum + p.spend, 0);
  const hasData = data.some((p) => p.count > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="glass-card p-4 sm:p-6 flex flex-col hover:glow-border transition-shadow duration-300"
    >
      <div className="flex justify-between items-start gap-3 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl text-text-primary">Spending Timeline</h2>
          <p className="text-xs text-text-muted mt-0.5">
            {PERIODS[period]}: <span className="text-text-primary font-medium">{formatINR(periodTotal)}</span>
          </p>
        </div>
        <label className="sr-only" htmlFor="timeline-period">Period</label>
        <select
          id="timeline-period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="bg-surface border border-border text-xs text-text-primary rounded-md px-2 py-1 outline-none focus:border-accent min-h-[36px] shrink-0"
        >
          {Object.entries(PERIODS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="w-full relative h-[220px] sm:h-[280px]">
        {!hasData && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-text-muted text-center px-6 pointer-events-none z-10">
            No receipts in this period yet.
          </p>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7fff6e" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#7fff6e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis
              dataKey="label"
              stroke="#6b6b80"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={8}
            />
            <YAxis
              stroke="#6b6b80"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={52}
              allowDecimals={false}
              tickFormatter={formatINRCompact}
            />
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
            {data.map((entry) => (
              entry.behavior_spike && (
                <ReferenceDot
                  key={`dot-${entry.key}`}
                  x={entry.label}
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
