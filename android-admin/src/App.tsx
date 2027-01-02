import React, { useEffect, useState } from "react";
import { api, APP_VERSION, clearSession, getSavedToken, getSavedUser } from "./services/api";
import type { AuthUser, ToastMessage, UpdateInfo } from "./types";
import { LoginPage } from "./pages/LoginPage";
import { AdminMembersPage } from "./pages/AdminMembersPage";
import { ToastContainer } from "./components/Toast";
import { AndroidUpdateModal } from "./components/AndroidUpdateModal";

export const App: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(() => getSavedUser());
  const [checkingSession, setCheckingSession] = useState<boolean>(() => Boolean(getSavedToken()));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const pushToast = (type: "success" | "error" | "info", text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const handleCheckUpdate = async (manual: boolean) => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    try {
      const found = await api.checkAndroidUpdate();
      if (found) {
        setUpdateInfo(found);
      } else if (manual) {
        pushToast("success", `DiTik Admin v${APP_VERSION} sudah versi terbaru.`);
      }
    } catch (err) {
      if (manual) {
        pushToast("error", err instanceof Error ? err.message : "Gagal cek update.");
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  useEffect(() => {
    void handleCheckUpdate(false);

    if (!getSavedToken()) {
      setCheckingSession(false);
      return;
    }

    api
      .me()
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLoginSuccess = (loggedUser: AuthUser) => {
    setUser(loggedUser);
    pushToast("success", `Selamat datang, ${loggedUser.name}!`);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    pushToast("info", "Anda telah logout dari DiTik Admin.");
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">
        Memuat sesi DiTik Admin...
      </div>
    );
  }

  return (
    <>
      {user ? (
        <AdminMembersPage
          user={user}
          onLogout={() => void handleLogout()}
          onCheckUpdate={(manual) => void handleCheckUpdate(manual)}
          checkingUpdate={checkingUpdate}
          onToast={pushToast}
        />
      ) : (
        <LoginPage onSuccess={handleLoginSuccess} />
      )}
      <AndroidUpdateModal update={updateInfo} onClose={() => setUpdateInfo(null)} />
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default App;
