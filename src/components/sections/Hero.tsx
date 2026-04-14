export default function Hero() {
  return (
    <section className="pt-28 pb-20 px-4 bg-gradient-to-b from-primary-light/40 to-white">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-secondary leading-tight">
          AI Automation That Saves You{" "}
          <span className="text-primary">20+ Hours a Week</span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-muted max-w-2xl mx-auto">
          We build custom AI systems for small businesses. Fixed price.
          Delivered in days, not months.
        </p>
        <a
          href="#contact"
          className="inline-block mt-8 px-8 py-4 bg-primary text-white text-lg font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25"
        >
          Book a Free AI Audit →
        </a>
        <p className="mt-4 text-sm text-muted">
          No commitment. We&apos;ll show you exactly what can be automated.
        </p>
      </div>
    </section>
  );
}
