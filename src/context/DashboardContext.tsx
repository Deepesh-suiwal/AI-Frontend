import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import instance from "../axiosConfig";

interface StatItem {
  value: number;
  growth: number;
}

interface DashboardData {
  totalUsers: StatItem;
  revenue: StatItem;
  creditUsed: StatItem;
  thirdPartyCredits: StatItem;
}

interface Transaction {
  id: string;
  userName: string;
  type: string;
  amount: string;
  credits: string;
  status: "Completed" | "Pending" | "Failed" | "Refunded";
  date: string;
}

interface DashboardContextType {
  stats: DashboardData | null;
  transactions: Transaction[];
  loading: boolean;
  refreshing: boolean;
  refreshDashboard: () => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAllData = async (manual = false) => {
    try {
      if (manual) setRefreshing(true);
      else setLoading(true);

      const [statsRes, txnRes] = await Promise.all([
        instance.get("/api/admin/dashboard/get-stats"),
        instance.get("/api/admin/dashboard/get-recent-transactions"),
      ]);

      setStats(statsRes.data.data);

      setTransactions(txnRes.data.data);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData(false);
  }, []);

  return (
    <DashboardContext.Provider
      value={{
        stats,
        transactions,
        loading,
        refreshing,
        refreshDashboard: () => fetchAllData(true),
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used inside DashboardProvider");
  }
  return context;
};
