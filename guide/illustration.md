# Illustrations: one consistent set per book

Each chapter gets one wide (16:9) illustration. The whole set must look like one artist made it, and the mood must match the book's theme (see `guide/theming.md`). Any AI image tool works (an image-generation MCP, the Gemini or OpenAI image APIs, or a standalone app); the method below assumes a tool with some form of session or reference-image consistency.

## The method that works
1. **Write a shared style block** once, reused verbatim at the top of every prompt. It locks: medium, palette (tied to the brand accent), lighting, grain, mood, and a relatability rule. Example (warm editorial):
   > "Editorial painterly book illustration, warm and cinematic, soft volumetric glow, muted [brand background] tones with a single [brand accent] accent light, gentle film-grain, quiet and a little dreamlike, premium magazine storytelling aesthetic. Figures shown from behind or in soft silhouette, NO visible face. 16:9. NEVER include any text, numbers, letters, or watermarks."
   Swap the bracketed parts to the brand. Dark-tech book -> "cool slate tones with a single cyan accent, crisp rim light"; luxury book -> "soft ivory tones with a single gold accent, gallery lighting".

2. **Generate ch01 first** to establish the look. Save it into the project `assets/` at 16:9. If your tool supports a session or conversation ID, fix one (e.g. the book slug) so later images can reference it.

3. **Chain the rest** using your tool's image-history or reference-image feature. This carries the style AND lets recurring objects/motifs persist across frames (recurring objects planted early and resolved late are what make the set feel authored). Reference earlier objects in later prompts ("the same small computer from before").

4. **Faces:** keep human figures from behind or in soft silhouette. It keeps the protagonist universal and dodges face-consistency drift across generations.

5. **Motif payoff:** if the book has a through-line, encode it visually. Plant it in ch01, resolve it in the final chapter (e.g. a meter present in the opening image, gone in the closing image). This is what makes the set feel authored.

## Prompt construction (per chapter)
`[shared style block] + [scene: subject, action, setting, the one focal element] + [mood word]`. Keep scenes simple and legible at banner size. One clear focal idea per image. Put hard constraints (NO text, 16:9, from behind) in the first third of the prompt.

The chapter's `alt` text in the HTML doubles as the scene description, so write it well.

## Post-processing
Most tools output PNG. Convert to webp to keep the page light and match the format:
```bash
cd <project>/assets
mkdir -p _originals
for i in 00 01 02 03 04 05 06 07 08 09 10; do
  cwebp -q 84 -quiet "ch${i}.png" -o "ch${i}.webp" && mv "ch${i}.png" _originals/
done
```
Target ~1376x768 (16:9). A full 11-image set should land well under 1 MB total in webp. Archive the PNG originals in `_originals/` (do not deploy that folder, or just leave it; it is small).

## Pacing
Generate in order when each picture builds on the one before it. When your tool takes a reference image, `ch01` can be the reference for every other chapter, and those can be made at once. The sample book was made that way. If a generation drifts off-style, regenerate that one with an explicit callback to ch01's look before continuing.

## No cwebp?

`cwebp` comes with Google's WebP tools (`brew install webp` on a Mac). Without it, keep the pictures as `.jpg` at about 1376 pixels wide and point each `<img>` at the `.jpg` file. The check only needs every picture it names to exist.

## No pictures

When no image tool is available, the figures carry all of the visual weight, so tighten the book to match:

- Delete each chapter's `<img class="chap-illus">` line.
- Every chapter has a figure, and no two chapters in a row share one.
- Fewer, fuller chapters: six to eight instead of ten to twelve, so each one earns a strong figure.
- Two or three short paragraphs per chapter, so a figure always sits within a screen of its prose.
- Reach first for the figures with the most to look at: diagram, numbers (`statband`), comparison, browser (`device`), console (`terminal`) and chat (`phone`), before quotes.
- Give the cover a bold treatment in type and color, so the first screen still looks designed.

The library page shows a book without pictures with a plain card. Pictures can be added later at any time: save them as `chNN.webp` and put the `<img>` lines back.
