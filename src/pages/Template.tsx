import React, { useState } from "react";
import { FiSearch, FiPlus, FiChevronDown } from "react-icons/fi";
import TemplateCard from "../components/TemplateCard";

/* ---------- Types ---------- */

interface Template {
  id: number;
  title: string;
  category: string;
  image: string;
  status: "Published" | "Draft";
  usage: number;
}

const videoTemplates: Template[] = [
  {
    id: 1,
    title: "Product Showcase Video",
    category: "Video",
    image: "https://images.unsplash.com/photo-1559028012-481c04fa702d",
    status: "Published",
    usage: 1245,
  },
  {
    id: 2,
    title: "Marketing Video",
    category: "Video",
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7",
    status: "Published",
    usage: 980,
  },

  {
    id: 3,
    title: "Marketing Video",
    category: "Video",
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7",
    status: "Published",
    usage: 980,
  },
  {
    id: 4,
    title: "Product Showcase Video",
    category: "Video",
    image: "https://images.unsplash.com/photo-1559028012-481c04fa702d",
    status: "Published",
    usage: 1245,
  },
];

/* ---------- Avatar Templates ---------- */

const avatarTemplates: Template[] = [
  {
    id: 101,
    title: "Avatar Template",
    category: "Avatar",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    status: "Published",
    usage: 540,
  },
  {
    id: 102,
    title: "Profile Avatar",
    category: "Avatar",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
    status: "Draft",
    usage: 120,
  },
  {
    id: 103,
    title: "Avatar Template",
    category: "Avatar",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    status: "Published",
    usage: 540,
  },
  {
    id: 104,
    title: "Profile Avatar",
    category: "Avatar",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
    status: "Draft",
    usage: 120,
  },
];

/* ---------- Banner Templates ---------- */

const bannerTemplates: Template[] = [
  {
    id: 201,
    title: "Website Banner",
    category: "Banner",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    status: "Published",
    usage: 300,
  },
  {
    id: 201,
    title: "Website Banner",
    category: "Banner",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    status: "Published",
    usage: 300,
  },
];

/* ---------- Main Component ---------- */

const VideoTemplates: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"video" | "avatar" | "banner">(
    "video",
  );

  // ✅ STEP 2: templates map
  const templatesMap = {
    video: videoTemplates,
    avatar: avatarTemplates,
    banner: bannerTemplates,
  };

  // ✅ STEP 3: currentTemplates JSX ke upar define karo
  const currentTemplates = templatesMap[activeTab];

  return (
    <div className="flex bg-[black] min-h-screen text-white space-y-6 overflow-y-auto  ml-20 mt-[5%]">
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Tabs */}
        {
          <div className="grid grid-cols-3 gap-6 mb-8">
            {(["video", "banner", "avatar"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 rounded-lg font-medium capitalize transition cursor-pointer ${
                  activeTab === tab
                    ? "bg-zinc-200 text-black"
                    : "bg-[#131313] text-gray-400 hover:bg-zinc-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }

        {/* Header */}
        <div className="flex justify-between items-center mb-6 ">
          <h1 className="text-xl font-medium text-gray-200">
            Create and manage video templates
          </h1>

          <button className="relative rounded-lg p-[2px] bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500">
            <div className="flex items-center gap-2 bg-[#131313] px-4 py-2 rounded-lg hover:bg-zinc-900 transition cursor-pointer">
              <FiPlus size={16} />
              Create Template
            </div>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          <StatCard title="Total Templates" value="156" />
          <StatCard title="Published" value="142" />
          <StatCard title="Drafts" value="14" />
          <StatCard title="Total Usage" value="45.2K" />
        </div>

        {/* Search + Filters */}
        <div className="bg-[#131313] border border-zinc-900 rounded-xl p-3 mb-8">
          <div className="flex gap-3 items-center">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-[18px]" />

              <input
                placeholder="Search by name, email, or user ID..."
                className="
        w-full
        bg-transparent
        border border-zinc-800
        rounded-lg
        pl-11 pr-4 py-2.5
        text-sm
        text-gray-300
        placeholder-gray-500
        focus:outline-none
        focus:border-zinc-700
      "
              />
            </div>

            {/* All Type */}
            <button
              className="
    flex items-center gap-2
    bg-transparent
    border border-zinc-800
    px-4 py-2.5
    rounded-lg
    text-sm
    text-gray-400
    hover:bg-zinc-900
    transition
  "
            >
              All Type
              <FiChevronDown size={16} />
            </button>

            {/* All Status */}
            <button
              className="
    flex items-center gap-2
    bg-transparent
    border border-zinc-800
    px-4 py-2.5
    rounded-lg
    text-sm
    text-gray-400
    hover:bg-zinc-900
    transition
  "
            >
              All Status
              <FiChevronDown size={16} />
            </button>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-3 gap-6">
          {currentTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoTemplates;

interface StatProps {
  title: string;
  value: string;
}

const StatCard: React.FC<StatProps> = ({ title, value }) => (
  <div className="bg-[#131313] border border-zinc-800 rounded-xl p-5">
    <p className="text-gray-500 text-sm mb-2">{title}</p>

    <h2 className="text-xl font-semibold text-white">{value}</h2>
  </div>
);

/* ---------- Filter Button ---------- */

// const FilterBtn: React.FC<{ label: string }> = ({ label }) => (
//   <button
//     className="
//     flex items-center gap-2
//     bg-zinc-900
//     border border-zinc-800
//     px-4 py-3
//     rounded-lg
//     text-sm
//     text-gray-400
//     hover:bg-zinc-800
//   "
//   >
//     {label}
//     <FiChevronDown />
//   </button>
// );
