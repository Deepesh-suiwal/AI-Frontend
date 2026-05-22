import React, { useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi2";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { setAdmin, setAdminData } = useAuth();

  const [formdata, setFormdata] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const res = await axios.post(
        `${BACKEND_URL}/api/admin/auth/login`,
        { ...formdata },
        { withCredentials: true },
      );

      if (res.status !== 200) {
        toast.error("Invalid email or password");
        return;
      }
      toast.success("Login successful!");
      setAdmin(true);
      setAdminData(res.data.admin);
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err) {
      let message = "Invalid email or password";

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
    <>
      <div
        className="h-screen w-full mx-auto flex items-center justify-center relative overflow-hidden"
        style={{
          background:
            "linear-gradient(90deg, #F88B65, #E85E8F, #D947AA, #A04BCA, #6C52E9)",
        }}
      >
        <div className="absolute inset-0 bg-[black]/70 mix-blend-multiply"></div>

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

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-xl font-semibold text-gray-900">
              Welcome Back
            </h2>
            <p className="text-sm text-gray-700 mt-1">
              Sign in to your account to continue
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4 bg-[#FFFFFF] rounded-xl
  shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1),0_20px_25px_-5px_rgba(0,0,0,0.1)]"
            >
              <div className="text-left">
                <label className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formdata.email}
                  onChange={(e) =>
                    setFormdata({ ...formdata, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  required
                  autoFocus
                  autoComplete="email"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 "
                />
              </div>

              <div className="text-left">
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  value={formdata.password}
                  onChange={(e) =>
                    setFormdata({ ...formdata, password: e.target.value })
                  }
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 rounded-lg bg-[linear-gradient(90deg,#F88B65,#E85E8F,#D947AA,#A04BCA,#6C52E9)] py-2.5 text-white font-medium shadow-md hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <button
              type="button"
              className="mt-4 text-sm text-pink-500 hover:underline cursor-pointer"
              onClick={() => navigate("/admin/forgot-password")}
            >
              Forgot your password?
            </button>
          </div>

          <p
            className="
    text-center
    text-[14px]
    leading-5
    tracking-[-0.15px]
    font-inter
    text-[#F3E8FF]
  "
          >
            Session timeout: 30 minutes of inactivity
          </p>
        </div>
      </div>
    </>
  );
};

export default AdminLogin;
