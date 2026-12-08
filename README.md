<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-night.png">
    <img src="assets/banner.png" alt="Digital Book Maker. Your notes in. An illustrated book out. Brought to you by Gatori.ai" width="100%">
  </picture>
</p>

Digital Book Maker turns your notes, a transcript or an idea into an illustrated online book. Your AI assistant plans the chapters with you, writes them in your voice, styles the book in your colors, adds a picture to each chapter, and checks the whole thing. You get one web page that reads like a magazine feature, a PDF of the same book, and a link to share when you want one.

Use it for a free gift on your email list, a guide for new clients, a story about your work, or a course companion.

<p align="center"><img src="assets/demo.png" alt="Two screens of the sample book, The First Twenty Bowls: the cover with its title in large serif type, and the first chapter with a painting of a pottery studio and a shelf of collapsed bowls." width="100%"></p>

| If you are | Start with |
|---|---|
| A person who wants to try it | [Quick start](#quick-start) |
| An AI agent asked to make someone's book | [AGENTS.md](AGENTS.md) |
| An AI agent asked to change this project | [AGENTS.md, "Working on the code"](AGENTS.md#working-on-the-code) |

## Quick start

You need Node 20 or later (free at [nodejs.org](https://nodejs.org)) and an AI assistant that can work with files on your computer: Claude Code, Codex, Cursor or similar. Chrome, Edge, Brave or Chromium makes the PDF. Nothing else gets installed.

**Download it.** Press the green **Code** button on this page, then **Download ZIP**, and unzip it. Or clone it with git.

**Start it with a double-click.** In the folder, double-click `Start Digital Book Maker.command` on a Mac or `Start Digital Book Maker.cmd` on Windows. Your browser opens the library page at http://localhost:4754 with the sample book on it. Keep the small window open while you work. The first time, a Mac may say it cannot check the file: open System Settings, then Privacy & Security, and press **Open Anyway**.

**Make your book.** Open this folder in your AI assistant and say:

> Read AGENTS.md and make my book.

It asks what the book is about, who it is for and where readers go at the end, then shows you the chapter plan before it writes. Point it at your material: a folder of notes, a transcript, a document, or just talk the idea through with it. Your book appears on the library page, and an open book refreshes each time the assistant saves a change.

**Pictures.** If your assistant can make images (an image tool, the OpenAI or Gemini image API, or any app you use), each chapter gets one wide painting, all in one style. Without one, the book leans on its diagrams, comparisons and lists and still looks finished.

## What you get

Each book is one folder in `books/`:

```
books/the-first-twenty-bowls/
  index.html                    the whole book, one file
  assets/ch01.webp ... ch07.webp  one picture per chapter
  the-first-twenty-bowls.pdf    after "Make PDF"
```

The book has a cover, a contents list, an opening, chapters that pair prose with a picture and a figure, a call to action and a footer. It works on a phone, prints cleanly with each chapter on a new page, and needs no server or account to open.

The figures that come with it: before-and-after comparisons, itemized lists, step ladders, flow diagrams, chat conversations, browser and console windows, four-number stat bands, pull quotes and a recurring narrator box. `guide/components.md` shows each one.

## The sample

`demo/the-first-twenty-bowls/` is a finished book for Maya Okafor, a made-up pottery teacher: seven chapters on why beginner bowls collapse, in a clay palette, with a painting per chapter. Open it from the library page, or read its source before you make your own.

## Share it

- **PDF:** press **Make PDF** on the library page, or run `node bin/book.mjs pdf <book>`.
- **A link, no setup:** drag the book's folder onto https://app.netlify.com/drop.
- **Anywhere else:** upload the folder as it is. `guide/publishing.md` has the details.

## Commands

```
node bin/book.mjs serve --open          the library page (the double-click file does this)
node bin/book.mjs new <name> --title "..." --author "..."   start a book from the template
node bin/book.mjs list                  every book and whether it is finished
node bin/book.mjs check <book>          what to fix, with line numbers
node bin/book.mjs pdf <book>            print the book to a PDF in its folder
node bin/book.mjs shot <book>           a picture of the book's first screen
node bin/book.mjs status                the same as list, as JSON, for an agent
```

The check finds leftover placeholders, characters that break when a file moves between computers, dashes in the prose, missing pictures and alt text, buttons with no link, chapters without a figure, the same figure twice in a row, a contents list that does not match, and words that read as machine writing (`rules/anti-ai-writing.md`).

## What is in the folder

```
AGENTS.md          how an AI agent makes a book here
template/book.html the design and every component; the THEME block reskins it
guide/             theming, components, writing, pictures, publishing
rules/             the anti-AI writing rules
demo/              the sample book
books/             your books (git ignores this folder)
bin/, src/, web/   the command line, the check, the library page
test/              npm test
```

Your books stay on your computer. Nothing is sent anywhere except to the image tool your assistant uses, if it uses one.

## Part of a larger system

Digital Book Maker is one of the free tools from Gatori, each one a part of a business run with an AI assistant. [AI Copy Trainer](https://github.com/Gatori-ai/ai-copy-trainer) writes the voice rules this book can use. [Carousel Maker](https://github.com/Gatori-ai/carousel-maker) turns a chapter into a post. [Embed Anywhere](https://github.com/Gatori-ai/embed-anywhere) puts the book on your site builder. More at [gatori.ai](https://gatori.ai).

MIT license.
