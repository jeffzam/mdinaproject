# The Mdina Time Machine

An offline Year 5 investigation for **Discovering Mdina · Niskopru l-Imdina**, Day 1, Session 2.

## Run

Extract the classroom ZIP. On Windows, double-click `Launch Mdina Time Machine.bat`. You can also open `index.html` directly in a recent browser. Keep the files together. The lesson has no installation, login, build process or runtime dependencies. For local development from the checkout, run:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Open Mission Control for the introduction, timeline laboratory, six missions, notebook and final assessment. Teacher Mode provides the lesson plan, event cards, worksheets, answer keys, rubric and source register. Select a resource and use **Print this resource** to print it or save it as a PDF.

Progress stays in the current browser profile when storage is available. Handling of storage on file URLs depends on the browser. Download the notebook to retain a classroom record and export the scaled timeline as an SVG. Keep pupils' names and other personal information out of the notebook. Source links are optional and need Internet access. Narration uses installed browser or operating system voices when available.

## Repository

- `index.html`, `style.css`, `app.js`, `data.js` and `assets/` form the offline application.
- `tests/smoke.cjs` exercises the application using Playwright and system Chromium.
- [Quality assurance](QA.md) documents the checks and review gaps.

With the local server running, run `node tests/smoke.cjs`. Set `APP_URL` to test a different server address. Set `CHROMIUM` to use a different Chromium executable. Playwright is a test dependency only.
