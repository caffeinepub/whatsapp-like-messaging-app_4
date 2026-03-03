import { Check, CheckCheck } from "lucide-react";
import type { Conversation, UserProfile } from "../backend.d.ts";
import { useChat } from "../context/ChatContext";
import { getAvatarColor, getInitials } from "../context/ChatContext";
import { UserAvatar } from "./Avatar";

interface ConversationItemProps {
  conversation: Conversation;
  contact: UserProfile;
  index: number;
  unreadCount: number;
}

function formatConvTime(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1_000_000);
  const now = new Date();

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

  const diff = now.getTime() - date.getTime();
  const dayMs = 86400000;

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

export function ConversationItem({
  conversation,
  contact,
  index,
  unreadCount,
}: ConversationItemProps) {
  const { setActiveConversation, activeConversationId } = useChat();
  const isActive = conversation.id === activeConversationId;

  const initials = getInitials(contact.displayName);
  const avatarColor = getAvatarColor(contact.userId);

  return (
    <button
      type="button"
      data-ocid={`sidebar.conversation.item.${index}`}
      onClick={() => setActiveConversation(conversation.id)}
      className={`w-full text-left flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 transition-colors
        ${isActive ? "wa-active-conv" : "wa-hover-conv hover:bg-gray-50"}`}
    >
      <UserAvatar
        initials={initials}
        color={avatarColor}
        online={contact.isOnline}
      />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline gap-2">
          <span className="font-semibold text-sm truncate text-gray-900">
            {contact.displayName}
          </span>
          <span
            className="text-xs shrink-0 ml-1"
            style={{
              color: unreadCount > 0 ? "oklch(0.52 0.18 148)" : undefined,
            }}
          >
            {unreadCount > 0 ? (
              <span style={{ color: "oklch(0.52 0.18 148)" }}>
                {formatConvTime(conversation.createdAt)}
              </span>
            ) : (
              <span className="text-muted-foreground">
                {formatConvTime(conversation.createdAt)}
              </span>
            )}
          </span>
        </div>
        <div className="flex justify-between items-center mt-0.5 gap-2">
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <p className="text-sm text-muted-foreground truncate">
              {contact.isOnline ? "online" : `${contact.phoneNumber}`}
            </p>
          </div>
          {unreadCount > 0 && (
            <span
              data-ocid={`sidebar.conversation.badge.${index}`}
              className="shrink-0 min-w-[20px] h-5 rounded-full flex items-center justify-center text-[11px] font-semibold text-white px-1.5"
              style={{ backgroundColor: "oklch(0.52 0.18 148)" }}
            >
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
