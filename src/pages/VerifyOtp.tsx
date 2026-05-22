import axios from "axios";
import React, { useRef, useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { toast } from "react-toastify";
const VerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
  if (!email) {
    return <Navigate to="/admin/forgot-password" replace />;
  }
  const handleChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    const otpCode = otp.join("").trim();

    if (otpCode.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${BACKEND_URL}/api/admin/auth/verify-otp`,
        { email, otp: otpCode },
        { withCredentials: true },
      );
      console.log(res);
      if (res.status === 200) {
        toast.success("OTP verified successfully");

        setTimeout(() => {
          navigate("/admin/reset-password", {
            state: { email },
          });
        }, 1200);
      }
    } catch (err) {
      let message = "Invalid OTP";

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

        {/* OTP Card */}
        <div
          className="bg-white rounded-2xl p-8
          shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1),0_20px_25px_-5px_rgba(0,0,0,0.1)]"
        >
          <h2 className="text-xl font-semibold text-gray-900">
            Enter OTP Code
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            We've sent a 6-digit code to <br />
            <span className="font-medium text-gray-900">{email}</span>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* OTP Inputs */}
            <div className="flex justify-between gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  type="text"
                  value={digit}
                  onChange={(e) => handleChange(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  maxLength={1}
                  className="
                    w-13 h-13
                    text-center
                    text-xl font-semibold
                    rounded-lg
                    border border-gray-300
                    focus:outline-none
                    focus:ring-2 focus:ring-purple-500
                  "
                />
              ))}
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              className="
                w-full rounded-lg
                bg-[linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)]
                py-2.5 text-white font-medium
                shadow-md hover:opacity-90 transition
                cursor-pointer
              "
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Verifying OTP...</span>
                </div>
              ) : (
                "Verify OTP"
              )}
            </button>
          </form>

          {/* Secondary Actions */}
          <button
            type="button"
            className="
              mt-4 w-full rounded-lg
              border border-gray-200 py-2.5
              text-sm font-medium text-gray-700
              hover:bg-gray-50 transition
                cursor-pointer
            "
            onClick={() => navigate("/admin/forgot-password")}
          >
            ← Change Email
          </button>

          <button
            type="button"
            className="mt-4 text-sm text-pink-500 hover:underline cursor-pointer"
            onClick={() => navigate("/")}
          >
            Back to login
          </button>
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

export default VerifyOtp;
