const LINKS = [
  { icon: "✉", label: "nickoulos@gmail.com", href: "mailto:nickoulos@gmail.com" },
  { icon: "in", label: "LinkedIn", href: "https://www.linkedin.com/in/nikos-koulos-007205187/" },
  { icon: "🐙", label: "GitHub", href: "https://github.com/nickoulos" },
];

export function MailWindow() {
  return (
    <div className="flex flex-col gap-2 min-w-0 sm:min-w-[260px]">
      <p className="m-0">Drop me a line — happy to talk AI, agents, or games.</p>
      <ul className="list-none p-0 m-0 flex flex-col gap-1">
        {LINKS.map((l) => (
          <li key={l.label}>
            <a
              className="bevel-out inline-block bg-[var(--color-win-gray)] px-2 py-1 text-black no-underline"
              href={l.href}
              target="_blank"
              rel="noreferrer"
            >
              <span className="inline-block w-4 text-center">{l.icon}</span> {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
