import React, { useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi2";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${BACKEND_URL}/api/admin/auth/forgot-password`,
        { email },
        { withCredentials: true },
      );
      if (res.status === 200) {
        toast.success("OTP sent to your email");

        setTimeout(() => {
          navigate("/admin/verify-otp", {
            state: { email: res.data?.email ?? email },
          });
        }, 1200);
      }
    } catch (err) {
      let message = "Failed to send OTP. Please try again.";

      if (axios.isAxiosError(err)) {
        message = err.response?.data?.message ?? message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-screen w-full flex items-center justify-center relative overflow-hidden"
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
          <p className="text-sm text-white mt-5">Secure admin portal</p>
        </div>

        {/* Forgot Password Card */}
        <div
          className="bg-white rounded-2xl p-8
          shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1),0_20px_25px_-5px_rgba(0,0,0,0.1)]
        "
        >
          <h2 className="text-xl font-semibold text-gray-900">
            Enter Your Email
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            We'll send you an OTP to reset your password
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-lg border border-gray-200
                px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="
                w-full rounded-lg
                bg-[linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)]
                py-2.5 text-white font-medium
                shadow-md hover:opacity-90 transition
                disabled:opacity-60
                cursor-pointer
              "
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Sending OTP...</span>
                </div>
              ) : (
                "Send OTP"
              )}
            </button>
          </form>

          <button
            type="button"
            className="mt-4 w-full rounded-lg border border-gray-200 py-2.5
            text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            onClick={() => navigate("/")}
          >
            ← Back to login
          </button>
        </div>

        {/* Footer text */}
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

export default ForgotPassword;
