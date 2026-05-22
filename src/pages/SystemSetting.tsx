import React, { useEffect, useState } from "react";
import Save from "../assets/icons/Save.svg";
import { RiLockPasswordLine } from "react-icons/ri";
import DollarSign from "../assets/icons/Payment Gateway.svg";
import Globe from "../assets/icons/GeneralSettings.svg";
import instance from "../axiosConfig";
import { toast } from "react-toastify";
import axios from "axios";

interface GeneralSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
}

const SystemSettings: React.FC = () => {
  const [general, setGeneral] = useState<GeneralSettings>({
    platformName: "",
    supportEmail: "",
    supportPhone: "",
  });

  const [password, setPassword] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await instance.get("/api/admin/settings/get-settings");

      setGeneral({
        platformName: res.data.data.platformName || "",
        supportEmail: res.data.data.supportEmail || "",
        supportPhone: res.data.data.supportPhone || "",
      });
    } catch (err) {
      console.error("Fetch settings failed", err);
      toast.error("Failed to load system settings ❌");
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGeneral({ ...general, [e.target.name]: e.target.value });
  };
  const saveGeneralSettings = async () => {
    if (loading) return;
    const toastId = toast.loading("Saving settings...");

    try {
      setLoading(true);

      await instance.put("/api/admin/settings/update-settings", general);

      // if (res.status === 200) {
      //   toast.success("Settings saved successfully ✅");
      // }
      toast.update(toastId, {
        render: "Settings saved successfully ✅",
        type: "success",
        isLoading: false,
        autoClose: 1000,
      });
    } catch (err) {
      let message = "Save failed ❌";

      if (axios.isAxiosError(err)) {
        message = err.response?.data?.message ?? message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.update(toastId, {
        render: message,
        type: "error",
        isLoading: false,
        autoClose: 1000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });
  };

  const handleChangePassword = async () => {
    if (passwordLoading) return;
    if (
      !password.oldPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      toast.error("All password fields are required ⚠️");
      return;
    }
    if (password.newPassword !== password.confirmPassword) {
      toast.error("New password and confirm password do not match ❌");
      return;
    }
    const toastId = toast.loading("Changing password...");

    try {
      setPasswordLoading(true);

      await instance.put("/api/admin/settings/change-password", password);

      toast.update(toastId, {
        render: "Password changed successfully 🔐",
        type: "success",
        isLoading: false,
        autoClose: 1000,
      });
      setPassword({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      let message = "Password change failed ❌";

      if (axios.isAxiosError(err)) {
        message = err.response?.data?.message ?? message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.update(toastId, {
        render: message,
        type: "error",
        isLoading: false,
        autoClose: 1000,
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto ml-20 mt-[5%]">
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* ================= General Settings ================= */}
        <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-8">
            <img src={Globe} className="w-5 h-5" />
            <h2 className="text-xl font-semibold">General Settings</h2>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="block mb-2">Platform Name</label>
              <input
                type="text"
                name="platformName"
                value={general.platformName}
                onChange={handleGeneralChange}
                className="w-full bg-[#111111] border border-[#343434] 
        rounded-xl px-4 py-3 text-sm
        focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div>
              <label className="block mb-2">Support Email</label>
              <input
                type="email"
                name="supportEmail"
                value={general.supportEmail}
                onChange={handleGeneralChange}
                className="w-full bg-[#111111] border border-[#343434] 
        rounded-xl px-4 py-3 text-sm
        focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div>
              <label className="block mb-2">Support Phone</label>
              <input
                type="text"
                name="supportPhone"
                value={general.supportPhone}
                onChange={handleGeneralChange}
                className="w-full bg-[#111111] border border-[#343434] 
        rounded-xl px-4 py-3 text-sm
        focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          {/* SAVE BUTTON */}
          <button
            onClick={saveGeneralSettings}
            disabled={loading}
            className="mt-8 w-full flex items-center justify-center gap-3
              bg-linear-to-r from-[#F88B65] via-[#D947AA] to-[#6C52E9]
              py-3.5 rounded-xl font-medium"
          >
            <img src={Save} className="w-5 h-5" />
            {loading ? "Saving..." : "Save General Settings"}
          </button>
        </div>

        {/* ================= Change Password ================= */}
        <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl p-8 mb-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <RiLockPasswordLine className="w-5 h-5 text-white" />

            <h2 className="text-xl font-semibold text-white">
              Change Password
            </h2>
          </div>

          {/* Fields */}
          <div className="grid grid-cols-3 gap-8">
            {/* Old Password */}
            <div>
              <label className="block text-sm text-white mb-3">
                Old Password
              </label>
              <input
                type="password"
                name="oldPassword"
                value={password.oldPassword}
                onChange={handlePasswordChange}
                className="w-full bg-[#111111] border border-[#343434] 
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm text-white mb-3">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={password.newPassword}
                onChange={handlePasswordChange}
                className="w-full bg-[#111111] border border-[#343434] 
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>
            {/* Confirm Password */}
            <div>
              <label className="block text-sm text-white mb-3">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={password.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full bg-[#111111] border border-[#343434] 
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleChangePassword}
            disabled={passwordLoading}
            className="mt-8 w-full flex items-center justify-center gap-3
  bg-linear-to-r from-[#F88B65] via-[#D947AA] to-[#6C52E9]
  py-3.5 rounded-xl text-sm font-medium"
          >
            <img src={Save} className="w-5 h-5" />

            {passwordLoading ? "Changing..." : "Change Password"}
          </button>
        </div>

        {/* ================= Payment Settings ================= */}

        <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <img src={DollarSign} alt="Payment" className="w-5 h-5" />

            <h2 className="text-xl font-semibold text-white">
              Payment Gateway Configuration
            </h2>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-8">
            {/* Payment Gateway */}
            <div className="col-span-2">
              <label className="block text-sm text-white mb-3">
                Payment Gateway
              </label>
              <input
                type="text"
                name="gateway"
                className="w-full bg-[#111111] border border-[#343434]
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* API Key ID */}
            <div>
              <label className="block text-sm text-white mb-3">
                API Key ID
              </label>
              <input
                type="password"
                name="apiKey"
                placeholder="..............."
                className="w-full bg-[#111111] border border-[#343434]
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* API Secret Key */}
            <div>
              <label className="block text-sm text-white mb-3">
                API Secret Key
              </label>
              <input
                type="password"
                name="apiSecret"
                placeholder="..................."
                className="w-full bg-[#111111] border border-[#343434]
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* Webhook URL */}
            <div className="col-span-2">
              <label className="block text-sm text-white mb-3">
                Webhook URL
              </label>
              <input
                type="text"
                name="webhookUrl"
                placeholder="https://aivideogen.com/api/webhook/payment"
                className="w-full bg-[#111111] border border-[#343434]
      rounded-xl px-4 py-3 text-sm
      focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* Sandbox Checkbox */}
            <div className="col-span-2 flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                name="sandbox"
                className="w-4 h-4 bg-[#111111] border border-[#343434]
      rounded accent-purple-600"
              />
              <label className="text-sm text-white">
                Enable Test/Sandbox Mode
              </label>
            </div>
          </div>

          {/* Save Button */}
          <button
            className="mt-8 w-full flex items-center justify-center gap-3
  bg-linear-to-r from-[#F88B65] via-[#D947AA] to-[#6C52E9]
  py-3.5 rounded-xl text-sm font-medium
  hover:opacity-90 transition"
          >
            <img src={Save} alt="Save" className="w-5 h-5" />
            Save Payment Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
