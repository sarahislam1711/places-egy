// Tells Bing and the other IndexNow engines (not Google) about the live site's URLs.
//   npx tsx script/submit-indexnow.ts            list what would be sent
//   npx tsx script/submit-indexnow.ts --send     send every URL in the live sitemaps
//   npx tsx script/submit-indexnow.ts --send /tools /ar/tools    send only these prefixes
// The key is public by design: client/public/<key>.txt proves we own the site.
const SITE = "https://places-egy.com";
const KEY = "fcdd9c1ee763474ab729dc4770fe79db";
const KEY_LOCATION = `${SITE}/${KEY}.txt`;

async function getText(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.text();
}

const locs = (xml: string) =>
  Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g), (m) => m[1].replace(/&amp;/g, "&"));

async function main() {
  const args = process.argv.slice(2);
  const send = args.includes("--send");
  const prefixes = args.filter((a) => a.startsWith("/"));

  const sitemaps = locs(await getText(`${SITE}/sitemap.xml`));
  const all = (await Promise.all(sitemaps.map(getText))).flatMap(locs);
  const urlList = Array.from(new Set(all)).filter((url) => {
    if (!url.startsWith(`${SITE}/`)) return false;
    const path = new URL(url).pathname;
    return prefixes.length === 0 || prefixes.some((p) => path === p || path.startsWith(`${p}/`));
  });
  console.log(`${urlList.length} URLs from ${sitemaps.length} sitemaps`);
  // IndexNow accepts at most 10,000 URLs in one request.
  if (urlList.length === 0 || urlList.length > 10_000) throw new Error("Expected 1 to 10,000 URLs");
  if (!send) return console.log("Nothing sent. Add --send to submit.");

  if ((await getText(KEY_LOCATION)).trim() !== KEY) throw new Error("The key file is not live yet");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: KEY_LOCATION, urlList }),
  });
  console.log(`IndexNow answered ${res.status} ${await res.text()}`);
  if (!res.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
