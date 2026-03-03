import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Conversation,
  Message,
  MessageStatus,
  UserProfile,
} from "../backend";
import { useActor } from "./useActor";

// ── Users ─────────────────────────────────────────────────────────────────────

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
    staleTime: 10_000,
  });
}

export function useGetUserProfile(userId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["user", userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
    staleTime: 10_000,
  });
}

export function useCreateUser() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      phoneNumber,
      displayName,
    }: {
      userId: string;
      phoneNumber: string;
      displayName: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createUser(userId, phoneNumber, displayName);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

// ── Conversations ──────────────────────────────────────────────────────────────

export function useGetConversations(userId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Conversation[]>({
    queryKey: ["conversations", userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getConversations(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
    refetchInterval: 3_000,
  });
}

export function useCreateConversation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      participantA,
      participantB,
    }: {
      participantA: string;
      participantB: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createConversation(participantA, participantB);
    },
    onSuccess: (_, { participantA }) =>
      qc.invalidateQueries({ queryKey: ["conversations", participantA] }),
  });
}

// ── Messages ──────────────────────────────────────────────────────────────────

export function useGetMessages(conversationId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Message[]>({
    queryKey: ["messages", conversationId?.toString()],
    queryFn: async () => {
      if (!actor || conversationId === null) return [];
      return actor.getMessages(conversationId);
    },
    enabled: !!actor && !isFetching && conversationId !== null,
    refetchInterval: 3_000,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      conversationId,
      senderId,
      content,
    }: {
      conversationId: bigint;
      senderId: string;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.sendMessage(conversationId, senderId, content);
    },
    onSuccess: (_, { conversationId }) => {
      qc.invalidateQueries({
        queryKey: ["messages", conversationId.toString()],
      });
    },
  });
}

export function useUpdateMessageStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      conversationId,
      messageId,
      status,
    }: {
      conversationId: bigint;
      messageId: bigint;
      status: MessageStatus;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateMessageStatus(conversationId, messageId, status);
    },
    onSuccess: (_, { conversationId }) => {
      qc.invalidateQueries({
        queryKey: ["messages", conversationId.toString()],
      });
    },
  });
}

// ── Presence / Typing ─────────────────────────────────────────────────────────

export function useSetUserOnline() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) return;
      return actor.setUserOnline(userId);
    },
  });
}

export function useSetUserOffline() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) return;
      return actor.setUserOffline(userId);
    },
  });
}

export function useSetTypingIndicator() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      userId,
      conversationId,
      isTyping,
    }: {
      userId: string;
      conversationId: bigint;
      isTyping: boolean;
    }) => {
      if (!actor) return;
      return actor.setTypingIndicator(userId, conversationId, isTyping);
    },
  });
}

export function useGetTypingIndicator(conversationId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["typing", conversationId?.toString()],
    queryFn: async () => {
      if (!actor || conversationId === null) return null;
      return actor.getTypingIndicator(conversationId);
    },
    enabled: !!actor && !isFetching && conversationId !== null,
    refetchInterval: 2_000,
  });
}

export function useGetUserPresence(userId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<boolean | null>({
    queryKey: ["presence", userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserPresence(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
    refetchInterval: 5_000,
  });
}
