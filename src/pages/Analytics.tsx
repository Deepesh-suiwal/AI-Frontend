import React, { useEffect, useState } from "react";
import MiniStatCard from "../components/MiniStatCard";
import { IoCalendarOutline, IoChevronDown } from "react-icons/io5";
import { FiRefreshCw } from "react-icons/fi";
import { LuUsers } from "react-icons/lu";
import { FiActivity } from "react-icons/fi";
import { MdCheckCircleOutline } from "react-icons/md";
import { CiCircleAlert } from "react-icons/ci";
import { IoMdTime } from "react-icons/io";
import { IoVideocamOutline } from "react-icons/io5";
import creditIcon from "../assets/icons/credits.svg";
import analyticsIcon from "../assets/icons/Vector.svg";
import grow from "../assets/icons/grow.svg";
import Target from "../assets/icons/Target.svg";
import { toast } from "react-toastify";
import instance from "../axiosConfig";
import Loader from "../components/Loader";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface AnalyticsData {
  totalSessions: number;
  avgSessionTime: string;
  activeUsers: number;
  activeUsersGrowth: number;
  newUsers7Days: number;
  conversionRate: number;
  conversionGrowth: number;
  apiUsageToday: number;
  failedApiToday: number;
  unusedCredits: number;
  failedGenerations: number;
  contentGeneratedToday: number;
  systemHealth: string;
}
interface RevenueMetrics {
  mrr: number;
  mrrGrowth: number;
  arpu: number;
  arpuGrowth: number;
  ltv: number;
  churnRate: number;
  churnImprovement: number;
}

interface RevenueCardProps {
  title: string;
  value: string;
  subtitle: string;
  bg: string;
  valueColor: string;
  subColor: string;
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  change: string;
  changeSub?: string;
  changeColor?: string;
}
interface GrowthData {
  name: string;
  active: number;
  total: number;
}
const contentData = [
  { week: "Week 1", images: 5600, videos: 3400 },
  { week: "Week 2", images: 6200, videos: 4000 },
  { week: "Week 3", images: 5900, videos: 3800 },
  { week: "Week 4", images: 7000, videos: 4500 },
];

const pieData = [
  { name: "Social Media", value: 44, color: "#3B82F6" },
  { name: "Marketing", value: 28, color: "#8B5CF6" },
  { name: "Education", value: 15, color: "#10B981" },
  { name: "Entertainment", value: 12, color: "#F59E0B" },
];

const Analytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [chartData, setChartData] = useState<GrowthData[]>([]);
  const [revenue, setRevenue] = useState<RevenueMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async (isManual = false) => {
    let toastId: string | number | undefined;

    try {
      if (isManual) {
        toastId = toast.loading("Refreshing analytics...");
      }
      setLoading(true);

      const [analyticsRes, growthRes, revenueRes] = await Promise.all([
        instance.get("/api/admin/userAnalytics/users/analytics/overview"),
        instance.get("/api/admin/userAnalytics/users/growth"),
        instance.get("/api/admin/userAnalytics/revenue/metrics"),
      ]);

      setData(analyticsRes.data.data);
      setChartData(growthRes.data.data);
      
      setRevenue(revenueRes.data.data);
      if (toastId !== undefined) {
        toast.update(toastId, {
          render: "Analytics refreshed successfully 🔄",
          type: "success",
          isLoading: false,
          autoClose: 2000,
        });
      }
    } catch (error) {
      console.error(error);

      if (toastId !== undefined) {
        toast.update(toastId, {
          render: "Failed to load analytics ❌",
          type: "error",
          isLoading: false,
          autoClose: 2000,
        });
      } else {
        toast.error("Failed to load analytics data ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const getGrowthColor = (value: number) => {
    return value >= 0 ? "text-emerald-400" : "text-red-400";
  };
  const formatCurrency = (num: number) => {
    return `₹${num.toLocaleString()}`;
  };

  const formatPercent = (num: number) => {
    return `${num > 0 ? "+" : ""}${num.toFixed(1)}%`;
  };

  const getGrowthText = (num: number) => {
    return num >= 0 ? `+${num}% growth` : `${num}% decline`;
  };

  return (
    <>
      <Loader loading={loading} fullScreen />
      {!loading && data && (
        <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto ml-20 mt-[5%]">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* Top Controls */}
            <div className="flex items-center gap-4">
              <button
                className="flex items-center gap-3 
          bg-[#111111] border border-[#1F1F1F] 
          px-5 py-2.5 rounded-xl text-sm
          hover:border-[#2A2A2A] transition"
              >
                <IoCalendarOutline size={18} className="text-gray-400" />
                <span>Last 30 days</span>
                <IoChevronDown size={16} className="text-gray-400" />
              </button>

              <button
                onClick={() => fetchAll(true)}
                disabled={loading}
                className="group flex items-center gap-3 
  bg-[#111111] border border-[#1F1F1F] 
  px-5 py-2.5 rounded-xl text-sm
  hover:border-[#2A2A2A] transition"
              >
                <FiRefreshCw
                  size={18}
                  className={`text-gray-400 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {/* ================= STATS CARDS ================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={<img src={grow} className="w-6 h-6" />}
                title="Total Sessions"
                value={formatNumber(data.totalSessions)}
                change={`${data.activeUsersGrowth}%`}
                changeSub="vs last period"
                changeColor={getGrowthColor(data.activeUsersGrowth)}
              />

              <StatCard
                icon={<img src={creditIcon} className="w-6 h-6" />}
                title="Avg. Session Time"
                value={data.avgSessionTime}
                change="+0%"
                changeSub="stable"
              />

              <StatCard
                icon={<img src={analyticsIcon} className="w-6 h-6" />}
                title="Conversion Rate"
                value={`${data.conversionRate}%`}
                change={`${data.conversionGrowth}%`}
                changeSub="vs last period"
                changeColor={getGrowthColor(data.conversionGrowth)}
              />

              <StatCard
                icon={<img src={Target} className="w-6 h-6" />}
                title="Active Users"
                value={formatNumber(data.activeUsers)}
                change={`${data.activeUsersGrowth}%`}
                changeSub="vs last period"
                changeColor={getGrowthColor(data.activeUsersGrowth)}
              />
            </div>

            {/* ================= SMALL CARDS ================= */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <MiniStatCard
                title="New Users (7 days)"
                value={formatNumber(data.newUsers7Days)}
                icon={<LuUsers size={18} />}
                iconColor="text-blue-500"
              />

              <MiniStatCard
                title="API Usage Today"
                value={`${formatNumber(data.apiUsageToday)} requests`}
                icon={<FiActivity size={18} />}
                iconColor="text-emerald-500"
              />

              <MiniStatCard
                title="System Health"
                value={data.systemHealth}
                icon={<MdCheckCircleOutline size={18} />}
                iconColor="text-emerald-500"
              />

              <MiniStatCard
                title="Failed Generations"
                value={formatNumber(data.failedGenerations)}
                icon={<CiCircleAlert size={18} />}
                iconColor="text-orange-500"
              />

              <MiniStatCard
                title="Unused Subscription Credits"
                value={`${formatNumber(data.unusedCredits)} credits`}
                icon={<IoMdTime size={18} />}
                iconColor="text-purple-500"
              />

              <MiniStatCard
                title="Content Generated Today"
                value={`${formatNumber(data.contentGeneratedToday)} items`}
                icon={<IoVideocamOutline size={18} />}
                iconColor="text-orange-500"
              />
            </div>

            <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-4">
              <h2 className="text-lg font-semibold mb-8">
                User Growth & Activity
              </h2>

              <div className="h-95">
                {chartData.length === 0 ? (
                  <div className="flex justify-center items-center h-full text-gray-400">
                    No data available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />

                      <XAxis
                        dataKey="name"
                        stroke="#6B7280"
                        tick={{ fill: "#6B7280", fontSize: 12 }}
                      />

                      <YAxis
                        stroke="#6B7280"
                        tick={{ fill: "#6B7280", fontSize: 12 }}
                        tickFormatter={(value) => value.toLocaleString()}
                      />

                      <Tooltip
                        // formatter={(value: number) => value.toLocaleString()}
                        contentStyle={{
                          backgroundColor: "#111111",
                          border: "1px solid #1F1F1F",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                        labelStyle={{ color: "#9CA3AF" }}
                      />

                      <Line
                        type="monotone"
                        dataKey="active"
                        stroke="#10B981"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />

                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke="#8B5CF6"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Custom Legend */}
              <div className="flex items-center justify-center gap-6 mt-6 text-sm">
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                  Active Users
                </div>

                <div className="flex items-center gap-2 text-purple-400">
                  <span className="w-3 h-3 rounded-full bg-purple-400"></span>
                  Total Users
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
              {/* Content Generation */}
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-4">
                <h3 className="text-lg font-semibold mb-6">
                  Content Generation
                </h3>

                <div className="h-75">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />
                      <XAxis dataKey="week" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111111",
                          border: "1px solid #1F1F1F",
                          borderRadius: "10px",
                        }}
                      />
                      <Bar
                        dataKey="images"
                        fill="#3B82F6"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="videos"
                        fill="#8B5CF6"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend */}
                <div className="flex justify-center gap-6 mt-4 text-sm">
                  <div className="flex items-center gap-2 text-blue-400">
                    <span className="w-3 h-3 bg-blue-500 rounded-sm"></span>
                    Images
                  </div>
                  <div className="flex items-center gap-2 text-purple-400">
                    <span className="w-3 h-3 bg-purple-500 rounded-sm"></span>
                    Videos
                  </div>
                </div>
              </div>

              {/* Template Usage */}
              <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-8">
                  Template Usage by Category
                </h3>

                <div className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={110}
                        innerRadius={0}
                        paddingAngle={2}
                        // label={({ name, percent, x, y, fill }) => (
                        //   <text
                        //     x={x}
                        //     y={y}
                        //     fill={fill}
                        //     textAnchor={x > 200 ? "start" : "end"}
                        //     dominantBaseline="central"
                        //     fontSize={13}
                        //     fontWeight={500}
                        //   >
                        //     {`${name} ${(percent * 100).toFixed(0)}%`}
                        //   </text>
                        // )}
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color}
                            stroke="#ffffff"
                            strokeWidth={1}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111111",
                          border: "1px solid #1F1F1F",
                          borderRadius: "10px",
                          color: "#fff",
                        }}
                        labelStyle={{ color: "#9CA3AF" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-6 mt-8">
              <h3 className="text-lg font-semibold mb-6">Revenue Metrics</h3>

              {!revenue ? (
                <div className="text-gray-400">No revenue data</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <RevenueCard
                    title="MRR"
                    value={formatCurrency(revenue.mrr)}
                    subtitle={getGrowthText(revenue.mrrGrowth)}
                    bg="bg-[#E9D5FF]"
                    valueColor="text-purple-700"
                    subColor={
                      revenue.mrrGrowth >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }
                  />

                  <RevenueCard
                    title="ARPU"
                    value={formatCurrency(revenue.arpu)}
                    subtitle={`${formatPercent(revenue.arpuGrowth)} vs last month`}
                    bg="bg-[#D1FAE5]"
                    valueColor="text-green-700"
                    subColor={
                      revenue.arpuGrowth >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }
                  />

                  <RevenueCard
                    title="Churn Rate"
                    value={formatPercent(revenue.churnRate)}
                    subtitle={`${formatPercent(
                      revenue.churnImprovement,
                    )} improvement`}
                    bg="bg-[#FED7AA]"
                    valueColor="text-orange-700"
                    subColor={
                      revenue.churnImprovement <= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Analytics;

/* ================= Reusable Components ================= */

const StatCard: React.FC<StatCardProps> = ({
  icon,
  title,
  value,
  change,
  changeSub = "",
  changeColor = "text-emerald-400",
}) => {
  return (
    <div className="bg-[#0F0F0F] border border-[#1F1F1F] rounded-2xl p-4">
      <div className="mb-6">{icon}</div>
      <p className="text-gray-400 text-sm mb-2">{title}</p>
      <h3 className="text-2xl font-semibold text-white">{value}</h3>
      <div className="mt-2 text-sm flex items-center gap-1">
        <span className={changeColor}>{change}</span>
        <span className="text-gray-500">{changeSub}</span>
      </div>
    </div>
  );
};

const RevenueCard: React.FC<RevenueCardProps> = ({
  title,
  value,
  subtitle,
  bg,
  valueColor,
  subColor,
}) => {
  return (
    <div className={`${bg} rounded-xl p-5`}>
      <p className="text-sm font-medium mb-2 text-gray-700">{title}</p>

      <h4 className={`text-2xl font-bold ${valueColor}`}>{value}</h4>

      <p className={`text-sm mt-2 ${subColor}`}>{subtitle}</p>
    </div>
  );
};
