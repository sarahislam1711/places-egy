import { Link } from "wouter";
import { ArrowRight, Clock } from "lucide-react";
import { formatPostDate, pickBlogImage, stripHtml, type BlogLang, type BlogPost } from "@/lib/blog";
import { BLOG_IMG_SIZES, blogImgSrc, blogImgSrcSet, isProxiedBlogImage } from "@/lib/blog-images";
import { topicLabel } from "@/lib/blog-topics";
import { arMinutesRead } from "@/lib/guides-ar";

// Blog cards (28 Nov redesign), same family as the guides hub cards: white
// card on the cream page, photo on top, no borders or resting shadows.

const T = {
  en: { min: "min read", read: "Read article" },
  ar: { min: "دقيقة قراءة", read: "اقرأ المقال" },
} as const;

function serif(lang: BlogLang) {
  return lang === "ar" ? "font-serif-ar" : "font-serif";
}

function Meta({ post, lang, date = true }: { post: BlogPost; lang: BlogLang; date?: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {date && (
        <>
          <span>{formatPostDate(post.date, lang)}</span>
          <span aria-hidden>·</span>
        </>
      )}
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" aria-hidden /> {lang === "ar" ? arMinutesRead(post.readingTimeMinutes) : `${post.readingTimeMinutes} ${T[lang].min}`}
      </span>
    </span>
  );
}

/**
 * A blog photo at the size it is shown: WebP copies in srcset from the /wp-img
 * proxy, falling back to WordPress's own sizes for images elsewhere.
 */
function BlogImg({
  post,
  sizes,
  fallback,
  alt,
  priority = false,
  className,
}: {
  post: BlogPost;
  sizes: string;
  fallback: "card" | "related" | "hero";
  alt: string;
  priority?: boolean;
  className: string;
}) {
  const img = post.featuredImage!;
  const proxied = isProxiedBlogImage(img.url);
  return (
    <img
      src={proxied ? blogImgSrc(img.url) : pickBlogImage(img, fallback) ?? img.url}
      srcSet={proxied ? blogImgSrcSet(img.url, img.width) : undefined}
      sizes={proxied ? sizes : undefined}
      width={img.width}
      height={img.height}
      alt={alt}
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}

export function TopicPill({ post, lang, className = "" }: { post: BlogPost; lang: BlogLang; className?: string }) {
  const label = topicLabel(post, lang);
  if (!label) return null;
  return (
    <span className={`inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent ${className}`}>{label}</span>
  );
}

export function PostCard({ post, lang, basePath }: { post: BlogPost; lang: BlogLang; basePath: string }) {
  return (
    <Link
      href={`${basePath}/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-[1.91/1] overflow-hidden bg-muted">
        {post.featuredImage && (
          <BlogImg
            post={post}
            sizes={BLOG_IMG_SIZES.card}
            fallback="related"
            alt={post.featuredImage.alt}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <TopicPill post={post} lang={lang} className="self-start" />
        <h3 className={`mt-3 text-lg font-bold leading-snug text-primary transition-colors group-hover:text-accent ${serif(lang)}`}>
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{stripHtml(post.excerpt)}</p>
        <span className="mt-auto pt-4">
          <Meta post={post} lang={lang} />
        </span>
      </div>
    </Link>
  );
}

/** The newest post, large. */
export function FeaturedPost({ post, lang, basePath }: { post: BlogPost; lang: BlogLang; basePath: string }) {
  return (
    <Link
      href={`${basePath}/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-[1.91/1] overflow-hidden bg-muted">
        {post.featuredImage && (
          <BlogImg
            post={post}
            sizes={BLOG_IMG_SIZES.featured}
            fallback="hero"
            alt={post.featuredImage.alt}
            priority
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <span className="flex flex-wrap items-center gap-3">
          <TopicPill post={post} lang={lang} />
          <Meta post={post} lang={lang} />
        </span>
        <h3 className={`mt-4 text-2xl md:text-[1.9rem] font-bold leading-tight text-primary transition-colors group-hover:text-accent ${serif(lang)}`}>
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-2 leading-relaxed text-muted-foreground">{stripHtml(post.excerpt)}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          {T[lang].read} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

/** A compact row: small photo + title. Used for "Latest" next to the featured post. */
export function PostRow({ post, lang, basePath }: { post: BlogPost; lang: BlogLang; basePath: string }) {
  return (
    <Link
      href={`${basePath}/${post.slug}`}
      className="group flex items-center gap-4 rounded-2xl bg-surface p-3 pe-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="relative aspect-[1.91/1] w-32 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-44">
        {post.featuredImage && (
          <BlogImg
            post={post}
            sizes={BLOG_IMG_SIZES.row}
            fallback="card"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </span>
      <span className="min-w-0">
        <span className={`line-clamp-3 text-[15px] font-bold leading-snug text-primary transition-colors group-hover:text-accent ${serif(lang)}`}>
          {post.title}
        </span>
        <span className="mt-1.5 block">
          <Meta post={post} lang={lang} date={false} />
        </span>
      </span>
    </Link>
  );
}
