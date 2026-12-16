// Builds the static pages from _src/ — no dependencies.
//   node build.mjs
// Edit header/footer/shared sections once in _src/partials, page bodies in
// _src/pages, then rebuild. Everything deployable is written to dist/:
// dist/index.html, dist/<slug>/index.html (so URLs match the original site:
// /about, /contact, ...), dist/assets, sitemap.xml and robots.txt.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const SRC = join(DIR, "_src");
const OUT = join(DIR, "dist");
const SITE = "https://www.excelintelligentpiping.com";
const BRAND = "Excel Loading Intelligent Piping Division";

const pages = [
  {
    slug: "home",
    out: "index.html",
    path: "/",
    title: BRAND,
    description:
      "Excel Loading Systems delivers premium loading arms for liquid transfer, engineered and manufactured in Cincinnati, Ohio. Committed to quality, safety, and custom solutions, we provide durable, U.S.-sourced products tailored to your exact specifications.",
  },
  {
    slug: "fabrication-services",
    out: "fabrication-services/index.html",
    path: "/fabrication-services",
    title: `Fabrication Services | Get Precision Fabrication Today — ${BRAND}`,
    description:
      "Premier manufacturer of custom fabricated loading arms for liquid transfer, ensuring quality, safety, and industry compliance. Built with U.S. materials in Cincinnati.",
  },
  {
    slug: "about",
    out: "about/index.html",
    path: "/about",
    title: `About | Discover Efficient Loading Solutions — Get Started Today — ${BRAND}`,
    description:
      "Learn about Excel Loading Systems' Intelligent Piping Division: engineered pipe spools welded to code, 100% domestic materials, and full traceability from our Cincinnati, Ohio facility.",
  },
  {
    slug: "contact",
    out: "contact/index.html",
    path: "/contact",
    title: `Contact | Reach Out Today — ${BRAND}`,
    description:
      "Contact Excel Loading Intelligent Piping Division for quotes, inquiries, or assistance with piping design, fabrication, and maintenance. Call (877) 277-7287, Monday–Friday, 8 am–5 pm.",
  },
  {
    slug: "privacy-policy",
    out: "privacy-policy/index.html",
    path: "/privacy-policy",
    title: `Privacy Policy | Learn Our Privacy Practices — ${BRAND}`,
    description:
      "Read the Excel Loading Systems Privacy Policy to understand how we collect, use, and protect your personal information on our website.",
  },
];

const read = (p) => readFileSync(join(SRC, p), "utf8");

function includePartials(html, depth = 0) {
  if (depth > 5) throw new Error("Partial include depth exceeded");
  const next = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => read(`partials/${name}.html`));
  return next === html ? html : includePartials(next, depth + 1);
}

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const layout = read("layout.html");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(DIR, "assets"), join(OUT, "assets"), { recursive: true });

for (const page of pages) {
  const root = "/";

  let html = layout.replace("{{content}}", read(`pages/${page.slug}.html`));
  html = includePartials(html);
  html = html
    .replaceAll("{{title}}", escapeAttr(page.title))
    .replaceAll("{{description}}", escapeAttr(page.description))
    .replaceAll("{{canonical}}", SITE + page.path)
    .replaceAll("{{slug}}", page.slug)
    .replaceAll("{{root}}", root);

  // Mark the current page in both navs
  html = html.replaceAll(`data-nav="${page.slug}"`, `data-nav="${page.slug}" class="is-active" aria-current="page"`);

  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unreplaced token ${leftover[0]} in ${page.slug}`);

  const outPath = join(OUT, page.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  console.log(`built dist/${page.out}`);
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log("built dist/sitemap.xml, dist/robots.txt, copied assets/");
