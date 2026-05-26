import { HealthScoreCard } from "../components/HealthScoreCard";
import { SpendingTimelineCard } from "../components/SpendingTimelineCard";
import { GamificationLayer } from "../components/GamificationLayer";

export function DashboardPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <GamificationLayer />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12 space-y-6">
          <HealthScoreCard />
          <SpendingTimelineCard />
        </div>
      </div>
    </div>
  );
}
