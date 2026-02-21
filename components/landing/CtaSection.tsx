import Link from "next/link";

export function CtaSection() {
  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-background via-[var(--surface)] to-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
          Ready to Let Your Customers
          <br />
          Do the Talking?
        </h2>
        {/* TODO: Replace with real data */}
        <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto mb-10">
          Join 500+ businesses using TestimonialHub to turn customer love into
          their most powerful marketing asset.
        </p>
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center bg-[var(--gold)] text-[#0A0A0B] hover:bg-[var(--gold-hover)] font-semibold px-10 py-4 rounded-full transition-colors text-lg"
            style={{ transitionDuration: "var(--duration-micro)" }}
          >
            Start Collecting Free
          </Link>
          <p className="text-sm text-[var(--text-tertiary)]">
            No credit card required
          </p>
        </div>
      </div>
    </section>
  );
}
