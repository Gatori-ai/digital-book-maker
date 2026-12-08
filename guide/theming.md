# Theming: any brand, same skeleton

The layout, components, motion, and structure are fixed. The *skin* is entirely controlled by the THEME block at the top of `template/book.html`: a Google Fonts link, a `:root` palette, and a font map. Reskin there and nothing else changes. This is what makes one template serve any brand.

## The three knobs

1. **Fonts (the `<link>` + the `--font-*` map).** Every book needs three roles:
   - `--font-display`: the personality face. Used for h1, chapter titles, pull quotes, stat numbers. This is the single biggest driver of feel.
   - `--font-body`: the reading face. Long-form legible. Serif reads "editorial/literary"; humanist sans reads "modern/clean".
   - `--font-mono`: labels, eyebrows, captions, code. A mono or condensed face. Gives the "instrument panel" texture.

2. **Palette (`:root` variables).** Ten meaningful tokens. The rest of the CSS is built only from these:
   - `--paper`, `--paper-2`, `--panel`: the three background levels (page, tinted band, card).
   - `--ink`, `--ink-soft`, `--ink-faint`: the three text levels.
   - `--accent`, `--accent-deep`, `--accent-soft`, `--accent-line`: the brand color and its derivatives. `-soft` is ~0.08 alpha fill, `-line` is ~0.22 alpha hairline.
   - `--line`, `--line-soft`: borders.
   - Keep `--green/--amber/--red` for status dots unless the brand needs them changed.

3. **Mood.** Whatever palette you pick, the illustrations must inherit it. A cool slate-and-cyan theme gets cool-lit art; a warm cream-and-violet theme gets warm art. Pass the accent and mood into the illustration art-direction.

## Deriving a theme from a real brand
1. Pull the brand's primary and secondary colors (from its site, logo, or brand kit). The primary usually becomes `--accent`; derive `--accent-deep` by darkening ~18-22%.
2. Choose backgrounds: a light brand gets a near-white `--paper` with a faint tint for `--paper-2`; a dark brand inverts (see Dark preset).
3. Pick fonts in the brand's spirit. If the brand publishes its typefaces, use them (or the closest Google Fonts). Avoid fonts that read as AI-default tells (Syne is the most common offender); Plus Jakarta Sans is a dependable clean sans; the warm editorial default is Fraunces + Newsreader.
4. Check contrast. Body text on `--paper` must be highly legible. On dark themes, verify the terminal/phone dark chrome still separates from the page.

## Ready-made presets
Drop-in replacements for the THEME block. Each is a starting point; tune the accent to the exact brand.

### Warm Editorial (the default)
Fonts: `Fraunces` (display) + `Newsreader` (body) + `JetBrains Mono`. Already in the template. Literary, warm, premium. Cream paper, violet accent.

### Dark Tech
Cool, high-contrast, "instrument panel". Good for AI/dev/infra brands.
```css
--paper:#0c0e14;--paper-2:#11141d;--panel:#161a25;
--ink:#eef1f7;--ink-soft:#aab2c5;--ink-faint:#6b7388;
--accent:#4fd1c5;--accent-deep:#2c9c92;--accent-soft:rgba(79,209,197,0.10);--accent-line:rgba(79,209,197,0.26);
--line:rgba(238,241,247,0.10);--line-soft:rgba(238,241,247,0.06);
--term-bg:#0a0c11;--term-line:#222838;--term-text:#cdd5e6;
--font-display:'Space Grotesk',sans-serif;--font-body:'Inter',sans-serif;--font-mono:'JetBrains Mono',monospace;
```
(Fonts link: `Space+Grotesk:wght@500;600;700` + `Inter:wght@300;400;600` + `JetBrains+Mono:wght@400;500`.) Also update the `.accessbar` background rgba and any hard-coded `rgba(251,250,246,.9)` to match the dark paper.

### Light Luxury
Editorial, airy, expensive. Good for coaching, wellness, high-ticket.
```css
--paper:#FCFCFA;--paper-2:#F3F1EC;--panel:#FFFFFF;
--ink:#1A1A1A;--ink-soft:#5A574F;--ink-faint:#9A968C;
--accent:#B08D57;--accent-deep:#8A6D3B;--accent-soft:rgba(176,141,87,0.10);--accent-line:rgba(176,141,87,0.24);
--line:rgba(26,26,26,0.10);--line-soft:rgba(26,26,26,0.05);
--font-display:'Cormorant Garamond',serif;--font-body:'Plus Jakarta Sans',sans-serif;--font-mono:'IBM Plex Mono',monospace;
```

### Bold Modern
Punchy, confident, startup. Strong accent on clean white.
```css
--paper:#FFFFFF;--paper-2:#F5F6F8;--panel:#FFFFFF;
--ink:#0F1115;--ink-soft:#4A4F59;--ink-faint:#8A909C;
--accent:#5b5bef;--accent-deep:#3a3ad6;--accent-soft:rgba(91,91,239,0.08);--accent-line:rgba(91,91,239,0.22);
--line:rgba(15,17,21,0.10);--line-soft:rgba(15,17,21,0.05);
--font-display:'Plus Jakarta Sans',sans-serif;--font-body:'Plus Jakarta Sans',sans-serif;--font-mono:'JetBrains Mono',monospace;
```

## Reskin checklist
- Replace the Google Fonts `<link>` to load the chosen families (display + body + mono, with the weights used).
- Replace the `:root` variables.
- Whenever `--paper` differs from the default cream `#FBFAF6`: update the `.accessbar` `background:rgba(...)` (line in the structural CSS) to your `--paper` at ~0.9 alpha. On a dark theme it glows white otherwise. Everything else themes automatically.
- Re-run the illustration art-direction with the new accent + mood so the images match.
- Always sanity-read a pasted preset and confirm every hex is valid before shipping.
