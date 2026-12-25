import { Link } from "wouter";
import { ArrowRight, Building2 } from "lucide-react";
import { getProjectImage } from "@/lib/location-content";
import type { LandingProject } from "@/lib/landing-pages";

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
      <div className="container mx-auto px-6 md:px-10 max-w-6xl">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3 mb-6">
          <Building2 className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
          <span className="text-balance">{heading}</span>
        </h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {projects.map((p) => {
            const to = href(p);
            const body = (
              <>
                {/* Faded photo of the project (the area's photo when we have none). */}
                <img
                  src={getProjectImage(p.name) ?? fallbackImage(p)}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.28] transition-opacity duration-300 group-hover:opacity-[0.4] motion-reduce:transition-none"
                />
                <span className="relative flex items-start justify-between gap-2 text-lg font-serif font-bold text-primary">
                  <span dir="auto">{name(p)}</span>
                  {to && (
                    <ArrowRight
                      className="mt-1.5 h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      aria-hidden
                    />
                  )}
                </span>
                <span className="relative block mt-1 text-sm text-muted-foreground">{line(p)}</span>
              </>
            );
            return (
              <li key={p.name}>
                {to ? (
                  <Link
                    href={to}
                    className="group relative block h-full overflow-hidden rounded-2xl bg-surface p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="relative h-full overflow-hidden rounded-2xl bg-surface p-5">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
