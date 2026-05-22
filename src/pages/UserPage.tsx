import { useState, useEffect, useMemo } from "react";
import { FaSearch } from "react-icons/fa";
import { FiMoreVertical, FiDownload, FiRefreshCw } from "react-icons/fi";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import instance from "../axiosConfig";
import type { DateRange } from "react-day-picker";
import { toast } from "react-toastify";

import Loader from "../components/Loader";

export default function UsersPage() {
  interface Generation {
    title: string;
    credits: number;
  }

  interface User {
    _id: string;
    name: string;
    fullName: string;
    email: string;
    phone?: string;
    subscription?: string;
    subscriptionPlan?: string;
    subscriptionStatus?: string;
    credits?: number;
    totalSpending?: number;
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
    accountStatus: "ACTIVE" | "SUSPENDED";
    lastActive?: string;
    lastLoginAt?: string;
    createdAt: string;
    generations?: Generation[];
  }

  interface StatCardProps {
    title: string;
    value: number;
  }

  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newUsers: 0,
    suspendedUsers: 0,
  });
  const [actionOpenId, setActionOpenId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [planFilter, setPlanFilter] = useState("All Plans");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageGroup, setPageGroup] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const [showCalendar, setShowCalendar] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [plans, setPlans] = useState<string[]>([]);

  const usersPerPage = 6;
  const pagesPerGroup = 3;

  const toggleAccountStatus = async () => {
    try {
      if (!selectedUser?._id) return;

      const newStatus =
        selectedUser.accountStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

      const toastId = toast.loading("Updating account status...");

      await instance.patch(
        `/api/admin/users/admin/users/${selectedUser._id}/status`,
        {
          status: newStatus,
        },
      );

      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              accountStatus: newStatus,
            }
          : null,
      );

      await fetchUsers();

      toast.update(toastId, {
        render: `Account ${newStatus === "ACTIVE" ? "Activated" : "Suspended"} successfully ✅`,
        type: "success",
        isLoading: false,
        autoClose: 1000,
      });
    } catch (err) {
      toast.error("Failed to update account ❌");
    }
  };

  const fetchUserDetails = async (id: string) => {
    try {
      setDetailLoading(true);
      setShowModal(true);

      const res = await instance.get(`/api/admin/users/users/${id}`);

      setSelectedUser(res.data.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load user details ❌");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 800);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchUsers = async (isManual = false) => {
    try {
      if (isManual) {
        setRefreshing(true);
      }

      const res = await instance.get("/api/admin/users/users/dashboard", {
        params: {
          page: currentPage,
          limit: usersPerPage,
          status: statusFilter !== "All Status" ? statusFilter : undefined,
          plan: planFilter !== "All Plans" ? planFilter : undefined,
          search: debouncedSearch || undefined,
          from: dateRange?.from?.toISOString().split("T")[0],
          to: dateRange?.to?.toISOString().split("T")[0],
        },
      });

      setUsers(res.data.users);
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load users ❌");
    } finally {
      if (isManual) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchUsers(false);
    fetchPlans();
  }, [currentPage, statusFilter, planFilter, debouncedSearch, dateRange]);

  const totalPages = useMemo(() => {
    return Math.ceil(stats.totalUsers / usersPerPage);
  }, [stats.totalUsers]);

  const maxGroup = Math.floor((totalPages - 1) / pagesPerGroup);

  const handleExport = async () => {
    try {
      setExporting(true);

      const toastId = toast.loading("Preparing export...");

      const response = await instance.get("/api/admin/users/users/export", {
        params: {
          status: statusFilter !== "All Status" ? statusFilter : undefined,
          plan: planFilter !== "All Plans" ? planFilter : undefined,
          search: debouncedSearch || undefined,
        },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `users_${new Date().toISOString().split("T")[0]}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.update(toastId, {
        render: "Export completed successfully 🎉",
        type: "success",
        isLoading: false,
        autoClose: 1000,
      });
    } catch (error) {
      toast.error("Export failed ❌");
    } finally {
      setExporting(false);
    }
  };
  const fetchPlans = async () => {
    try {
      const res = await instance.get("/api/admin/plans/all-plan-names");
      console.log(res.data.plans);
      if (res.data.success) {
        const planNames = res.data.plans.map((p: any) => p.name);
        setPlans(planNames);
      }
    } catch (error) {
      console.error("Failed to fetch plans");
    }
  };
  const StatCard = ({ title, value }: StatCardProps) => (
    <div className="bg-[#131313] border border-[#1F1F1F] rounded-xl p-5">
      <p className="text-gray-400 text-sm">{title}</p>
      <h2 className="text-2xl font-semibold mt-2">{value}</h2>
    </div>
  );

  return (
    <>
      <Loader loading={loading && currentPage === 1} fullScreen />
      {(!loading || currentPage !== 1) && (
        <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto  ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* DATE + REFRESH */}
            <div className="flex gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 py-2 text-sm"
                >
                  {dateRange?.from
                    ? `${dateRange.from.toLocaleDateString()} - ${dateRange?.to?.toLocaleDateString()}`
                    : "Select date range"}
                </button>

                {showCalendar && (
                  <div className="absolute z-50 mt-2 bg-[#131313] border border-[#1F1F1F] rounded-xl p-3">
                    <DayPicker
                      mode="range"
                      numberOfMonths={2}
                      classNames={{
                        months: "flex gap-10", // ✅ horizontal layout
                      }}
                      selected={dateRange}
                      onSelect={(range) => {
                        setDateRange(range);
                        setCurrentPage(1);
                        setPageGroup(0);
                      }}
                      disabled={{
                        after: new Date(Date.now() - 86400000),
                      }}
                    />
                  </div>
                )}
              </div>

              <button
                onClick={() => fetchUsers(true)} // manual call
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1F1F1F] cursor-pointer"
              >
                <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
            {/* STATS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Users" value={stats.totalUsers} />
              <StatCard title="Active Users" value={stats.activeUsers} />
              <StatCard title="New Users" value={stats.newUsers} />
              <StatCard title="Suspended" value={stats.suspendedUsers} />
            </div>
            {/* ================= USER DETAIL MODAL ================= */}

            {/* SEARCH + FILTER */}
            <div className="flex justify-between bg-[#131313] border border-[#1F1F1F] rounded-xl p-4">
              <div className="relative w-1/2">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email or user ID..."
                  className="w-full h-10.5 bg-transparent border border-[#1F1F1F] rounded-lg pl-10 text-sm outline-none"
                />
              </div>

              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                    setPageGroup(0);
                  }}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                >
                  <option>All Status</option>
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Suspended</option>
                </select>

                <select
                  value={planFilter}
                  onChange={(e) => {
                    setPlanFilter(e.target.value);
                    setCurrentPage(1);
                    setPageGroup(0);
                  }}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                >
                  <option value="All Plans">All Plans</option>

                  {plans.map((plan) => (
                    <option key={plan} value={plan}>
                      {plan}
                    </option>
                  ))}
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

            {/* TABLE + PAGINATION */}
            <div className="bg-[#131313] border border-[#1F1F1F] rounded-xl min-h-130 flex flex-col justify-between">
              {loading || refreshing ? (
                <div className="flex justify-center items-center py-10">
                  <Loader loading={true} size={40} />
                </div>
              ) : (
                <>
                  <table className="w-full text-sm">
                    <thead className="bg-[#131310]">
                      <tr>
                        <th className="p-4 text-left">User</th>
                        <th className="p-4 text-left">Subscription</th>
                        <th className="p-4 text-left">Status</th>
                        <th className="p-4 text-left">Last Active</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u, i) => (
                        <tr key={i} className="border-b border-[#1F1F1F]">
                          <td className="p-4">
                            <p>{u.name}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </td>
                          <td className="p-4">{u.subscription}</td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${
                                u.status === "ACTIVE"
                                  ? " text-emerald-400"
                                  : u.status === "INACTIVE"
                                    ? " text-yellow-400"
                                    : " text-red-400"
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="p-4 text-gray-500">
                            {u.lastActive
                              ? new Date(u.lastActive).toLocaleString()
                              : "Never"}
                          </td>
                          <td className="p-4 relative">
                            <button
                              onClick={() =>
                                setActionOpenId(
                                  actionOpenId === u._id ? null : u._id,
                                )
                              }
                            >
                              <FiMoreVertical />
                            </button>

                            {actionOpenId === u._id && (
                              <div className="absolute right-0 w-32 bg-[#1b1b1b] border border-[#2a2a2a] rounded-lg z-50">
                                <button
                                  onClick={() => {
                                    fetchUserDetails(u._id);
                                    setActionOpenId(null);
                                  }}
                                  className="block w-full text-left hover:bg-[#262626]"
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

                  {/* PAGINATION */}
                  <div className="flex items-center justify-end">
                    <div className="flex items-center justify-end gap-1 p-6">
                      {/* Previous Group */}
                      <button
                        disabled={pageGroup === 0}
                        onClick={() => {
                          if (pageGroup > 0) {
                            const newGroup = pageGroup - 1;
                            setPageGroup(newGroup);
                            setCurrentPage(newGroup * pagesPerGroup + 3);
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
                                : "bg-[#131313] "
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
                </>
              )}
            </div>
          </div>
          {showModal && (
            <div
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
              onClick={() => setShowModal(false)}
            >
              <div
                className="bg-[#131313] w-212.5 max-h-[90vh] overflow-y-auto rounded-2xl border border-[#1F1F1F] p-6 relative"
                onClick={(e) => e.stopPropagation()}
              >
                {/* CLOSE */}
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute right-4 top-4 text-gray-400"
                >
                  ✕
                </button>

                {detailLoading ? (
                  <div className="flex justify-center items-center py-10">
                    <Loader loading={true} size={40} />
                  </div>
                ) : (
                  selectedUser && (
                    <>
                      {/* HEADER */}
                      <h2 className="text-xl font-semibold mb-6">
                        {selectedUser.fullName}
                        {selectedUser._id && (
                          <span className="text-sm text-gray-500 ml-2">
                            (ID: {selectedUser._id})
                          </span>
                        )}
                      </h2>
                      {/* GRID */}
                      <div className="grid grid-cols-2 gap-8">
                        {/* LEFT */}
                        <div>
                          <h3 className="text-gray-400 mb-3">
                            Account Information
                          </h3>
                          <div className="space-y-2 text-sm">
                            <p>Email: {selectedUser.email}</p>
                            <p>Phone: {selectedUser.phone}</p>
                            <p>
                              Registered:{" "}
                              {new Date(
                                selectedUser.createdAt,
                              ).toLocaleDateString()}
                            </p>
                            <p>
                              Last Login:{" "}
                              {selectedUser.lastLoginAt
                                ? new Date(
                                    selectedUser.lastLoginAt,
                                  ).toLocaleString()
                                : "Never"}
                            </p>
                          </div>
                        </div>

                        {/* RIGHT */}
                        <div>
                          <h3 className="text-gray-400 mb-3">Subscription</h3>
                          <div className="space-y-2 text-sm">
                            <p>
                              Plan: {selectedUser.subscriptionPlan ?? "Free"}
                            </p>
                            <p>Credits: {selectedUser.credits}</p>
                            <p>Total Spending: ₹{selectedUser.totalSpending}</p>
                            <p>Status: {selectedUser.subscriptionStatus}</p>
                          </div>
                        </div>
                      </div>
                      {/* HISTORY */}
                      <div className="mt-8">
                        <h3 className="text-gray-400 mb-3">
                          Generation History
                        </h3>

                        {selectedUser.generations?.map(
                          (g: Generation, i: number) => (
                            <div
                              key={i}
                              className="flex justify-between border-b border-[#1F1F1F] py-2 text-sm"
                            >
                              <span>{g.title}</span>
                              <span>{g.credits} credits</span>
                            </div>
                          ),
                        )}
                      </div>
                      {/* BUTTON */}

                      <div className="flex justify-end">
                        <button
                          onClick={toggleAccountStatus}
                          className={`mt-8 cursor-pointer px-6 py-2 rounded-lg text-sm transition ${
                            selectedUser.accountStatus === "ACTIVE"
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          {selectedUser.accountStatus === "ACTIVE"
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
}
