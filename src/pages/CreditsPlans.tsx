import React, { useState, useEffect } from "react";
import {
  FiRefreshCcw,
  FiPlus,
  FiCalendar,
  FiChevronDown,
  FiSettings,
} from "react-icons/fi";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import instance from "../axiosConfig";
import { toast } from "react-toastify";
import Loader from "../components/Loader";

interface StatCard {
  title: string;
  value: string;
}

interface Plan {
  _id: string;
  name: string;
  description?: string;
  credits: number;
  price: number;
  perCredit: string;
  monthlyCredits: number;
  displayOrder: number;
  perCreditPrice: number;
  validityDays: number;
  activeUsers: number;
  validity: string;
  colorTheme: string;
  isPopular?: boolean;
  status?: string;
  gradient: string;
}
type CreditFormType = {
  video: {
    standard720: number | string;
    hd1080: number | string;
  };
  banner: {
    standard720: number | string;
    hd1080: number | string;
  };
  avatar: {
    standard1080: number | string;
  };
};
const CreditsPlans: React.FC = () => {
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);

  const [stats, setStats] = useState<StatCard[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData1, setFormData1] = useState<CreditFormType>({
    video: {
      standard720: "",
      hd1080: "",
    },
    banner: {
      standard720: "",
      hd1080: "",
    },
    avatar: {
      standard1080: "",
    },
  });

  const colors = [
    "#6b7280",
    "#2563eb",
    "#9333ea",
    "#16a34a",
    "#f97316",
    "#dc2626",
  ];

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    credits: "",
    validityDays: "", // ✅ Better than string validity
    displayOrder: "", // ✅ Added
    colorTheme: "#2563eb",
    isPopular: false,
    status: "ACTIVE",
  });
  const resetForm = () => {
    setShowModal(false);
    setIsEdit(false);
    setEditingId(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      credits: "",
      validityDays: "",
      displayOrder: "",
      colorTheme: "#2563eb",
      isPopular: false,
      status: "ACTIVE",
    });
  };

  const handleEdit = (plan: Plan) => {
    setIsEdit(true);
    setEditingId(plan._id);

    setFormData({
      name: plan.name,
      description: plan.description || "", // ✅ Added fallback
      price: String(plan.price),
      credits: String(plan.credits),
      validityDays: String(plan.validityDays),
      displayOrder: String(plan.displayOrder),
      colorTheme: plan.colorTheme,
      isPopular: plan.isPopular || false,
      status: plan.status || "ACTIVE",
    });

    setShowModal(true);
  };

  const handleUpdatePlan = async () => {
    if (!editingId) return;
    const toastId = toast.loading("Updating plan...");

    try {
      await instance.patch(`/api/admin/plans/update/${editingId}`, formData);
      toast.update(toastId, {
        render: "Plan updated successfully ✅",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });
      fetchDashboard();
      resetForm();
    } catch (error) {
      console.error("Update Error:", error);

      toast.update(toastId, {
        render: "Failed to update plan ❌",
        type: "error",
        isLoading: false,
        autoClose: 2000,
      });
    }
  };

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await instance.get("/api/admin/plans/dashboard-data");

      setStats(res.data?.stats || []);
      setPlans(res.data?.data || []);
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Failed to load plans dashboard ❌");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    const toastId = toast.loading("Refreshing data...");
    setRefreshing(true);
    try {
      await fetchDashboard();
      await fetchConfig();
      toast.update(toastId, {
        render: "Data refreshed successfully 🔄",
        type: "success",
        isLoading: false,
        autoClose: 1500,
      });
    } catch {
      toast.update(toastId, {
        render: "Refresh failed ❌",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await instance.get("/api/admin/credits/get-all", {
        withCredentials: true, // remove if not using cookie auth
      });

      if (res.data.success) {
        setFormData1(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch config:", error);
    }
  };

  const handleChange = (
    section: keyof CreditFormType,
    field: string,
    value: number | string,
  ) => {
    setFormData1((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };
  const handleSave = async () => {
    try {
      setLoading(true);

      await instance.put(
        "/api/admin/credits/update-config",
        {
          video: {
            standard720: Number(formData1.video.standard720),
            hd1080: Number(formData1.video.hd1080),
          },
          banner: {
            standard720: Number(formData1.banner.standard720),
            hd1080: Number(formData1.banner.hd1080),
          },
          avatar: {
            standard1080: Number(formData1.avatar.standard1080),
          },
        },
        { withCredentials: true },
      );
      toast.success("Configuration saved successfully ✅");
    } catch (error) {
      console.error("Failed to save config:", error);
      toast.error("Failed to save configuration ❌");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleCreatePlan = async () => {
    if (!formData.name || !formData.price || !formData.credits) {
      toast.error("Name, Price and Credits are required ⚠️");
      return;
    }
    const toastId = toast.loading("Creating plan...");
    try {
      const res = await instance.post("/api/admin/plans/create", formData);

      if (res.data?.plan) {
        setPlans((prev) => [res.data.plan, ...prev]);
      }
      toast.update(toastId, {
        render: "Plan created successfully 🎉",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });

      resetForm();
    } catch (err) {
      console.error("Create Plan Error:", err);

      toast.update(toastId, {
        render: "Failed to create plan ❌",
        type: "error",
        isLoading: false,
        autoClose: 2000,
      });
    }
  };

  return (
    <>
      <Loader loading={loading} fullScreen />
      {!loading && (
        <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* Top Bar */}

            <div className="flex justify-between items-center mb-6">
              <div className="flex gap-3">
                <div className="relative">
                  <button
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="flex items-center gap-3 
              bg-[#131313] border border-[#1F1F1F] 
              rounded-xl px-5 py-3 text-sm"
                  >
                    <FiCalendar className="text-white text-lg" />
                    <span className="text-white font-medium">
                      {selectedDate
                        ? selectedDate.toLocaleDateString()
                        : "Last 30 days"}
                    </span>
                    <FiChevronDown className="text-white text-lg ml-2" />
                  </button>

                  {showCalendar && (
                    <div className="absolute z-50 mt-3 bg-[#131313] border border-[#1F1F1F] rounded-xl p-3 shadow-xl">
                      <DayPicker
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          setSelectedDate(date);
                          setShowCalendar(false);
                        }}
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={() => fetchUsers()}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1F1F1F]"
                >
                  <FiRefreshCcw className={refreshing ? "animate-spin" : ""} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Stats Section */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {/* Active Tier */}
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Active Plans</p>
                <h2 className="text-3xl font-semibold mt-2">
                  {stats[0]?.value || 0}
                </h2>
              </div>

              {/* Credits Issued */}
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Credits Issued</p>
                <h2 className="text-3xl font-semibold mt-2">
                  {stats[1]?.value || 0}
                </h2>
              </div>

              {/* Operations */}
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <p className="text-gray-400 text-sm">Total Plans</p>
                <h2 className="text-3xl font-semibold mt-2">
                  {stats[2]?.value || 0}
                </h2>
              </div>
            </div>

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Subscription Plans</h2>

              <div
                className="inline-block p-[1.5px] rounded-[13px] 
             bg-linear-to-r from-orange-400 via-pink-500 to-purple-600"
              >
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-3 px-4 py-2
                rounded-xl bg-black text-white
                text-lg font-medium border border-[#1F1F1F] cursor-pointer"
                >
                  <FiPlus className="text-xl" />
                  Add New Plan
                </button>
              </div>
            </div>

            {/* Plans */}
            <div className="w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {plans.map((plan) => (
                  <div
                    key={plan._id}
                    className="
          w-full
          bg-[#0F0F0F] 
          border border-[#1F1F1F] 
          rounded-xl 
          overflow-hidden
        "
                  >
                    {/* TOP HEADER */}
                    <div
                      className="p-6 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${plan.colorTheme})`,
                      }}
                    >
                      <h3 className="text-2xl font-medium opacity-90">
                        {plan.name}
                      </h3>

                      <div className="mt-3 flex items-end gap-1">
                        <span className="text-3xl font-bold">
                          {plan.credits}
                        </span>
                        <span className="text-m opacity-80 mt-1 ml-1 font-bold">
                          Credits
                        </span>
                      </div>

                      <div className="flex justify-between mt-4 text-sm ">
                        <span className="font-bold text-xl">₹{plan.price}</span>
                        <span className="opacity-80">
                          ₹{plan.perCreditPrice}/credit
                        </span>
                      </div>
                    </div>

                    {/* BODY */}
                    <div className="p-6 text-m text-white">
                      <div className="flex justify-between py-2">
                        <span>Credits</span>
                        <span>{plan.credits}</span>
                      </div>

                      <div className="flex justify-between py-2">
                        <span>Active Users</span>
                        <span>{plan.activeUsers?.toLocaleString() || 0}</span>
                      </div>

                      <div className="flex justify-between py-2">
                        <span>Valid Till</span>
                        <span>{plan.validityDays} days from purchase</span>
                      </div>

                      <div className="border-t border-[#1F1F1F] my-4"></div>

                      <button
                        onClick={() => handleEdit(plan)}
                        className="w-full py-3 rounded-xl text-base font-medium text-white"
                        style={{
                          background:
                            "linear-gradient(90deg, #fb923c, #ec4899, #9333ea)",
                        }}
                      >
                        Edit Plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="bg-[#0F0F0F] border border-[#1F1F1F] 
                      rounded-2xl p-8  mt-[3%]"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-lg font-semibold">Credit Configuration</h2>

                <button
                  className="flex items-center gap-2 
                             px-4 py-2 text-sm 
                             border border-[#2A2A2A] 
                             rounded-lg hover:bg-[#111] transition"
                >
                  <FiSettings className="text-base" />
                  Configure
                </button>
              </div>

              {/* Video Generation */}
              <div className="mb-8">
                <h3 className="text-sm font-medium mb-4">Video Generation</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-white">
                      720×720 Standard
                    </label>
                    <input
                      type="text"
                      value={formData1.video.standard720}
                      onChange={(e) =>
                        handleChange("video", "standard720", e.target.value)
                      }
                      placeholder="10 credits"
                      className="mt-2 w-full bg-[#111] 
                           border border-[#2A2A2A] 
                           rounded-lg px-4 py-2.5 text-sm
                           focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-white">1920×1080 HD</label>
                    <input
                      type="text"
                      value={formData1.video.hd1080}
                      onChange={(e) =>
                        handleChange("video", "hd1080", e.target.value)
                      }
                      placeholder="15 credits"
                      className="mt-2 w-full bg-[#111] 
                           border border-[#2A2A2A] 
                           rounded-lg px-4 py-2.5 text-sm
                           focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Banner Generation */}
              <div className="mb-8">
                <h3 className="text-sm font-medium mb-4">Banner Generation</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-white">
                      720×720 Standard
                    </label>
                    <input
                      type="text"
                      value={formData1.banner.standard720}
                      onChange={(e) =>
                        handleChange("banner", "standard720", e.target.value)
                      }
                      placeholder="10 credits"
                      className="mt-2 w-full bg-[#111] 
                           border border-[#2A2A2A] 
                           rounded-lg px-4 py-2.5 text-sm
                           focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-white">1920×1080 HD</label>
                    <input
                      type="text"
                      value={formData1.banner.hd1080}
                      onChange={(e) =>
                        handleChange("banner", "hd1080", e.target.value)
                      }
                      placeholder="15 credits"
                      className="mt-2 w-full bg-[#111] 
                           border border-[#2A2A2A] 
                           rounded-lg px-4 py-2.5 text-sm
                           focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Avatar Generation */}
              <div className="mb-8">
                <h3 className="text-sm font-medium mb-4">Avatar Generation</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-white">
                      1080×1080 Standard
                    </label>
                    <input
                      type="text"
                      value={formData1.avatar.standard1080}
                      onChange={(e) =>
                        handleChange("avatar", "standard1080", e.target.value)
                      }
                      placeholder="10 credits"
                      className="mt-2 w-full bg-[#111] 
                           border border-[#2A2A2A] 
                           rounded-lg px-4 py-2.5 text-sm
                           focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={handleSave}
                className="w-full bg-linear-to-r 
                     from-orange-400 via-pink-500 to-purple-600
                     py-3 rounded-xl text-sm font-medium
                     hover:opacity-90 transition"
              >
                Save Configuration
              </button>
            </div>
          </div>

          {showModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center 
  bg-black/70 backdrop-blur-sm px-4"
            >
              <div
                className="bg-[#0F0F0F] border border-[#1F1F1F] 
  w-200 max-w-[95%] 
  max-h-[90vh] overflow-y-auto
  rounded-2xl p-8 relative
  scrollbar-hide"
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold">Create New Plan</h2>

                  <button
                    onClick={() => resetForm()}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-[#1F1F1F] mb-6"></div>

                {/* Basic Info */}
                <h3 className="text-sm font-medium mb-4">Basic Information</h3>

                <div className="space-y-5 mb-6">
                  <div>
                    <label className="text-sm">
                      Plan Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Professional"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="mt-2 w-full bg-[#111] border border-[#2A2A2A]
  rounded-lg px-4 py-3 text-sm
  focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm">Description</label>
                    <textarea
                      placeholder="Brief description of this plan..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      className="mt-2 w-full bg-[#111] border border-[#2A2A2A]
  rounded-lg px-4 py-3 text-sm h-24
  focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="border-t border-[#1F1F1F] mb-6"></div>

                {/* Pricing */}
                <h3 className="text-sm font-semibold mb-6 text-white">
                  Pricing
                </h3>

                <div className="space-y-6">
                  {/* Price */}
                  <div>
                    <label className="text-sm text-gray-300">
                      Price (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="string"
                      placeholder="e.g. 299"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price: e.target.value,
                        })
                      }
                      className="mt-2 w-full bg-[#0F0F0F] 
      border border-[#2A2A2A] 
      rounded-xl px-4 py-3 text-sm
      text-white placeholder-gray-500
      focus:outline-none focus:ring-2 
      focus:ring-purple-600 focus:border-transparent
      transition"
                    />
                  </div>

                  {/* Display Order */}
                  <div>
                    <label className="text-sm text-gray-300">
                      Display Order <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          displayOrder: e.target.value,
                        })
                      }
                      type="string"
                      placeholder="1"
                      className="mt-2 w-full bg-[#0F0F0F] 
      border border-[#2A2A2A] 
      rounded-xl px-4 py-3 text-sm
      text-white placeholder-gray-500
      focus:outline-none focus:ring-2 
      focus:ring-purple-600 focus:border-transparent
      transition"
                    />
                  </div>

                  {/* Credits */}
                  <div>
                    <label className="text-sm text-gray-300">
                      Credits <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="string"
                      placeholder="e.g. 100"
                      value={formData.credits}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          credits: e.target.value,
                        })
                      }
                      className="mt-2 w-full bg-[#0F0F0F] 
      border border-[#2A2A2A] 
      rounded-xl px-4 py-3 text-sm
      text-white placeholder-gray-500
      focus:outline-none focus:ring-2 
      focus:ring-purple-600 focus:border-transparent
      transition"
                    />
                  </div>

                  {/* Credit Validity */}
                  <div>
                    <label className="text-sm text-gray-300">
                      Credit Validity
                    </label>
                    <input
                      type="string"
                      placeholder="30"
                      value={formData.validityDays}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          validityDays: e.target.value,
                        })
                      }
                      className="mt-2 w-full bg-[#0F0F0F] 
      border border-[#2A2A2A] 
      rounded-xl px-4 py-3 text-sm
      text-white placeholder-gray-500
      focus:outline-none focus:ring-2 
      focus:ring-purple-600 focus:border-transparent
      transition"
                    />
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-[#1F1F1F] my-6"></div>

                {/* Display Settings */}
                <h3 className="text-sm font-medium mb-4">Display Settings</h3>

                {/* Color Theme */}
                <div className="mb-6">
                  <label className="text-sm mb-3 block">Color Theme</label>

                  <div className="flex gap-4">
                    {colors.map((color, index) => (
                      <div
                        key={index}
                        onClick={() =>
                          setFormData({
                            ...formData,
                            colorTheme: color, // ✅ save hex gradient
                          })
                        }
                        className={`w-28 h-16 rounded-xl cursor-pointer border-2 transition
  ${formData.colorTheme === color ? "border-white" : "border-transparent"}`}
                        style={{
                          background: `linear-gradient(135deg, ${color})`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Mark Popular + Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Mark as Popular */}
                  <div className="border border-[#1F1F1F] rounded-xl p-4 flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.isPopular}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isPopular: e.target.checked,
                        })
                      }
                      className="w-5 h-5 accent-purple-600"
                    />

                    <div>
                      <p className="text-sm font-medium">Mark as Popular</p>
                      <p className="text-xs text-gray-400">
                        Show "POPULAR" badge
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="text-sm block mb-2">Status</label>
                    <input
                      type="text"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value,
                        })
                      }
                      className="w-full bg-[#111] border border-[#2A2A2A]
  rounded-lg px-4 py-3 text-sm
  focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                {/* Bottom Buttons */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => resetForm()}
                    className="flex-1 border border-[#1F1F1F] 
    py-3 rounded-xl text-sm hover:bg-[#111] transition"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={isEdit ? handleUpdatePlan : handleCreatePlan}
                    className="flex-1 bg-linear-to-r 
  from-purple-500 to-pink-600
  py-3 rounded-xl text-sm font-medium
  hover:opacity-90 transition"
                  >
                    {isEdit ? "Update Plan" : "Create Plan"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CreditsPlans;
