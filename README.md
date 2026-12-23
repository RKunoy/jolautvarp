# Jólaútvarpið

A static page with no build step and no dependencies. Open `index.html` to try it.

## What to edit

| What                          | Where                                                 |
| ----------------------------- | ----------------------------------------------------- |
| Printed ticket                | `index.html`, between `TICKET START` and `TICKET END` |
| Ticket background photo       | Add or replace `images/ticket.jpg`                    |
| Sound at the gift station     | Replace `audio/gift.mp3`, keeping the file name       |
| Where the sound starts        | `audioStart` in `js/config.js`, in seconds            |
| Stations, hints and buttons   | `js/config.js`                                        |
| Heading and first-screen text | `index.html`                                          |
| Colours                       | The variables at the top of `css/style.css`           |

The supplied `gift.mp3` is a placeholder tune. Use an MP3 and keep it under about
5 MB so it loads quickly on mobile data.

## Deploy

Upload the whole folder to any static host. `index.html` must be at the top level.

- **Netlify:** drag the folder onto https://app.netlify.com/drop
- **GitHub Pages:** push the files to a repository, then turn on Pages in its settings

File names are case-sensitive on most hosts, so use `gift.mp3`, not `Gift.MP3`.
