import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useChat } from "../context/ChatContext";
import { getAvatarColor, getInitials } from "../context/ChatContext";

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Ring animation dots
function RingAnimation() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border-2 border-white/30"
          initial={{ scale: 1, opacity: 0.5 }}
          animate={{ scale: 2.5 + i * 0.4, opacity: 0 }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.5,
            ease: "easeOut",
          }}
          style={{ width: 80, height: 80 }}
        />
      ))}
    </div>
  );
}

export function CallOverlay() {
  const { callInfo, acceptCall, declineCall, endCall } = useChat();
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [duration, setDuration] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isVisible = callInfo.state !== "idle";
  const isIncoming = callInfo.state === "incoming";
  const isActive = callInfo.state === "active";
  const isVideo = callInfo.type === "video";
  const contact = callInfo.contact;

  // Start timer when call becomes active
  useEffect(() => {
    if (isActive) {
      setDuration(0);
      intervalRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDuration(0);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  // Reset state on call end
  useEffect(() => {
    if (!isVisible) {
      setIsMuted(false);
      setIsSpeakerOn(false);
      setIsCameraOn(true);
    }
  }, [isVisible]);

  const avatarColor = contact ? getAvatarColor(contact.userId) : "bg-gray-500";
  const initials = contact ? getInitials(contact.displayName) : "?";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          data-ocid="call.incoming_dialog"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            background: isVideo
              ? "oklch(0.08 0.02 220)"
              : "linear-gradient(160deg, oklch(0.28 0.12 150) 0%, oklch(0.15 0.08 150) 100%)",
          }}
        >
          {/* Top info */}
          <div className="flex flex-col items-center pt-16 pb-8 w-full px-8">
            <p className="text-white/60 text-sm font-medium mb-2 uppercase tracking-widest">
              {isIncoming
                ? `Incoming ${isVideo ? "Video" : "Voice"} Call`
                : isActive
                  ? isVideo
                    ? "Video Call"
                    : "Voice Call"
                  : ""}
            </p>

            {/* Avatar */}
            <div className="relative mb-4">
              {isIncoming && <RingAnimation />}
              <div
                className={`w-24 h-24 rounded-full ${avatarColor} flex items-center justify-center text-3xl font-bold text-white shadow-2xl relative z-10`}
              >
                {initials}
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-1">
              {contact?.displayName ?? "Unknown"}
            </h2>
            <p className="text-white/60 text-sm">
              {contact?.phoneNumber ?? ""}
            </p>

            {isActive && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-green-300 text-base font-mono font-semibold mt-3 tabular-nums"
              >
                {formatDuration(duration)}
              </motion.p>
            )}

            {isIncoming && (
              <p className="text-white/60 text-sm mt-3 animate-pulse">
                {isVideo ? "📹" : "📞"} is calling you...
              </p>
            )}
          </div>

          {/* Video placeholders (video call only) */}
          {isActive && isVideo && (
            <div className="flex-1 w-full relative flex items-center justify-center">
              {/* Remote video placeholder */}
              <div className="flex flex-col items-center gap-3 opacity-40">
                <div
                  className={`w-32 h-32 rounded-full ${avatarColor} flex items-center justify-center text-5xl font-bold text-white`}
                >
                  {initials}
                </div>
                <p className="text-white/40 text-xs">
                  Camera not available in demo
                </p>
              </div>

              {/* Local video thumbnail */}
              <div className="absolute bottom-4 right-4 w-24 h-32 rounded-xl bg-gray-800 border border-white/20 flex flex-col items-center justify-center gap-2 shadow-xl">
                {isCameraOn ? (
                  <>
                    <Camera size={20} className="text-white/40" />
                    <span className="text-[10px] text-white/40 text-center leading-tight px-1">
                      You
                    </span>
                  </>
                ) : (
                  <>
                    <CameraOff size={20} className="text-white/30" />
                    <span className="text-[10px] text-white/30">
                      Camera off
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="w-full pb-12 px-8">
            {isIncoming ? (
              /* Incoming call controls */
              <div className="flex items-center justify-center gap-16">
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    data-ocid="call.decline_button"
                    onClick={declineCall}
                    className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-xl transition-colors"
                    aria-label="Decline call"
                  >
                    <PhoneOff size={26} className="text-white" />
                  </button>
                  <span className="text-white/60 text-xs">Decline</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <motion.button
                    type="button"
                    data-ocid="call.accept_button"
                    onClick={acceptCall}
                    className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-400 flex items-center justify-center shadow-xl transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{
                      duration: 1.2,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                    aria-label="Accept call"
                  >
                    <Phone size={26} className="text-white" />
                  </motion.button>
                  <span className="text-white/60 text-xs">Accept</span>
                </div>
              </div>
            ) : (
              /* Active call controls */
              <div className="flex items-center justify-center gap-6 flex-wrap">
                {/* Mute */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    data-ocid="call.mute_button"
                    onClick={() => setIsMuted((m) => !m)}
                    className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                      isMuted
                        ? "bg-white/30 hover:bg-white/40"
                        : "bg-white/15 hover:bg-white/20"
                    }`}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? (
                      <MicOff size={22} className="text-white" />
                    ) : (
                      <Mic size={22} className="text-white" />
                    )}
                  </button>
                  <span className="text-white/60 text-xs">
                    {isMuted ? "Unmute" : "Mute"}
                  </span>
                </div>

                {/* Speaker */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSpeakerOn((s) => !s)}
                    className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                      isSpeakerOn
                        ? "bg-white/30 hover:bg-white/40"
                        : "bg-white/15 hover:bg-white/20"
                    }`}
                    aria-label={isSpeakerOn ? "Speaker off" : "Speaker on"}
                  >
                    {isSpeakerOn ? (
                      <Volume2 size={22} className="text-white" />
                    ) : (
                      <VolumeX size={22} className="text-white" />
                    )}
                  </button>
                  <span className="text-white/60 text-xs">
                    {isSpeakerOn ? "Speaker" : "Earpiece"}
                  </span>
                </div>

                {/* Camera (video only) */}
                {isVideo && (
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCameraOn((c) => !c)}
                      className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                        !isCameraOn
                          ? "bg-white/30 hover:bg-white/40"
                          : "bg-white/15 hover:bg-white/20"
                      }`}
                      aria-label={
                        isCameraOn ? "Turn off camera" : "Turn on camera"
                      }
                    >
                      {isCameraOn ? (
                        <Camera size={22} className="text-white" />
                      ) : (
                        <CameraOff size={22} className="text-white" />
                      )}
                    </button>
                    <span className="text-white/60 text-xs">
                      {isCameraOn ? "Camera" : "Camera off"}
                    </span>
                  </div>
                )}

                {/* End call */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    data-ocid="call.end_button"
                    onClick={endCall}
                    className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-xl transition-colors"
                    aria-label="End call"
                  >
                    <PhoneOff size={22} className="text-white" />
                  </button>
                  <span className="text-white/60 text-xs">End</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
