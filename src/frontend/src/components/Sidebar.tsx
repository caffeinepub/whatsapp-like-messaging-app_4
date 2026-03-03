import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, MessageSquarePlus, Search, Users } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { getAvatarColor, getInitials } from "../context/ChatContext";
import { UserAvatar } from "./Avatar";
import { ConversationItem } from "./ConversationItem";
import { NewChatDialog } from "./NewChatDialog";

export function Sidebar() {
  const { filteredConversations, setSearchQuery, searchQuery, isLoading } =
    useChat();
  const { user, logout } = useAuth();
  const [newChatOpen, setNewChatOpen] = useState(false);

  const userInitials = user ? getInitials(user.displayName) : "?";
  const userAvatarColor = user ? getAvatarColor(user.userId) : "bg-gray-400";

  return (
    <aside
      data-ocid="sidebar.panel"
      className="flex flex-col w-full md:w-[380px] shrink-0 border-r border-gray-200 bg-white"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ backgroundColor: "oklch(0.35 0.12 150)" }}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-ocid="sidebar.user_button"
              className="focus:outline-none rounded-full ring-2 ring-transparent hover:ring-white/30 transition-all"
              title={user?.displayName ?? "Profile"}
            >
              <UserAvatar
                initials={userInitials}
                color={userAvatarColor}
                size="md"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <div className="px-3 py-2">
              <p className="font-semibold text-sm text-gray-900 truncate">
                {user?.displayName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.phoneNumber}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-ocid="sidebar.logout_button"
              onClick={logout}
              className="text-red-500 focus:text-red-500 focus:bg-red-50 gap-2"
            >
              <LogOut size={14} />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex gap-1">
          <button
            type="button"
            data-ocid="sidebar.new_chat_button"
            onClick={() => setNewChatOpen(true)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="New chat"
          >
            <MessageSquarePlus size={20} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 bg-white">
        <div
          className="relative flex items-center rounded-full px-3 py-1.5 gap-2"
          style={{ backgroundColor: "oklch(0.96 0 0)" }}
        >
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input
            data-ocid="sidebar.search_input"
            type="text"
            placeholder="Search or start new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder:text-muted-foreground outline-none border-none"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div
        data-ocid="sidebar.conversation_list"
        className="flex-1 overflow-y-auto scrollbar-thin"
      >
        {isLoading ? (
          <div className="px-4 py-3 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div
            data-ocid="sidebar.empty_state"
            className="flex flex-col items-center justify-center py-16 px-6 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <Users size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              No conversations yet
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Start a new chat to get going
            </p>
            <button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="text-sm font-medium px-4 py-2 rounded-full text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "oklch(0.52 0.18 148)" }}
            >
              New Chat
            </button>
          </div>
        ) : (
          filteredConversations.map(
            ({ conversation, contact, unreadCount }, i) => (
              <ConversationItem
                key={conversation.id.toString()}
                conversation={conversation}
                contact={contact}
                index={i + 1}
                unreadCount={unreadCount}
              />
            ),
          )
        )}
      </div>

      {/* User info footer */}
      {user && (
        <div
          className="px-4 py-2.5 border-t border-gray-100 flex items-center gap-3"
          style={{ backgroundColor: "oklch(0.98 0 0)" }}
        >
          <UserAvatar
            initials={userInitials}
            color={userAvatarColor}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">
              {user.displayName}
            </p>
            <p className="text-[11px] text-gray-400 truncate">
              {user.phoneNumber}
            </p>
          </div>
          <button
            type="button"
            data-ocid="sidebar.logout_button"
            onClick={logout}
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Log out"
          >
            <LogOut size={14} />
          </button>
        </div>
      )}

      {/* New Chat dialog */}
      <NewChatDialog open={newChatOpen} onOpenChange={setNewChatOpen} />
    </aside>
  );
}
