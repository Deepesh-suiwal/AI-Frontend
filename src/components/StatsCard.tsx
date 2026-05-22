import { FaArrowUp, FaArrowDown } from "react-icons/fa";

interface Props {
  title: string;
  value: string;
  growth: number;
  icon: string;
  iconColor: string;
}

export default function StatsCard({
  title,
  value,
  growth,
  icon,
  iconColor,
}: Props) {
  const isPositive = growth >= 0;

  return (
    <div className="bg-[#111111] border border-[#1F1F1F] rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <p className="text-gray-400 text-sm">{title}</p>
        <img src={icon} className={`w-6 h-6 ${iconColor}`} />
      </div>

      <h2 className="text-3xl font-semibold">{value}</h2>

      <div
        className={`flex items-center gap-1 text-sm font-medium ${
          isPositive ? "text-green-500" : "text-red-500"
        }`}
      >
        {isPositive ? <FaArrowUp size={16} /> : <FaArrowDown size={16} />}
        {Math.abs(growth).toFixed(2)}%
        <span className="text-gray-500 ml-1">vs last month</span>
      </div>
    </div>
  );
}
