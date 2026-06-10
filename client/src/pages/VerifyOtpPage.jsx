import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { MailCheck, ArrowRight } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { updateUser } from "@/store/slices/authSlice";
import * as api from "@/api/services";
import { getErrorMessage, cn } from "@/utils";
import { showSuccess, showError } from '@/lib/toast'

const OTP_LENGTH = 6;

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useAuth();

  const [email, setEmail] = useState(
    location.state?.email || user?.email || "",
  );
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }
    // Support pasting the full code into one box
    if (clean.length > 1) {
      const chars = clean.slice(0, OTP_LENGTH).split("");
      const next = Array(OTP_LENGTH).fill("");
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setDigits(next);
      inputsRef.current[Math.min(chars.length, OTP_LENGTH - 1)]?.focus();
      return;
    }
    setDigits((prev) => prev.map((d, i) => (i === index ? clean : d)));
    if (index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    if (!email) return showError("Please enter your email address");
    if (otp.length !== OTP_LENGTH)
      return showError("Enter the complete 6-digit code");

    setLoading(true);
    try {
      await api.verifyOtp({ email, otp });
      showSuccess("Email verified successfully!");
      if (isAuthenticated && user?.email === email) {
        dispatch(updateUser({ verified: true }));
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={
        email
          ? `We sent a 6-digit code to ${email}.`
          : "Enter the 6-digit code sent to your email."
      }
      footer={
        <>
          Entered the wrong email?{" "}
          <Link
            to="/register"
            className="text-(--accent) font-medium hover:underline"
          >
            Sign up again
          </Link>
        </>
      }
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-(--accent-subtle) mb-6"
      >
        <MailCheck className="h-7 w-7 text-(--accent)" />
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {!location.state?.email && !user?.email && (
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}

        <div>
          <label className="text-sm font-medium text-(--text-primary) mb-2 block">
            Verification code
          </label>
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputsRef.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={cn(
                  "h-14 w-full rounded-xl border bg-(--bg-card) text-center text-xl font-bold text-(--text-primary)",
                  "focus:outline-none focus:ring-2 focus:ring-(--accent) focus:border-transparent transition-all",
                  digit ? "border-(--accent)" : "border-(--border)",
                )}
              />
            ))}
          </div>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Verify & Continue <ArrowRight className="h-5 w-5" />
        </Button>
      </form>

      <p className="mt-6 text-xs text-(--text-muted) text-center">
        The code expires in 10 minutes. Check your spam folder if you don't see
        it.
      </p>
    </AuthLayout>
  );
}
