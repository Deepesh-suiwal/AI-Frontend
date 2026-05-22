import axios from "axios";
import React, { useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Password strength checks
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const passwordsMatch =
    newPassword.length > 0 && newPassword === confirmPassword;

  const isPasswordValid =
    hasMinLength && hasUppercase && hasNumber && passwordsMatch;
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
  const getStatusClass = (condition: boolean) =>
    condition ? "text-green-600" : "text-gray-400";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    // Extra safety (UI already handles this)
    if (!isPasswordValid) {
      toast.error("Please enter a valid password");
      return;
    }
    const toastId = toast.loading("Resetting password...");

    try {
      setLoading(true);
      await axios.post(
        `${BACKEND_URL}/api/admin/auth/reset-password`,
        {
          newPassword,
          confirmPassword,
        },
        {
          withCredentials: true,
        },
      );
      toast.update(toastId, {
        render: "Password reset successfully 🔐",
        type: "success",
        isLoading: false,
        autoClose: 2000,
        onClose: () => navigate("/", { replace: true }),
      });
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      let message = "Failed to reset password. Please try again.";

      if (axios.isAxiosError(err)) {
        message = err.response?.data?.message ?? message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.update(toastId, {
        render: message,
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-225 w-full flex items-center justify-center relative overflow-hidden"
      style={{
        background:
          "linear-gradient(90deg, #F88B65, #E85E8F, #D947AA, #A04BCA, #6C52E9)",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/70 mix-blend-multiply"></div>

      <div
        className="
          relative z-10
          w-md
          h-161.5
          flex flex-col
          gap-8
          text-center
        "
      >
        {/* Header */}
        <div className="w-md h-37 flex flex-col items-center">
          <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center">
            <HiOutlineSparkles className="text-purple-600 text-4xl" />
          </div>

          <h1 className="mt-4 text-3xl font-semibold text-white">
            AI Video Gen Admin
          </h1>
          <p className="text-sm text-white mt-3">Secure admin portal</p>
        </div>

        {/* Reset Password Card */}
        <div
          className="
            bg-white rounded-2xl p-8
            shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1),0_20px_25px_-5px_rgba(0,0,0,0.1)]
          "
        >
          <h2 className="text-xl font-semibold text-gray-900">
            Create New Password
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Choose a strong password for your account
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* New Password */}
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="
                  mt-1 w-full rounded-lg border border-gray-200
                  px-4 py-2 focus:outline-none
                  focus:ring-2 focus:ring-purple-500
                "
              />
            </div>

            {/* Confirm Password */}
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="
                  mt-1 w-full rounded-lg border border-gray-200
                  px-4 py-2 focus:outline-none
                  focus:ring-2 focus:ring-purple-500
                "
              />
            </div>

            {/* ✅ Password Requirements (LIVE) */}
            <div
              className="
                mt-3 rounded-lg border border-gray-200
                px-4 py-3 text-left text-sm
              "
            >
              <p className="font-medium mb-2 text-gray-800">
                Password Requirements:
              </p>
              <ul className="space-y-1">
                <li className={getStatusClass(hasMinLength)}>
                  • At least 8 characters
                </li>
                <li className={getStatusClass(hasUppercase)}>
                  • One uppercase letter
                </li>
                <li className={getStatusClass(hasNumber)}>• One number</li>
                <li className={getStatusClass(passwordsMatch)}>
                  • Passwords match
                </li>
              </ul>
            </div>

            {/* Reset Button */}
            <button
              type="submit"
              disabled={!isPasswordValid || loading}
              className="
                w-full mt-4 rounded-lg
                bg-[linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)]
                py-2.5 text-white font-medium
                shadow-md transition
                disabled:opacity-50 disabled:cursor-not-allowed
                
              "
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Resetting password...</span>
                </div>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p
          className="
            text-center
            text-[14px]
            leading-5
            tracking-[-0.15px]
            font-normal
            text-[#F3E8FF]
          "
        >
          Session timeout: 30 minutes of inactivity
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
