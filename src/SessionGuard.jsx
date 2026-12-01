import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "./services/api";

const POLL_MS = 30000;

const MESSAGES = {
  session_replaced:
    "You were logged out because your account was signed in on another device or browser.",
  expired: "Your session has expired. Please login again.",
};

export default function SessionGuard() {
  const navigate = useNavigate();

  useEffect(() => {
    const onLogout = (event) => {
      const reason = event.detail?.reason || "expired";

      toast.error(MESSAGES[reason] || MESSAGES.expired, {
        id: "auth-logout",
        duration: 8000,
      });

      navigate("/", { replace: true });
    };

    // Dusre device par login hua ho to jaldi pata chale.
    const check = () => {
      if (document.hidden || !localStorage.getItem("token")) return;
      api.get("/Account/Session-Status").catch(() => {});
    };

    window.addEventListener("auth:logout", onLogout);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const timer = setInterval(check, POLL_MS);

    return () => {
      window.removeEventListener("auth:logout", onLogout);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      clearInterval(timer);
    };
  }, [navigate]);

  return null;
}