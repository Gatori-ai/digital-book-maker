# Sharing the book

A finished book is one folder: `index.html` and an `assets/` folder of pictures. Anything that can host a folder of files can host it. Three ways, easiest first.

Always ask the person before putting a book online. A published link can be found and shared.

## 1. A PDF to send or attach

```
node bin/book.mjs pdf <book>
```

This prints the book with the Chrome, Edge, Brave or Chromium already on the computer and saves `<book>.pdf` in the book's folder. Each chapter starts on a new page. Good for an email attachment or a download after an opt-in.

## 2. Netlify Drop (no account setup, no command line)

1. Open https://app.netlify.com/drop in a browser.
2. Drag the book's folder (the one holding `index.html`) onto the page.
3. Netlify gives the book a link in a few seconds. Sign in or create a free account to keep it, then rename the site under **Site configuration** to something readable, such as `first-twenty-bowls`.

## 3. The Netlify command line (for an agent)

```
cd books/<book>
npx netlify sites:create --name <readable-name>
npx netlify deploy --prod --dir=. --site <the site ID it printed>
```

Use the site ID, not the name, in the deploy command. Then check it:

```
curl -s -o /dev/null -w "%{http_code}\n" https://<readable-name>.netlify.app
```

`200` means it is up. Open the link and look at the cover, one chapter picture and the call to action button.

Before any upload, make sure the folder holds only the book: no notes, transcripts, `.env` files or source material.

## A book behind an opt-in

When the book is a free gift for joining an email list, link to it from the thank-you page or the welcome email, after the sign-up. Linking it straight from a public page skips the list.

## Other hosts

GitHub Pages, Cloudflare Pages, Vercel, a Kajabi or Squarespace file upload, or any web server: upload the folder as it is. The book uses relative paths, so it works from any address.
