export default function Footer() {
  return (
    <footer className="py-10 px-4 bg-secondary text-gray-400">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm">
          © {new Date().getFullYear()} AutomateAI. All rights reserved.
        </p>
        <div className="flex gap-6 text-sm">
          <a href="#services" className="hover:text-white transition-colors">
            Services
          </a>
          <a href="#pricing" className="hover:text-white transition-colors">
            Pricing
          </a>
          <a href="#faq" className="hover:text-white transition-colors">
            FAQ
          </a>
          <a href="#contact" className="hover:text-white transition-colors">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
