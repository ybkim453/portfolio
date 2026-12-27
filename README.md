# Portfolio

Research portfolio site. React + Vite, no backend. All content lives in two JSON files, so adding an activity never requires touching the code.

## Run

```
npm install
npm run dev      # local preview
npm run check    # validate the content JSON
npm run build    # production build in dist/
```

## Adding or editing content

- `src/content/items.json`: every activity.
- `src/content/categories.json`: the six categories (Lab Research, Papers, Projects, Clubs, Teaching & Volunteering, Courses & Certifications) with their names, descriptions and colors. Add an object here to create a new category; it gets its own home tile, page and timeline chip.
- `src/content/profile.json`: name, role, the sentence under the name (`headline`), the intro paragraph (`statement`), photo, links, interests, lab experience, education, awards that are not tied to an entry, and the look (`"theme": "c"` or `"d"`).

Add one object to `items.json` and it appears in every matching view. Only `id`, `title`, `category` and `start` are required; leave out anything you do not have. Run `npm run check` after editing.

```json
{
  "id": "my-new-activity",
  "title": "My new activity",
  "category": "project",
  "start": "2027-03",
  "end": "2027-06",
  "featured": true
}
```

| Field | What it decides |
| --- | --- |
| `id` | The page address, `#/work/<id>`. Lowercase letters, digits, hyphens. |
| `title`, `summary` | Shown on cards, rows and the entry page. |
| `category` | One id from `categories.json`: `research`, `paper`, `project`, `club`, `teaching`, `training`. Decides which category page lists the entry. |
| `context` | Optional small labels on the entry page, such as `["Competition"]` or `["Club", "Coursework"]`. |
| `club` | For a project made in a club: the `id` of that club entry. The project then appears under "Projects made here" on the Clubs page. |
| `lab` | For lab research: the lab name shown under the date, such as `"KAIST DAVIAN Lab"`. A paper with a `lab` is also listed on the Lab Research page. |
| `start`, `end` | `"YYYY"` or `"YYYY-MM"`. Decide the year group and the order. No `end` shows "Present" and sorts first. |
| `featured` | `true` puts the entry in Highlights on the home page. |
| `tags` | Topic chips on highlight cards and the entry page. |
| `awards` | List of `{ date, title, short, by }`. Shown as a badge on the entry, in the Awards list and on the Timeline. |
| `authorship` | `first`, `second`, `equal` (equal contribution) or `non-author`. An entry in `paper` must be `first`, `second` or `equal`; work you contributed to but did not author goes under `research` with `non-author`. |
| `venue`, `organization`, `role` | The grey line under the title. |
| `note` | Highlighted note at the top of the entry page. |
| `media` | Path to an image or video in `public/`, such as `/media/duaro.jpg`. |
| `links` | `paper`, `code`, `video`, `demo`, `slides`, `site`. Only links with a value become buttons. |
| `details` | Bullet points on the entry page. For a club: the "What I studied" list. |

In `profile.json`, an empty `photo` or an empty link (`cv`, `linkedin`) hides that element. The CV button downloads the file: put the PDF in `public/` and set `"cv": "/cv.pdf"`.

## Looks

The site uses look C (warm paper, top navigation). A second look, D (dark, fixed side panel), is still in the code: set `"theme": "d"` in `profile.json` to use it.

## Views

- `#/` Home: introduction, research interests, highlights, category tiles, lab experience and education, all awards, and the timeline at the bottom. Home, Activities, Awards and Timeline in the navigation scroll to those parts of this page.
- `#/c/<category id>` Category page: entries by year, with a Back link. Clubs are shown as cards.
- `#/work/<id>` Entry page.

## Deploy

Import the repository in Vercel. The Vite preset is detected automatically (build `npm run build`, output `dist`). Routing uses the URL hash, so no rewrite rules are needed.
