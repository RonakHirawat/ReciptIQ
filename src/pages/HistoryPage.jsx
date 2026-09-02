import { ReceiptHistory } from "../components/ReceiptHistory";
import { LatestItemsCard } from "../components/LatestItemsCard";

export function HistoryPage() {
  return (
    <div className="max-w-6xl mx-auto min-h-[500px] h-auto lg:h-[80vh] animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
        <div className="lg:col-span-7 min-h-[380px] lg:h-full">
          <ReceiptHistory />
        </div>
        <div className="lg:col-span-5 min-h-[380px] lg:h-full">
          <LatestItemsCard />
        </div>
      </div>
    </div>
  );
}
