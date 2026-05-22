import { useState } from "react";
import { FiRefreshCcw, FiCalendar, FiChevronDown } from "react-icons/fi";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

import StatsCard from "../components/StatsCard";
import RecentTransactions from "../components/RecentTransactions";
import PopularTemplates from "../components/PopularTemplates";

import userIcon from "../assets/icons/user.svg";
import walletIcon from "../assets/icons/wallet.svg";
import creditIcon from "../assets/icons/credits.svg";
import analyticsIcon from "../assets/icons/Vector.svg";

import { useDashboard } from "../context/DashboardContext";
import Loader from "../components/Loader";

export default function Dashboard() {
  const { stats, loading, refreshing, refreshDashboard } = useDashboard();
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  return (
    <>
      <Loader loading={loading} fullScreen />
      {!loading && (
        <div className="flex bg-black min-h-screen text-white ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6">
            {/* Top Controls */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex gap-3">
                {/* Calendar */}
                <div className="relative">
                  <button
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="flex items-center gap-3 bg-[#131313] border border-[#1F1F1F] rounded-xl px-5 py-3 text-sm"
                  >
                    <FiCalendar />
                    <span>
                      {selectedDate
                        ? selectedDate.toLocaleDateString()
                        : "Last 30 days"}
                    </span>
                    <FiChevronDown />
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

                {/* Refresh */}
                <button
                  onClick={refreshDashboard}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1F1F1F]"
                >
                  <FiRefreshCcw className={refreshing ? "animate-spin" : ""} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Users"
                value={(stats?.totalUsers.value ?? 0).toLocaleString()}
                growth={stats?.totalUsers.growth ?? 0}
                icon={userIcon}
                iconColor="text-[#3B82F6]"
              />

              <StatsCard
                title="Monthly Revenue"
                value={`₹${(stats?.revenue.value ?? 0).toLocaleString()}`}
                growth={stats?.revenue.growth ?? 0}
                icon={walletIcon}
                iconColor="text-[#22C55E]"
              />

              <StatsCard
                title="Credit Used"
                value={(stats?.creditUsed.value ?? 0).toLocaleString()}
                growth={stats?.creditUsed.growth ?? 0}
                icon={creditIcon}
                iconColor="text-[#F97316]"
              />

              <StatsCard
                title="Third Party Credits"
                value={(stats?.thirdPartyCredits.value ?? 0).toLocaleString()}
                growth={stats?.thirdPartyCredits.growth ?? 0}
                icon={analyticsIcon}
                iconColor="text-[#A855F7]"
              />
            </div>

            {/* Recent Transactions */}
            <div className="mt-6">
              <RecentTransactions />
            </div>

            {/* Popular Templates */}
            <div className="mt-6">
              <PopularTemplates />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
