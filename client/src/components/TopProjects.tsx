import type { CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowRight, Building2 } from "lucide-react";
import { getProjectImage } from "@/lib/location-content";
import type { LandingProject } from "@/lib/landing-pages";
import { FadeInSection } from "@/components/ui/fade-in-section";

// "Projects with the most offices for rent in …": the rent/buy/income area
// pages and the Cairo hubs. Each card names the project and its median price
// per m²; a project with its own page (/projects/{slug}) links to it (20 Dec).
export function TopProjects({
  heading,
  projects,
  name,
  line,
  href,
  fallbackImage,
}: {
  heading: string;
  projects: LandingProject[];
  name: (p: LandingProject) => string;
  line: (p: LandingProject) => string;
  /** The project page in this page's language, or null (no link). */
  href: (p: LandingProject) => string | null;
  fallbackImage: (p: LandingProject) => string;
}) {
  if (projects.length < 2) return null;
  return (
    <section className="py-10">
      <FadeInSection className="container mx-auto px-6 md:px-10 max-w-6xl">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3 mb-6">
          <Building2 className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
          <span className="text-balance">{heading}</span>
        </h2>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {projects.map((p, i) => {
            const to = href(p);
            const body = (
              <>
                {/* The project's photo as it is (the area's photo when we have
                    none), name and price under it (25 Dec: no faded photo behind text). */}
                <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                  <img
                    src={getProjectImage(p.name) ?? fallbackImage(p)}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:md:group-hover:scale-100"
                  />
                </span>
                <span className="block px-2 pt-3 pb-2 md:px-3">
                  <span className="flex items-start justify-between gap-2 text-base md:text-lg font-serif font-bold leading-snug text-primary">
                    <span dir="auto">{name(p)}</span>
                    {to && (
                      <ArrowRight
                        className="mt-1 h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{line(p)}</span>
                </span>
              </>
            );
            return (
              <li key={p.name} className="reveal-item" style={{ "--i": Math.min(i, 7) } as CSSProperties}>
                {to ? (
                  <Link
                    href={to}
                    className="group block h-full rounded-2xl bg-surface p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="h-full rounded-2xl bg-surface p-2">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </FadeInSection>
    </section>
  );
}
