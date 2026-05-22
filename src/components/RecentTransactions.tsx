import { useDashboard } from "../context/DashboardContext";
import { useNavigate } from "react-router-dom";
export default function RecentTransactions() {
  const { transactions, loading } = useDashboard();
  const navigate = useNavigate();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-500/20 text-green-400";
      case "FAILED":
        return "bg-red-500/20 text-red-400";
      case "PENDING":
        return "bg-yellow-500/20 text-yellow-400";
         case "REFUNDED":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-linear-to-b from-[#131313] to-[#0f0f14] p-6 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Recent Transactions</h2>
        <button
          className="text-sm text-white hover:text-purple-500"
          onClick={() => navigate("admin/payments")}
        >
          View All
        </button>
      </div>

      {loading ? (
        <div className="text-gray-400 text-sm">Loading Transactions...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-[#1f1f2b]">
                <th className="text-left py-4 px-4 w-[17%]">User</th>
                <th className="text-left py-4 px-4 w-[17%]">Type</th>
                <th className="text-left py-4 px-4 w-[17%]">Amount</th>
                <th className="text-left py-4 px-4 w-[17%]">Credits</th>
                <th className="text-left py-4 px-4 w-[17%]">Status</th>
                <th className="text-left py-4 px-4 w-[17%]">Date</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-gray-800 hover:bg-[#1a1a25] transition"
                  >
                    {/* USER */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-linear-to-r from-pink-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                          {t.userName?.charAt(0) || "U"}
                        </div>
                        <span>{t.userName || "Unknown User"}</span>
                      </div>
                    </td>

                    {/* TYPE */}
                    <td className="px-4">{t.type || "N/A"}</td>

                    {/* AMOUNT */}
                    <td className="px-4 font-medium">
                      ₹{Number(t.amount || 0).toLocaleString("en-IN")}
                    </td>

                    {/* CREDITS */}
                    <td className="px-4 font-medium">{t.credits || 0}</td>

                    {/* STATUS */}
                    <td className="px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                          t.status,
                        )}`}
                      >
                        {t.status}
                      </span>
                    </td>

                    {/* DATE */}
                    <td className="px-4 text-gray-400">
                      {t.date ? formatDate(t.date) : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
