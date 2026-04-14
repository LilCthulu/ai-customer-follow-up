"use client";

import { useState } from "react";
import ContactForm from "./ContactForm";
import ChatInterface from "../ui/ChatInterface";

interface LeadData {
  name: string;
  email: string;
  business: string;
  message: string;
}

export default function ContactSection() {
  const [leadData, setLeadData] = useState<LeadData | null>(null);

  return (
    <section id="contact" className="py-20 px-4 bg-gray-50 scroll-mt-20">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-secondary">
          Get Your Free AI Audit
        </h2>
        <p className="mt-4 text-center text-muted">
          Tell us about your business and we&apos;ll show you exactly what can
          be automated.
        </p>
        <div className="mt-10 bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          {leadData ? (
            <ChatInterface leadData={leadData} />
          ) : (
            <ContactForm onSubmitSuccess={setLeadData} />
          )}
        </div>
      </div>
    </section>
  );
}
