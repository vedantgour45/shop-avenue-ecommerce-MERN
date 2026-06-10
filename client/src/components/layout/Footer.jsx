import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { BsLinkedin } from "react-icons/bs";
import { Logo } from "@/components/ui/Logo";


const socials = [
  { Icon: BsLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/vedantgour45" },
  { Icon: SiGithub, label: "GitHub", href: "https://github.com/vedantgour45" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const links = {
    Shop: [
      { label: "All Products", to: "/products" },
      { label: "Categories", to: "/categories" },
      { label: "New Arrivals", to: "/products?sort=newest" },
      { label: "Best Sellers", to: "/products?sort=rating" },
    ],
    Account: [
      { label: "My Orders", to: "/orders" },
      { label: "Wishlist", to: "/wishlist" },
    ],
    Support: [
      { label: "Contact Us", to: "#" },
      { label: "FAQ", to: "#" },
      { label: "Shipping Policy", to: "#" },
      { label: "Returns", to: "#" },
    ],
  };

  return (
    <footer className="bg-(--bg-secondary) border-t border-(--border) mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center mb-4">
              <Logo className="h-9" />
            </Link>
            <p className="text-sm text-(--text-muted) leading-relaxed mb-6 max-w-xs">
              A premium shopping experience crafted for those who appreciate
              quality, elegance, and exceptional service.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-sm text-(--text-muted)">
                <Mail className="h-4 w-4 text-(--accent) shrink-0" />
                <span>vedantgour45@gmail.com</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-(--text-muted)">
                <Phone className="h-4 w-4 text-(--accent) shrink-0" />
                <span>+91 81808 93624</span>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-6">
              {socials.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 w-9 rounded-lg border border-(--border-strong) flex items-center justify-center text-(--text-muted) hover:text-(--text-primary) hover:border-(--text-primary) transition-colors"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-(--text-primary) mb-4">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.to}
                      className="text-sm text-(--text-muted) hover:text-(--accent) transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-(--border) flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-(--text-muted)">
            © {currentYear} ShopAvenue. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="text-xs text-(--text-muted) hover:text-(--accent) transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-xs text-(--text-muted) hover:text-(--accent) transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
