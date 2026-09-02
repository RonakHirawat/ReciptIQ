import { AICoachChat } from "../components/AICoachChat";

export function AICoachPage() {
  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-120px)] min-h-[480px] md:h-[80vh] animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <AICoachChat />
    </div>
  );
}
