"use client";

import { useState } from "react";

const faqs = [
  {
    q: "How long does it take?",
    a: "Most projects are delivered in 3–7 business days. Complex department-wide automations may take 2–3 weeks. We'll give you an exact timeline after your free AI audit.",
  },
  {
    q: "What if it breaks?",
    a: "All projects include a support period (30–90 days depending on your plan). Retainer clients get priority fixes, usually same-day. We monitor your systems so we often catch issues before you do.",
  },
  {
    q: "Do I need technical knowledge?",
    a: "Not at all. We handle everything — setup, configuration, testing, deployment. You just tell us what you want automated and we make it happen.",
  },
  {
    q: "What tools do you use?",
    a: "We use best-in-class AI models and automation platforms, customized to your needs. The specific tools depend on your use case — we pick what works best, not what's trendiest.",
  },
  {
    q: "Can I see a demo?",
    a: "Yes! Try our AI lead qualifier below. Fill out the contact form and our AI will have a quick conversation with you — that's the same kind of system we build for clients.",
  },
  {
    q: "What's the free AI audit?",
    a: "A 15-minute call where we look at your daily workflow and identify what could be automated, how much time you'd save, and what it would cost. No pitch, no obligation. Just an honest assessment.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 px-4 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-secondary">
          Frequently Asked Questions
        </h2>
        <div className="mt-12 space-y-3">
          {faqs.map((f, i) => (
            <div key={i} className="border border-border rounded-xl">
              <button
                className="w-full flex items-center justify-between p-5 text-left font-medium text-secondary"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                {f.q}
                <span className="ml-4 text-muted text-xl">
                  {openIndex === i ? "−" : "+"}
                </span>
              </button>
              {openIndex === i && (
                <div className="px-5 pb-5 text-muted">{f.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
