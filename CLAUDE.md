# PLACES (places-egy.com)

Office real estate brokerage in Cairo, English + Arabic. React/Vite + Tailwind v4 client, Express server on Railway (auto-deploys from `main`), Supabase, Cloudflare. Work on `development`; ship by cherry-picking onto `main` only when the user says "Ship it".

# Brand and design system

Single source of truth: the `@theme` block in `client/src/index.css`. Use the tokens (`bg-surface`, `text-accent`…), never raw hex in components.

## Colours

| Token | Hex | Use |
|---|---|---|
| `primary` / `foreground` | `#111111` | Body text, headings, dark sections, footer |
| `background` / `secondary` | `#F8F5F1` | Page background (light warm beige, lightened from `#F5F0EA` on 19 Dec at the user's request). The light navbar uses it too. Do not switch pages to white. |
| `surface` | `#F1ECE5` | Soft panels and cards on the beige (was `#EEE8E0`) |
| `tint-rose` / `tint-sand` / `tint-stone` | `#F8E4DF` / `#F4E9D2` / `#EBE7DF` | Card colours, picked with `tint(i, columns)` from `lib/tints.ts`. For cards in a grid (services, steps, areas, guides, FAQs, developers, tools). Not for listing cards, forms or tables of details. Red `accent` text passes on all three (4.5:1); no faded text under `/70` |
| `muted` | `#E8E3DC` | Skeletons, quiet fills |
| `muted-foreground` | `#444444` | Secondary text (9.0:1 on beige) |
| `border` | `#D4CFC8` | Hairlines, input borders |
| `card` | `#FFFFFF` | Only inside forms, pop-ups and modals, never as boxes on the page |
| `accent` | `#C52934` | Brand red on light backgrounds: red text, links, labels, icons, red buttons with **white** text (5.2:1 on beige, 4.8:1 on `surface`, 5.6:1 white-on-red) |
| `accent-bright` | `#E8404A` | Original brand red. For red text on dark sections or over photos (applied automatically by the rule at the end of `index.css`), and for buttons with **black** text: navbar "Browse Listings", mobile menu and bottom-bar buttons, glossary badges (4.7:1). Never black text on `accent` (3.4:1). |
| `whatsapp` | `#25D366` | WhatsApp buttons, always with **black** text `text-primary` (9.5:1); hover `whatsapp-hover` `#1EBE5A`; green icon/text on light backgrounds uses `whatsapp-ink` `#128C7E`. Never white text on it. |

Admin sidebar uses its own `sidebar-*` tokens (dark, `#E8404A` highlights).

## Contrast (WCAG AA: 4.5:1 normal text, 3:1 for 24px+ or 18.66px+ bold)

- Lightest faded text: `text-primary/60` (4.8:1 on beige). `/50` and below only for icons, separators, decorative marks (`aria-hidden`).
- On `#111`: `text-white/50` or more for text.
- Check any new colour pair before using it.

## Fonts (Google Fonts, loaded in `client/index.html`)

| Token | Font | Use |
|---|---|---|
| `font-sans` | Plus Jakarta Sans (200–800), then Cairo | Body, UI, buttons |
| `font-serif` / `font-heading` | Bricolage Grotesque (300–800), then Cairo (user's choice 25 Dec; was Figtree) | All headings (h1–h6 default), big numbers |
| `font-serif-ar` | Cairo (300–900), Tajawal | Arabic headings and Arabic blog text |

Cairo sits after each Latin font so Arabic letters render in Cairo and Latin letters keep their font. Chinese pages use system fonts.

Type scale in use:
- Homepage hero H1: `text-[2.6rem] sm:text-6xl lg:text-[5.5rem] xl:text-[6.4rem] font-bold leading-[1.02] tracking-[-0.035em]`
- Page hero H1 (service/area/hub pages): `text-4xl md:text-[3.6rem] font-serif font-bold leading-[1.04] tracking-[-0.03em] text-balance`
- Blog post H1: `text-[2rem] md:text-5xl lg:text-[3.5rem] leading-[1.08]`
- Section H2: `text-2xl md:text-3xl font-serif font-bold text-primary` (big statement sections: `text-3xl md:text-[2.5rem]`)
- Card H3: `text-lg md:text-xl font-serif font-bold`
- Eyebrow label: `text-xs/text-sm font-bold uppercase tracking-widest` (red `text-accent` or muted)
- Body: `text-base md:text-lg text-muted-foreground leading-relaxed`; min 16px for running text
- Headings use `text-balance`.

## Shape, layout, motion

- Radii: buttons and pills `rounded-full`; panels and cards `rounded-2xl`; hero images and big media `rounded-3xl` (`rounded-2xl` on phones).
- Containers: `container mx-auto px-6 md:px-10 max-w-6xl` (wide sections `max-w-7xl`, reading width `max-w-4xl`).
- Section spacing: `py-10 md:py-12` standard, `py-16 md:py-24` for big sections.
- Buttons: red primary `bg-accent text-white rounded-full`, outline `border-primary/20 rounded-full`, dark `bg-primary text-white`. Main navbar CTA: `bg-accent-bright text-primary` with a soft red glow.
- CTA arrows: `<ArrowReveal />` (`components/ui/arrow-reveal.tsx`) inside a `group` element; mirrored for Arabic automatically.
- Motion respects `prefers-reduced-motion`.
- Scroll reveals: wrap a section in `<FadeInSection>` (`components/ui/fade-in-section.tsx`); children with class `reveal-item` and `style={{ "--i": n }}` follow one after another. Only sections below the screen are hidden, and only by JavaScript, so crawlers and the first screen are never affected. The homepage hero keeps its own GSAP + Lenis scroll (`HeroWordmark.tsx`).
- Brand look (user, 25 Dec): beige, black and red only; no colour blocks; one shape (rounded corners); natural photos with no tint or dark wash outside the homepage hero.

## Design rules

- No white boxes or cards on the beige: `tint()` colours for cards in a grid, soft `bg-surface` for single panels.
- No decorative lines or dividers between sections.
- A change to one page type goes to every page of that type (rent + buy + income, EN + AR).
- Arabic is RTL: use logical classes (`ms-`, `pe-`, `start-`, `text-start`) and check both directions. Radix components (dropdowns, menus, tabs) get their direction from `DirectionRoot` (`main.tsx`); don't hard-code `dir="ltr"` on them.
- Never pick site images by filename; look at them (`office-interior.jpg` is a bathroom).

## Copy rules

- "PLACES" always in Latin letters, also inside Arabic. Never بلاسز.
- No colons in titles or H1–H3; titles 60 characters or fewer, with the office keyword.
- No listing counts anywhere ("N offices", "(12)").
- Formal Arabic. No ريسيل, سمسار or slang (e.g. "مش").
- Never write "updated as units are listed…" filler.
