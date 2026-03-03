import { useEffect, useState } from "react";
import { ChatPanel } from "./components/ChatPanel";
import { Sidebar } from "./components/Sidebar";
import { ChatProvider, useChat } from "./context/ChatContext";

function AppContent() {
  const [isMobile, setIsMobile] = useState(false);
  const { state, setActiveConversation } = useChat();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const hasActiveConv = !!state.activeConversationId;

  const handleBack = () => {
    setActiveConversation(null);
  };

  if (isMobile) {
    return (
      <div className="flex h-screen overflow-hidden font-sans">
        {!hasActiveConv ? (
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

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      <Sidebar />
      <ChatPanel />
    </div>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <AppContent />
    </ChatProvider>
  );
}
