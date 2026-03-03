import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  Conversation,
  Message,
  MessageStatus,
  UserProfile,
} from "../backend.d.ts";
import { useActor } from "../hooks/useActor";
import {
  useCreateConversation,
  useGetAllUsers,
  useGetConversations,
  useGetMessages,
  useGetTypingIndicator,
  useSendMessage,
  useSetTypingIndicator,
  useUpdateMessageStatus,
} from "../hooks/useQueries";
import { useAuth } from "./AuthContext";

// ── Demo seed contacts ─────────────────────────────────────────────────────────
export const DEMO_CONTACTS: Array<{
  userId: string;
  phoneNumber: string;
  displayName: string;
}> = [
  { userId: "+19995550001", phoneNumber: "+19995550001", displayName: "Alice" },
  { userId: "+19995550002", phoneNumber: "+19995550002", displayName: "Bob" },
  {
    userId: "+19995550003",
    phoneNumber: "+19995550003",
    displayName: "Charlie",
  },
  { userId: "+19995550004", phoneNumber: "+19995550004", displayName: "Diana" },
];

// ── Avatar helpers ─────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  "bg-purple-500",
  "bg-blue-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-red-500",
  "bg-yellow-600",
];

export function getAvatarColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ── Types ──────────────────────────────────────────────────────────────────────
export type CallType = "voice" | "video";
export type CallState = "idle" | "incoming" | "active";

export interface CallInfo {
  type: CallType;
  state: CallState;
  contact: UserProfile | null;
}

export interface MessageReaction {
  messageId: string;
  emoji: string;
}

// ── Context interface ──────────────────────────────────────────────────────────
interface ChatContextValue {
  // Data
  allUsers: UserProfile[];
  conversations: Conversation[];
  activeConversationId: bigint | null;
  activeConversation: Conversation | null;
  activeContact: UserProfile | null;
  messages: Message[];
  searchQuery: string;
  isTyping: boolean;
  reactions: MessageReaction[];

  // Call
  callInfo: CallInfo;

  // Actions
  setActiveConversation: (id: bigint | null) => void;
  setSearchQuery: (q: string) => void;
  sendMessage: (text: string) => void;
  startCall: (type: CallType, contact: UserProfile) => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  addReaction: (messageId: string, emoji: string) => void;
  getOrCreateConversation: (otherUserId: string) => Promise<bigint | null>;

  // Derived / UI
  filteredConversations: Array<{
    conversation: Conversation;
    contact: UserProfile;
    lastMessage: Message | null;
    unreadCount: number;
  }>;

  // Loading
  isLoading: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────────────────────
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { actor } = useActor();
  const [activeConversationId, setActiveConversationId] = useState<
    bigint | null
  >(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [callInfo, setCallInfo] = useState<CallInfo>({
    type: "voice",
    state: "idle",
    contact: null,
  });
  const [reactions, setReactions] = useState<MessageReaction[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [lastReadMessageId, setLastReadMessageId] = useState<
    Record<string, bigint>
  >({});

  // Seed demo contacts flag
  const seededRef = useRef(false);

  // ── Backend hooks ────────────────────────────────────────────────────────────
  const { data: allUsers = [], isLoading: usersLoading } = useGetAllUsers();
  const { data: conversations = [], isLoading: convsLoading } =
    useGetConversations(user?.userId ?? null);
  const { data: messages = [] } = useGetMessages(activeConversationId);
  const { data: typingData } = useGetTypingIndicator(activeConversationId);
  const { mutateAsync: sendMessageMutation } = useSendMessage();
  const { mutateAsync: createConversationMutation } = useCreateConversation();
  const { mutateAsync: updateStatus } = useUpdateMessageStatus();
  const { mutateAsync: setTyping } = useSetTypingIndicator();

  // ── Seed demo contacts ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!actor || !user || seededRef.current || usersLoading) return;
    seededRef.current = true;

    const existingIds = new Set(allUsers.map((u) => u.userId));
    const toCreate = DEMO_CONTACTS.filter(
      (c) => c.userId !== user.userId && !existingIds.has(c.userId),
    );

    for (const c of toCreate) {
      actor.createUser(c.userId, c.phoneNumber, c.displayName).catch(() => {});
    }
  }, [actor, user, allUsers, usersLoading]);

  // ── Compute typing indicator ────────────────────────────────────────────────
  const isTyping = useMemo(() => {
    if (!typingData || !user) return false;
    return (
      typingData.isTyping &&
      typingData.userId !== user.userId &&
      typingData.conversationId === activeConversationId
    );
  }, [typingData, user, activeConversationId]);

  // ── Active contact ───────────────────────────────────────────────────────────
  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );

  const activeContact = useMemo(() => {
    if (!activeConversation || !user) return null;
    const otherId =
      activeConversation.participantA === user.userId
        ? activeConversation.participantB
        : activeConversation.participantA;
    return allUsers.find((u) => u.userId === otherId) ?? null;
  }, [activeConversation, user, allUsers]);

  // ── Mark messages read when opening conversation ─────────────────────────────
  useEffect(() => {
    if (!activeConversationId || !user || messages.length === 0) return;
    const last = messages[messages.length - 1];
    const prevLastId = lastReadMessageId[activeConversationId.toString()];
    if (last && last.id !== prevLastId && last.senderId !== user.userId) {
      setLastReadMessageId((prev) => ({
        ...prev,
        [activeConversationId.toString()]: last.id,
      }));
      updateStatus({
        conversationId: activeConversationId,
        messageId: last.id,
        status: "read" as MessageStatus,
      }).catch(() => {});
    }
  }, [messages, activeConversationId, user, lastReadMessageId, updateStatus]);

  // ── Track unread counts ───────────────────────────────────────────────────────
  // Conversations currently open are auto-marked as read above.
  // Tracking additional unread is left to future polling logic.

  // ── Simulate incoming call ────────────────────────────────────────────────────
  useEffect(() => {
    if (callInfo.state !== "idle" || allUsers.length === 0 || !user) return;
    const others = allUsers.filter(
      (u) => u.userId !== user.userId && u.displayName !== "",
    );
    if (others.length === 0) return;

    const timer = setTimeout(
      () => {
        if (callInfo.state !== "idle") return;
        const caller = others[Math.floor(Math.random() * others.length)];
        setCallInfo({ type: "voice", state: "incoming", contact: caller });
      },
      15_000 + Math.random() * 10_000,
    );
    return () => clearTimeout(timer);
  }, [allUsers, user, callInfo.state]);

  // ── Actions ───────────────────────────────────────────────────────────────────
  const setActiveConversation = useCallback((id: bigint | null) => {
    setActiveConversationId(id);
    if (id !== null) {
      // Clear unread for this conversation
      setUnreadCounts((prev) => ({
        ...prev,
        [id.toString()]: 0,
      }));
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!user || !activeConversationId || !text.trim()) return;
      try {
        await sendMessageMutation({
          conversationId: activeConversationId,
          senderId: user.userId,
          content: text.trim(),
        });
        // Simulate typing from other side after ~1.5s
        const conv = conversations.find((c) => c.id === activeConversationId);
        if (!conv) return;
        const otherId =
          conv.participantA === user.userId
            ? conv.participantB
            : conv.participantA;
        setTimeout(
          () => {
            setTyping({
              userId: otherId,
              conversationId: activeConversationId,
              isTyping: true,
            }).catch(() => {});
            setTimeout(
              () => {
                setTyping({
                  userId: otherId,
                  conversationId: activeConversationId,
                  isTyping: false,
                }).catch(() => {});
              },
              2_000 + Math.random() * 2_000,
            );
          },
          1_200 + Math.random() * 800,
        );
      } catch {
        // ignore
      }
    },
    [user, activeConversationId, sendMessageMutation, setTyping, conversations],
  );

  const getOrCreateConversation = useCallback(
    async (otherUserId: string): Promise<bigint | null> => {
      if (!user) return null;
      const existing = conversations.find(
        (c) =>
          (c.participantA === user.userId && c.participantB === otherUserId) ||
          (c.participantB === user.userId && c.participantA === otherUserId),
      );
      if (existing) return existing.id;
      try {
        const conv = await createConversationMutation({
          participantA: user.userId,
          participantB: otherUserId,
        });
        return conv?.id ?? null;
      } catch {
        return null;
      }
    },
    [user, conversations, createConversationMutation],
  );

  const startCall = useCallback((type: CallType, contact: UserProfile) => {
    setCallInfo({ type, state: "active", contact });
  }, []);

  const acceptCall = useCallback(() => {
    setCallInfo((prev) => ({ ...prev, state: "active" }));
  }, []);

  const declineCall = useCallback(() => {
    setCallInfo({ type: "voice", state: "idle", contact: null });
  }, []);

  const endCall = useCallback(() => {
    setCallInfo({ type: "voice", state: "idle", contact: null });
  }, []);

  const addReaction = useCallback((messageId: string, emoji: string) => {
    setReactions((prev) => {
      const existing = prev.find((r) => r.messageId === messageId);
      if (existing) {
        return prev.map((r) =>
          r.messageId === messageId ? { ...r, emoji } : r,
        );
      }
      return [...prev, { messageId, emoji }];
    });
  }, []);

  // ── Filtered conversations ────────────────────────────────────────────────────
  const filteredConversations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return conversations
      .map((conv) => {
        if (!user) return null;
        const otherId =
          conv.participantA === user.userId
            ? conv.participantB
            : conv.participantA;
        const contact = allUsers.find((u) => u.userId === otherId);
        if (!contact) return null;
        if (
          q &&
          !contact.displayName.toLowerCase().includes(q) &&
          !contact.phoneNumber.includes(q)
        )
          return null;
        return {
          conversation: conv,
          contact,
          lastMessage: null as Message | null,
          unreadCount: unreadCounts[conv.id.toString()] ?? 0,
        };
      })
      .filter(Boolean) as Array<{
      conversation: Conversation;
      contact: UserProfile;
      lastMessage: Message | null;
      unreadCount: number;
    }>;
  }, [conversations, allUsers, user, searchQuery, unreadCounts]);

  const value: ChatContextValue = {
    allUsers,
    conversations,
    activeConversationId,
    activeConversation,
    activeContact,
    messages,
    searchQuery,
    isTyping,
    reactions,
    callInfo,
    setActiveConversation,
    setSearchQuery,
    sendMessage,
    startCall,
    acceptCall,
    declineCall,
    endCall,
    addReaction,
    getOrCreateConversation,
    filteredConversations,
    isLoading: usersLoading || convsLoading,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
