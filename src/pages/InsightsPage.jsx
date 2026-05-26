import { BehaviorInsightsCard } from "../components/BehaviorInsightsCard";
import { AINarrative } from "../components/AINarrative";
import { CategoryBreakdownCard } from "../components/CategoryBreakdownCard";

export function InsightsPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-7 space-y-6">
        <AINarrative />
        <BehaviorInsightsCard />
      </div>
      <div className="lg:col-span-5 space-y-6">
        <CategoryBreakdownCard />
      </div>
    </div>
  );
}
