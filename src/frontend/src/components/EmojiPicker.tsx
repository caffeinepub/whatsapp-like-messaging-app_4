import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Smile } from "lucide-react";
import { useState } from "react";

const EMOJIS = [
  "😀",
  "😂",
  "😍",
  "🥰",
  "😎",
  "🤔",
  "👍",
  "❤️",
  "🔥",
  "✨",
  "🎉",
  "😊",
  "🙏",
  "👋",
  "🤩",
  "😅",
  "💪",
  "🌟",
  "😭",
  "🥺",
  "😤",
  "🫡",
  "💯",
  "🎊",
  "🤝",
  "😏",
  "👀",
  "🤣",
  "🥳",
  "😇",
  "🫶",
  "💬",
  "📱",
  "🌹",
  "💎",
  "🚀",
  "⚡",
  "🎯",
  "💡",
  "🎸",
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-ocid="chat.emoji_button"
          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-gray-200 transition-colors shrink-0"
          title="Emoji"
        >
          <Smile size={22} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-2"
        side="top"
        align="start"
        sideOffset={8}
      >
        <div className="grid grid-cols-8 gap-0.5">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onSelect(emoji);
                setOpen(false);
              }}
              className="text-xl hover:bg-gray-100 rounded p-1 cursor-pointer transition-colors leading-none flex items-center justify-center h-8"
            >
              {emoji}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
