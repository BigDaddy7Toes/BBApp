<p align="center">
  <img src="./icon.svg" alt="BB App logo" width="88" height="88">
</p>

<h1 align="center">BB App · Perfume Journal</h1>

<p align="center">Catalog your perfumes, remember your favorite layers, and discover what to try next.</p>

<p align="center"><a href="https://bigdaddy7toes.github.io/BBApp/"><strong>Open the journal</strong></a></p>

## What you can do

| Section | What it’s for |
| --- | --- |
| **My perfumes** | Record each perfume’s brand, scent notes, and rating out of 100. Sort by rating, name, or date added. |
| **Scent combinations** | Save and rate layering ideas with up to 10 perfumes from your collection. |
| **Wishlist** | Keep track of perfumes you want to try. Add your own entries or save a recommendation. |
| **Recommendations** | Explore suggestions from the built-in catalog based on the notes in your collection. Filter by notes you like or want to avoid, and follow links to Fragrantica. |
| **Profile** | Personalize the journal with an optional display name, favorite notes, and bio. |

## Journal data

Your journal and profile are stored in your browser on the device you use. Each browser and site address has its own copy. Use **Export backup** to download your data as JSON before clearing site data or switching devices. The current app supports export only.

You can install the journal from a supported browser. After your first visit has cached the app, you can use it offline.

## Local development

BB App uses HTML, CSS, and vanilla JavaScript. It runs from a static web server with no build step or app dependencies.

Clone the repository and start a local server from its root. For example, with Python 3 installed:

```sh
git clone https://github.com/BigDaddy7Toes/BBApp.git
cd BBApp
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `py -3 -m http.server 8000 --bind 127.0.0.1`.

Open [http://localhost:8000](http://localhost:8000) in your browser.

## Project files

- [`index.html`](./index.html) and [`styles.css`](./styles.css) define the journal interface.
- [`app.js`](./app.js) handles journal entries, recommendations, and browser storage.
- [`manifest.json`](./manifest.json), [`sw.js`](./sw.js), and [`icon.svg`](./icon.svg) support installation and offline use.
