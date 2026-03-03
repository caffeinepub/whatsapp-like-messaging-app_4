import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ArrowRight, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useActor } from "../hooks/useActor";
import { useCreateUser } from "../hooks/useQueries";

const COUNTRY_CODES = [
  { code: "+1", label: "🇺🇸 +1 (US/CA)" },
  { code: "+44", label: "🇬🇧 +44 (UK)" },
  { code: "+91", label: "🇮🇳 +91 (India)" },
  { code: "+92", label: "🇵🇰 +92 (Pakistan)" },
  { code: "+971", label: "🇦🇪 +971 (UAE)" },
  { code: "+61", label: "🇦🇺 +61 (Australia)" },
  { code: "+49", label: "🇩🇪 +49 (Germany)" },
  { code: "+33", label: "🇫🇷 +33 (France)" },
  { code: "+81", label: "🇯🇵 +81 (Japan)" },
  { code: "+86", label: "🇨🇳 +86 (China)" },
  { code: "+55", label: "🇧🇷 +55 (Brazil)" },
  { code: "+27", label: "🇿🇦 +27 (South Africa)" },
];

type Step = "phone" | "otp";

function formatPhoneForDisplay(countryCode: string, number: string): string {
  return `${countryCode} ${number}`;
}

export function PhoneLogin() {
  const { login } = useAuth();
  const { mutateAsync: createUser } = useCreateUser();
  const { actor } = useActor();

  const [step, setStep] = useState<Step>("phone");
  const [countryCode, setCountryCode] = useState("+1");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Resend cooldown timer
  const startCooldown = () => {
    setResendCooldown(30);
    const t = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = () => {
    setError("");
    const cleaned = phoneNumber.replace(/\D/g, "");
    if (cleaned.length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }
    setStep("otp");
    startCooldown();
  };

  const handleVerifyOTP = async () => {
    setError("");
    if (otp.length !== 6) {
      setError("Please enter the 6-digit code.");
      return;
    }
    // Demo: accept any 6-digit code (real: would verify server-side)
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError("Please enter your display name.");
      return;
    }

    setLoading(true);
    try {
      const cleaned = phoneNumber.replace(/\D/g, "");
      const userId = `${countryCode}${cleaned}`;
      if (actor) {
        await createUser({
          userId,
          phoneNumber: userId,
          displayName: trimmedName,
        });
      }
      login({
        userId,
        phoneNumber: userId,
        displayName: trimmedName,
        countryCode,
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    setOtp("");
    setError("");
    startCooldown();
  };

  const fullPhoneFormatted = formatPhoneForDisplay(
    countryCode,
    phoneNumber.replace(/\D/g, ""),
  );

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: "oklch(0.97 0.01 150)" }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute top-0 left-0 w-full h-40"
          style={{ backgroundColor: "oklch(0.35 0.12 150)" }}
        />
        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle, oklch(0.3 0.1 150) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-sm px-4">
        {/* Logo area */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-8"
        >
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl mb-4"
            style={{ backgroundColor: "oklch(0.35 0.12 150)" }}
          >
            <MessageCircle size={40} className="text-white" />
          </div>
          <h1
            className="text-3xl font-bold text-white"
            style={{ textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}
          >
            WaChat
          </h1>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
                className="p-6"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Enter your phone number
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  We'll send you a verification code to confirm your number.
                </p>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="country-select"
                      className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block"
                    >
                      Country
                    </label>
                    <select
                      id="country-select"
                      data-ocid="login.country_select"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:border-transparent appearance-none cursor-pointer"
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%23888' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E\")",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 12px center",
                      }}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="phone-input"
                      className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block"
                    >
                      Phone Number
                    </label>
                    <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden focus-within:ring-2 focus-within:ring-green-500">
                      <span className="pl-3 pr-2 text-sm text-gray-600 font-medium shrink-0">
                        {countryCode}
                      </span>
                      <div className="w-px h-5 bg-gray-300" />
                      <input
                        id="phone-input"
                        data-ocid="login.phone_input"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => {
                          setError("");
                          setPhoneNumber(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSendOTP();
                        }}
                        placeholder="(555) 000-0000"
                        className="flex-1 h-11 px-3 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                        autoComplete="tel"
                        inputMode="tel"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-sm text-red-500 text-center">{error}</p>
                  )}

                  <button
                    type="button"
                    data-ocid="login.submit_button"
                    onClick={handleSendOTP}
                    className="w-full h-12 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 active:opacity-80 mt-2"
                    style={{ backgroundColor: "oklch(0.52 0.18 148)" }}
                  >
                    Send Verification Code
                    <ArrowRight size={16} />
                  </button>
                </div>

                <p className="text-[11px] text-gray-400 text-center mt-4 leading-relaxed">
                  By continuing, you agree to our Terms of Service and Privacy
                  Policy.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="p-6"
              >
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setOtp("");
                    setError("");
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-4 -ml-1"
                >
                  ← Change number
                </button>

                <div
                  className="flex items-center gap-2 mb-4 p-3 rounded-xl"
                  style={{ backgroundColor: "oklch(0.96 0.02 150)" }}
                >
                  <Phone size={16} style={{ color: "oklch(0.52 0.18 148)" }} />
                  <span className="text-sm font-medium text-gray-700">
                    {fullPhoneFormatted}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Verify your number
                </h2>
                <p className="text-sm text-gray-500 mb-5">
                  Enter the 6-digit code sent to your phone.
                  <br />
                  <span className="text-xs text-gray-400">
                    (Demo: enter any 6 digits, e.g. 123456)
                  </span>
                </p>

                <div className="space-y-4">
                  <div className="flex justify-center">
                    <InputOTP
                      data-ocid="otp.input"
                      maxLength={6}
                      value={otp}
                      onChange={(val) => {
                        setOtp(val);
                        setError("");
                      }}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>

                  <div>
                    <label
                      htmlFor="display-name-input"
                      className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block"
                    >
                      Your Display Name
                    </label>
                    <input
                      id="display-name-input"
                      data-ocid="otp.name_input"
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        setError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleVerifyOTP();
                      }}
                      placeholder="e.g. Alex Johnson"
                      className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 placeholder:text-gray-400"
                      autoComplete="name"
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-500 text-center">{error}</p>
                  )}

                  <button
                    type="button"
                    data-ocid="otp.submit_button"
                    onClick={handleVerifyOTP}
                    disabled={loading}
                    className="w-full h-12 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60"
                    style={{ backgroundColor: "oklch(0.52 0.18 148)" }}
                  >
                    {loading ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : null}
                    {loading ? "Verifying..." : "Verify & Continue"}
                  </button>

                  <div className="text-center">
                    {resendCooldown > 0 ? (
                      <p className="text-sm text-gray-400">
                        Resend in{" "}
                        <span className="font-medium text-gray-600">
                          {resendCooldown}s
                        </span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResend}
                        className="text-sm font-medium hover:underline transition-colors"
                        style={{ color: "oklch(0.52 0.18 148)" }}
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              window.location.hostname,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-gray-600 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
