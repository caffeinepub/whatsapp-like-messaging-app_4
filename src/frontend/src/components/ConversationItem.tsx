import { Check, CheckCheck } from "lucide-react";
import { useChat } from "../context/ChatContext";
import type { Contact, Conversation } from "../data/mockData";
import { UserAvatar } from "./Avatar";

interface ConversationItemProps {
  conversation: Conversation;
  contact: Contact;
  index: number;
  isActive: boolean;
}

function formatConvTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const dayMs = 86400000;

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (isYesterday) {
    return "Yesterday";
  }
  if (diff < 7 * dayMs) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function StatusTick({ status }: { status: "sent" | "delivered" | "read" }) {
  if (status === "sent") {
    return <Check size={14} className="text-muted-foreground shrink-0" />;
  }
  if (status === "delivered") {
    return <CheckCheck size={14} className="text-muted-foreground shrink-0" />;
  }
  return <CheckCheck size={14} className="text-blue-500 shrink-0" />;
}

export function ConversationItem({
  conversation,
  contact,
  index,
  isActive,
}: ConversationItemProps) {
  const { setActiveConversation } = useChat();
  const lastMsg = conversation.lastMessage;

  return (
    <button
      type="button"
      data-ocid={`conversation.item.${index}`}
      onClick={() => setActiveConversation(conversation.id)}
      className={`w-full text-left flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 transition-colors
        ${isActive ? "wa-active-conv" : "wa-hover-conv hover:bg-gray-50"}`}
    >
      <UserAvatar
        initials={contact.initials}
        color={contact.avatarColor}
        online={contact.online}
      />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline gap-2">
          <span className="font-semibold text-sm truncate text-gray-900">
            {contact.name}
          </span>
          {lastMsg && (
            <span
              className="text-xs shrink-0 ml-1"
              style={{
                color:
                  conversation.unreadCount > 0
                    ? "oklch(0.52 0.18 148)"
                    : undefined,
              }}
            >
              {!conversation.unreadCount && (
                <span className="text-muted-foreground">
                  {formatConvTime(lastMsg.timestamp)}
                </span>
              )}
              {conversation.unreadCount > 0 &&
                formatConvTime(lastMsg.timestamp)}
            </span>
          )}
        </div>
        <div className="flex justify-between items-center mt-0.5 gap-2">
          <div className="flex items-center gap-1 flex-1 min-w-0">
            {lastMsg?.senderId === "me" && (
              <StatusTick status={lastMsg.status} />
            )}
            <p className="text-sm text-muted-foreground truncate">
              {lastMsg?.text ?? ""}
            </p>
          </div>
          {conversation.unreadCount > 0 && (
            <span
              data-ocid={`conversation.badge.${index}`}
              className="shrink-0 min-w-[20px] h-5 rounded-full flex items-center justify-center text-[11px] font-semibold text-white px-1.5"
              style={{ backgroundColor: "oklch(0.52 0.18 148)" }}
            >
              {conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
