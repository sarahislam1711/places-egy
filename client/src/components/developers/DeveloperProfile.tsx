import { DEVELOPER_PROFILES, type ProfileLang } from "@/lib/developer-profiles";

/**
 * Researched profile block for a developer page (25 Dec 2026): dated key
 * facts, question-style answers and sources. Text in lib/developer-profiles.ts.
 * Soft bg-surface panels on the beige, logical spacing for Arabic.
 */
export function DeveloperProfile({ slug, lang = "en" }: { slug: string; lang?: ProfileLang }) {
  const profile = DEVELOPER_PROFILES[slug];
  if (!profile) return null;
  const t = profile[lang];
  const serif = lang === "ar" ? "font-serif-ar" : "font-serif";

  return (
    <section className="py-10 md:py-12">
      <div className="container mx-auto px-6 md:px-10 max-w-6xl">
        <h2 className={`text-2xl md:text-3xl ${serif} font-bold text-primary text-balance mb-6`}>{t.heading}</h2>

        <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
          {t.facts.map((f) => (
            <div key={f.label} className="rounded-2xl bg-surface p-5">
              <dt className="text-sm font-bold uppercase tracking-widest text-accent">{f.label}</dt>
              <dd className="mt-2 text-base text-primary leading-relaxed">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid md:grid-cols-2 gap-x-10 gap-y-8 max-w-5xl">
          {t.qa.map((item) => (
            <div key={item.q}>
              <h3 className={`text-lg md:text-xl ${serif} font-bold text-primary text-balance mb-2`}>{item.q}</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-sm text-primary/60">
          <p className="mb-2">{t.asOf}</p>
          <p className="font-bold text-primary/80">{t.sourcesTitle}</p>
          <ul className="mt-1 space-y-1">
            {profile.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2 hover:text-accent" dir="ltr">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
