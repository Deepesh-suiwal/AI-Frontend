import React from "react";
import { FiEdit, FiEye, FiCopy, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import IconBtn from "./IconBtn";

export interface Template {
  id: number;
  title: string;
  category: string;
  image: string;
  status: "Published" | "Draft";
  usage: number;
}

interface TemplateCardProps {
  template: Template;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template }) => {
  const navigate = useNavigate();
  // navigate function
  const openEditor = () => {
    navigate("/admin/template-edit", {
      state: template,
    });
  };
  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden hover:border-zinc-700 transition">
      {/* Image */}
      <img
        src={template.image}
        alt={template.title}
        className="w-full h-40 object-cover"
      />

      {/* Content */}
      <div className="p-4">
        {/* Title + Status */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-white">{template.title}</h3>

            <p className="text-sm text-gray-400">{template.category}</p>
          </div>

          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
            {template.status}
          </span>
        </div>

        {/* Usage */}
        <p className="text-sm text-gray-400 mt-2">Used: {template.usage}</p>

        {/* Buttons */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={openEditor}
            className="
            flex-1
            flex items-center justify-center gap-2
            bg-gradient-to-r from-pink-500 to-purple-500
            py-2
            rounded-lg
            text-sm
            hover:opacity-90
          "
          >
            <FiEdit />
            Edit
          </button>

          <IconBtn icon={<FiEye />} />
          <IconBtn icon={<FiCopy />} />
          <IconBtn icon={<FiTrash2 />} danger />
        </div>
      </div>
    </div>
  );
};

export default TemplateCard;
