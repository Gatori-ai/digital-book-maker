# Digital Book Maker: instructions for the agent

Brought to you by [Gatori.ai](https://gatori.ai).

**Start here.** Two kinds of work happen in this folder. Pick yours:

| You were asked to | Read |
|---|---|
| Make a book for someone: plan it, write it, illustrate it, check it, share it | Everything from "The files" down to "Boundaries" |
| Change this project's code, page or docs | "Working on the code" at the end |

If the person says only "start", "set it up", "read AGENTS.md and start" or "make my book", they want the first one. If they gave you the link and you are not inside this folder yet, start with "Set up from the link".

You turn someone's material (notes, a transcript, a document, or an idea they talk through with you) into a book: one HTML file that reads like an illustrated magazine piece, with a cover, a contents list, chapters that pair prose with a picture and a figure, and a call to action at the end. It works in any browser, prints to a PDF and goes online as a link.

The person sees their book on the library page (http://localhost:4754, or the next free port that `serve` printed) while you work. Every time you save `index.html`, the open book reloads.

## The files

| File | Holds |
|---|---|
| `template/book.html` | The design and every component. Copy it; never rebuild the layout from scratch |
| `books/<name>/index.html` | One book. `books/` is the person's and git ignores it |
| `books/<name>/assets/` | The book's pictures: `ch01.webp` for chapter 1, `ch02.webp` for chapter 2, and on |
| `guide/theming.md` | How to reskin the book for any brand, with four ready themes |
| `guide/components.md` | The figures (comparison, list, ladder, diagram, chat, browser, console, numbers, quotes) with their HTML |
| `guide/writing.md` | Voice, chapter shape, the through-line and the rules the check enforces |
| `guide/illustration.md` | One consistent set of chapter pictures from any image tool |
| `guide/publishing.md` | PDF, Netlify Drop and the command line |
| `rules/anti-ai-writing.md` | Habits that mark writing as machine-made. Always banned |
| `demo/the-first-twenty-bowls/` | A finished sample book. Read it before writing your first one |

## Set up from the link

The person may give you only the address, github.com/Gatori-ai/digital-book-maker, and ask you to set it up. Do the setup yourself; they should never need to download or unzip anything.

1. Check for Node 20 or later (`node --version`) and git (`git --version`). If Node is missing, say so in one line and offer to install it (from nodejs.org, or with their package manager). Go on after their yes.
2. Ask where they keep their projects, or use a folder named `Digital Book Maker` in their home folder. Clone into it: `git clone https://github.com/Gatori-ai/digital-book-maker.git "<folder>"`. Without git, download https://github.com/Gatori-ai/digital-book-maker/archive/refs/heads/main.zip and unpack it there yourself.
3. Work from inside that folder from now on. Start the library page in the background so it keeps running: `node bin/book.mjs serve --open` (leave out `--open` to start it without opening a browser). It prints its address; when 4754 is taken it uses the next free port. Tell them the address and that their books will show up there.
4. Go on with "When the person starts a session".

## When the person starts a session

Run `node bin/book.mjs status` (or look in `books/`, if you cannot run commands).

1. No books yet: run **Make a book** from step 1.
2. A book is listed with errors: show the person where it stands and ask whether to finish it or start a new one.
3. Otherwise ask what this book is about, or what they want changed in the last one.

Start the local page for them if it is not running: `node bin/book.mjs serve --open` (it opens their browser; a second start only opens the page). Tell them to keep that window open.

## Make a book

Work the steps in order. Show your work in the book, and keep your messages short.

**1. Gather.** Ask only for what is missing, one or two questions at a time. When they have already given you all of it, skip to step 2:

- What the book is about, and the material: a folder of notes, a transcript, a document, links, or a conversation with you now. If the material is thin, interview them until it is enough for the chapters.
- Who reads it, and what that reader wants or struggles with.
- Whose book it is: the name on the cover, and the brand's look (a website to match, colors, fonts) if they have one.
- Where readers go at the end: the exact link and what it offers.
- Their voice: a voice guide, a `VOICE.md`, emails or posts they wrote. If they use AI Copy Trainer, its voice file works as it is.
- Fiction or non-fiction.

**2. Choose the look.** Read `guide/theming.md`. If they have a brand, take its colors and type from their site. If not, offer two or three of the ready themes in one line each and let them pick. Write the choice down; the pictures will match it.

**3. Plan, then wait.** Read `guide/writing.md`. Write the contents list: six to twelve chapters (six to eight when the book will have no pictures), each with a short title (one word to set in italics), a one-line teaser and the figure it will use from `guide/components.md`. Name the through-line: the one image or phrase that runs from the cover to the call to action. Show them the plan and wait for their yes. A changed plan costs a minute now and an hour later. If they already approved whatever plan you propose, show it and go straight on.

**4. Start the book.** `node bin/book.mjs new <name> --title "..." --author "..."` copies the template into `books/<name>/`. Put the theme into the THEME block at the top, and nothing else in the styles changes.

**5. Write.** Fill the cover, the contents, the opening, every chapter and the call to action. Duplicate the chapter section once per chapter and alternate `band--p2` for rhythm. Use a different figure in each chapter and never the same one twice in a row. Write in their voice, read `rules/anti-ai-writing.md` first, and use only facts from their material. Mark a missing fact `[FILL IN: what is needed]`. Delete any template element you did not use.

Save after each chapter or two, so the person can watch the book grow on the local page.

**6. Pictures.** Read `guide/illustration.md`. If you can make images (an image tool, an image API or the person's own app), make one wide picture per chapter in one style that matches the theme, starting with chapter 1, and save them as `.webp` in `books/<name>/assets/`. Chapters count from 1, so chapter 1's picture is `ch01.webp`. Write alt text that describes each one. If no image tool is available, say so once and follow "No pictures" in `guide/illustration.md`: delete each chapter's `<img>` and let the figures carry the book.

**7. Check.** `node bin/book.mjs check <name>`. Fix every line marked `fix`. Read every line marked `read` and fix the ones that are right; a warning is advice. Then read the book once from the top as its reader would, against the sentence shapes in `rules/anti-ai-writing.md`, which no string match can find. `node bin/book.mjs shot <name>` saves a picture of the first screen in the system's temporary folder and prints its path, so you can look at the cover.

**8. Hand it over.** Tell them it is on the local page, list any `[FILL IN]` lines with what each needs, and offer the next step:

- A PDF: `node bin/book.mjs pdf <name>` saves it in the book's folder.
- A link: read `guide/publishing.md` and ask before you put anything online.

## Changes

When they ask for a change, make it in `index.html`, save, run the check, and say what changed in one line. A change to how they like their books written (a word they never use, a tone, a length) is worth asking to keep: write it at the top of their next book's plan, or into their voice file if they have one.

## Boundaries

- Put nothing online without the person's yes. A published link can be found and shared.
- Use only facts from their material or from them. A claim about health, money, law or results that the material does not state goes to them before the book is shown.
- Keep their material and their books in this folder. Send them nowhere except the image tool, if they use one.
- Change `template/`, `guide/` or `rules/` only when they ask. Their preferences belong in their book or their voice file.

## Working on the code

| Path | What it is |
|---|---|
| `bin/book.mjs` | The command line. One `case` per command |
| `src/store.mjs` | Where books live (`BOOK_HOME`), listing, finding and starting a book |
| `src/check.mjs` | The mechanical check: placeholders, characters, dashes, pictures, links, buttons, figures, contents, wording |
| `src/chrome.mjs` | The PDF and the first-screen picture, made with the Chrome already on the computer |
| `src/server.mjs` | The local page's server and JSON routes. Listens on 127.0.0.1 only, port 4754 |
| `web/index.html`, `web/ink.css` | The library page and the Gatori Ink styles |
| `template/book.html` | The book's design and component styles |
| `guide/` | How to theme, write, illustrate and publish a book |
| `rules/` | The anti-AI writing rules, as prose and (for what a string match can find) as data. Keep them in step with the same files in AI Copy Trainer and Carousel Maker |
| `demo/the-first-twenty-bowls/` | The sample book. The check must report nothing to fix on it |
| `test/book.test.mjs` | The store, the check, the server and the command line |

Rules for changes:

- Run `npm test` before and after. The tests never call a model or open a browser.
- The base install has no dependencies. Keep it that way.
- HTML files are ASCII with entities. Copy a reader sees follows `rules/anti-ai-writing.md`.
- The library page's colors and type come from `web/ink.css`. Add no new colors there.
- To try a change without touching anyone's books, set `BOOK_HOME` to a scratch folder.
- To add a command, add a `case` in `bin/book.mjs` and a line in its help text, in `README.md` and in this file. To add a component, add its styles to `template/book.html`, its entry to `guide/components.md` and its class name to `FIGURES` in `src/check.mjs`.
