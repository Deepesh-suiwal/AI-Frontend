import { NavLink } from "react-router-dom";
import logoimg from "../assets/icons/logo-icon.svg";
import dashboardIcon from "../assets/icons/dashboard.svg";
import userIcon from "../assets/icons/users.svg";
import templateIcon from "../assets/icons/template.svg";
import creditIcon from "../assets/icons/creditss.svg";
import paymentIcon from "../assets/icons/payment.svg";
import analyticsIcon from "../assets/icons/analytics.svg";
import notificationIcon from "../assets/icons/notification.svg";
import settingsIcon from "../assets/icons/settings.svg";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { adminData } = useAuth();
  const menu = [
    { name: "Dashboard", icon: dashboardIcon, path: "/" },
    { name: "User", icon: userIcon, path: "admin/users" },
    { name: "Templates", icon: templateIcon, path: "admin/templates" },
    { name: "Credits & Plans", icon: creditIcon, path: "admin/credits-plans" },
    { name: "Payments", icon: paymentIcon, path: "admin/payments" },
    { name: "Analytics", icon: analyticsIcon, path: "admin/analytics" },
    {
      name: "Notifications",
      icon: notificationIcon,
      path: "admin/notifications",
    },
    { name: "Settings", icon: settingsIcon, path: "admin/settings" },
  ];

  return (
    <div className="fixed top-0 left-0 h-screen bg-[#131313] text-white flex flex-col justify-between p-4 z-50 border-r border-[#1F1F1F] shadow-[0px_1px_3px_0px_#0000001A]">
      {/* Top Section */}
      <div>
        <div className="flex items-center gap-3 mb-8 pl-3 cursor-pointer">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center">
            <img
              src={logoimg}
              alt="logo"
              className="w-10 h-10 object-contain"
            />
          </div>
        </div>

        <ul className="space-y-2">
          {menu.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center  px-4 h-11 w-14 rounded-[10px] transition shadow-[0px_1px_3px_0px_#0000001A] ${
                    isActive
                      ? "text-white"
                      : "text-white hover:text-white hover:bg-[#1a1a25] "
                  }`
                }
                style={({ isActive }) =>
                  isActive
                    ? {
                        background:
                          "linear-gradient(90deg, #F88B65 0%, #E85E8F 36.54%, #D947AA 57.21%, #A04BCA 77.4%, #6C52E9 100%)",
                      }
                    : undefined
                }
              >
                {({ isActive }) => (
                  <>
                    <img
                      src={item.icon}
                      alt={item.name}
                      className={`w-5 h-5 object-contain ${
                        isActive ? "filter brightness-0 invert" : ""
                      }`}
                    />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-3 bg-[#131313] p-3 rounded-xl cursor-pointer">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
          style={{
            background:
              "linear-gradient(90deg, #F88B65 0%, #E85E8F 36.54%, #D947AA 57.21%, #A04BCA 77.4%, #6C52E9 100%)",
            boxShadow: "0px 2px 4px -2px #0000001A, 0px 4px 6px -1px #0000001A",
          }}
        >
          {adminData?.fullName
            ?.split(" ")
            .map((name) => name[0])
            .join("")
            .toUpperCase()}
        </div>
      </div>
    </div>
  );
}
