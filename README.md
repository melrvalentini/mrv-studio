# MRV Studio

Content planning for VALENTINI: pieces, references and posting dates. It replaces the Notion content workspace.

- **Pipeline**: pieces grouped by status, as rows of cards. The small arrows at the top left fold or open every group.
- **Board**: status columns. Drag a card to change its status. The arrow beside a column's + closes or opens it.
- **Reference**: the nested tree of ideas, series, strategy and references.
- **Calendar**: posting dates and goal dates.
- **Timeline**: the launch content plan. Squares fill from the pieces (brand or personal by Main/Perso, format by the Short or Carousel reference). The plan's numbers are kept in `studio_meta` (key `dash_plan`), not in this public code.

Each card opens a page with its properties and a text editor (headings, lists, links, `@` links to other items).

- **@ people**: type `@` and a name in a page to tag someone. They get a notification on the bell (beside refresh) and, if they turned alerts on, on their phone. The `studio_notify` trigger makes the notifications; the `studio-push` edge function sends the phone alerts (every minute, or as soon as the writer closes the page).

- **Saving**: an edit sends only the fields that changed, and checks first that nobody changed them meanwhile. Two edits of one page text are merged line by line; where both changed the same line, both lines stay. Unsent changes wait on the device (offline, or the page closed) and send by themselves. An open page picks up other people's changes every few seconds. See the "Saving" and "merging" notes in `app.js`.

## How it runs

A static site on GitHub Pages. Data lives in Supabase (project `tawsbbdlmzkigeusooiz`), in the `studio_*` tables. Only signed-in INI members can read or write them (row level security uses `ini.is_member()`). Pictures from the pages are kept in the `studio_media` table, so they stay private too.

The key in `app.js` is the public publishable key. It is safe in the browser because row level security guards every table.

No build step. Edit the files and push. Scripts and styles load as `app.js?v=N`: raise N in `index.html` and `sw.js`, with the cache name, on every change.
