interface AvatarProps {
  initials: string;
  color: string;
  online?: boolean;
  size?: "sm" | "md" | "lg";
}

export function UserAvatar({
  initials,
  color,
  online = false,
  size = "md",
}: AvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  const dotSize = {
    sm: "w-2.5 h-2.5 border-[1.5px]",
    md: "w-3 h-3 border-2",
    lg: "w-3.5 h-3.5 border-2",
  };

  return (
    <div className="relative shrink-0">
      <div
        className={`${sizeClasses[size]} ${color} rounded-full flex items-center justify-center text-white font-semibold select-none`}
      >
        {initials}
      </div>
      {online && (
        <span
          className={`absolute bottom-0 right-0 ${dotSize[size]} bg-green-500 rounded-full border-white`}
        />
      )}
    </div>
  );
}
