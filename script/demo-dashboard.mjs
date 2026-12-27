// The site and dashboard with made-up data: `npm run demo`, then open
// http://localhost:3001/dashboard and sign in with "demo".
//
// Nothing here can reach the live site: the database is a small stand-in kept
// in memory (gone when you stop it), and every key that could send an e-mail
// or talk to Supabase, Hotdesk or WordPress is removed before the site starts.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const PORT = process.env.DEMO_PORT ?? "3001";
const DB_PORT = process.env.DEMO_DB_PORT ?? "54999";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ago = (hours) => new Date(Date.now() - hours * 3600_000).toISOString();

const lead = (id, hours, name, form, source, medium, extra = {}) => ({
  id, created_at: ago(hours), status: "new", name, phone: `0100 000 00${String(id).slice(-2)}`,
  email: `client${id}@example.com`, message: null, locations: [], lead_source: form, magnet: null,
  listing_id: null, page_url: "/", utm_source: source, utm_medium: medium, utm_campaign: null,
  utm_term: null, utm_content: null, form_button: null, notes: null, preferred_language: "en", ...extra,
});
const listing = (id, project, location, area, price, extra = {}) => ({
  id, title: `Office for Rent in ${project} – ${area} SQM | Finished`, property_type: "office", subtype: "admin-office",
  description: "A bright office with a reception area, a meeting room and open workspace.", transaction_type: "rent",
  developer: null, project, location, location_area: location, price, currency: "EGP", price_per_meter: price / area,
  area_sqm: area, floor: 3, parking: 2, furnishing: "finished", maintenance_fees: null, maintenance_status: null,
  delivery_date: null, images: ["/images/small-office.jpg", "/images/admin 1.jpg"], is_test: false,
  rental_status: "available", hotdesk_listing_id: null, created_at: ago(id % 100), updated_at: ago(1), ...extra,
});
const click = (id, hours, kind, button, page_url, source, medium) => ({
  id, created_at: ago(hours), kind, button, page_url, utm_source: source, utm_medium: medium, utm_campaign: null,
});

const db = {
  leads: [
    lead(110, 1, "Sample Client One", "service_page_form", "chatgpt.com", "referral", {
      page_url: "/services/tenant-representation", form_button: "page_top", locations: ["new-cairo"],
      message: "Looking to: Rent an office\nAreas: New Cairo\nSize: 100–300 m²\nCompany: Example Company",
    }),
    lead(109, 5, "Sample Client Two", "viewing_request", "google.com", "organic", {
      page_url: "/listings/9001", form_button: "contact_card", listing_id: 9001, email: "", status: "contacted",
      message: "Preferred viewing time: This week",
    }),
    lead(108, 20, "Sample Client Three", "added_by_team", "hotdesk", null, {
      page_url: null, listing_id: 9001, message: "Asked about parking and a viewing on Sunday.",
    }),
    lead(107, 30, "Sample Client Four", "corner_popup", "instagram", "social", {
      status: "qualified", magnet: "cairo_office_market_report_2026", locations: ["sheikh-zayed"],
    }),
    lead(106, 55, "عميل تجريبي", "contact_page", "google.com", "organic", { page_url: "/ar/contact", locations: ["maadi"] }),
    lead(105, 120, "Sample Client Six", "tool_lease_cost_result", "linkedin.com", "referral", { page_url: "/tools/lease-cost-calculator" }),
    lead(104, 260, "Sample Client Seven", "concierge_widget", null, null),
  ],
  contact_clicks: [
    click(6, 0.5, "whatsapp", "footer", "/", "chatgpt.com", "referral"),
    click(5, 2, "call", "contact_card", "/listings/9001", "google.com", "organic"),
    click(4, 3, "whatsapp", "phone_bottom_bar", "/listings/9002", "l.instagram.com", "referral"),
    click(3, 9, "whatsapp", "top_menu", "/services", "linkedin.com", "referral"),
    click(2, 26, "call", "contact_page", "/ar/contact", "google.com", "organic"),
    click(1, 31, "whatsapp", "page_bottom", "/", null, null),
  ],
  listings: [
    listing(9001, "Sample Tower", "New Cairo", 180, 144000, { hotdesk_listing_id: 281001 }),
    listing(9002, "Sample Plaza", "Sheikh Zayed", 95, 71250, { hotdesk_listing_id: 281002, rental_status: "rented" }),
    listing(9003, "Sample Hub", "Maadi", 240, 180000),
    listing(9004, "Sample Court", "New Cairo", 130, 104000, { description: "", images: [] }),
  ],
};
let nextId = 20000;

// Just enough of Supabase's REST API for the site: filters, order, limit,
// insert, update and delete.
const FILTER = /^(not\.)?(eq|neq|gt|gte|lt|lte|is|in)\.(.*)$/;
const TEST = {
  eq: (a, b) => a === b, neq: (a, b) => a !== b, is: (a, b) => a === b,
  gt: (a, b) => a > b, gte: (a, b) => a >= b, lt: (a, b) => a < b, lte: (a, b) => a <= b,
  in: (a, b) => b.slice(1, -1).split(",").map((s) => s.replace(/"/g, "")).includes(a),
};
createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    for (const h of ["origin", "headers", "methods"]) res.setHeader(`access-control-allow-${h}`, "*");
    res.setHeader("content-type", "application/json");
    if (req.method === "OPTIONS") return res.end();
    const url = new URL(req.url, "http://localhost");
    const table = url.pathname.split("/").pop();
    const single = (req.headers.accept ?? "").includes("pgrst.object");
    const send = (rows, status = 200) => {
      if (single && !rows.length) {
        res.statusCode = 406;
        return res.end(JSON.stringify({ code: "PGRST116", message: "No rows" }));
      }
      res.statusCode = status;
      res.setHeader("content-range", `0-${Math.max(rows.length - 1, 0)}/${rows.length}`);
      res.end(req.method === "HEAD" ? undefined : JSON.stringify(single ? rows[0] : rows));
    };
    db[table] ??= [];
    if (req.method === "POST") {
      const added = [JSON.parse(body || "{}")].flat().map((r) => ({ id: nextId++, created_at: new Date().toISOString(), ...r }));
      db[table].push(...added);
      return send(added, 201);
    }
    let rows = db[table].filter((row) =>
      [...url.searchParams].every(([key, value]) => {
        const m = value.match(FILTER);
        if (!m || ["select", "order", "limit", "offset"].includes(key)) return true;
        const n = Number(m[3]);
        const cell = row[key] ?? null;
        const pass = typeof cell === "number" && m[2] !== "in" ? TEST[m[2]](cell, n) : TEST[m[2]](String(cell), m[3]);
        return m[1] ? !pass : pass;
      }),
    );
    if (req.method === "PATCH") rows.forEach((r) => Object.assign(r, JSON.parse(body)));
    if (req.method === "DELETE") db[table] = db[table].filter((r) => !rows.includes(r));
    const [column, direction] = (url.searchParams.get("order") ?? "").split(",")[0].split(".");
    if (column) rows = [...rows].sort((a, b) => (a[column] > b[column] ? 1 : -1) * (direction === "desc" ? -1 : 1));
    const from = Number(url.searchParams.get("offset") ?? 0);
    send(rows.slice(from, from + Number(url.searchParams.get("limit") ?? 1000)));
  });
}).listen(Number(DB_PORT), "127.0.0.1", () => {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !/^(SUPABASE|VITE_|RESEND|HOTDESK|WORDPRESS|CRON|CALENDLY|ANTHROPIC|GA4|GOOGLE|CLOUDFLARE|EMAIL|ALERT)/.test(k)),
  );
  const site = spawn(process.execPath, [path.join(root, "node_modules/tsx/dist/cli.mjs"), "server/index.ts"], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...env,
      NODE_ENV: "development",
      PORT,
      SUPABASE_URL: `http://localhost:${DB_PORT}`,
      SUPABASE_SERVICE_ROLE_KEY: "demo",
      VITE_SUPABASE_URL: `http://localhost:${DB_PORT}`,
      VITE_SUPABASE_ANON_KEY: "demo",
      ADMIN_PASSWORD: "demo",
      HOTDESK_SYNC_MODE: "off",
    },
  });
  site.on("exit", (code) => process.exit(code ?? 0));
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => site.kill(signal));
  console.log(`\nDemo with made-up data: http://localhost:${PORT}/dashboard  (password: demo)\n`);
});
