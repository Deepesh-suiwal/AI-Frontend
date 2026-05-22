import { createBrowserRouter } from "react-router-dom";

import AdminLogin from "./pages/LoginForm";
import VerifyOtp from "./pages/VerifyOtp";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import First from "./First";
import ProtectedRoute from "./components/ProtectedRoute";
import UsersPage from "./pages/UserPage";
import Notifications from "./pages/Notifications";
import SystemSettings from "./pages/SystemSetting";
import Analytics from "./pages/Analytics";
import CreditsPlans from "./pages/CreditsPlans";
import Payment from "./pages/Payment";
import { DashboardProvider } from "./context/DashboardContext";
import VideoTemplates from "./pages/Template";
import VideoEditor from "./pages/VideoEditor";

export const router = createBrowserRouter([
  { path: "/admin-login", element: <AdminLogin /> },
  { path: "/admin/forgot-password", element: <ForgotPassword /> },
  { path: "/admin/verify-otp", element: <VerifyOtp /> },
  { path: "/admin/reset-password", element: <ResetPassword /> },

  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <First />,
        children: [
          {
            index: true,
            element: (
              <DashboardProvider>
                <Dashboard />
              </DashboardProvider>
            ),
            handle: {
              title: "dashboard",
              desc: "Here's what's happening with your platform.",
            },
          },
          {
            path: "admin/users",
            element: <UsersPage />,
            handle: {
              title: "Users",
              desc: "Manage your platform users and their subscriptions",
            },
          },
          {
            path: "admin/credits-plans",
            element: <CreditsPlans />,
            handle: {
              title: "Credits & Plan Management",
            },
          },
          {
            path: "admin/payments",
            element: <Payment />,
            handle: {
              title: "Payments & Revenue Management",
            },
          },
          {
            path: "admin/analytics",
            element: <Analytics />,
            handle: {
              title: "Analytics",
            },
          },
          {
            path: "admin/notifications",
            element: <Notifications />,
            handle: {
              title: "Notifications",
              desc: "Send and manage notifications",
            },
          },
          {
            path: "admin/settings",
            element: <SystemSettings />,
            handle: {
              title: "System Settings",
              desc: "Configure system-wide settings and preferences",
            },
          },
          {
            path: "admin/templates",
            element: <VideoTemplates />,
          },
          {
            path: "admin/template-edit",
            element: <VideoEditor />,
          },
        ],
      },
    ],
  },
]);
