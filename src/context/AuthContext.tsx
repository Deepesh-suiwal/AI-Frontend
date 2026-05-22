import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import instance from "../axiosConfig";

interface AdminData {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

type AuthContextType = {
  admin: boolean | null;
  setAdmin: React.Dispatch<React.SetStateAction<boolean | null>>;

  adminData: AdminData | null; // full admin info
  setAdminData: React.Dispatch<React.SetStateAction<AdminData | null>>;
};

const AuthContext = createContext<AuthContextType | null>(null);

interface Props {
  children: ReactNode;
}

const AuthProvider: React.FC<Props> = ({ children }) => {
  const [admin, setAdmin] = useState<boolean | null>(null);
  // null = checking, true = logged in, false = logged out
  const [adminData, setAdminData] = useState<AdminData | null>(null);

  const checkToken = async () => {
    try {
      const res = await instance.get("/api/admin/auth/checkToken", {
        withCredentials: true,
      });
      if (res.status === 200 && res.data.success === true) {
        setAdmin(true);
        setAdminData(res.data.admin);
      } else {
        setAdmin(false);
        setAdminData(null);
      }
    } catch (error) {
      setAdmin(false);
      setAdminData(null);
    }
  };

  useEffect(() => {
    checkToken();
  }, []);

  return (
    <AuthContext.Provider value={{ admin, setAdmin, adminData, setAdminData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};

export default AuthProvider;
