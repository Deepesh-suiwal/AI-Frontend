import { useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const IDLE_TIME = 30 * 60 * 1000; // 30 minutes

const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];

export const UseIdleLogout = () => {
  const timerRef = useRef<number | null>(null);
  const { setAdmin } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/auth/logout`,
        {},
        { withCredentials: true },
      );
    } catch {
      // ignore
    } finally {
      setAdmin(false);
      navigate("/admin-login", { replace: true });
    }
  };

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      logout();
    }, IDLE_TIME);
  };

  useEffect(() => {
    // start timer
    resetTimer();

    // listen to activity
    events.forEach((event) => window.addEventListener(event, resetTimer));

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);
};
