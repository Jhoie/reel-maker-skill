# Design rules for every animation

Treat each animation as one poster that builds over time: 1080x1920, one look for the whole reel, headline taken from the spoken words.
The rules below were written for still posters; ignore the parts about making three variations.

---

# Poster maker: one headline, three ideas, drawn not stocked

A poster is one idea, seen from across a room in two seconds. Each variation is a different **idea** (a visual
metaphor), not the same layout in three colours.

## 1. Read the brief, don't interview
Take from the request: the headline (use it **word for word**), how many variations (default 3), the size (default
1080×1350, 4:5 portrait; A-sizes or 1080×1920 stories only when asked), and any subtext, logo, brand colours or
organisation name the person actually gave. Ask nothing unless the headline is missing. Say your assumptions in one line.

**Never invent content.** No placeholder lines like `[Your organisation]`, `[date]` or `[contact]`, no made-up
statistics, quotes or URLs. A poster with only the headline and the picture is finished. Add subtext or tips only
when the person asks for them or supplies the words.

## 2. Find three ideas before any colour
Write one line per variation: *name · the picture · the look*. Pull the ideas from different angles:
- **The object**: the thing itself, made strange (a padlock dropping into an open hand; a lock made of pixels coming apart).
- **The threat**: what happens to you (a hook baited with an email; a crosshair locked on a person).
- **The everyday mistake**: the moment people recognise (the password on a sticky note; a screen reflecting the user).

Reject an idea that needs a caption to be understood, or that two variations share.

## 3. Give each variation its own look
- **One ground, one accent, one ink.** Toned, not pure `#fff`/`#000`. Text holds 4.5:1 contrast (3:1 at 40px and up).
- **One or two Google Fonts**, chosen for the idea: condensed all-caps (Anton, Archivo Black) for warnings,
  monospace (Space Mono, JetBrains Mono, IBM Plex Mono) for tech, a heavy grotesk (Inter Tight, Space Grotesk, Syne)
  for editorial. A handwritten face (Caveat) only inside the illustration.
- **Emphasise one word** of the headline (usually the one that turns it on the reader, like "your") with the accent
  colour or a solid block behind it. Only one.
- Avoid the AI look: no gradient washes, glows, emoji, drop-shadowed cards or stock photos.

## 4. Draw the illustration
Inline SVG, flat, built from simple shapes (rect, circle, rounded rect, a few paths) in the poster's 2–3 colours.
Big: 40–55% of the poster. One focal object plus at most two supporting marks (motion lines, a dotted path, a warning
sign). Give it `role="img"` and an `aria-label` that says what it shows. Keep every shape inside the viewBox.
For pixel art, generate the grid from a small text map with a short script rather than typing rects by hand.

## 5. Lay it out
Padding 72–80px. Headline at 84–132px with line-height 0.92–1.0; picture and headline stacked, never overlapping.
Push the lower block down with `margin-top: auto` so the space sits where it belongs.

## 6. Check the fit before you hand over
You usually can't see the render, so do the sums:
- **Width per character** ≈ font-size × factor: condensed (Anton) 0.45, Archivo Black caps 0.72, grotesk 0.55–0.6,
  wide (Syne) 0.65, monospace 0.6. The longest single word must fit the text width with 10% to spare, or it breaks
  mid-word or overflows. "Cybersecurity" at 104px in Syne is ~880px: too close in a 920px column, use 96px.
- **Height** = lines × font-size × line-height + picture + gaps + padding. Keep it under ~90% of the poster.
- Fix by shrinking the headline a step or the picture, never by cutting the person's words.

## 7. Build and hand over
- **On claude.ai with the Design canvas** (the artifacts `guide`/`create_from_type` tools): one canvas, one artboard
  per variation side by side, titled "1 · Name". Further rounds go in a new row with a title note.
- **Elsewhere:** one self-contained HTML file per variation (Google Fonts link, inline SVG, a fixed-size root), then
  render PNGs at full size with headless Chrome:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --virtual-time-budget=5000 --window-size=1080,1350 --screenshot=poster-1.png file:///abs/path/poster-1.html`
  (on Linux `google-chrome`; Playwright works too). Look at each PNG and fix what's clipped or colliding.
- Reply with one line per variation (name, picture, look), where the files are, and any fix you made in the check.

## Worked example: "Cybersecurity is now your problem."
1. **Warning tape**: yellow/black hazard stripe, Archivo Black caps; a padlock dropping into an open hand.
2. **Hooked**: navy and teal, Space Grotesk; a fishing hook baited with an "urgent password" email, a cursor drifting toward it.
3. **Sticky note**: stone grey and orange, Inter Tight; a sign-in screen with the password on a sticky note on the monitor.
4. **Crosshair**: off-white and red, Anton; a crosshair locked on a person's silhouette.
5. **Pixel lock**: near-black and green, Space Mono; a padlock of square pixels with pieces breaking away.
6. **Mirror**: violet and cream, Syne; a laptop screen reflecting its user under a warning sign.
