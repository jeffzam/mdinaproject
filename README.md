# The Mdina Time Machine

An offline Year 5 investigation for **Discovering Mdina · Niskopru l-Imdina**, Day 1, Session 2.

## Run

Extract the classroom ZIP. On Windows, double-click `Launch Mdina Time Machine.bat`. You can also open `index.html` directly in a recent browser. Keep the files together. The lesson has no installation, login, build process or runtime dependencies. For local development from the checkout, run:

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```

Opening the game plays the supplied film. When the parchment title appears, click, tap, or press **Space** to open the mission menu. The film starts muted and has buttons for sound, pause and skip. With reduced motion enabled, choose **Play video** or **Skip video**. Direct mission and teacher links open at their destination.

Open **Missions** for six illustrated investigations. Each mission has a flip-to-reveal clue. The evidence cards flip to reveal historical notes in Maltese. The **Timeline**, **Notebook** and **Final** controls open the laboratory, investigation records and final assessment. Choose **Reduce motion** in accessibility settings for a quieter experience.

Open **Learning outcomes** on any mission to see the Year 5 codes, source links and evidence pupils can show. Teacher Mode provides a printable overview with optional cross-curricular follow-ups, plus the lesson plan, illustrated event cards, worksheets, answer keys, rubric and source register. Select a resource and use **Print this resource** to print it or save it as a PDF.

Progress stays in the current browser profile when storage is available. Handling of storage on file URLs depends on the browser. Download the notebook to retain a classroom record and export the scaled timeline as an SVG. Keep pupils' names and other personal information out of the notebook. Source links are optional and need Internet access. Narration uses installed browser or operating system voices when available.

## Repository

- `index.html`, `style.css`, `app.js`, `data.js` and `assets/` form the offline application.
- The artwork consists of original generated storybook illustrations. The bundled DM Sans and Bricolage Grotesque fonts use the SIL Open Font License. License texts are in `assets/fonts/`.
- `tests/smoke.cjs` exercises the application using Playwright and system Chromium.
- [Quality assurance](QA.md) documents the checks and review gaps.

With the local server running, run `node tests/smoke.cjs`. Set `APP_URL` to test a different server address. Set `CHROMIUM` to use a different Chromium executable. Playwright is a test dependency only.
