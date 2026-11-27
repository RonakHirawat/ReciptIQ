import { AICoachChat } from "../components/AICoachChat";

export function AICoachPage() {
  return (
    <div className="max-w-3xl mx-auto h-[calc(100dvh-7.5rem)] min-h-[440px] max-h-[900px] page-enter w-full">
      <AICoachChat />
    </div>
  );
}
