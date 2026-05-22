import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute: React.FC = () => {
  const { admin } = useAuth();

  // ⏳ token check chal raha
  if (admin === null) {
    return <div style={{ padding: 20 }}>Checking authentication...</div>;
  }

  // ❌ login nahi
  if (admin === false) {
    return <Navigate to="/admin-login" replace />;
  }

  // ✅ login hai
  return <Outlet />;
};

export default ProtectedRoute;
