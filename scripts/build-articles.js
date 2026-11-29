// Builds the markdown note pages in the minimal article style.
// For every entry in templates/pages.json whose body is a markdown page, this reads the
// page details from that body (source file, mode, image folder, subject, title, intro)
// and writes the page from templates/article.html. PDF pages are left to build-pages.js.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const pages = JSON.parse(fs.readFileSync(path.join(root, "templates", "pages.json"), "utf8"));
const template = fs.readFileSync(path.join(root, "templates", "article.html"), "utf8");
const VERSION = "20261129-1";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) => String(s).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attr = (html, name) => {
  const m = html.match(new RegExp(`${name}="([^"]*)"`));
  return m ? decode(m[1]) : "";
};
const text = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()) : "";
};

let count = 0;
pages.forEach((page) => {
  const body = fs.readFileSync(path.join(root, page.body), "utf8");
  if (!body.includes("data-markdown-page")) return;

  const source = attr(body, "data-markdown-source");
  const mode = attr(body, "data-markdown-mode");
  const imageBase = attr(body, "data-markdown-image-base");
  const intro = attr(body, "data-markdown-intro") || text(body, /data-study-intro>([\s\S]*?)<\/p>/);
  const heading = text(body, /data-study-title>([\s\S]*?)<\/h1>/) || page.title.replace(/\s*\|.*$/, "");
  const kickers = [...body.matchAll(/<p class="study-kicker">([^<]*)<\/p>/g)].map((m) => decode(m[1]));
  const heroKicker = kickers.find((k) => k.includes("/")) || "";
  const subject = heroKicker.split("/")[0].trim() || "Notes";

  let extra = "";
  if (mode) extra += ` data-markdown-mode="${esc(mode)}"`;
  if (imageBase) extra += ` data-markdown-image-base="${esc(imageBase)}"`;
  if (intro) extra += ` data-markdown-intro="${esc(intro)}"`;

  const html = template
    .replaceAll("{{title}}", esc(`${heading} · Notes`))
    .replaceAll("{{description}}", esc(page.description || intro))
    .replaceAll("{{version}}", VERSION)
    .replaceAll("{{subject}}", esc(subject))
    .replaceAll("{{source}}", esc(source))
    .replaceAll("{{extraAttrs}}", extra)
    .replaceAll("{{heading}}", esc(heading))
    .replaceAll("{{intro}}", esc(intro));

  fs.writeFileSync(path.join(root, page.output), html);
  count += 1;
});
console.log(`Wrote ${count} article pages`);
