# Penny — Responsive Webpage

An interactive prototype of the Penny budgeting app. Everything runs in the
browser — no build step, no install. Open `index.html` to start.

## How to open it

In VS Code, install the **Live Server** extension, right-click `index.html`,
and choose "Open with Live Server." (Live Server is recommended because it
serves the pages over http, which lets your edits save and carry between
pages — see "Saving your data" below.)

## The pages

The app is now split into one HTML file per screen. Each is a full page you
can navigate to from the sidebar (or the slide-out menu on mobile):

| File           | Screen                                   |
|----------------|------------------------------------------|
| `index.html`   | Home (the dashboard)                     |
| `history.html` | Spending history + charts                |
| `goals.html`   | Savings & budget goals (and their forms) |
| `coach.html`   | The AI Coach chat                        |
| `journal.html` | Journal entries + new-entry form         |
| `profile.html` | Profile & settings                       |

Forms (add transaction, new/edit goal, new journal entry) are **not** separate
files — they live inside the page they belong to and appear in place when you
open them. The "Add transaction" dialog is included on every page so it can
be opened from wherever you are.

## The shared files

| File         | What it is | Edit it when you want to… |
|--------------|-----------|---------------------------|
| `data.js`    | The app's content (balance, budgets, savings, transactions, coach messages) | Change *what* the app shows |
| `app.js`     | The app's logic (navigation, buttons, rendering) — shared by every page | Change *how* the app behaves |
| `styles.css` | All colors, fonts, spacing, layout — shared by every page | Change how it looks |

## Want to change the content? Edit `data.js`

`data.js` is written for hand-editing. It's the one file you need for the
most common changes:

- **The home-screen balance & weekly totals** → `balanceWhole`, `balanceCents`, `inThisWeek`, `outThisWeek`
- **Budgets** → the `budgets` list
- **Savings goals** → the `savings` list
- **Spending history** → the `history` list (recent home items are in `recent`)
- **Coach chat messages** → the `coach` list
- **Spending categories** → the `categories` list

Change the values, keep the surrounding `{ }` braces and commas, save, and
refresh the browser.

## How the pieces fit together

Every page loads `styles.css` for the look, then `data.js` (the content) and
`app.js` (the logic), **in that order** — `data.js` must load first because
`app.js` reads from it. The desktop sidebar and mobile slide-out menu are
repeated in each HTML file so every page has the same navigation; if you
change a nav link, change it in each page.

`app.js` is shared, so it figures out per page which screen to show. Clicking
a nav item takes you to that page's `.html` file; opening a form shows it in
place on the current page.

## Saving your data

Your edits in the running app (adding a transaction, creating a goal, writing
a journal entry) are saved in the browser's storage so they carry from page
to page and survive a refresh. This works reliably when the site is served
over http (Live Server). If you just double-click the files to open them
(a `file://` address), some browsers won't share saved data between pages.

To reset everything back to the defaults in `data.js`, open the browser
console and run:

```
resetPenny()
```

## Changing colors

Colors live at the top of `styles.css` as `--variable` values (for example
`--primary`, `--cat-food`). Change the value there and it updates everywhere
that uses it.
