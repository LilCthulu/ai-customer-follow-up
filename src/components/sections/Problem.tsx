const painPoints = [
  {
    icon: "🔥",
    text: "You're drowning in repetitive tasks that eat your day",
  },
  {
    icon: "💸",
    text: "Leads slip through the cracks because follow-up is manual",
  },
  {
    icon: "🤔",
    text: "You know AI could help but don't know where to start",
  },
];

export default function Problem() {
  return (
    <section className="py-20 px-4 bg-secondary text-white">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold">Sound Familiar?</h2>
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          {painPoints.map((p) => (
            <div key={p.text} className="flex flex-col items-center gap-4">
              <span className="text-4xl">{p.icon}</span>
              <p className="text-lg text-gray-300">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
