import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://anbu-bridge-support-hub.lovable.app";

const entries = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/needs", changefreq: "weekly", priority: "0.9" },
  { path: "/events/childrens-day", changefreq: "monthly", priority: "0.7" },
  { path: "/events/pongal", changefreq: "yearly", priority: "0.7" },
  { path: "/events/republic-day", changefreq: "yearly", priority: "0.7" },
  { path: "/events/black-thunder-trip", changefreq: "yearly", priority: "0.6" },
  { path: "/events/annual-day", changefreq: "yearly", priority: "0.7" },
  { path: "/events/sports-day", changefreq: "yearly", priority: "0.7" },
] as const;

const urls = entries.map(({ path, changefreq, priority }) => [
  "  <url>",
  `    <loc>${BASE_URL}${path}</loc>`,
  `    <changefreq>${changefreq}</changefreq>`,
  `    <priority>${priority}</priority>`,
  "  </url>",
].join("\n"));

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  "</urlset>",
  "",
].join("\n");

writeFileSync(resolve("public/sitemap.xml"), sitemap);
console.log(`sitemap.xml written (${entries.length} entries)`);