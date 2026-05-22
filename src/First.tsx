import { Outlet } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { useAuth } from "./context/AuthContext";
import { UseIdleLogout } from "./hooks/UseIdleLogout";


const First = () => {
    const { admin } = useAuth();

    // 🔒 idle logout only for logged-in admin
    if (admin) {
        UseIdleLogout();
    }
    return (
        <div className="min-h-screen bg-black text-white">

            {/* Header */}
            <Header />

            {/* Body Section */}
            <div className="flex">

                {/* Sidebar */}
                <div className="fixed top-0 left-0 h-screen z-40">
                    <Sidebar />
                </div>

                {/* Main Content */}
                <div className="flex-1 p-2">
                    <Outlet />
                </div>

            </div>
        </div>
    );
};

export default First;
