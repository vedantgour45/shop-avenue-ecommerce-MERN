import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Truck, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Bank-grade security",
    desc: "Razorpay-secured, encrypted checkout.",
  },
  {
    icon: Truck,
    title: "Fast, free delivery",
    desc: "Complimentary shipping on orders over ₹999.",
  },
  {
    icon: Sparkles,
    title: "Curated for you",
    desc: "A hand-picked catalogue of premium goods.",
  },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex bg-(--bg-primary)">
      {/* Brand panel — animated flowing gold gradient */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden auth-aurora">
        {/* faint grain over the flowing gradient for depth */}
        <div
          className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <Link to="/" className="inline-flex items-center">
            <Logo onDark className="h-10" />
          </Link>

          <div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-semibold leading-tight mb-4 max-w-md tracking-tight"
            >
              Shopping, elevated to an experience.
            </motion.h2>
            <p className="text-white/80 max-w-md leading-relaxed mb-10">
              Join thousands of members discovering premium products with an
              interface designed to delight.
            </p>

            <div className="space-y-5">
              {highlights.map((h, i) => (
                <motion.div
                  key={h.title}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
                    <h.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{h.title}</p>
                    <p className="text-sm text-white/70">{h.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} ShopAvenue. Crafted with care.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link
            to="/"
            className="flex lg:hidden items-center mb-10 justify-center"
          >
            <Logo className="h-9" />
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-semibold tracking-tight text-(--text-primary) mb-2">
              {title}
            </h1>
            {subtitle && (
              <p className="text-(--text-secondary) mb-8">{subtitle}</p>
            )}
            {children}
          </motion.div>

          {footer && (
            <div className="mt-8 text-center text-sm text-(--text-secondary)">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
