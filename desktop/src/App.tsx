import React, { useEffect, useState } from "react";
import { api, clearSession, getSavedToken, getSavedUser } from "./services/api";
import type { AuthUser } from "./types";
import { LoginPage } from "./pages/LoginPage";
import { Sidebar, type NavKey } from "./components/layout/Sidebar";
import { AdminMembersPage } from "./pages/admin/AdminMembersPage";
import { DashboardPage } from "./pages/member/DashboardPage";
import { OverlayHubPage } from "./pages/member/OverlayHubPage";
import { RunningTextPage } from "./pages/member/RunningTextPage";
import { MusicRequestPage } from "./pages/member/MusicRequestPage";
import { MusicLyricPage } from "./pages/member/MusicLyricPage";
import { AutoCaptionPage } from "./pages/member/AutoCaptionPage";
import { InfoPage } from "./pages/member/InfoPage";
import { ToastContainer, type ToastMessage } from "./components/common/Toast";
import { AutoUpdateModal } from "./components/common/AutoUpdateModal";
import { AutoCaptionProvider } from "./context/AutoCaptionContext";
import { MusicPlayerProvider } from "./context/MusicPlayerContext";
import { ChatSoundListener } from "./components/common/ChatSoundListener";

export const App: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(() => getSavedUser());
  const [checkingSession, setCheckingSession] = useState<boolean>(() => Boolean(getSavedToken()));
  const [activeNav, setActiveNav] = useState<NavKey>(() =>
    getSavedUser()?.role === "admin" ? "admin_members" : "dashboard"
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (type: "success" | "error" | "info", text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  useEffect(() => {
    if (!getSavedToken()) {
      setCheckingSession(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        setActiveNav(res.user.role === "admin" ? "admin_members" : "dashboard");
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLoginSuccess = (loggedUser: AuthUser) => {
    setUser(loggedUser);
    setActiveNav(loggedUser.role === "admin" ? "admin_members" : "dashboard");
    pushToast("success", `Selamat datang, ${loggedUser.name}!`);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    pushToast("info", "Anda telah logout dari DiTik.");
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-sm">
        Memuat sesi DiTik...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginPage onSuccess={handleLoginSuccess} />
        <AutoUpdateModal onToast={pushToast} />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  return (
    <div className="min-h-screen h-screen bg-[#070b14] text-slate-100 flex overflow-hidden">
      <Sidebar
        user={user}
        activeNav={activeNav}
        onSelect={setActiveNav}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[radial-gradient(ellipse_at_top_right,#111c36_0%,#070b14_60%)]">
        <div className="max-w-6xl mx-auto">
          {user.role === "admin" ? (
            <AdminMembersPage onToast={pushToast} />
          ) : (
            <AutoCaptionProvider user={user} onToast={pushToast}>
              <MusicPlayerProvider user={user}>
                <ChatSoundListener user={user} />
                {activeNav === "dashboard" && <DashboardPage user={user} onToast={pushToast} />}
                {activeNav === "overlay" && <OverlayHubPage user={user} onToast={pushToast} />}
                {activeNav === "running_text" && <RunningTextPage user={user} onToast={pushToast} />}
                {activeNav === "music_request" && (
                  <MusicRequestPage user={user} onToast={pushToast} />
                )}
                {activeNav === "music_lyric" && (
                  <MusicLyricPage user={user} onToast={pushToast} />
                )}
                {activeNav === "auto_caption" && <AutoCaptionPage user={user} onToast={pushToast} />}
                {activeNav === "info" && <InfoPage onToast={pushToast} />}
              </MusicPlayerProvider>
            </AutoCaptionProvider>
          )}
        </div>
      </main>

      <AutoUpdateModal onToast={pushToast} />
      <ToastContainer toasts={toasts} />
    </div>
  );
};

export default App;
