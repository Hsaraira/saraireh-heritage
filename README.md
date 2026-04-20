# The Saraireh of Karak — heritage site

A single-page static archival site for the Saraireh family of Mu'tah, Karak, Jordan. Tracks the published record from the 2003 Mad-Allah / Muhammad monograph onward: the Yemen-to-Jordan migration, the tribal tree, the 1893 municipal seat, the 1910 revolt, and the modern military/academic figures.

All historical content is drawn from the research document supplied with this build; the site does not invent names, dates, or relationships beyond what that document contains.

---

## What's in this folder

```
saraireh-heritage/
├── dist/                  <- drop this folder into Netlify / Vercel / GitHub Pages
│   ├── index.html         <- the page itself
│   ├── styles.css         <- all styling
│   ├── app.js             <- rendering + interactions
│   ├── content.js         <- the structured data at runtime
│   └── content.json       <- canonical copy of the data (edit this)
├── README.md              <- you are here
└── QUESTIONS.md           <- open items for the family to resolve
```

The `dist/` folder is fully self-contained. No build step, no CDN, no network calls — open `dist/index.html` directly in a browser and the site works.

---

## Deploy

### Netlify — drag and drop

1. Sign in at [app.netlify.com](https://app.netlify.com).
2. Go to **Sites** → **Add new site** → **Deploy manually**.
3. Drag the `dist/` folder onto the page. That's it — Netlify gives you a live URL within seconds.
4. To use your own domain, **Site configuration** → **Domain management** → **Add custom domain**.

### Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Under **Clone Template** pick **Other** → upload the `dist/` folder, or run `vercel` from the CLI inside `dist/`.
3. Accept the defaults (no framework, no build command, output directory is `.`).

### GitHub Pages

1. Create a new repository.
2. Commit the contents of `dist/` to the repo root (or to a `/docs` folder).
3. In the repo: **Settings** → **Pages** → source: **Deploy from branch**, branch: `main`, folder: `/ (root)` or `/docs`.
4. GitHub Pages publishes it at `https://<your-username>.github.io/<repo-name>/`.

### Local preview

Either:

- Double-click `dist/index.html` — works directly from `file://`. (This is why the data is in `content.js`, not fetched from `content.json`.)
- Or run a one-line server inside `dist/`:

  ```bash
  cd dist
  python3 -m http.server 8000
  # then open http://localhost:8000
  ```

---

## The family tree — how to extend it

**The tree is the heart of this site.** It is deliberately structured so family elders can extend either branch — Yahya's or Saleh's — without writing code. Everything lives in one recursive block inside `dist/content.json` called `tribalTree.root`.

### The shape of a person

Every person in the tree is a plain JSON object with this shape:

```json
{
  "id": "unique-slug",
  "nameEn": "Full English name",
  "nameAr": "الاسم الكامل",
  "role": "One or two sentences — what they did, where they lived, any dates.",
  "dates": "1920–1993   (optional)",
  "branch": "saleh    (one of: common | yahya | saleh | ali | affash | gap)",
  "children": [ /* more people, same shape, nested as deep as you like */ ]
}
```

The `children` array holds that person's descendants. Because it's recursive, you can go as deep as the family record allows — sons, grandsons, great-grandsons, living relatives.

### Branch tags & colors

The `branch` field tells the site how to color the card:

| Tag       | Meaning                                           | Color             |
| --------- | ------------------------------------------------- | ----------------- |
| `common`  | Shared ancestry above the Yahya/Saleh split       | Neutral sandstone |
| `yahya`   | Descendants of Yahya bin Dakhlallah               | Brass / gold      |
| `saleh`   | Descendants of Saleh bin Dakhlallah (your family) | Sage green        |
| `ali`     | Descendants of Ali bin Jabr (Sul line)            | Neutral           |
| `affash`  | Descendants of Affash (Na'ur)                     | Neutral           |
| `gap`     | A gap in the record — generations not traceable   | Dashed            |

### Adding to Saleh's line (your family)

1. Open `dist/content.json` in any text editor.
2. Find the node with `"id": "saleh"`. Inside it is one child, `"id": "saleh-placeholder"`.
3. Replace the placeholder's `children: []` with real descendants, or replace the placeholder itself with Saleh's first son. For example:

```json
{
  "id": "saleh",
  "nameEn": "Saleh bin Dakhlallah",
  "nameAr": "صالح بن دخل الله",
  "role": "Brother of Yahya bin Dakhlallah.",
  "branch": "saleh",
  "children": [
    {
      "id": "son-of-saleh-1",
      "nameEn": "First son's name",
      "nameAr": "اسم الابن الأول",
      "role": "Any facts worth recording.",
      "branch": "saleh",
      "children": [
        {
          "id": "grandson-of-saleh-1",
          "nameEn": "Grandson's name",
          "nameAr": "اسم الحفيد",
          "branch": "saleh",
          "children": []
        }
      ]
    }
  ]
}
```

Save the file. Then re-sync `content.js` (one command — see below). Reload the page and the new nodes appear in the tree, colored sage green.

### Adding to Yahya's line

Same pattern, but nest inside whichever Yahya-line node the new person descends from. For example, to add one of Hajj Mamdouh's sons:

1. Find the node with `"id": "mamdouh"`.
2. Add an entry to its `children` array with `"branch": "yahya"`.

### Adding someone above Salim al-Waheed (older ancestors)

If family oral history records ancestors older than Salim al-Waheed, wrap the current root in a new parent:

1. Copy the current `root` block.
2. Create a new root object (the older ancestor) whose `children` array contains the old root.
3. Paste the new block in as `tribalTree.root`.

The tree will re-layout automatically — every existing node still works.

### Re-sync `content.js` after editing

Because the site works offline (opened directly from `file://`), the browser can't fetch JSON files — so `content.js` is a mirror of `content.json` that must be regenerated after you edit.

**On macOS / Linux:**

```bash
cd dist
{ printf "window.CONTENT = "; cat content.json; printf ";\n"; } > content.js
```

**On Windows PowerShell:**

```powershell
cd dist
"window.CONTENT = " + (Get-Content content.json -Raw) + ";" | Set-Content content.js
```

Then refresh the page.

---

## Other edits

### Add a Notable Figure

Append a new entry to the `figures` array in `content.json`:

```json
{
  "id": "unique-slug",
  "nameEn": "Name in English",
  "nameAr": "الاسم بالعربية",
  "dates": "1900–1970  (or 'b. 1960', or a role range)",
  "short": "One-line description for the card.",
  "long": "Full biography, as long as needed. This is the text that appears when the card is tapped.",
  "sources": ["Al Rai", "Odabasham"]
}
```

### 3. Add a Timeline entry

Append to the `timeline` array — entries render in the order they appear:

```json
{
  "year": "1942",
  "label": "Short tag",
  "title": "Headline",
  "description": "The longer account.",
  "sources": ["Source Code"]
}
```

### 4. Re-sync `content.js`

Because the site works offline (opened directly from `file://`), it can't `fetch()` the JSON — so `content.js` has to be kept in sync with `content.json`.

**On macOS / Linux:**

```bash
cd dist
{ printf "window.CONTENT = "; cat content.json; printf ";\n"; } > content.js
```

**On Windows PowerShell:**

```powershell
cd dist
"window.CONTENT = " + (Get-Content content.json -Raw) + ";" | Set-Content content.js
```

Reload the page and the changes show up.

---

## Design & technical notes

- **No build step.** Pure HTML + CSS + vanilla JS. Works if you drag `dist/` anywhere.
- **No CDN.** Fonts use a robust system-serif stack (Cormorant Garamond → EB Garamond → Garamond → Times) and an Arabic stack (Amiri → Noto Naskh Arabic → Traditional Arabic). If you want to pin exact webfonts, add locally-hosted font files to `dist/` and declare them with `@font-face` in `styles.css`.
- **No TailwindCSS.** The brief called for Tailwind, but Tailwind requires either a build step or the Play CDN — both of which violate the "no CDN dependencies that could break offline" rule. The custom CSS follows the same design-token approach (sandstone palette, consistent spacing) without the dependency. To add Tailwind: install locally (`npm init -y && npm install -D tailwindcss @tailwindcss/cli`), build a `tailwind.css` into `dist/`, and link it from `index.html`.
- **Mobile-first.** Layouts reflow at 720px and 640px. The tribal tree collapses to a single column on narrow screens.
- **Accessibility.** Modal traps focus on open, `Esc` closes it; tree nodes, cards, and timeline entries are keyboard-operable.
- **Bilingual.** Every named person and place is rendered in both English and Arabic, with the Arabic rendered RTL and in a serif Arabic font.

---

## Editorial policy

1. **Nothing invented.** If the supplied research document does not state it, it is not on the site. This applies in particular to Saleh bin Dakhlallah's descendants, which are left as a clearly marked placeholder.
2. **Bilingual throughout.** Every name, place, and key term appears in English and Arabic.
3. **Citations visible.** Each factual claim resolves back to a source short-code, and every short-code is defined in the Source Notes section.
4. **Honest about gaps.** The three genealogical disputes flagged in the research document — Yemeni vs. Palestinian origin, the Rawabdeh link, and the missing intermediate generations — are listed openly, not smoothed over.

---

## Credits

Text and citations follow the research document *The Saraireh Tribe of Karak: From Yemen to Jordan*, which itself synthesizes Al-Rai features (including Hazza' al-Barari's profile of Sheikh Ali), Odabasham biographies, Ikhwan Wiki, community forums (Ahlamontada, Hooxs, Joir Forum), Wikipedia (Arabic and English), Royal Hashemite Court statements, Roya News, Ammanvoice, Khaberni, Al-Madenah News, Al-Anbat, Jordan News Agency (Petra), the Jordanian Senate records, Mu'tah University, and references to the 2003 Mad-Allah / Muhammad monograph *Mu'tah wa-'Ashirat al-Saraireh*.
