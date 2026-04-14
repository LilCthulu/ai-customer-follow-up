const services = [
  {
    icon: "⚡",
    title: "AI Customer Follow-Up",
    desc: "Auto-respond to new leads in seconds, 24/7. Never lose a prospect to slow response times again.",
  },
  {
    icon: "🎯",
    title: "Lead Qualification Bot",
    desc: "Filter tire-kickers from real prospects automatically. Get scored leads with context, not just form fills.",
  },
  {
    icon: "📄",
    title: "Document Processing",
    desc: "Invoices, intake forms, applications — read, extracted, and organized without manual data entry.",
  },
  {
    icon: "📅",
    title: "Appointment Scheduling",
    desc: "AI books meetings from email and chat. Natural back-and-forth, synced to your calendar.",
  },
  {
    icon: "🔧",
    title: "Custom Workflows",
    desc: "If you do it the same way every time, we can automate it. Tell us the process, we build the system.",
  },
];

export default function Services() {
  return (
    <section id="services" className="py-20 px-4 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-secondary">
          What We Automate
        </h2>
        <p className="mt-4 text-center text-muted max-w-2xl mx-auto">
          Every system is custom-built for your business. Here&apos;s what our
          clients automate most.
        </p>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => (
            <div
              key={s.title}
              className="p-6 rounded-xl border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <span className="text-3xl">{s.icon}</span>
              <h3 className="mt-4 text-xl font-semibold text-secondary">
                {s.title}
              </h3>
              <p className="mt-2 text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
