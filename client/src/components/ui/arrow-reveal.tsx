import { ArrowRight } from "lucide-react";

/**
 * Arrow reveal (5 Dec): two arrows in a clipped box; when the parent `group`
 * is hovered or focused, the first slides out and the second slides in from
 * behind. Mirrored for Arabic in index.css, so don't add rtl:rotate-180.
 */
export function ArrowReveal({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span className="arrow-reveal" aria-hidden="true">
      <ArrowRight className={className} />
      <ArrowRight className={className} />
    </span>
  );
}
