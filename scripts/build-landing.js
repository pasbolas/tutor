// Builds the landing page (index.html) from catalog.json.
// The page is a single self-contained file: a subject sidebar and an otherwise empty main area.
// Run with: node scripts/build-landing.js  (also part of `npm run build`).
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (s) => String(s).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const isFile = (n) => n.type === "file";
const countFiles = (n) => (isFile(n) ? 1 : (n.children || []).reduce((s, c) => s + countFiles(c), 0));

const subjects = catalog.items.filter((n) => n.type === "folder");
const totalPages = subjects.reduce((s, n) => s + countFiles(n), 0);

// Sidebar: one collapsible entry per subject, folders as small labels above their pages.
function sideLinks(files, subjectName) {
  return files
    .map((f) => {
      const href = String(f.href || "").replace(/^\/+/, "");
      return `          <a class="side-link" href="${esc(href)}" data-search="${esc(
        (f.name + " " + subjectName + " " + (f.meta || "")).toLowerCase()
      )}">${esc(f.name)}</a>`;
    })
    .join("\n");
}
const sidebarHtml = subjects
  .map((subject) => {
    const id = subject.id || slug(subject.name);
    const looseFiles = (subject.children || []).filter(isFile);
    const folders = (subject.children || []).filter((c) => !isFile(c));
    const blocks = [];
    if (looseFiles.length) blocks.push(`        <div class="side-group">\n${sideLinks(looseFiles, subject.name)}\n        </div>`);
    folders.forEach((folder) => {
      const files = [];
      const walk = (n) => (isFile(n) ? files.push(n) : (n.children || []).forEach(walk));
      (folder.children || []).forEach(walk);
      blocks.push(
        `        <div class="side-group">\n          <span class="side-folder">${esc(folder.name)}</span>\n${sideLinks(files, subject.name)}\n        </div>`
      );
    });
    return `      <details class="side-subject" data-id="${esc(id)}">
        <summary><span class="side-name">${esc(subject.name)}</span><span class="side-n">${countFiles(subject)}</span></summary>
${blocks.join("\n")}
      </details>`;
  })
  .join("\n");

const template = fs.readFileSync(path.join(root, "templates", "landing.html"), "utf8");
const html = template
  .replaceAll("{{subjectCount}}", String(subjects.length))
  .replaceAll("{{pageCount}}", String(totalPages))
  .replace("{{sidebar}}", sidebarHtml);

fs.writeFileSync(path.join(root, "index.html"), html);
console.log(`Wrote index.html (${subjects.length} subjects, ${totalPages} pages)`);
