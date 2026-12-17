import { useEffect, useState } from "react";
import { apiRequest, clearAdminSessionToken } from "@/lib/apiClient";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export function AdminPanel() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await apiRequest("/api/admin/session", { admin: true });
        if (!cancelled) setLoggedIn(true);
      } catch {
        clearAdminSessionToken();
        if (!cancelled) setLoggedIn(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = () => {
    setLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/api/admin/logout", { method: "POST" });
    } catch {
      // Clear local session state regardless of network result.
    }
    clearAdminSessionToken();
    setLoggedIn(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#F4F6F1] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#7A8F63]/30 border-t-[#7A8F63] rounded-full animate-spin" />
      </div>
    );
  }

  if (!loggedIn) return <AdminLogin onLogin={handleLogin} />;
  return <AdminDashboard onLogout={handleLogout} />;
}
