import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Header } from "./components/Header";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadPage } from "./pages/UploadPage";
import { InsightsPage } from "./pages/InsightsPage";
import { AICoachPage } from "./pages/AICoachPage";
import { HistoryPage } from "./pages/HistoryPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { UserProvider } from "./context/UserContext";
import { OnboardingModal } from "./components/OnboardingModal";

function AppContent() {
  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-accent/30 font-mono pb-12 relative">
      {/* Decorative ambient background glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-info/5 rounded-full blur-[120px] pointer-events-none" />

      <OnboardingModal />
      <Header />
      
      <main className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 mt-4 sm:mt-6 md:mt-8 relative z-10">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/coach" element={<AICoachPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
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
