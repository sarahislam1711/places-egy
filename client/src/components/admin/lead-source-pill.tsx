// Shared by the leads list and the WhatsApp / phone clicks list.

// Common sources stand out at a glance; anything else is grey.
const STYLES: Record<string, string> = {
  ChatGPT: "bg-teal-100 text-teal-800",
  "Google search": "bg-blue-100 text-blue-800",
  Google: "bg-blue-100 text-blue-800",
  "Google Ads": "bg-blue-100 text-blue-800",
  "Google Business Profile": "bg-blue-100 text-blue-800",
  Instagram: "bg-pink-100 text-pink-800",
  Facebook: "bg-indigo-100 text-indigo-800",
  LinkedIn: "bg-sky-100 text-sky-800",
  WhatsApp: "bg-emerald-100 text-emerald-800",
  Hotdesk: "bg-orange-100 text-orange-800",
  "PLACES email": "bg-amber-100 text-amber-800",
  Newsletter: "bg-amber-100 text-amber-800",
  Email: "bg-amber-100 text-amber-800",
  TikTok: "bg-neutral-800 text-white",
};

export function SourcePill({ label }: { label: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[label] ?? "bg-neutral-200 text-neutral-700"}`}>
      {label}
    </span>
  );
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
