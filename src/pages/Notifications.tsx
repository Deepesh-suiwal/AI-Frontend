import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { FaCheckCircle, FaTimesCircle, FaClock, FaPlus } from "react-icons/fa";
import instance from "../axiosConfig";
import { toast } from "react-toastify";
import Loader from "../components/Loader";

type Status = "sent" | "scheduled" | "failed";
type notificationType = "general" | "promotional" | "transactional" | "alert";

interface NotificationItem {
  title: string;
  desc: string;
  type: string;
  user: string;
  notificationType: notificationType;
  status: Status;
  date: string;
}
interface NotificationApiItem {
  title: string;
  message: string;
  type: string;
  audience: string;
  notificationType?: notificationType;
  status: Status;
  date: string;
}

const Notifications: React.FC = () => {
  const [openModal, setOpenModal] = useState(false);
  const [sendTime, setSendTime] = useState("Send Now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const [pageGroup, setPageGroup] = useState(0);

  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const [stats, setStats] = useState({
    totalSent: 0,
    scheduled: 0,
    avgOpenRate: 0,
    avgClickRate: 0,
  });
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "all",
    audience: "all",
    notificationType: "general",
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const itemsPerPage = 6;
  const pagesPerGroup = 3;
  /* PAGINATION */
  const totalPages = React.useMemo(
    () => Math.ceil(totalNotifications / itemsPerPage),
    [totalNotifications],
  );

  const maxGroup = Math.floor((totalPages - 1) / pagesPerGroup);

  const priorityColor = (priority: notificationType) => {
    switch (priority) {
      case "general":
        return "bg-blue-500";
      case "promotional":
        return "bg-green-600";
      case "transactional":
        return "bg-purple-600";
      case "alert":
        return "bg-red-600";
      default:
        return "bg-gray-600";
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
      setPageGroup(0);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPageGroup(0);
    setCurrentPage(1);
  }, [typeFilter, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchNotifications();
  }, [currentPage, typeFilter, statusFilter, debouncedSearch]);

  const fetchNotifications = async (): Promise<void> => {
    try {
      setLoading(true);
      const res = await instance.get(
        "/api/admin/notifications/get-notifications",
        {
          params: {
            page: currentPage,
            limit: itemsPerPage,
            type: typeFilter || undefined,
            status: statusFilter || undefined,
            search: debouncedSearch || undefined,
          },
        },
      );

      const result = res.data;

      const formatted: NotificationItem[] = result.data.map(
        (item: NotificationApiItem) => ({
          title: item.title,
          desc: item.message,
          type: item.type,
          user: item.audience,
          notificationType: item.notificationType || "general",
          status:
            item.status === "sent"
              ? "sent"
              : item.status === "scheduled"
                ? "scheduled"
                : "failed",
          date: new Date(item.date)
            .toISOString()
            .replace("T", " ")
            .substring(0, 16),
        }),
      );

      setNotifications(formatted); // ✅ formatted data
      setTotalNotifications(result.total);

      setStats({
        totalSent: result.stats?.totalSent || 0,
        scheduled: result.stats?.scheduled || 0,
        avgOpenRate: result.stats?.avgOpenRate || 0,
        avgClickRate: result.stats?.avgClickRate || 0,
      });
    } catch (error: unknown) {
      console.error(error);
      setNotifications([]);
      toast.error("Failed to load notifications ❌");
    } finally {
      setLoading(false); // 🔥 add this
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.message) {
      toast.error("Title and Message are required ⚠️");
      return;
    }
    if (sendTime === "Schedule For Later" && !scheduleDate) {
      toast.error("Please select schedule date & time ⏰");
      return;
    }

    const toastId = toast.loading("Sending notification...");

    try {
      await instance.post("/api/admin/notifications/create", {
        title: formData.title,
        message: formData.message,
        channel: formData.type,
        audience: formData.audience,
        sendTime: sendTime === "Send Now" ? "now" : "later",
        scheduleDate,
        notificationType: formData.notificationType,
      });

      toast.update(toastId, {
        render:
          sendTime === "Send Now"
            ? "Notification sent successfully 🚀"
            : "Notification scheduled successfully 📅",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });
      fetchNotifications();
      setFormData({
        title: "",
        message: "",
        type: "all",
        audience: "all",
        notificationType: "general",
      });
      setScheduleDate("");
      setSendTime("Send Now");

      setOpenModal(false);
    } catch (error) {
      console.error("Error creating notification:", error);

      toast.update(toastId, {
        render: "Failed to create notification ❌",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  return (
    <>
      <Loader loading={loading} fullScreen />
      {!loading && (
        <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            <div className="flex justify-end items-center mb-10">
              <button
                className="relative inline-flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-medium text-white bg-black transition cursor-pointer "
                onClick={() => setOpenModal(true)}
                style={{
                  background:
                    "linear-gradient(black, black) padding-box, linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9) border-box",
                  border: "2px solid transparent",
                }}
              >
                <FaPlus size={18} />
                Create Notification
              </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                { label: "Total Sent", value: stats.totalSent },
                { label: "Scheduled", value: stats.scheduled },
                { label: "Avg Open Rate", value: `${stats.avgOpenRate}%` },
              ].map((item, index) => (
                <div
                  key={index}
                  className="bg-[#131313] border border-[#1C1C24] rounded-2xl p-6"
                >
                  <p className="text-gray-400 text-sm">{item.label}</p>
                  <h2 className="text-2xl font-semibold mt-3">{item.value}</h2>
                </div>
              ))}
            </div>

            {/* Search + Filters */}
            <div className="flex justify-between items-center bg-[#131313] border border-[#1F1F1F] rounded-xl p-4 mb-8">
              {/* Search */}
              <div className="relative w-210">
                <FaSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Search by name, email, or type..."
                  className="w-full h-10.5 bg-transparent border border-[#1F1F1F] rounded-lg pl-10 text-sm outline-none text-white"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              {/* Filters + Export */}
              <div className="flex items-center gap-3">
                {/* Status Filter */}
                <div className="flex items-center gap-3">
                  {/* Status Filter */}

                  {/* Type Filter */}
                  <select
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setCurrentPage(1);
                      setPageGroup(0);
                    }}
                    className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                  >
                    <option value="">All Channel</option>
                    <option value="email">Email Only</option>
                    <option value="push">Push Notification</option>
                    <option value="inapp">In-App Only</option>
                  </select>
                </div>

                {/* Type Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                    setPageGroup(0);
                  }}
                  className="bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 h-10.5"
                >
                  <option value="">All Status</option>
                  <option value="sent">Sent</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            {/* TABLE */}
            <div className="bg-[#131313] border border-[#1F1F1F] rounded-2xl shadow-lg flex flex-col min-h-150">
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#161616] text-gray-400">
                    <tr>
                      <th className="px-6 py-4 text-left font-medium">
                        Notification
                      </th>
                      <th className="px-6 py-4 text-left font-medium">
                        Channel
                      </th>
                      <th className="px-6 py-4 text-left font-medium">User</th>
                      <th className="px-6 py-4 text-left font-medium">
                        Notification Type
                      </th>
                      <th className="px-6 py-4 text-left font-medium">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left font-medium">Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {notifications.map((item, index) => (
                      <tr
                        key={index}
                        className="border-t border-[#1F1F1F] hover:bg-[#1A1A1A] transition duration-200"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-white">{item.title}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {item.desc}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-gray-300">{item.type}</td>
                        <td className="px-6 py-4 text-gray-300">{item.user}</td>

                        <td className="px-6 py-4 ">
                          <span
                            className={`px-3 py-1 text-xs w-24 inline-flex items-center justify-center rounded-full ${priorityColor(item.notificationType)}`}
                          >
                            {item.notificationType}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {item.status === "sent" && (
                            <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#DCFCE7] text-[#016630]">
                              <FaCheckCircle
                                size={14}
                                className="text-[#016630]"
                              />
                              Sent
                            </span>
                          )}

                          {item.status === "scheduled" && (
                            <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#FFEDD4] text-[#9F2D00]">
                              <FaClock size={14} className="text-[#9F2D00]" />
                              Scheduled
                            </span>
                          )}

                          {item.status === "failed" && (
                            <span className=" w-24 inline-flex items-center gap-2 px-1 py-1.5 text-xs font-medium rounded-full bg-[#FFE2E2] text-[#9F2D00]">
                              <FaTimesCircle
                                size={14}
                                className="text-[#9F2D00]"
                              />
                              Failed
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-gray-400">
                          <p>{item.date.split(" ")[0]}</p>
                          <p className="text-xs text-gray-500">
                            {item.date.split(" ")[1]}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              <div className="mt-auto flex justify-between items-center px-6 py-4 border-t border-[#1F1F1F] bg-[#121212]">
                <p className="text-xs text-gray-500">
                  Showing {(currentPage - 1) * itemsPerPage + 1}–
                  {Math.min(currentPage * itemsPerPage, totalNotifications)} of
                  {totalNotifications}
                  users
                </p>

                <div className="flex items-center gap-2">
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
                    className="px-3 py-1 border border-[#1F1F1F] bg-[#131313] disabled:opacity-40"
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
                        className={`w-8 h-8 rounded ${
                          currentPage === pageNumber
                            ? "bg-linear-to-r from-pink-500 to-purple-600 text-white"
                            : "bg-[#1A1A1A]"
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
                    className="px-3 py-1 border border-[#1F1F1F] bg-[#131313] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
          {openModal && (
            <div className="fixed inset-0 bg-[#131313]/70 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-[#131313] w-187.5 rounded-2xl border border-[#1F1F1F] relative">
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-[#1F1F1F]">
                  <h2 className="text-lg font-semibold text-white">
                    Create Notification
                  </h2>
                  <button
                    onClick={() => setOpenModal(false)}
                    className="text-gray-400 hover:text-white text-xl"
                  >
                    ×
                  </button>
                </div>

                {/* Body */}
                <div className="px-6 py-6 space-y-6">
                  <h3 className="text-sm font-medium text-white">
                    Notification Details
                  </h3>

                  {/* Title */}
                  <div>
                    <label className="text-sm text-white  ">
                      Notification Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your notification title..."
                      className="w-full h-10.5 bg-transparent border border-[#1F1F1F] rounded-lg pl-4 text-sm outline-none text-white focus:border-purple-500"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="text-sm text-white">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Enter your notification message..."
                      className="w-full mt-2 h-25 bg-[#131313] border border-[#1F1F1F] rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-purple-500"
                    />
                  </div>

                  {/* Row 1 */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-white">
                        Notification Channels
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                        className="w-full mt-2 h-11 bg-[#1F1F1F] border border-[#1F1F1F] rounded-lg px-4 text-sm outline-none"
                      >
                        <option value="all">All Channels</option>
                        <option value="email">Email Only</option>
                        <option value="push">Push Notification</option>
                        <option value="inapp">In-App Only</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm text-white">
                        Target Audience
                      </label>
                      <select
                        value={formData.audience}
                        onChange={(e) =>
                          setFormData({ ...formData, audience: e.target.value })
                        }
                        className="w-full mt-2 h-11 bg-[#1F1F1F] border border-[#1F1F1F] rounded-lg px-4 text-sm outline-none"
                      >
                        <option value="all">All Users</option>
                        <option value="active">Active Users</option>
                        <option value="premium">Premium Subscribers</option>
                        <option value="inactive">Inactive Users</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-white">
                        Notification Type
                      </label>
                      <select
                        value={formData.notificationType}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notificationType: e.target.value,
                          })
                        }
                        className="w-full mt-2 h-11 bg-[#1F1F1F] border border-[#1F1F1F] rounded-lg px-4 text-sm outline-none"
                      >
                        <option value="general">General</option>
                        <option value="promotional">Promotional</option>
                        <option value="alert">Alert</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm text-white">Send Time</label>
                      <select
                        value={sendTime}
                        onChange={(e) => setSendTime(e.target.value)}
                        className="w-full mt-2 h-11 bg-[#1F1F1F] border border-[#1F1F1F] rounded-lg px-4 text-sm outline-none"
                      >
                        <option>Send Now</option>
                        <option>Schedule For Later</option>
                      </select>

                      {sendTime === "Schedule For Later" && (
                        <div className="mt-4">
                          <label className="text-sm text-white">
                            Select Date & Time
                          </label>
                          <input
                            type="datetime-local"
                            value={scheduleDate}
                            min={new Date().toISOString().slice(0, 16)}
                            onChange={(e) => setScheduleDate(e.target.value)}
                            className="w-full mt-2 h-11 bg-white border border-[#1F1F1F] rounded-lg px-4 text-sm outline-none text-black"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center px-6 py-4 border-t border-[#1F1F1F] bg-[#111111] rounded-b-2xl">
                  <button
                    onClick={() => setOpenModal(false)}
                    className="px-5 py-2 rounded-lg border border-[#1F1F1F] text-sm text-white hover:bg-[#1A1A1A]"
                  >
                    Cancel
                  </button>

                  <div className="flex gap-3">
                    <button className="px-5 py-2 rounded-lg border border-[#1F1F1F] text-sm text-white hover:bg-[#1A1A1A]">
                      Save as Draft
                    </button>

                    <button
                      onClick={handleSubmit}
                      className="px-6 py-2 rounded-lg text-sm text-white"
                      style={{
                        background:
                          "linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)",
                      }}
                    >
                      Send Notification
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Notifications;
