import { Check, CheckCheck } from "lucide-react";
import type { Message } from "../data/mockData";

interface MessageBubbleProps {
  message: Message;
}

function formatMsgTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function StatusIcon({ status }: { status: "sent" | "delivered" | "read" }) {
  if (status === "sent") {
    return <Check size={14} className="text-gray-400 shrink-0" />;
  }
  if (status === "delivered") {
    return <CheckCheck size={14} className="text-gray-400 shrink-0" />;
  }
  return <CheckCheck size={14} className="text-blue-500 shrink-0" />;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isSent = message.senderId === "me";

  return (
    <div className={`flex ${isSent ? "justify-end" : "justify-start"} mb-1`}>
      <div
        className={`
          max-w-[65%] px-3 py-2 rounded-lg shadow-sm text-sm relative
          ${isSent ? "rounded-tr-none" : "bg-white rounded-tl-none"}
        `}
        style={isSent ? { backgroundColor: "oklch(0.88 0.07 150)" } : undefined}
      >
        <p className="whitespace-pre-wrap break-words text-gray-800 leading-relaxed">
          {message.text}
        </p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <span className="text-[10px] text-gray-500 leading-none">
            {formatMsgTime(message.timestamp)}
          </span>
          {isSent && <StatusIcon status={message.status} />}
        </div>
      </div>
    </div>
  );
}
