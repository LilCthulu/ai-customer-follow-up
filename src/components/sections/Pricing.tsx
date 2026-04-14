const tiers = [
  {
    name: "Starter",
    price: "$500 – $1,500",
    desc: "Perfect for automating your first workflow",
    features: [
      "1–2 automations",
      "30-day support included",
      "Full documentation",
      "Delivered in 3–5 days",
    ],
    cta: "Get Started",
    featured: false,
  },
  {
    name: "Growth",
    price: "$2,000 – $5,000",
    desc: "For businesses ready to automate multiple processes",
    features: [
      "3–6 workflow automations",
      "90-day priority support",
      "Monthly optimization review",
      "Delivered in 5–10 days",
    ],
    cta: "Most Popular",
    featured: true,
  },
  {
    name: "Premium",
    price: "$5,000 – $15,000",
    desc: "Department-wide automation with dedicated support",
    features: [
      "Unlimited automations",
      "Dedicated support contact",
      "Monthly retainer included",
      "Custom timeline",
    ],
    cta: "Let's Talk",
    featured: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 px-4 scroll-mt-20">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-secondary">
          Simple, Transparent Pricing
        </h2>
        <p className="mt-4 text-muted">
          Every project starts with a free AI audit. No commitment.
        </p>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative p-8 rounded-2xl border text-left ${
                t.featured
                  ? "border-primary shadow-xl shadow-primary/10 md:scale-105"
                  : "border-border"
              }`}
            >
              {t.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-white text-xs font-semibold rounded-full">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold text-secondary">{t.name}</h3>
              <p className="mt-1 text-sm text-muted">{t.desc}</p>
              <p className="mt-4 text-3xl font-bold text-primary">{t.price}</p>
              <ul className="mt-6 space-y-3">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span className="text-success mt-0.5">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className={`block mt-8 text-center py-3 rounded-lg font-medium transition-colors ${
                  t.featured
                    ? "bg-primary text-white hover:bg-primary-dark"
                    : "border border-primary text-primary hover:bg-primary-light"
                }`}
              >
                {t.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
