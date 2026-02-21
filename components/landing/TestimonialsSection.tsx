"use client";

import { Star } from "lucide-react";

// TODO: Replace with real testimonials
const testimonials = [
  {
    name: "Sarah Chen",
    company: "TechFlow",
    title: "Head of Marketing",
    rating: 5,
    content:
      "TestimonialHub transformed how we showcase customer success stories. The widget system is incredibly elegant.",
    avatar: "SC",
    gradient: "from-[#D4A853] to-[#E8BC5E]",
  },
  {
    name: "Marcus Rodriguez",
    company: "DesignLab",
    title: "Founder",
    rating: 5,
    content:
      "Setting up testimonial collection took 5 minutes. Our conversion rate improved by 34% within a month.",
    avatar: "MR",
    gradient: "from-[#60A5FA] to-[#3B82F6]",
  },
  {
    name: "Emily Watson",
    company: "CloudScale",
    title: "VP of Growth",
    rating: 5,
    content:
      "The video testimonial feature is a game-changer. Our prospects love seeing real customers share their stories.",
    avatar: "EW",
    gradient: "from-[#34D399] to-[#10B981]",
  },
  {
    name: "David Kim",
    company: "StartupOS",
    title: "CEO",
    rating: 5,
    content:
      "We tried 5 different testimonial tools before finding TestimonialHub. Nothing else comes close in terms of design quality.",
    avatar: "DK",
    gradient: "from-[#F87171] to-[#EF4444]",
  },
  {
    name: "Lisa Park",
    company: "ContentPro",
    title: "Marketing Director",
    rating: 5,
    content:
      "The analytics dashboard gives us insights we never had before. We can see exactly which testimonials drive conversions.",
    avatar: "LP",
    gradient: "from-[#A78BFA] to-[#8B5CF6]",
  },
  {
    name: "James Mitchell",
    company: "AgencyHub",
    title: "Managing Partner",
    rating: 4,
    content:
      "Perfect for agencies managing multiple client testimonial pages. The white-label options are fantastic.",
    avatar: "JM",
    gradient: "from-[#FBBF24] to-[#F59E0B]",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? "fill-[var(--gold)] text-[var(--gold)]"
              : "text-[var(--text-tertiary)]"
          }`}
        />
      ))}
    </div>
  );
}

function TestimonialCard({
  testimonial,
}: {
  testimonial: (typeof testimonials)[0];
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 min-w-[320px] max-w-[400px] flex-shrink-0">
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-10 h-10 rounded-full bg-gradient-to-br ${testimonial.gradient} flex items-center justify-center text-xs font-semibold text-white`}
        >
          {testimonial.avatar}
        </div>
        <div>
          <p className="font-semibold text-sm">{testimonial.name}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {testimonial.title}, {testimonial.company}
          </p>
        </div>
      </div>
      <StarRating rating={testimonial.rating} />
      <p className="mt-4 text-[var(--text-secondary)] leading-relaxed font-serif italic">
        &ldquo;{testimonial.content}&rdquo;
      </p>
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 md:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-16">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4">
          Loved by Teams Everywhere
        </h2>
        <p className="text-lg text-[var(--text-secondary)] text-center max-w-2xl mx-auto">
          See what our customers have to say about TestimonialHub.
        </p>
      </div>

      {/* Auto-scrolling carousel */}
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        <div className="landing-scroll-container flex gap-6 w-max">
          {/* Render twice for infinite scroll effect */}
          {[...testimonials, ...testimonials].map((testimonial, i) => (
            <TestimonialCard key={`${testimonial.name}-${i}`} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
