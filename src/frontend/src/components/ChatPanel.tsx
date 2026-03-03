import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  MessageCircle,
  MoreVertical,
  Phone,
  Search,
  Send,
  Video,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useChat } from "../context/ChatContext";
import type { Message } from "../data/mockData";
import { UserAvatar } from "./Avatar";
import { EmojiPicker } from "./EmojiPicker";
import { MessageBubble } from "./MessageBubble";

interface DateGroup {
  dateLabel: string;
  messages: Message[];
}

function getDateLabel(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (msgDay.getTime() === today.getTime()) return "Today";
  if (msgDay.getTime() === yesterday.getTime()) return "Yesterday";

  const diffDays = Math.floor((today.getTime() - msgDay.getTime()) / 86400000);
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "long" });
  }
  return date.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function groupMessagesByDate(messages: Message[]): DateGroup[] {
  const groups: DateGroup[] = [];
  let currentLabel = "";

  for (const msg of messages) {
    const label = getDateLabel(msg.timestamp);
    if (label !== currentLabel) {
      currentLabel = label;
      groups.push({ dateLabel: label, messages: [msg] });
    } else {
      groups[groups.length - 1].messages.push(msg);
    }
  }

  return groups;
}

function DateSeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center my-4">
      <span className="bg-white/80 backdrop-blur-sm text-xs text-gray-500 px-3 py-1 rounded-full shadow-sm font-medium">
        {label}
      </span>
    </div>
  );
}

interface ChatPanelProps {
  onBack?: () => void;
  isMobile?: boolean;
}

export function ChatPanel({ onBack, isMobile }: ChatPanelProps) {
  const { activeConversation, activeContact, sendMessage } = useChat();
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [inputText, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputText(e.target.value);
      const ta = e.target;
      ta.style.height = "auto";
      ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`;
    },
    [],
  );

  const appendEmoji = useCallback((emoji: string) => {
    setInputText((prev) => prev + emoji);
    textareaRef.current?.focus();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message count change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length]);

  // No conversation selected
  if (!activeConversation || !activeContact) {
    return (
      <div
        data-ocid="chat.empty_state"
        className="flex-1 flex flex-col items-center justify-center wa-chat-background"
      >
        <div className="flex flex-col items-center gap-4 text-center max-w-xs">
          <div className="relative">
            <MessageCircle
              size={88}
              style={{ color: "oklch(0.55 0.17 150)", opacity: 0.25 }}
            />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              WhatsApp Web
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Send and receive messages without keeping your phone online.
              <br />
              Use WhatsApp on up to 4 linked devices.
            </p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            <p className="text-xs text-muted-foreground">
              End-to-end encrypted
            </p>
            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
          </div>
        </div>
      </div>
    );
  }

  const groups = groupMessagesByDate(activeConversation.messages);

  return (
    <div data-ocid="chat.panel" className="flex-1 flex flex-col min-h-0">
      {/* Chat Header */}
      <div
        className="flex items-center gap-3 px-4 py-2 shadow-sm shrink-0"
        style={{ backgroundColor: "oklch(0.35 0.12 150)" }}
      >
        {isMobile && (
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors mr-1"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        <UserAvatar
          initials={activeContact.initials}
          color={activeContact.avatarColor}
          online={activeContact.online}
        />

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white leading-tight">
            {activeContact.name}
          </p>
          <p className="text-xs text-green-200 leading-tight">
            {activeContact.online
              ? "online"
              : (activeContact.lastSeen ?? "offline")}
          </p>
        </div>

        <div className="flex gap-1 items-center">
          <button
            type="button"
            data-ocid="chat.search_button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Search"
          >
            <Search size={18} />
          </button>
          <button
            type="button"
            data-ocid="chat.call_button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Voice call"
          >
            <Phone size={18} />
          </button>
          <button
            type="button"
            data-ocid="chat.video_button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Video call"
          >
            <Video size={18} />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                data-ocid="chat.menu_button"
                className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                title="Menu"
              >
                <MoreVertical size={18} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Contact info</DropdownMenuItem>
              <DropdownMenuItem>Select messages</DropdownMenuItem>
              <DropdownMenuItem>Mute notifications</DropdownMenuItem>
              <DropdownMenuItem>Clear chat</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto scrollbar-thin px-4 md:px-16 py-4"
        style={{ backgroundColor: "oklch(0.95 0.01 220)" }}
      >
        {groups.map((group) => (
          <div key={group.dateLabel}>
            <DateSeparator label={group.dateLabel} />
            {group.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </div>
        ))}
        <div ref={bottomRef} className="h-1" />
      </div>

      {/* Input Area */}
      <div
        className="flex items-end gap-2 px-4 py-3 shrink-0"
        style={{ backgroundColor: "oklch(0.96 0 0)" }}
      >
        <EmojiPicker onSelect={appendEmoji} />

        <textarea
          data-ocid="chat.message_input"
          ref={textareaRef}
          value={inputText}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type a message"
          rows={1}
          className="flex-1 resize-none rounded-3xl px-4 py-2.5 bg-white border border-gray-200 outline-none text-sm text-gray-800 placeholder:text-muted-foreground max-h-32 overflow-y-auto leading-relaxed"
          style={{ minHeight: "40px" }}
        />

        <button
          type="button"
          data-ocid="chat.send_button"
          onClick={handleSend}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:opacity-90 transition-opacity shrink-0"
          style={{ backgroundColor: "oklch(0.55 0.17 150)" }}
          title="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
