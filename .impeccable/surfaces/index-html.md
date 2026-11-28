---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["app.js","style.css"]
---

# Perencana app shell (index.html)

Scope: whole app UI (home, plan detail with Checklist/Jadwal, edit mode, sync sheet, unlock screen). Mode: Operate.
Audience: Fadil and family on phones, daytime at home/office/airport; job: see the next step, tick it, trust it synced.
Constraints: vanilla JS string rendering, standard controls, offline PWA, WCAG 2.2 AA, Indonesian copy ("Anda").

## Direction contract

THESIS: A plan is a date you are counting down to, so the app reads like the tear-off wall calendar (kalender sobek) every Indonesian home has: one sheet per plan, the number is the countdown. It refuses the category's soft gradient cards and progress rings.

OWN-WORLD: Wall-grey ground, white sheets, ink-black condensed numerals (Archivo at its narrowest width), calendar red for Minggu, today and the brand band; each plan's own colour is its sheet's binding band with punched holes. Weekday + Javanese pasaran under every date the app stores (plan start/end, featured sheet, jadwal day headers, agenda date blocks); a section's "Waktu" label stays free text the user types, by intent. Thin hairlines, square-ish corners (6px), tabular numerals, no rings, no glass.

STORY: Open the app, read the nearest plan's sheet (how many days, what's next), tap into it, tick items, see the count fall; schedule days read as calendar sheets with a time column.

FIRST VIEWPORT: Top bar: wordmark + sync status. Today's date line (red on Minggu). The featured plan's sheet fills the width: coloured binding band with holes, giant condensed countdown numeral, "hari lagi", date with pasaran, title, next step, fraction + thin bar. Below: agenda rows (date block | title + next | count). Primary action: the sheet itself opens the plan.

FORM: Kalender sobek (tear-off calendar), position 1 on my ordered list (presented as the pick; the user chose it over the assigned notebook direction). seed:ad9554874b12513b. Signature interaction: once per day the countdown sheet tears away to reveal the new number.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
