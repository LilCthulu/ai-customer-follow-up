"use client";

import { useState } from "react";

interface FormData {
  name: string;
  email: string;
  business: string;
  message: string;
}

interface ContactFormProps {
  onSubmitSuccess?: (data: FormData) => void;
}

export default function ContactForm({ onSubmitSuccess }: ContactFormProps) {
  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    business: "",
    message: "",
  });
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to send");
      setStatus("success");

      if (onSubmitSuccess) {
        onSubmitSuccess(form);
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "success" && !onSubmitSuccess) {
    return (
      <div className="text-center py-8">
        <span className="text-4xl">✅</span>
        <h3 className="mt-4 text-xl font-semibold text-secondary">
          Thanks! We&apos;ll be in touch within 24 hours.
        </h3>
        <p className="mt-2 text-muted">
          Check your email for a confirmation.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-secondary mb-1"
          >
            Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
            placeholder="John Smith"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-secondary mb-1"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
            placeholder="john@company.com"
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="business"
          className="block text-sm font-medium text-secondary mb-1"
        >
          Business Name
        </label>
        <input
          id="business"
          type="text"
          required
          value={form.business}
          onChange={(e) => setForm({ ...form, business: e.target.value })}
          className="w-full px-4 py-3 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
          placeholder="Smith Plumbing LLC"
        />
      </div>
      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-secondary mb-1"
        >
          What&apos;s eating most of your time?
        </label>
        <textarea
          id="message"
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-4 py-3 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition resize-none"
          placeholder="I spend hours every day responding to customer inquiries and scheduling appointments..."
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full py-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Book My Free Audit →"}
      </button>
      {status === "error" && (
        <p className="text-red-500 text-sm text-center">
          Something went wrong. Please try again or email us directly.
        </p>
      )}
    </form>
  );
}
