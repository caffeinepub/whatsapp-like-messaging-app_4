import { Check, CheckCheck } from "lucide-react";
import { useState } from "react";
import type { Message, MessageStatus } from "../backend.d.ts";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

interface MessageBubbleProps {
  message: Message;
}

function formatMsgTime(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1_000_000); // nanoseconds -> ms
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function StatusIcon({ status }: { status: MessageStatus }) {
  if (status === "sent") {
    return <Check size={14} className="text-gray-400 shrink-0" />;
  }
  if (status === "delivered") {
    return <CheckCheck size={14} className="text-gray-400 shrink-0" />;
  }
  return <CheckCheck size={14} className="text-blue-500 shrink-0" />;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { user } = useAuth();
  const { addReaction, reactions } = useChat();
  const [showReactions, setShowReactions] = useState(false);

  const isSent = message.senderId === user?.userId;
  const msgIdStr = message.id.toString();
  const reaction = reactions.find((r) => r.messageId === msgIdStr);

  return (
    <div
      className={`flex ${isSent ? "justify-end" : "justify-start"} mb-1 group`}
    >
      <div className="relative max-w-[65%]">
        {/* Reaction button on hover */}
        <button
          type="button"
          aria-label="Add reaction"
          onClick={() => setShowReactions((v) => !v)}
          className={`absolute top-1 ${isSent ? "-left-8" : "-right-8"} opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-sm hover:bg-gray-50 z-10`}
        >
          😀
        </button>

        {/* Reaction picker */}
        {showReactions && (
          <div
            className={`absolute ${isSent ? "right-0" : "left-0"} -top-10 bg-white rounded-full shadow-lg border border-gray-100 flex items-center px-2 py-1 gap-1 z-20`}
          >
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  addReaction(msgIdStr, emoji);
                  setShowReactions(false);
                }}
                className="text-lg hover:scale-125 transition-transform leading-none p-0.5"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Click outside to close */}
        {showReactions && (
          // biome-ignore lint/a11y/useKeyWithClickEvents: overlay for click outside
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowReactions(false)}
          />
        )}

        {/* Bubble */}
        <div
          className={`px-3 py-2 rounded-xl shadow-sm text-sm relative ${
            isSent ? "rounded-tr-sm" : "bg-white rounded-tl-sm"
          }`}
          style={
            isSent ? { backgroundColor: "oklch(0.88 0.07 150)" } : undefined
          }
        >
          <p className="whitespace-pre-wrap break-words text-gray-800 leading-relaxed">
            {message.content}
          </p>
          <div className="flex items-center justify-end gap-1 mt-1">
            <span className="text-[10px] text-gray-500 leading-none">
              {formatMsgTime(message.timestamp)}
            </span>
            {isSent && <StatusIcon status={message.status} />}
          </div>
        </div>

        {/* Reaction badge */}
        {reaction && (
          <div
            className={`absolute -bottom-3 ${isSent ? "right-1" : "left-1"} bg-white rounded-full shadow border border-gray-100 px-1.5 py-0.5 text-sm leading-none`}
          >
            {reaction.emoji}
          </div>
        )}
      </div>
    </div>
  );
}
