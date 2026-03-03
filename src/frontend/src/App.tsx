import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { CallOverlay } from "./components/CallOverlay";
import { ChatPanel } from "./components/ChatPanel";
import { PhoneLogin } from "./components/PhoneLogin";
import { Sidebar } from "./components/Sidebar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ChatProvider, useChat } from "./context/ChatContext";
import { useSetUserOffline, useSetUserOnline } from "./hooks/useQueries";

// Mobile layout — must be inside ChatProvider
function MobileChatLayout() {
  const { activeConversationId, setActiveConversation } = useChat();
  const hasActive = activeConversationId !== null;

  const handleBack = () => {
    setActiveConversation(null);
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      {!hasActive ? (
        <div className="w-full">
          <Sidebar />
        </div>
      ) : (
        <div className="w-full flex flex-col">
          <ChatPanel onBack={handleBack} isMobile={true} />
        </div>
      )}
    </div>
  );
}

// Desktop layout — must be inside ChatProvider
function DesktopChatLayout() {
  return (
    <div className="flex h-screen overflow-hidden font-sans">
      <Sidebar />
      <ChatPanel />
    </div>
  );
}

// Main authenticated app (inside ChatProvider)
function ChatApp({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      {isMobile ? <MobileChatLayout /> : <DesktopChatLayout />}
      <CallOverlay />
    </>
  );
}

// Auth-gated content
function AppContent() {
  const [isMobile, setIsMobile] = useState(false);
  const { user, isLoading } = useAuth();
  const { mutate: setOnline } = useSetUserOnline();
  const { mutate: setOffline } = useSetUserOffline();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Set user online/offline
  useEffect(() => {
    if (!user) return;
    setOnline(user.userId);
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setOffline(user.userId);
      } else {
        setOnline(user.userId);
      }
    };
    const handleBeforeUnload = () => setOffline(user.userId);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [user, setOnline, setOffline]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div
          className="w-12 h-12 rounded-full border-4 animate-spin"
          style={{
            borderColor: "oklch(0.52 0.18 148)",
            borderTopColor: "transparent",
          }}
        />
      </div>
    );
  }

  if (!user) {
    return <PhoneLogin />;
  }

  return (
    <ChatProvider>
      <ChatApp isMobile={isMobile} />
    </ChatProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster />
    </AuthProvider>
  );
}
