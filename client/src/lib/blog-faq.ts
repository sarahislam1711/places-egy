/**
 * Questions and answers from a blog post's FAQ section, for FAQPage JSON-LD.
 *
 * Most posts end with an H2 such as "Frequently asked questions" / "الأسئلة
 * الشائعة" / "أسئلة شائعة عن …", followed by one H3 per question and the answer
 * as the text up to the next H3. Pure string work, so the server (crawler HTML)
 * and the React page build the same list from the same post HTML.
 */

const FAQ_HEADING = /^\s*(frequently asked questions|faqs?\b|الأسئلة الشائعة|أسئلة شائعة)/i;

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

const text = (html: string) => decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

export interface BlogFaq {
  question: string;
  answer: string;
}

export function extractBlogFaq(html: string): BlogFaq[] {
  const h2 = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
  let start = -1;
  for (let m = h2.exec(html); m; m = h2.exec(html)) {
    if (FAQ_HEADING.test(text(m[1]))) {
      start = m.index + m[0].length;
      break;
    }
  }
  if (start < 0) return [];
  const rest = html.slice(start);
  const end = rest.search(/<h2[\s>]/i);
  const section = end < 0 ? rest : rest.slice(0, end);
  const parts = section.split(/<h3[^>]*>/i).slice(1);
  const faqs: BlogFaq[] = [];
  for (const part of parts) {
    const close = part.search(/<\/h3>/i);
    if (close < 0) continue;
    const question = text(part.slice(0, close));
    const answer = text(part.slice(close + 5));
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs.length >= 2 ? faqs : [];
}
