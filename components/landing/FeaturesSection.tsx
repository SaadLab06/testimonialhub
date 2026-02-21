import {
  MessageSquareText,
  Video,
  Layout,
  Download,
  BarChart3,
  Users,
} from "lucide-react";

const features = [
  {
    icon: MessageSquareText,
    title: "Easy Collection",
    description:
      "Share a link, collect text and video testimonials in minutes. No friction for your customers.",
  },
  {
    icon: Video,
    title: "Video Testimonials",
    description:
      "Let customers record video testimonials directly in their browser. No app required.",
  },
  {
    icon: Layout,
    title: "Beautiful Widgets",
    description:
      "Embed stunning testimonial walls, carousels, and badges on your website with one line of code.",
  },
  {
    icon: Download,
    title: "Import Anywhere",
    description:
      "Import existing testimonials from Twitter, LinkedIn, Google Reviews, or CSV files.",
  },
  {
    icon: BarChart3,
    title: "Smart Analytics",
    description:
      "Track how your testimonials perform with detailed analytics and insights.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Invite your team to manage testimonials and moderate submissions together.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4">
          Everything You Need to
          <br />
          <span className="text-[var(--gold)]">Collect &amp; Showcase Social Proof</span>
        </h2>
        <p className="text-lg text-[var(--text-secondary)] text-center max-w-2xl mx-auto mb-16">
          Powerful tools to turn customer love into your greatest growth engine.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-border bg-card p-8 transition-all duration-300 hover:shadow-[var(--shadow-glow)] hover:-translate-y-1"
              >
                <Icon className="h-10 w-10 text-[var(--gold)] mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
