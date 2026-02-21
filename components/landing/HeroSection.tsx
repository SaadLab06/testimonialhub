"use client";

import Link from "next/link";

const avatarGradients = [
  "from-[#D4A853] to-[#E8BC5E]",
  "from-[#60A5FA] to-[#3B82F6]",
  "from-[#34D399] to-[#10B981]",
  "from-[#F87171] to-[#EF4444]",
  "from-[#A78BFA] to-[#8B5CF6]",
];

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--gold-muted)_0%,transparent_70%)]" />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Animated floating testimonial card shapes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="hero-float-1 absolute top-[15%] left-[8%] w-48 h-32 rounded-2xl border border-border bg-[var(--surface)] opacity-[0.06]" />
        <div className="hero-float-2 absolute top-[25%] right-[10%] w-56 h-36 rounded-2xl border border-border bg-[var(--surface)] opacity-[0.05]" />
        <div className="hero-float-3 absolute bottom-[20%] left-[15%] w-40 h-28 rounded-2xl border border-border bg-[var(--surface)] opacity-[0.04]" />
        <div className="hero-float-1-reverse absolute bottom-[30%] right-[5%] w-44 h-30 rounded-2xl border border-border bg-[var(--surface)] opacity-[0.05]" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
          Turn Happy Customers Into Your
          <br />
          <span className="text-[var(--gold)]">Best Marketing</span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          Collect, manage, and showcase customer testimonials that convert.
          Beautiful widgets for your website in minutes.
        </p>

        {/* CTA buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center bg-[var(--gold)] text-[#0A0A0B] hover:bg-[var(--gold-hover)] font-semibold px-8 py-3 rounded-full transition-colors text-base"
            style={{ transitionDuration: "var(--duration-micro)" }}
          >
            Start Collecting Free
          </Link>
          <a
            href="#features"
            className="inline-flex items-center justify-center border border-border text-foreground hover:bg-[var(--surface)] font-semibold px-8 py-3 rounded-full transition-colors text-base"
            style={{ transitionDuration: "var(--duration-micro)" }}
          >
            See It In Action
          </a>
        </div>

        {/* Social proof bar */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <div className="flex items-center -space-x-3">
            {avatarGradients.map((gradient, i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} border-2 border-background flex items-center justify-center text-xs font-semibold text-white`}
              />
            ))}
          </div>
          {/* TODO: Replace with real data */}
          <p className="text-sm text-[var(--text-secondary)]">
            Trusted by <span className="text-foreground font-semibold">500+</span> businesses
          </p>
        </div>
      </div>
    </section>
  );
}
