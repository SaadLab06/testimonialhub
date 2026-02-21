const steps = [
  {
    number: "01",
    title: "Create a Project",
    description:
      "Set up your project in 30 seconds. Customize your collection form and branding.",
  },
  {
    number: "02",
    title: "Share Your Link",
    description:
      "Send your unique collection link to customers via email, social media, or embed on your website.",
  },
  {
    number: "03",
    title: "Embed & Convert",
    description:
      "Choose from beautiful widget styles and embed testimonials on your site with a single line of code.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-4">
          How It Works
        </h2>
        <p className="text-lg text-[var(--text-secondary)] text-center max-w-2xl mx-auto mb-16">
          Go from zero to social proof in three simple steps.
        </p>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Connecting line - horizontal on desktop */}
          <div className="hidden md:block absolute top-12 left-[20%] right-[20%] border-t border-dashed border-border" />

          {/* Connecting line - vertical on mobile */}
          <div className="md:hidden absolute top-0 bottom-0 left-8 border-l border-dashed border-border" />

          {steps.map((step, index) => (
            <div
              key={step.number}
              className="relative flex md:flex-col items-start md:items-center md:text-center gap-6 md:gap-0"
            >
              {/* Step number */}
              <div className="relative z-10 flex-shrink-0">
                <span className="text-5xl font-bold text-[var(--gold)] opacity-50">
                  {step.number}
                </span>
              </div>

              <div className="md:mt-6">
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
