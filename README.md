# Notes

my tutoring notes, turned into a clean study site. one place for everything I teach and revise for exams: programming, algorithms, databases, data communication, HCI, software engineering and GDPR.

no framework, no backend. just plain HTML, CSS and JavaScript, with a tiny Node build step so every page matches the rest of the site.

## the look

everything follows the same minimal article style, the aesthetics matter here:

- paper background in light, charcoal in dark, with a System / Light / Dark switch that every page shares
- Fraunces for headings, Inter for text, JetBrains Mono for code
- one readable column, a section rail on the side, back-to-top, copy buttons on code
- no loaders, no sounds, no cursor trails, nothing that gets in the way of reading

if a new page doesn't look like the rest, it's not done.

## what's where

```text
index.html               landing page: subject sidebar + a quote (generated, don't edit by hand)
catalog.json             the list of every subject and page, the single source of truth
vercel.json              clean URLs, so /content/x/page/ serves content/x/page.html
content/<subject>/       the notes: markdown sources, generated pages, images, PDFs
Databases/Website/       the databases site, its own pages but the same look
templates/
  landing.html           shell for index.html
  article.html           shell for every markdown note page
  pages.json             one entry per generated page
  pages/                 the body of each generated page
scripts/
  build-landing.js       catalog.json -> index.html
  build-articles.js      markdown note pages -> article style
  build-pages.js         PDF reader pages
  article.js             theme switch, section rail, back-to-top, copy buttons, MCQ reveal
  modules/markdown.js    renders the markdown into the page
styles/
  article.css            the article style
  pdf-minimal.css        the PDF reader, restyled to match
```

some pages are standalone, one self-contained HTML file with their own styles, like the two SE3 pages in `content/software-engineering-3/`. they still use the same tokens and fonts so they don't look out of place.

## adding notes

**a markdown note**

1. put the `.md` file in its subject folder, e.g. `content/data-communication/new-topic-notes.md`. images go in a kebab-case folder next to it.
2. add a body under `templates/pages/` and an entry in `templates/pages.json`.
3. add the page to `catalog.json` so it shows up in the sidebar and search.
4. add a clean URL to `vercel.json`.
5. run the build.

**a standalone page**

1. drop the `.html` into its subject folder.
2. make it match: same colours, fonts, theme switch, and a brand link back to `/`.
3. add it to `catalog.json` and `vercel.json`, then run the build.

keep file and folder names kebab-case, they end up in the URL.

## build

```powershell
npm run build
```

this runs all three build scripts. the generated files are committed, so a page you edit by hand will get overwritten. edit the template or `catalog.json` instead.

## run it locally

pages fetch markdown and JSON, so opening the files straight from disk won't fully work. serve the folder instead:

```powershell
npx serve .
```

then open the URL it prints.

## deploy

it's on Vercel:

- build command: `npm run build`
- output directory: `.`

## things to keep in mind

- `catalog.json` decides what appears on the landing page. if a page isn't there, nobody finds it.
- check every change on phone too. diagrams, tables and code blocks are where the ui breaks first.
- the landing sidebar keeps space for its scrollbar so opening a subject doesn't shift anything. keep it that way.
