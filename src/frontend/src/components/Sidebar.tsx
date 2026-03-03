import { MessageSquarePlus, Search, Settings } from "lucide-react";
import { useChat } from "../context/ChatContext";
import { UserAvatar } from "./Avatar";
import { ConversationItem } from "./ConversationItem";

export function Sidebar() {
  const { state, filteredConversations, setSearchQuery, getContact } =
    useChat();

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
        <UserAvatar initials="YO" color="bg-emerald-600" size="md" />
        <div className="flex gap-1">
          <button
            type="button"
            data-ocid="sidebar.new_chat_button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="New chat"
          >
            <MessageSquarePlus size={20} />
          </button>
          <button
            type="button"
            data-ocid="sidebar.settings_button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Settings"
          >
            <Settings size={20} />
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
            value={state.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder:text-muted-foreground outline-none border-none"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredConversations.length === 0 ? (
          <div
            data-ocid="sidebar.empty_state"
            className="flex flex-col items-center justify-center py-16 px-6 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <Search size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              No conversations found
            </p>
            <p className="text-xs text-muted-foreground">
              Try searching for a different name or message
            </p>
          </div>
        ) : (
          filteredConversations.map((conv, i) => {
            const contact = getContact(conv.contactId);
            if (!contact) return null;
            return (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                contact={contact}
                index={i + 1}
                isActive={conv.id === state.activeConversationId}
              />
            );
          })
        )}
      </div>
    </aside>
  );
}
