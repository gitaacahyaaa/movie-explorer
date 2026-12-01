# Frame — Movie Explorer

A responsive movie discovery website inspired by the supplied film profile reference. The home page features *Spirited Away* and a horizontally scrollable row of four Ghibli films with their supplied posters. Search by title and open movie details; the demo works without an API key.

## Run locally

This is a static website. It does not need to be installed as an app.

1. Open this project folder in Terminal.
2. Run `python3 -m http.server 8000`.
3. Open [http://localhost:8000](http://localhost:8000) in a browser.

## Search with OMDb

The demo includes *Spirited Away*, *Kiki's Delivery Service*, *My Neighbor Totoro*, *Howl's Moving Castle*, and *Princess Mononoke*. The four related posters are displayed in a swipeable row. In demo mode, search matches these sample titles. For wider searches, get a key from [OMDb](https://www.omdbapi.com/apikey.aspx), activate it from the email, then choose **Demo Mode** in the website header and save the key. Each visitor can add their own key; it is stored in that browser.

Do not commit an API key to a public GitHub repository. This app asks each visitor to enter their own key. For a larger public service, place API requests behind a server so the key is not exposed in browser requests.

## Publish as a website with GitHub Pages

1. Create a new **public** repository on GitHub.
2. Upload `index.html`, `styles.css`, `app.js`, and this `README.md` to the repository's root folder. Upload the entire `assets/` folder too, keeping its name and files intact so the banner and posters load.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/(root)`, then save.
6. Wait for the Pages deployment to finish. GitHub will show the website link on the Pages settings screen, usually in the form `https://your-username.github.io/repository-name/`.

Anyone with that link can open the website. It remains a website in their browser; this project is not an Android APK or desktop app.

## Project files

- `index.html` — page content
- `styles.css` — responsive layout and styling
- `app.js` — search, demo data, OMDb requests, and movie details

## Artwork

The featured banner and five poster images are the images supplied with this project. They are stored in `assets/` so the demo artwork appears without loading images from third-party sites. Film details link to [Studio Ghibli's official film pages](https://www.ghibli.jp/works/). Film artwork and trademarks belong to their respective rights holders.
