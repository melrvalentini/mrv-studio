# MRV Studio

Content planning for VALENTINI: pieces, references and posting dates. It replaces the Notion content workspace.

- **Pipeline**: pieces grouped by status, as rows of cards.
- **Board**: status columns. Drag a card to change its status.
- **Reference**: the nested tree of ideas, series, strategy and references.
- **Calendar**: posting dates and goal dates.

Each card opens a page with its properties and a text editor (headings, lists, links, `@` links to other items).

## How it runs

A static site on GitHub Pages. Data lives in Supabase (project `tawsbbdlmzkigeusooiz`), in the `studio_*` tables. Only signed-in INI members can read or write them (row level security uses `ini.is_member()`). Pictures from the pages are kept in the `studio_media` table, so they stay private too.

The key in `app.js` is the public publishable key. It is safe in the browser because row level security guards every table.

No build step. Edit the files and push.
