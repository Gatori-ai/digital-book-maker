# Writing the book

<!-- anti-ai-lint: off. This guide names banned habits as its subject. -->

Read this before the first chapter. Read `rules/anti-ai-writing.md` with it, and the person's own voice file if they have one.

## Voice

Use the person's own voice. If they have a voice guide, a `VOICE.md`, or a body of writing (emails, posts, a transcript of them talking), read it before writing and match their words, their rhythm and how they address the reader. Their voice wins any conflict with this guide.

With nothing to go on, write like this:

- Short, concrete sentences. One idea per paragraph. Leave white space.
- Warm and human. Write to one reader.
- Specific beats general. Name the thing, the number, the moment.
- Plain prose. The design already looks expensive, so the words can stay simple.

## Rules the checker enforces

`node bin/book.mjs check <book>` finds these mechanically:

- **ASCII and HTML entities only.** No raw special characters anywhere in the HTML. A plain straight apostrophe or quote is fine; a curly one, a dot or an arrow becomes an entity: `&rsquo;`, `&middot;`, `&rarr;`, `&amp;`, `&copy;`. A raw curly quote or symbol turns into broken characters when the file moves between computers, editors and hosts. This covers prose, alt text, captions and titles.
- **No em dashes in the prose.** Use a period, a comma, a colon or parentheses. That covers `&mdash;` written as an entity too.
- **No placeholder left behind.** Every `{{LIKE_THIS}}` gets replaced or its element deleted.
- **Every image exists and has alt text.** Chapters count from 1, and chapter 1's picture is `assets/ch01.webp`.
- **Every chapter has a figure.** Prose with no figure, or a figure with no prose around it, is unfinished.
- **No two chapters in a row use the same figure.**
- **The words in `rules/anti-ai-writing.json`** stay out of the reader's text.

## Rules a reader enforces

A string match cannot find these. Read each chapter against them:

- "Real" used to add weight ("real results") goes. Keep it only next to a fake version.
- Defining a thing by what it is not ("it's not a course, it's a system") reads as machine writing. Say what it is.
- One controlling metaphor per book. Three in a paragraph is noise.
- Lived detail over general takes. The odd specific thing a practitioner knows is what makes a reader trust the rest.

## Narrative craft

- **Through-line.** Pick one recurring image or phrase and carry it from the cover to the call to action. It turns a set of chapters into a book. In the sample book (`demo/the-first-ten-breaths/`) it is the kitchen table, where the reader sits wired at night in the first chapter and rested in the morning in the last.
- **Arc.** Fiction: a person, a problem, a turn, a resolution. Non-fiction: a problem, the understanding, the payoff. Either way the reader should feel movement.
- **Chapter shape.** An opening paragraph with the drop cap (`lead-cap`), two or three paragraphs that earn the figure, the figure, then a short close or a pull quote. About 150 to 300 words of prose per chapter. The figure is the proof.
- **Open and close on the reader.** A short opening speaks to them before the first chapter. The close hands them to the call to action as the next step.
- **An honest beat.** A `witness` aside or an admitted limit makes the whole book more believable than polish everywhere.

## Facts

- Use only facts from the person's material or from the person. Mark anything missing as `[FILL IN: what is needed]` and list those lines for them at the end.
- A claim about health, money, law or results that the material does not state goes to the person before the book is shown.
- Write only what will stay true into the book: the story, the method, the lasting facts. Anything that changes (prices, dates, open spots, counts) gets a link to the live page that holds it, so the book never goes stale.
