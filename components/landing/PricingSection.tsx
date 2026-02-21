import Link from "next/link";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Perfect for getting started",
    features: [
      "1 Project",
      "25 Testimonials",
      "1 Widget",
      "1 min video",
      "TestimonialHub branding",
    ],
    cta: "Get Started Free",
    ctaHref: "/signup",
    highlighted: false,
    badge: null,
  },
  {
    name: "Pro",
    price: "$29", // TODO: Replace with real price
    period: "/mo",
    description: "For growing businesses",
    features: [
      "3 Projects",
      "500 Testimonials",
      "10 Widgets",
      "5 min video",
      "Remove branding",
      "3 Team members",
    ],
    cta: "Start Pro Trial",
    ctaHref: "/signup",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Agency",
    price: "$99", // TODO: Replace with real price
    period: "/mo",
    description: "For agencies & enterprises",
    features: [
      "Unlimited Projects",
      "Unlimited Testimonials",
      "Unlimited Widgets",
      "15 min video",
      "Remove branding",
      "Unlimited team members",
    ],
    cta: "Contact Sales",
    ctaHref: "#", // TODO: Replace with real contact link
    highlighted: false,
    badge: null,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4">
          Simple, Transparent Pricing
        </h2>
        <p className="text-lg text-[var(--text-secondary)] text-center max-w-2xl mx-auto mb-16">
          Start free, upgrade when you need more.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border bg-card p-8 transition-all duration-300 hover:-translate-y-1 ${
                plan.highlighted
                  ? "border-[var(--gold)]/50 shadow-[var(--shadow-glow)]"
                  : "border-border"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center bg-[var(--gold)] text-[#0A0A0B] text-xs font-semibold px-3 py-1 rounded-full">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-[var(--text-secondary)]">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-[#34D399] flex-shrink-0" />
                    <span className="text-sm text-[var(--text-secondary)]">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.ctaHref}
                className={`block w-full text-center font-semibold px-8 py-3 rounded-full transition-colors text-sm ${
                  plan.highlighted
                    ? "bg-[var(--gold)] text-[#0A0A0B] hover:bg-[var(--gold-hover)]"
                    : "border border-border text-foreground hover:bg-[var(--surface)]"
                }`}
                style={{ transitionDuration: "var(--duration-micro)" }}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
