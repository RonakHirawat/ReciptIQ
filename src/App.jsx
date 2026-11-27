import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Header } from "./components/Header";
import { UserProvider } from "./context/UserContext";
import { OnboardingModal } from "./components/OnboardingModal";

// Route-level code splitting: charts (Recharts) and heavier pages load only when visited.
const DashboardPage = lazy(() => import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const UploadPage = lazy(() => import("./pages/UploadPage").then((m) => ({ default: m.UploadPage })));
const InsightsPage = lazy(() => import("./pages/InsightsPage").then((m) => ({ default: m.InsightsPage })));
const AICoachPage = lazy(() => import("./pages/AICoachPage").then((m) => ({ default: m.AICoachPage })));
const HistoryPage = lazy(() => import("./pages/HistoryPage").then((m) => ({ default: m.HistoryPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })));

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
      <span className="w-6 h-6 border-2 border-border border-t-accent rounded-full animate-spin" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="glass-card max-w-md mx-auto p-8 text-center page-enter">
      <h1 className="text-2xl mb-2">Page not found</h1>
      <p className="text-sm text-text-muted mb-6">That page doesn't exist.</p>
      <Link to="/" className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-accent text-[#000] font-syne font-bold min-h-[44px]">
        Go to dashboard
      </Link>
    </div>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen min-h-dvh bg-background text-text-primary selection:bg-accent/30 font-mono pb-12 relative overflow-x-clip">
      {/* Decorative ambient background glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-info/5 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />

      <OnboardingModal />
      <Header />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 mt-4 sm:mt-6 md:mt-8 relative z-10">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/coach" element={<AICoachPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <Router>
        <AppContent />
      </Router>
    </UserProvider>
  );
}

export default App;
