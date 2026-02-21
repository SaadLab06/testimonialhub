import { Logo } from "@/components/shared/Logo";
import { Twitter, Github, Linkedin } from "lucide-react";

const productLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Widgets", href: "#" }, // TODO: Replace with real link
  { label: "Import", href: "#" }, // TODO: Replace with real link
];

const companyLinks = [
  { label: "About", href: "#" }, // TODO: Replace with real link
  { label: "Blog", href: "#" }, // TODO: Replace with real link
  { label: "Careers", href: "#" }, // TODO: Replace with real link
  { label: "Contact", href: "#" }, // TODO: Replace with real link
];

const legalLinks = [
  { label: "Privacy Policy", href: "#" }, // TODO: Replace with real link
  { label: "Terms of Service", href: "#" }, // TODO: Replace with real link
  { label: "Cookie Policy", href: "#" }, // TODO: Replace with real link
];

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter" }, // TODO: Replace with real link
  { icon: Github, href: "#", label: "GitHub" }, // TODO: Replace with real link
  { icon: Linkedin, href: "#", label: "LinkedIn" }, // TODO: Replace with real link
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Logo + tagline + social */}
          <div className="col-span-2 md:col-span-1">
            <Logo size="md" linkTo="/" />
            <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed max-w-xs">
              Collect, manage, and showcase customer testimonials that convert.
            </p>
            <div className="flex gap-3 mt-6">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-[var(--text-secondary)] hover:text-foreground hover:border-[var(--gold)] transition-colors"
                    style={{ transitionDuration: "var(--duration-micro)" }}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Col 2: Product */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Product</h4>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-foreground transition-colors"
                    style={{ transitionDuration: "var(--duration-micro)" }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Company */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-foreground transition-colors"
                    style={{ transitionDuration: "var(--duration-micro)" }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Legal */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[var(--text-secondary)] hover:text-foreground transition-colors"
                    style={{ transitionDuration: "var(--duration-micro)" }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-[var(--text-tertiary)] text-center">
            &copy; 2026 TestimonialHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
