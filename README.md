# Jake O. Merilla’s portfolio

This is a static portfolio for [GitHub Pages](https://jakemerilla.github.io/Portfolio/). Open `index.html` directly or run `node server.js` and visit [the local preview](http://127.0.0.1:3000/). There is no build or dependency installation step.

If port 3000 is already in use, set `$env:PORT = '4193'` in PowerShell before starting the server. Open the address printed in the terminal.

## File guide

| Location | Contents |
| --- | --- |
| `index.html` | Section content, navigation, project links, thumbnails and social links |
| `styles/portfolio.css` | Layout, responsive rules and animations |
| `scripts/portfolio.js` | Navigation, lanyard sizing, certificate details, carousels and image viewers |
| `scripts/personal-calendar.js` | Month navigation, date selection and live status in Philippine time |
| `ImportantFile/profile/` and `ImportantFile/lanyard/` | Portrait, university emblem and printed straps |
| `ImportantFile/projects/` | Website previews named for each project |
| [Certificates](ImportantFile/certificates/README.md) | Certificate images and editing instructions |
| `ImportantFile/graphic-design/` | Fire safety poster, RPH design board and numbered UTS comic pages |
| `ImportantFile/events/hubog-2026/` | Event photos for the Academics section |
| `ImportantFile/fonts/` | Inter typeface and license |
| `ImportantFile/inspiration/` | Palette and layout references |
| `server.js` and `tests/` | Local preview server and automated checks |

## Updating the portfolio

- To add a project, copy a `project-item` in `index.html`, then update its link, image, alt text, title and date. Keep the newest project first.
- To add artwork, copy a `gallery-card` inside the design carousel. The UTS comic uses a single card. Its page list is in `scripts/portfolio.js`.
- The calendar is read-only. Availability is 2–5 PM daily in Philippine time. If that changes, update the hours in `scripts/personal-calendar.js`, the visible time ranges in `index.html` and the calendar tests.

Use relative URLs with exact filename capitalization. HTML paths start at the project root. CSS paths start in `styles/`, so image and font references begin with `../ImportantFile/`.

Run `node --test` from this directory to check the calendar, navigation targets, asset paths and preview server.
