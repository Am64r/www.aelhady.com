import { HeaderLinks } from "./resume-request";
import { ThemeToggle } from "./theme-toggle";

interface ExperienceItem {
  company: string;
  note?: string;
  period: string;
  topics: string;
}

const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Chronicle Labs",
    note: "YC P26",
    period: "2026 — Present",
    topics:
      "Greenfield research in agent evals, benchmarks, and self-improving agents.",
  },
  {
    company: "Google",
    period: "2026",
    topics:
      "Production multi-agent systems, prompt optimization, and evaluation infrastructure.",
  },
  {
    company: "Hyperbolic Labs",
    period: "2025",
    topics:
      "Agentic GPU orchestration, developer tooling, and billing infrastructure.",
  },
  {
    company: "BASF",
    period: "2024",
    topics: "Data pipelines, retrieval systems, and predictive modeling.",
  },
  {
    company: "Entendre Finance",
    note: "Acq. by MoonPay",
    period: "2022 — 2024",
    topics: "Early product engineering and billing systems.",
  },
];

const LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/Am64r",
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/amr-elhady-803519184/",
    external: true,
  },
  {
    label: "theamrelhady@gmail.com",
    href: "mailto:theamrelhady@gmail.com",
    external: false,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <ThemeToggle />
      <main className="mx-auto w-full max-w-[620px] px-6 py-20 sm:py-24">
        <header className="space-y-3">
          <h1 className="font-serif text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-[#171614] dark:text-[#eceae4] sm:text-[36px]">
            Amr Elhady
          </h1>
          <p className="text-[15px] leading-[1.65] text-[#5e5a53] dark:text-[#9c978e]">
            Researching and building agents, evals, and benchmarks. CS at
            Cornell.
          </p>
          <HeaderLinks links={LINKS} />
        </header>

        <div
          aria-hidden="true"
          className="my-10 h-px w-full bg-[#eae6de] dark:bg-[#23221f]"
        />

        <section aria-labelledby="work-heading" className="space-y-6">
          <h2
            id="work-heading"
            className="text-[11.5px] font-medium uppercase tracking-[0.1em] text-[#8a857c] dark:text-[#7a766e]"
          >
            Work
          </h2>

          <ol className="space-y-6">
            {EXPERIENCE.map((item) => (
              <li key={item.company} className="space-y-1">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[15px] font-medium text-[#171614] dark:text-[#eceae4]">
                      {item.company}
                    </span>
                    {item.note && (
                      <span className="text-[12.5px] text-[#8a857c] dark:text-[#7a766e]">
                        {item.note}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-[13px] tabular-nums text-[#8a857c] dark:text-[#7a766e]">
                    {item.period}
                  </span>
                </div>
                <p className="text-[14px] leading-[1.6] text-[#6a665f] dark:text-[#969188]">
                  {item.topics}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  );
}
