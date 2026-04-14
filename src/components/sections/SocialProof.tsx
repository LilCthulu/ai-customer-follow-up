export default function SocialProof() {
  return (
    <section className="py-16 px-4 bg-gray-50">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Why Trust Us
        </p>
        <h2 className="mt-2 text-2xl md:text-3xl font-bold text-secondary">
          Built by Engineers Who Ship
        </h2>
        <p className="mt-4 text-muted max-w-2xl mx-auto">
          We&apos;ve built AI systems, automation platforms, and enterprise
          software. Now we bring that expertise to small businesses — at a price
          that makes sense.
        </p>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="text-3xl font-bold text-primary">3–7</p>
            <p className="text-sm text-muted mt-1">Days to deliver</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary">20+</p>
            <p className="text-sm text-muted mt-1">Hours saved per week</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary">100%</p>
            <p className="text-sm text-muted mt-1">Custom built for you</p>
          </div>
        </div>
      </div>
    </section>
  );
}
