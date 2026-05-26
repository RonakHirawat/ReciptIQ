import { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext();

export function UserProvider({ children }) {
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem("receiptiq_user_profile");
    return saved ? JSON.parse(saved) : null;
  });

  const [receipts, setReceipts] = useState([]);
  const [financialHealth, setFinancialHealth] = useState(null);

  useEffect(() => {
    const fetchReceipts = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/receipts");
        const data = await res.json();
        setReceipts(data.receipts || []);
        setFinancialHealth(data.financial_health || null);
        console.log("RECEIPTS:", data.receipts);
      } catch (error) {
        console.error("Failed to fetch receipts:", error);
      }
    };
    
    fetchReceipts();
  }, []);

  const addReceipt = (receipt) => {
    setReceipts(prev => [receipt, ...prev]);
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
    <UserContext.Provider value={{ userProfile, saveProfile, clearProfile, receipts, addReceipt, financialHealth }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
