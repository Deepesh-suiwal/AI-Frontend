import React from "react";

interface IconBtnProps {
  icon: React.ReactNode;
  danger?: boolean;
  onClick?: () => void;
}

const IconBtn: React.FC<IconBtnProps> = ({ icon, danger, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        p-2 rounded-lg border transition
        ${
          danger
            ? "border-red-500 text-red-500 hover:bg-red-500/10"
            : "border-zinc-700 text-gray-400 hover:bg-zinc-800"
        }
      `}
    >
      {icon}
    </button>
  );
};

export default IconBtn;