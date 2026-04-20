# Open questions — things the research document doesn't settle

These are items the build left as placeholders or used best-effort interpretations for. Resolve them with the family and then edit `dist/content.json`.

## 1. Saleh bin Dakhlallah's descendants (high priority — user's own line)

The research document never lists Saleh's children, grandchildren, or further descendants. The tree renders Saleh as a sage-green node next to Yahya with a "to be filled in by family elders" placeholder, exactly as the brief required.

**What's needed to fill this in:**
- Full names of Saleh's sons (English + Arabic)
- Their children / the line down to the user and contemporary family members
- Dates (birth, death, any notable roles)
- Any short biographical facts worth preserving

Paste the data into `tribalTree.salehBranch.descendants` in `content.json` using the same shape as the other tree nodes (see README).

## 2. "Salim al-Waheed" as the root ancestor

The brief names `Salim al-Waheed` as the top of the tree, with Jabr and Affash as his sons. The research document does **not** name the father of Jabr and Affash — it only records that the two brothers left Taffuh for Transjordan. The site uses `Salim al-Waheed` per the brief, labeled "Earliest named ancestor in the oral tradition." If the family has a published source confirming this, add it to `content.json → sources` and cite it on the root node's `role` field.

## 3. The "five tribes of Karak" list

The brief specifies five tribes: Saraireh, Majali, Tarawneh, Ghassasinah, and Al-'Ahmer. The research document only explicitly discusses the Saraireh and mentions the Tarawneh in passing (the Awlad Dawud wintered with them). The Majali, Ghassasinah, and Al-'Ahmer entries are rendered as brief labeled cards with the note "Not detailed in the research document" so that no facts are invented.

If there is a preferred Arabic spelling, a short descriptor, or a primary source for any of the four non-Saraireh tribes, add it to `fiveTribes.tribes[].note` in `content.json`.

## 4. Sheikh Ali's other sons

The document names Mamdouh (1921–1993) and Musa (d. 2023) as sons of Sheikh Ali. If Sheikh Ali had other sons or daughters who should appear in the tree or in Notable Figures, add them — the build conservatively includes only the two sons explicitly documented.

## 5. Local webfonts (optional)

The site uses system-serif and system-Arabic stacks to avoid any CDN dependency. If you want the exact Cormorant Garamond / Amiri / Noto Naskh Arabic typography the brief described, drop the `.woff2` files into `dist/fonts/` and add matching `@font-face` declarations at the top of `styles.css`. Both font families ship under the Open Font License and can be bundled with the site.

## 6. Logo / favicon

No logo or favicon was requested, and none was created. If the family has a calligraphic mark or seal that should sit in the masthead or as a browser-tab icon, drop it into `dist/` and reference it from `index.html`.

## 7. Photographs

The brief did not include any photographs. The current design works entirely with typography and ornament. If family photos become available, the Notable Figures section is the obvious place — each figure card could gain an optional `image` field in `content.json`.
