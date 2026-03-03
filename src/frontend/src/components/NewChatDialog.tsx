import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { UserProfile } from "../backend.d.ts";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { getAvatarColor, getInitials } from "../context/ChatContext";
import { UserAvatar } from "./Avatar";

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewChatDialog({ open, onOpenChange }: NewChatDialogProps) {
  const { allUsers, setActiveConversation, getOrCreateConversation } =
    useChat();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  const contacts = useMemo(() => {
    const q = search.toLowerCase().trim();
    return allUsers.filter(
      (u) =>
        u.userId !== user?.userId &&
        (u.displayName.toLowerCase().includes(q) || u.phoneNumber.includes(q)),
    );
  }, [allUsers, user, search]);

  const handleSelectContact = async (contact: UserProfile) => {
    if (loading) return;
    setLoading(contact.userId);
    try {
      const convId = await getOrCreateConversation(contact.userId);
      if (convId !== null) {
        setActiveConversation(convId);
        onOpenChange(false);
      }
    } finally {
      setLoading(null);
      setSearch("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="new_chat.dialog"
        className="sm:max-w-[400px] p-0 overflow-hidden"
      >
        <DialogHeader className="px-4 pt-4 pb-2">
          <DialogTitle>New Chat</DialogTitle>
        </DialogHeader>

        {/* Search */}
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 rounded-full px-3 py-2 bg-gray-50 border border-gray-200">
            <Search size={15} className="text-gray-400 shrink-0" />
            <input
              data-ocid="new_chat.search_input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Contact list */}
        <div className="max-h-72 overflow-y-auto pb-2">
          {contacts.length === 0 ? (
            <div
              data-ocid="new_chat.empty_state"
              className="py-8 text-center text-sm text-gray-400"
            >
              No contacts found
            </div>
          ) : (
            contacts.map((contact, i) => (
              <button
                key={contact.userId}
                type="button"
                data-ocid={`new_chat.contact.item.${i + 1}`}
                onClick={() => handleSelectContact(contact)}
                disabled={loading === contact.userId}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors disabled:opacity-50 text-left"
              >
                <UserAvatar
                  initials={getInitials(contact.displayName)}
                  color={getAvatarColor(contact.userId)}
                  online={contact.isOnline}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {contact.displayName}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {contact.phoneNumber}
                  </p>
                </div>
                {contact.isOnline && (
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: "oklch(0.92 0.05 150)",
                      color: "oklch(0.42 0.16 148)",
                    }}
                  >
                    Online
                  </span>
                )}
              </button>
            ))
          )}
        </div>

        <div className="h-2" />
      </DialogContent>
    </Dialog>
  );
}
