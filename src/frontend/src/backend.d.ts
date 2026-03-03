import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = string;
export interface TypingIndicator {
    userId: UserId;
    conversationId: ConversationId;
    isTyping: boolean;
}
export type Time = bigint;
export type MessageId = bigint;
export interface Message {
    id: MessageId;
    status: MessageStatus;
    content: string;
    conversationId: ConversationId;
    timestamp: Time;
    senderId: UserId;
}
export interface Conversation {
    id: ConversationId;
    participantA: UserId;
    participantB: UserId;
    createdAt: Time;
}
export interface UserProfile {
    displayName: string;
    userId: UserId;
    isOnline: boolean;
    phoneNumber: string;
    lastSeen: Time;
}
export type ConversationId = bigint;
export enum MessageStatus {
    read = "read",
    sent = "sent",
    delivered = "delivered"
}
export interface backendInterface {
    createConversation(participantA: UserId, participantB: UserId): Promise<Conversation | null>;
    createUser(userId: UserId, phoneNumber: string, displayName: string): Promise<boolean>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getConversation(conversationId: ConversationId): Promise<Conversation | null>;
    getConversations(userId: UserId): Promise<Array<Conversation>>;
    getLastNMessages(conversationId: ConversationId, n: bigint): Promise<Array<Message>>;
    getLastSeen(userId: UserId): Promise<Time | null>;
    getMessages(conversationId: ConversationId): Promise<Array<Message>>;
    getTypingIndicator(conversationId: ConversationId): Promise<TypingIndicator | null>;
    getUserPresence(userId: UserId): Promise<boolean | null>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    ping(): Promise<void>;
    sendMessage(conversationId: ConversationId, senderId: UserId, content: string): Promise<Message | null>;
    setTypingIndicator(userId: UserId, conversationId: ConversationId, isTyping: boolean): Promise<void>;
    setUserOffline(userId: UserId): Promise<boolean>;
    setUserOnline(userId: UserId): Promise<boolean>;
    updateMessageStatus(conversationId: ConversationId, messageId: MessageId, status: MessageStatus): Promise<boolean>;
}
