import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiUrl } from "../utils/api";

const UserContext = createContext();

// Returns the /api/receipts payload, or null if the backend can't be reached.
async function fetchReceiptsData() {
  try {
    const res = await fetch(apiUrl("/api/receipts"));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("Failed to fetch receipts:", error);
    return null;
  }
}

export function UserProvider({ children }) {
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem("receiptiq_user_profile");
    return saved ? JSON.parse(saved) : null;
  });

  const [receipts, setReceipts] = useState([]);
  const [financialHealth, setFinancialHealth] = useState(null);

  // Fetches receipts and the server-computed health score. Called on mount and
  // again after every saved receipt so the dashboard never shows stale numbers.
  const applyReceiptsData = useCallback((data) => {
    if (!data) return;
    setReceipts(data.receipts || []);
    setFinancialHealth(data.financial_health || null);
  }, []);

  const refreshReceipts = useCallback(
    () => fetchReceiptsData().then(applyReceiptsData),
    [applyReceiptsData]
  );

  useEffect(() => {
    fetchReceiptsData().then(applyReceiptsData);
  }, [applyReceiptsData]);

  const addReceipt = (receipt) => {
    // Optimistic insert, then re-sync with the server (health score, ordering).
    setReceipts(prev => [receipt, ...prev]);
    refreshReceipts();
  };

  const saveProfile = (profile) => {
    setUserProfile(profile);
    localStorage.setItem("receiptiq_user_profile", JSON.stringify(profile));
  };

  const clearProfile = () => {
    setUserProfile(null);
    localStorage.removeItem("receiptiq_user_profile");
  };

  return (
    <UserContext.Provider value={{ userProfile, saveProfile, clearProfile, receipts, addReceipt, refreshReceipts, financialHealth }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
