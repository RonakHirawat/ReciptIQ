import { HealthScoreCard } from "../components/HealthScoreCard";
import { SpendingTimelineCard } from "../components/SpendingTimelineCard";
import { GamificationLayer } from "../components/GamificationLayer";

export function DashboardPage() {
  return (
    <div className="space-y-6 page-enter">
      <GamificationLayer />
      <HealthScoreCard />
      <SpendingTimelineCard />
    </div>
  );
}
