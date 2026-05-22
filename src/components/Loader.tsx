import React, { useId } from "react";

interface LoaderProps {
  loading: boolean;
  fullScreen?: boolean;
  size?: number;
}

const Loader: React.FC<LoaderProps> = ({
  loading,
  fullScreen = false,
  size = 80,
}) => {
  const gradientId = useId(); // unique id for gradient

  if (!loading) return null;

  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 flex items-center justify-center bg-black/70 z-50"
          : "flex items-center justify-center"
      }
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="animate-spin"
      >
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="0%" stopColor="#F88B65" />
            <stop offset="50%" stopColor="#D947AA" />
            <stop offset="100%" stopColor="#6C52E9" />
          </linearGradient>
        </defs>

        {/* Background Circle */}
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke="#2a2a2a"
          strokeWidth="8"
          fill="none"
          opacity="0.2"
        />

        {/* Gradient Arc */}
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke={`url(#${gradientId})`}
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="200"
          strokeDashoffset="60"
        />
      </svg>
    </div>
  );
};

export default Loader;
