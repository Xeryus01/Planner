---
name: Perencana
description: A personal planner that reads like the tear-off wall calendar (kalender sobek) on every Indonesian home's wall.
colors:
  wall: "#e4e6e8"
  sheet: "#ffffff"
  sheet-2: "#f4f5f6"
  ink: "#17181a"
  ink-2: "#3a3d42"
  muted: "#5b5f66"
  line: "#d6d9dd"
  line-2: "#b8bdc4"
  calendar-red: "#c81e16"
  red-soft: "#fbe9e7"
  ok: "#1d7340"
  warn: "#8a5a00"
  hole: "#c9ccd1"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(120px, 40vw, 176px)"
    fontWeight: 800
    lineHeight: 0.84
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\", \"lnum\""
    fontVariation: "\"wdth\" 62"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(34px, 9vw, 44px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 78"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "23px"
    fontWeight: 750
    lineHeight: 1.15
    fontVariation: "\"wdth\" 90"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"tnum\""
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.3
  numeral:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "27px"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "\"tnum\", \"lnum\""
    fontVariation: "\"wdth\" 62"
rounded:
  sm: "4px"
  md: "6px"
spacing:
  xs: "8px"
  sm: "10px"
  md: "14px"
  page: "16px"
  lg: "18px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.ink-2}"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.sheet-2}"
  button-danger:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.calendar-red}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "46px"
  button-danger-hover:
    backgroundColor: "{colors.red-soft}"
  chip-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    height: "46px"
  agenda-row:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  date-block:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.numeral}"
    rounded: "{rounded.sm}"
    width: "52px"
  tab-active:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "56px"
  tab-editing:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "56px"
  detail-button:
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    size: "44px"
  snackbar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "6px 6px 6px 16px"
---

# Design System: Perencana

## Overview

**Creative North Star: "The Kalender Sobek"**

Every plan is a date being counted down to, so the app is a tear-off wall calendar hung on a grey wall: one white sheet per plan, a coloured binding band with punched holes across its top, and a huge, narrow, ink-black numeral that is the countdown. Once a day the sheet tears away to reveal the new number. Everything else (agenda rows, checklists, day schedules, dialogs) is cut from the same paper: white sheets, hairline rules, small square-ish corners, ink text.

The system is quiet and operational. It is used one-handed on a phone while packing or at the airport, so density is moderate, targets are at least 44px, and colour is rationed: calendar red for Minggu, today and the brand; each plan's own colour only on its binding band and progress bar; ink for every action. Dates speak the local calendar: every date the app stores carries the weekday and the Javanese pasaran ("Sabtu Wage, 28 November"). The world refuses the planner category's soft gradient cards, progress rings and glass.

Light and dark follow `prefers-color-scheme`; dark mode is the same wall-and-sheet world at night (near-black wall, charcoal sheets, warm off-white ink, a lighter coral red).

Recorded future options, not part of the system until built: stacked sheet edges under the calendar sheet at rest, a Hijri or daily line on the sheet, a two-column desktop layout, and rendering plan emoji with a bundled font instead of the OS font.

**Key Characteristics:**
- Wall-grey ground, white sheets, ink-black type; one red, used like a calendar uses it.
- The countdown numeral at Archivo's narrowest width (62%), weight 800, tabular lining figures.
- A plan's colour lives only in its binding band (with punched holes) and its progress bar.
- Weekday + Javanese pasaran on every stored date.
- 6px corners, 1px hairlines, one soft sheet shadow; no rings, no glass, no gradients.
- Signature: the once-a-day tear of the countdown sheet, skipped under reduced motion.

## Colors

A neutral paper-and-wall palette with one calendar red; plan colours are user content confined to the binding band.

### Primary
- **Calendar Red** (`calendar-red`): Minggu dates (numerals, date blocks, today line), today's date-block outline, the brand mark band, the band on non-detail dialogs, the active tab's icon stroke, error text and danger buttons, caret and selection tint. Dark mode: a lighter coral (#ff6a5c) to hold contrast on charcoal.
- **Red Tint** (`red-soft`): background of inline errors and the hover of danger and delete controls only.

### Neutral
- **Wall Grey** (`wall`): the page ground; the wall the calendar hangs on. Never used inside a sheet.
- **Sheet White** (`sheet`): every surface: calendar sheets, panels, rows, inputs, buttons, nav bar, dialogs.
- **Under-Sheet** (`sheet-2`): recessed areas inside a sheet: the "Berikutnya" strip, edit-mode footers, hover fills, active tab, image placeholders.
- **Ink** (`ink`): text, numerals, primary buttons, pressed chips, checked checkboxes, focus outlines, snackbar.
- **Soft Ink** (`ink-2`): secondary emphasis: date lines, section labels, notes, primary-button hover.
- **Pencil Grey** (`muted`): metadata, placeholders, counts, idle icons. Holds ~6.3:1 on sheet white.
- **Hairline** (`line`): dividers inside sheets, row and panel borders, progress-bar track.
- **Firm Hairline** (`line-2`): input, button and date-block borders; hover border for rows.
- **Punch Hole** (`hole`): the punched holes in binding bands (dark mode: #0b0c0d, the wall seen through).

### Status
- **Synced Green** (`ok`): sync-status dot, completed section counts.
- **Offline Amber** (`warn`): read-only / offline sync dot.

### Plan colours (user content)
Users pick a plan colour from twelve swatches (teal #0e7490, blue #2563eb, indigo #4f46e5, violet #7c3aed, fuchsia #c026d3, rose #e11d48, orange #ea580c, amber #d99a06, lime #65a30d, green #16a34a, emerald #059669, slate #475569) or a custom colour. It is exposed as `--c` on the plan's sheet and appears only in the binding band, the date-block band and the progress-bar fill.

### Named Rules
**The Binding Band Rule.** A plan's colour lives only in its binding band, its date-block band and its progress fill. Never tint a sheet, a title, a button or a background with it.

**The Calendar Red Rule.** Red means what it means on a printed calendar: Sunday, today, the maker's mark, and danger. It is never a decorative accent and never a primary-button fill; primary actions are ink.

## Typography

**Display, Body and Label Font:** Archivo variable (self-hosted `fonts/archivo.woff2`, weight 100-900, width 62-125%), fallback `system-ui, sans-serif`.

**Character:** One family carries the whole system through its width axis: numerals squeezed to 62% like printed calendar figures, headings at 78-90% for a firm, compact voice, body at 100% for reading. All numerals are tabular.

### Hierarchy
- **Display** (800, clamp(120px, 40vw, 176px), lh 0.84, width 62%): the countdown numeral on the featured sheet; long numbers (3+ digits) drop to clamp(96px, 30vw, 140px). The plan page uses an 88px version beside the title (64px in edit mode).
- **Headline** (800, clamp(34px, 9vw, 44px), lh 1, width 78%): the home intro "Rencana Anda". Plan page h1 runs clamp(24px, 6.4vw, 30px) at width 86%; dialog and unlock titles 24-28px at width 84%.
- **Title** (750, 23px, lh 1.15, width 90%, balanced wrap): sheet titles. Section headings 20-21px at width 88%; checklist section names and agenda titles 17px; day headers 18px.
- **Body** (400, 16px, lh 1.45): all running text and inputs (16px keeps iOS from zooming). Notes and metadata 14-15px in `muted`.
- **Label** (600-650, 14px): field labels, settings labels, status pill; tab labels 13px.
- **Numeral** (800, width 62%, tabular lining): every counted figure outside the display: date-block days (27px), agenda counts (22px), checklist fractions "0/6" (19px), tallies (17px). Schedule times use 700 at width 80%.

### Named Rules
**The Narrow Numeral Rule.** Any number the user counts or reads as a date is set at width 62%, weight 800, tabular lining figures. Words never take the 62% width.

**The Pasaran Rule.** Every date the app stores (plan start/end, featured sheet, Jadwal day headers, agenda date blocks) is written with weekday and Javanese pasaran: "Sabtu Wage, 28 November". A checklist section's "Waktu" label ("s/d 20 Nov", "26-28 Nov") is free text the user types and carries no pasaran, by intent.

## Layout

A single centred column, `min(100%, 600px)`, 16px side padding with safe-area insets, on the wall ground. Mobile-first; desktop shows the same column centred on the wall (a two-column desktop layout is a recorded future option, not part of the system).

- **Home:** top bar (64px: wordmark left, sync pill right), intro headline + today line (weekday pasaran) + tally, the featured plan's calendar sheet full width, then "Agenda" rows (8px gap) and a "Buat rencana baru" panel.
- **Plan:** back link + sync pill, the plan sheet (numeral column | title column, split by a hairline; stacks below 380px), a right-aligned toolbar, then the Checklist paper or the Jadwal day sheets. A fixed bottom nav (Checklist / Jadwal / Ubah) reserves 112px of bottom padding.
- **Edit mode:** the plan sheet header stacks into one column (numeral row above fields), two-field rows stack below 480px, and long text fields are auto-growing textareas.
- **Dialogs:** bottom sheets on phones; centred with 24px inset from 640px.
- **Rhythm:** 8 / 10 / 14 / 16 / 18 / 24px. Gaps inside a sheet are 6-16px; sections between sheets are 24-28px.
- **Breakpoints:** 380px (plan header stacks), 400px (sync tools stack), 480px (edit field pairs stack), 520px (new-plan form and plan tools go two-column), 640px (dialogs centre).

## Elevation & Depth

Mostly flat, with one material lift: calendar sheets hang off the wall. Lifted objects (featured sheet, plan sheet, empty state, unlock card) carry a single soft paper shadow; everything inside a sheet is flat and separated by hairlines. Rows, panels, checklist paper and day sheets are bordered, not shadowed.

### Shadow Vocabulary
- **Sheet shade** (`box-shadow: 0 1px 1px rgba(23,24,26,.06), 0 10px 24px -14px rgba(23,24,26,.38)`; dark: `0 1px 1px rgba(0,0,0,.4), 0 12px 26px -14px rgba(0,0,0,.8)`): calendar sheets that hang on the wall.
- **Punched hole** (`box-shadow: inset 0 1.5px 1px rgba(0,0,0,.35)`): the 9px holes in a binding band.
- **Snackbar float** (`box-shadow: 0 10px 30px -12px rgba(0,0,0,.5)`): the transient ink snackbar only.

### Named Rules
**The Paper Rule.** Only sheets that hang on the wall cast a shadow. Things on a sheet are separated by 1px hairlines and `sheet-2` recesses, never by shadows, rings or blur.

## Shapes

Square-ish paper: 6px corners on sheets, rows, panels, buttons, inputs and tabs; 4px on things nested inside a sheet (date blocks, "Berikutnya" strip, inline messages, photo thumbnails); 5px on checkboxes; 3px on the 4-5px progress bar. Circles are reserved for punched holes and status dots. Borders are 1px hairlines (`line` inside, `line-2` on controls); focus is a 2px ink outline. Photos are cropped with `object-fit: cover` and keep the radius of their container. The bottom-sheet dialog uses 6px top corners like every other sheet.

## Components

### Calendar Sheet (signature)
The featured plan on Home. A button the full width of the column: binding band (24px, plan colour, nine punched holes), optional cover photo, then the page: month header with the plan emoji, the display numeral, unit ("hari lagi" / "mulai hari ini"), date with pasaran, title, plan note, a `sheet-2` "Berikutnya" strip naming the next unchecked step, and a "2 dari 63 selesai" fraction over a 5px progress bar in the plan colour. Hover lifts 2px; press sinks 1px. Cover styles change only the band: Pita (24px, default), Tebal (40px), Garis (white band between 4px plan-colour rules), Polos (ink band, ink progress).

**The tear.** When the countdown number has changed since the last visit, yesterday's sheet is overlaid and tears away once: 1.05s, `cubic-bezier(.55,0,.7,.4)`, 0.45s delay, pivoting from the top-left, rotating to -14deg and dropping out. It never runs on boot without a stored previous number, and is skipped entirely under `prefers-reduced-motion`.

### Cover Photo
An optional plan photo sits between the binding band and the page (168px tall, cover-cropped, hairline below), like a photo wall calendar. It appears on both the Home sheet and the plan sheet. Photos are encrypted and cached in IndexedDB; they fade in (0.3s) over a `sheet-2` placeholder.

### Agenda Row
A bordered sheet-white row: date block | title (17px, emoji first) + next step in `muted` | count numeral. A 4px progress bar spans the text columns. Hover firms the border to `line-2`; reorderable rows show a grip handle at the right.

### Date Block
A 52px mini calendar: 8px band in the plan colour, day numeral (27px, narrow), short weekday + pasaran under it. Minggu turns the numeral red; today gets a red 1px outline doubled by an outer 1px red stroke.

### Buttons
- **Shape:** 6px corners, 46px tall, 0 16px padding, weight 650.
- **Primary:** ink fill, sheet-white text; hover softens to `ink-2`. Used for "Buat rencana", "Tambah", "Selesai".
- **Secondary:** sheet white with a `line-2` border; hover fills `sheet-2`. Press sinks 1px.
- **Danger:** sheet white, red text, red-tinted border; hover fills `red-soft`.
- **Dashed add:** "Tambah foto" uses a dashed border.
- **Disabled:** 45% opacity.

### Chips and Swatches
Toggle chips (44px, 6px corners, `line-2` border) turn ink-filled when pressed. Colour swatches are 44px squares with a hairline inset; the selected one gets a 2px ink outline offset 3px and a white check. The custom swatch is dashed until chosen. Emoji buttons are 44px bordered squares; selected adds an inset ink stroke.

### Inputs / Fields
- **Style:** sheet white, 1px `line-2` border, 6px corners, 46px min height, 16px text; labels above in 14px `muted` weight 600.
- **Focus:** border turns ink plus a 2px ink outline. Caret is calendar red.
- **Textareas:** same treatment; long free text in edit mode and item fields are auto-growing (`field-sizing: content`, no resize handle).
- **Checkbox:** 24px, 5px corners, 2px `line-2` border; checked fills ink with a white tick that scales in; the item text greys and strikes through.

### Checklist Paper and Jadwal Day Sheets
The checklist is one bordered paper; each section is a disclosure row (58px: name 17px/750, free-text "Waktu" label under it, narrow-numeral fraction that turns green when complete, chevron). Items are 52px rows with checkbox, text and note, separated by 60%-strength hairlines. Jadwal shows one bordered sheet per day: header with weekday + pasaran date and day title, then stops in a 24px | 48px time | text grid.

### Item Detail
Optional planning detail per checklist item or schedule stop.
- **Row marks:** under the item text, 13px `muted` marks with 16px pin and link icons show location and link.
- **Detail button (44px):** at the row's right edge, in three states: the photo thumbnail (38px, 4px corners) when a photo exists; a bordered lines icon when other detail exists; a quiet lines icon otherwise.
- **Dialog (`.box.detail`):** a bottom sheet whose band carries the plan colour (other dialogs carry red). Contents in order: title with time/section context, photo (4:3, with "Ganti foto" / "Hapus foto"), Keterangan textarea, Lokasi field with a "Buka di Google Maps" link, Tautan field with a link-preview card, a web-search link, and a primary "Selesai".
- **Link preview card:** bordered, 6px, 88px image column; title (15px bold), two-line description in `ink-2`, and a footer "site · domain" in 13px `muted`. Nothing sits above the title.
- **External links:** 44px tall, ink text with a `line-2` underline that turns ink on hover.

### Navigation
- **Top bar:** wordmark (28px calendar mark with red band + "Perencana", 19px/750 at width 88%) or a back link, with a status pill (44px, bordered, coloured dot: green synced, ink blinking busy, red error, amber offline/read-only).
- **Bottom tab bar (plan only):** fixed, sheet white with a hairline top, three 56px tabs with 24px stroke icons and 13px labels. Active: `sheet-2` fill, `line-2` inset stroke, red icon stroke. While editing, the Ubah tab inverts to ink.

### Dialogs and Snackbar
Dialogs are bottom sheets (6px top corners, 92vh max) over a 48% black scrim, opened by a binding band with holes: red for the sync dialog, the plan colour for item detail. The snackbar is an ink bar with an underlined action, lifted above the bottom nav on plan pages.

### Icons
Inline SVG, 24px viewBox, 1.8-2px round strokes, `currentColor`, drawn for the app (checklist, calendar, pencil, pin, link, search, camera, lock, grip, chevron). The plan emoji is user content chosen per plan, not part of the icon system.

## Do's and Don'ts

### Do:
- **Do** write every stored date with weekday + Javanese pasaran ("Minggu Pahing, 6 Desember 2026").
- **Do** set counted numbers at Archivo width 62%, weight 800, tabular lining figures.
- **Do** keep a plan's colour in its binding band, date-block band and progress fill only.
- **Do** use red only for Minggu, today, the brand band, non-detail dialog bands and danger.
- **Do** make primary actions ink-filled, 46px tall, with 6px corners.
- **Do** separate things inside a sheet with 1px hairlines and `sheet-2` recesses; shadow only sheets that hang on the wall.
- **Do** keep every touch target at 44px or larger, including detail buttons, handles and swatches.
- **Do** skip the tear (and every animation) under `prefers-reduced-motion`.
- **Do** draw UI icons as inline 24px stroke SVGs in `currentColor`.

### Don't:
- **Don't** use progress rings, gradient cards, glassmorphism or blur; progress is a thin bar plus a fraction.
- **Don't** tint sheets, titles or buttons with the plan colour.
- **Don't** add pasaran to a section's free-text "Waktu" label; it is the user's own wording.
- **Don't** put an eyebrow or kicker line above link-preview or sheet titles; source information goes in the footer.
- **Don't** round sheet-level corners past 6px or use pill-shaped buttons.
- **Don't** use emoji as UI icons; emoji belong to the plan as user content.
- **Don't** fill primary buttons with red.
