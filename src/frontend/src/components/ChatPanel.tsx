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
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useChat } from "../context/ChatContext";
import { getAvatarColor, getInitials } from "../context/ChatContext";
import { UserAvatar } from "./Avatar";
import { EmojiPicker } from "./EmojiPicker";
import { MessageBubble } from "./MessageBubble";

function getDateLabel(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1_000_000);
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

function DateSeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center my-4">
      <span className="bg-white/80 backdrop-blur-sm text-xs text-gray-500 px-3 py-1 rounded-full shadow-sm font-medium">
        {label}
      </span>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start mb-2">
      <div className="bg-white rounded-xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: "oklch(0.65 0 0)" }}
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 0.7,
              repeat: Number.POSITIVE_INFINITY,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );
}

interface ChatPanelProps {
  onBack?: () => void;
  isMobile?: boolean;
}

export function ChatPanel({ onBack, isMobile }: ChatPanelProps) {
  const {
    activeConversation,
    activeContact,
    messages,
    isTyping,
    sendMessage,
    startCall,
  } = useChat();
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
  }, [messages.length, isTyping]);

  // Group messages by date
  const groups: Array<{ dateLabel: string; messageIndices: number[] }> = [];
  let currentLabel = "";
  for (let i = 0; i < messages.length; i++) {
    const label = getDateLabel(messages[i].timestamp);
    if (label !== currentLabel) {
      currentLabel = label;
      groups.push({ dateLabel: label, messageIndices: [i] });
    } else {
      groups[groups.length - 1].messageIndices.push(i);
    }
  }

  const contactName = activeContact?.displayName ?? "";
  const contactInitials = getInitials(contactName);
  const contactAvatarColor = activeContact
    ? getAvatarColor(activeContact.userId)
    : "bg-gray-400";
  const contactOnline = activeContact?.isOnline ?? false;
  const contactLastSeen = activeContact?.lastSeen
    ? new Date(Number(activeContact.lastSeen) / 1_000_000).toLocaleTimeString(
        [],
        { hour: "2-digit", minute: "2-digit" },
      )
    : null;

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
              WaChat
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Select a conversation to start chatting.
              <br />
              Your messages are end-to-end encrypted.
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
          initials={contactInitials}
          color={contactAvatarColor}
          online={contactOnline}
        />

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white leading-tight">
            {contactName}
          </p>
          <p className="text-xs text-green-200 leading-tight">
            {isTyping
              ? "typing..."
              : contactOnline
                ? "online"
                : contactLastSeen
                  ? `last seen today at ${contactLastSeen}`
                  : "offline"}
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
            data-ocid="chat.voice_call_button"
            onClick={() => startCall("voice", activeContact)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Voice call"
          >
            <Phone size={18} />
          </button>
          <button
            type="button"
            data-ocid="chat.video_call_button"
            onClick={() => startCall("video", activeContact)}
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
        {messages.length === 0 ? (
          <div
            data-ocid="chat.messages.empty_state"
            className="flex flex-col items-center justify-center h-full py-16 text-center"
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
              style={{ backgroundColor: "oklch(0.92 0.03 150)" }}
            >
              <MessageCircle
                size={24}
                style={{ color: "oklch(0.52 0.18 148)" }}
              />
            </div>
            <p className="text-sm text-gray-500">
              No messages yet. Say hello! 👋
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.dateLabel}>
              <DateSeparator label={group.dateLabel} />
              {group.messageIndices.map((idx) => (
                <MessageBubble
                  key={messages[idx].id.toString()}
                  message={messages[idx]}
                />
              ))}
            </div>
          ))
        )}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
            >
              <TypingIndicator />
            </motion.div>
          )}
        </AnimatePresence>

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
