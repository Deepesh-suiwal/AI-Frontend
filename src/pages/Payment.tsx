import React, { useCallback, useEffect, useState } from "react";
import { FiDownload, FiMoreVertical } from "react-icons/fi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import instance from "../axiosConfig";
import {
  FaCheckCircle,
  FaClock,
  FaSearch,
  FaTimesCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";
import Loader from "../components/Loader";

type PaymentStatus = "Success" | "Pending" | "Failed";

interface Transaction {
  id: string;
  transactionId: string;
  user: {
    name: string;
    email: string;
    status: string;
    userId: string;
  };
  amount: string;
  method: string;
  type: string;
  status: PaymentStatus;
  date: string;
}
interface DashboardStats {
  todayRevenue: number;
  mtdRevenue: number;
  pendingAmount: number;
  failedAmount: number;
}

interface RevenueTrendItem {
  date: string;
  revenue: number;
}

interface PaymentMethodItem {
  _id: string;
  count: number;
}

interface RevenueChartData {
  day: string;
  revenue: number;
}

interface PaymentChartData {
  method: string;
  value: number;
}

interface TransactionDetails {
  paymentId: string;
  date: string;
  credits: number;
  type: string;
  user: {
    name: string;
    email: string;
    status: "ACTIVE" | "SUSPENDED";
    userId: string;
  };
  payment: {
    method: string;
    amount: number;
    status: string;
  };
}

const Payment: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueChartData[]>([]);
  const [paymentData, setPaymentData] = useState<PaymentChartData[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageGroup, setPageGroup] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [methodFilter, setMethodFilter] = useState("All Methods");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const [actionOpenId, setActionOpenId] = useState<string | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<TransactionDetails | null>(
    null,
  );
  const [showModal, setShowModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const pagesPerGroup = 3;
  const maxGroup = Math.floor((totalPages - 1) / pagesPerGroup);

  const handleExport = async () => {
    const toastId = toast.loading("Preparing export...");
    try {
      setExporting(true);
      const response = await instance.get(
        "/api/admin/payments/transactions/export",
        {
          params: {
            status:
              statusFilter !== "All Status"
                ? statusFilter.toUpperCase()
                : undefined,
            method:
              methodFilter !== "All Methods"
                ? methodFilter.toLowerCase()
                : undefined,
            search: debouncedSearch || undefined,
          },
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `payments_${new Date().toISOString().split("T")[0]}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.update(toastId, {
        render: "Export completed successfully 📥",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });
    } catch (err) {
      toast.update(toastId, {
        render: "Export failed ❌",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadInvoice = (paymentId: string) => {
    window.open(
      `${import.meta.env.VITE_BACKEND_URL}/api/admin/payments/invoice/${paymentId}`,
      "_blank",
    );
  };

  const toggleUserStatus = async () => {
    const toastId = toast.loading("Updating user status...");
    if (!selectedTxn?.user.userId) return;

    const newStatus =
      selectedTxn.user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await instance.patch(
        `/api/admin/users/admin/users/${selectedTxn.user.userId}/status`,
        {
          status: newStatus,
        },
      );

      // update UI instantly
      setSelectedTxn((prev) =>
        prev
          ? {
              ...prev,
              user: {
                ...prev.user,
                status: newStatus,
              },
            }
          : null,
      );

      toast.update(toastId, {
        render: `User ${
          newStatus === "ACTIVE" ? "Activated" : "Suspended"
        } successfully ✅`,
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });
    } catch (err) {
      toast.update(toastId, {
        render: "Failed to update user status ❌",
        type: "error",
        isLoading: false,
        autoClose: 2000,
      });
    }
  };

  const fetchTransactionDetails = async (id: string) => {
    try {
      setDetailLoading(true);
      setShowModal(true);

      const res = await instance.get(`/api/admin/payments/transaction/${id}`);
      console.log(res.data.data);
      setSelectedTxn(res.data.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load transaction details ❌");
    } finally {
      setDetailLoading(false);
    }
  };

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await instance.get("/api/admin/payments/dashboard");
      const data = res.data;

      setStats(data.stats);
      console.log(data.revenueTrend);
      /* Line chart */
      const trend = data.revenueTrend.map((t: RevenueTrendItem) => ({
        day: new Date(t.date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        revenue: t.revenue,
      }));
      setRevenueData(trend);
      // console.log(trend);

      /* Bar chart */
      const methods = data.paymentMethods.map((m: PaymentMethodItem) => ({
        method: m._id.toUpperCase(),
        value: m.count,
      }));
      setPaymentData(methods);
    } catch (err) {
      toast.error("Failed to load dashboard data ❌");
    } finally {
      setLoading(false); // 🔥 ADD THIS
    }
  };
  const fetchTransactions = useCallback(
    async (page = 1) => {
      const res = await instance.get("/api/admin/payments/transactions", {
        params: {
          page,
          limit: 6,
          status:
            statusFilter !== "All Status"
              ? statusFilter.toUpperCase()
              : undefined,
          method:
            methodFilter !== "All Methods"
              ? methodFilter.toLowerCase()
              : undefined,
          search: debouncedSearch,
        },
      });

      const rows = res.data.data.map(
        (t: {
          transactionMongoId: string;
          transactionId: string;
          userName?: string;
          userEmail?: string;
          amount: number;
          paymentMethod: string;
          planName: string;
          status: "SUCCESS" | "PENDING" | "FAILED";
          date: string;
        }) => ({
          id: t.transactionMongoId,
          transactionId: t.transactionId,
          user: {
            name: t.userName || "-",
            email: t.userEmail || "",
          },
          amount: `₹${t.amount.toLocaleString()}`,
          method: t.paymentMethod,
          type: t.planName,
          status:
            t.status === "SUCCESS"
              ? "Success"
              : t.status === "PENDING"
                ? "Pending"
                : "Failed",
          date: new Date(t.date).toLocaleString(),
        }),
      );

      setTransactions(rows);
      setTotalPages(res.data.pagination.pages);
    },
    [statusFilter, methodFilter, debouncedSearch], // dependencies
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchTransactions(currentPage);
  }, [fetchTransactions, currentPage]);
  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <>
      <Loader loading={loading} fullScreen />
      {!loading && (
        <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* ===== STATS ===== */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Today's Revenue</p>
                <h2 className="text-3xl font-semibold mt-3">
                  ₹{stats?.todayRevenue?.toLocaleString() || 0}
                </h2>
              </div>

              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">MTD Revenue</p>
                <h2 className="text-3xl font-semibold mt-3">
                  ₹{stats?.mtdRevenue?.toLocaleString() || 0}
                </h2>
              </div>

              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Pending Payments</p>
                <h2 className="text-3xl font-semibold mt-3">
                  ₹{stats?.pendingAmount?.toLocaleString() || 0}
                </h2>
              </div>

              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Failed Payments</p>
                <h2 className="text-3xl font-semibold mt-3">
                  ₹{stats?.failedAmount?.toLocaleString() || 0}
                </h2>
              </div>
            </div>

            {/* ===== CHARTS ===== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-2">
                <h3 className="text-sm font-semibold mb-8 text-white">
                  Revenue Trend (Last 7 Days)
                </h3>

                <div className="h-75">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />
                      <XAxis dataKey="day" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      <Tooltip
                        cursor={false}
                        contentStyle={{
                          backgroundColor: "#111",
                          border: "1px solid #1F1F1F",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                        itemStyle={{ color: "#fff" }}
                        labelStyle={{ color: "#aaa" }}
                      />

                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#10B981"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-2">
                <h3 className="text-sm font-semibold mb-8 text-white">
                  Payment Methods Distribution
                </h3>

                <div className="h-75">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={paymentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />
                      <XAxis dataKey="method" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      {/* <Tooltip /> */}
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111",
                          border: "1px solid #1F1F1F",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                        itemStyle={{ color: "#fff" }}
                        labelStyle={{ color: "#aaa" }}
                        cursor={false}
                      />

                      {/* ✅ Gradient define */}
                      <defs>
                        <linearGradient
                          id="barGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#F88B65" />
                          <stop offset="50%" stopColor="#D947AA" />
                          <stop offset="100%" stopColor="#6C52E9" />
                        </linearGradient>
                      </defs>

                      {/* ✅ Use gradient id */}
                      <Bar
                        dataKey="value"
                        fill="url(#barGradient)"
                        radius={[10, 10, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="flex justify-between bg-[#131313] border border-[#1F1F1F] rounded-xl p-4">
              <div className="relative w-1/2">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by name, email or Transaction ID..."
                  className="w-full h-10.5 bg-transparent border border-[#1F1F1F] rounded-lg pl-10 text-sm outline-none"
                />
              </div>

              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                >
                  <option>All Status</option>
                  <option>Success</option>
                  <option>Pending</option>
                  <option>Failed</option>
                </select>

                <select
                  value={methodFilter}
                  onChange={(e) => {
                    setMethodFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                >
                  <option>All Methods</option>
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Wallet</option>
                  <option>NetBanking</option>
                </select>
                <button
                  onClick={handleExport}
                  disabled={exporting}
                  className="px-5 rounded-lg flex items-center gap-2 text-white disabled:opacity-50"
                  style={{
                    background:
                      "linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)",
                  }}
                >
                  {exporting ? (
                    "Exporting..."
                  ) : (
                    <>
                      <FiDownload /> Export
                    </>
                  )}
                </button>
              </div>
            </div>
            {/* ===== TABLE ===== */}
            <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#151515] text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Payment Method</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date & Time</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((txn) => (
                    <tr key={txn.id} className="border-t border-[#1A1A1A]">
                      <td className="px-6 py-4">{txn.transactionId}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-white font-medium">
                            {txn.user?.name || "-"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {txn.user?.email || ""}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">{txn.amount}</td>
                      <td className="px-6 py-4">{txn.method?.toUpperCase()}</td>
                      <td className="px-6 py-4">{txn.type}</td>
                      {/* <td className="px-6 py-4">{txn.status}</td> */}
                      <td className="px-6 py-4">
                        {txn.status === "Success" && (
                          <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#DCFCE7] text-[#016630]">
                            <FaCheckCircle
                              size={14}
                              className="text-[#016630]"
                            />
                            Success
                          </span>
                        )}

                        {txn.status === "Pending" && (
                          <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#FFEDD4] text-[#9F2D00]">
                            <FaClock size={14} className="text-[#9F2D00]" />
                            Pending
                          </span>
                        )}

                        {txn.status === "Failed" && (
                          <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#FFE2E2] text-[#9F2D00]">
                            <FaTimesCircle
                              size={14}
                              className="text-[#9F2D00]"
                            />
                            Failed
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">{txn.date}</td>

                      <td className="px-6 py-4 text-center relative">
                        <button
                          onClick={() =>
                            setActionOpenId(
                              actionOpenId === txn.id ? null : txn.id,
                            )
                          }
                        >
                          <FiMoreVertical />
                        </button>

                        {actionOpenId === txn.id && (
                          <div className="absolute right-0 mt-2 w-28 bg-[#1b1b1b] border border-[#2a2a2a] rounded-lg z-50">
                            <button
                              onClick={() => {
                                fetchTransactionDetails(txn.id);
                                setActionOpenId(null);
                              }}
                              className="block w-full text-left px-3 py-2 hover:bg-[#262626]"
                            >
                              Details
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* ===== PAGINATION ===== */}
              <div className="flex items-center justify-end">
                <div className="flex items-center justify-end gap-1 p-6">
                  {/* Previous Group */}
                  <button
                    disabled={pageGroup === 0}
                    onClick={() => {
                      if (pageGroup > 0) {
                        const newGroup = pageGroup - 1;
                        setPageGroup(newGroup);
                        setCurrentPage(
                          newGroup * pagesPerGroup + pagesPerGroup,
                        );
                      }
                    }}
                    className="px-2 py-2 border border-[#1F1F1F] bg-[#131313] disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>

                  {/* Page Numbers */}
                  {Array.from({ length: pagesPerGroup }).map((_, i) => {
                    const pageNumber = pageGroup * pagesPerGroup + i + 1;

                    if (pageNumber > totalPages) return null;

                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`px-3 py-1 cursor-pointer rounded ${
                          currentPage === pageNumber
                            ? "bg-linear-to-r from-pink-500 to-purple-600"
                            : "bg-[#131313]"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  {/* Next Group */}
                  <button
                    disabled={pageGroup >= maxGroup}
                    onClick={() => {
                      if (pageGroup < maxGroup) {
                        const newGroup = pageGroup + 1;
                        setPageGroup(newGroup);
                        setCurrentPage(newGroup * pagesPerGroup + 1);
                      }
                    }}
                    className="px-4 py-2 border border-[#1F1F1F] bg-[#131313] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
          {showModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0F0F0F] border border-[#1F1F1F] w-175 max-w-[95%] rounded-2xl p-8 relative"
              >
                {/* HEADER */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      Transaction Details
                    </h2>

                    {/* Razorpay payment id */}
                    <p className="text-gray-500 text-sm mt-1">
                      {selectedTxn?.paymentId}
                    </p>
                  </div>

                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="border-t border-[#1F1F1F] mb-6"></div>

                {detailLoading ? (
                  <div className="flex justify-center items-center py-6">
                    <Loader loading={true} size={40} />
                  </div>
                ) : (
                  selectedTxn && (
                    <>
                      {/* CONTENT */}
                      <div className="grid grid-cols-2 gap-8 text-sm">
                        {/* USER INFO */}
                        <div>
                          <h3 className="text-gray-400 mb-4 font-medium">
                            User Information
                          </h3>

                          <div className="space-y-2 text-gray-300">
                            <p>Name: {selectedTxn.user?.name}</p>
                            <p>Email: {selectedTxn.user?.email}</p>
                          </div>
                        </div>

                        {/* PAYMENT INFO */}
                        <div>
                          <h3 className="text-gray-400 mb-4 font-medium">
                            Transaction Information
                          </h3>

                          <div className="space-y-2 text-gray-300">
                            <p>Payment Method: {selectedTxn.payment?.method}</p>
                            <p>Amount: ₹{selectedTxn.payment?.amount}</p>
                            <p>Status: {selectedTxn.payment?.status}</p>
                            <p>Credits: {selectedTxn.credits}</p>
                            <p>Type: {selectedTxn.type}</p>
                            <p>
                              Date:{" "}
                              {new Date(selectedTxn.date).toLocaleString(
                                "en-IN",
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* FOOTER */}
                      <div className="border-t border-[#1F1F1F] my-8"></div>

                      <div className="flex justify-end gap-4">
                        <button className="px-6 py-3 rounded-xl bg-blue-500 text-white hover:opacity-90">
                          Process Refund
                        </button>

                        <button
                          className="px-6 py-3 rounded-xl bg-linear-to-r from-purple-500 to-pink-600 text-white hover:opacity-90"
                          onClick={() =>
                            handleDownloadInvoice(selectedTxn.paymentId)
                          }
                        >
                          Download Invoice
                        </button>
                        <button
                          onClick={toggleUserStatus}
                          className={`px-6 py-3 rounded-xl text-white transition ${
                            selectedTxn.user?.status === "ACTIVE"
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          {selectedTxn.user?.status === "ACTIVE"
                            ? "Suspend Account"
                            : "Activate Account"}
                        </button>
                      </div>
                    </>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Payment;
