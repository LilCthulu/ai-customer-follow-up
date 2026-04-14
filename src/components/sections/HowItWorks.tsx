const steps = [
  {
    num: "1",
    title: "Book a free AI audit",
    desc: "We analyze your workflows and find automation opportunities.",
  },
  {
    num: "2",
    title: "We build it",
    desc: "Custom AI automation delivered in 3-7 days.",
  },
  {
    num: "3",
    title: "You save hours every week",
    desc: "Ongoing support to keep it running.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-4 bg-gray-50 scroll-mt-20">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-secondary">
          How It Works
        </h2>
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          {steps.map((s) => (
            <div key={s.num} className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary text-white text-2xl font-bold flex items-center justify-center">
                {s.num}
              </div>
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
