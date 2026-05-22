import { FaChevronDown } from "react-icons/fa";
import { useMatches } from "react-router-dom";
import { useState } from "react";
import FaBell from "../assets/icons/notification.svg";
import { useAuth } from "../context/AuthContext";
import instance from "../axiosConfig";

type PageHandle = {
  title: string;
  desc?: string;
};

export default function Header() {
  const { adminData } = useAuth();
  const matches = useMatches();

  const [open, setOpen] = useState(false);

  const current = (matches[matches.length - 1]?.handle as PageHandle) || {
    title: "Welcome back, User!",
    desc: "",
  };

  const handleLogout = async () => {
    try {
      await instance.post("/api/admin/auth/logout", {});

      window.location.reload(); // page refresh
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <div className="fixed top-0 left-20 w-[calc(100%-80px)] h-20.25 bg-[#131313] border-b border-[#292929] px-7.5 flex items-center justify-between z-40">
      {/* Left Content */}
      <div className="w-108.5 p-3 flex flex-col">
        <h2 className="text-[22px] font-semibold text-white">
          {current.title === "dashboard"
            ? `Welcome back, ${adminData?.fullName || "Admin"}!`
            : current.title}
        </h2>

        {current.desc && (
          <p className="text-[15px] mt-1 text-gray-300">{current.desc}</p>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 pt-1 relative">
        {/* Notification */}
        <div className="relative w-9 h-9 rounded-[10px] flex items-center justify-center">
          <img
            src={FaBell}
            alt="notification"
            className="w-5 h-5 object-contain"
          />

          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[12px] flex items-center justify-center text-white">
            3
          </span>
        </div>

        {/* Profile */}
        <div
          className="w-20 h-12 px-3 flex items-center gap-2 rounded-[10px] cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          {/* Avatar */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center bg-linear-to-r from-pink-500 to-purple-500 text-white text-[12px] font-semibold"
            style={{
              boxShadow:
                "0px 2px 4px -2px #0000001A, 0px 4px 6px -1px #0000001A",
            }}
          >
            {adminData?.fullName
              ?.split(" ")
              .map((name) => name[0])
              .join("")
              .toUpperCase()}
          </div>

          <FaChevronDown size={10} className="text-gray-400" />
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute right-0 top-14 w-32 bg-[#1f1f1f] border border-[#292929] rounded-lg shadow-lg">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2
              bg-linear-to-r from-[#F88B65] via-[#D947AA] to-[#6C52E9]
              py-2.5 rounded-xl font-medium text-white transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
