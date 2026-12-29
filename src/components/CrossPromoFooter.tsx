const SIBLINGS = [
  {
    name: "SecDork AI",
    tagline: "Find your exposed files before attackers do",
    href: "https://dorkshield.vercel.app",
  },
  {
    name: "ReelMind Studio",
    tagline: "AI video editing suite",
    href: "https://reelmind-studio.vercel.app",
  },
  {
    name: "VideoSuite AI",
    tagline: "AI crew for Premiere Pro & DaVinci Resolve",
    href: "https://videosuite-ai.vercel.app",
  },
  {
    name: "Aegis Terminal Academy",
    tagline: "Free gamified cybersecurity training",
    href: "https://aegis-terminal-pied.vercel.app",
  },
  {
    name: "AST Forge",
    tagline: "AI UI component generator",
    href: "https://execode-1.vercel.app",
  },
] as const;

export default function CrossPromoFooter() {
  return (
    <footer className="relative z-20 shrink-0 border-t border-white/10 bg-[#07090c]/95 px-4 py-2.5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1.5">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
          <img
            src="/brand/catalyst-vector-icon.webp"
            alt=""
            aria-hidden="true"
            width={20}
            height={20}
            className="h-5 w-5 shrink-0 rounded-[4px] object-cover"
          />
          More from Catalyst Vector AIA
        </h2>
        <nav aria-label="More from Catalyst Vector AIA" className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {SIBLINGS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="group text-xs leading-tight text-white/60 transition duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07090c]"
            >
              <span className="font-semibold text-white/85 group-hover:text-white">{item.name}</span>
              <span className="text-white/40"> — {item.tagline}</span>
            </a>
          ))}
        </nav>
      </div>
            <nav aria-label="Legal" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs">
          <a href="https://catalystvector-bio.vercel.app/terms.html" target="_blank" rel="noopener noreferrer">Terms of Service</a>
          <a href="https://catalystvector-bio.vercel.app/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          <a href="https://catalystvector-bio.vercel.app/refunds.html" target="_blank" rel="noopener noreferrer">Refund Policy</a>
        </nav>
      </footer>
  );
}
