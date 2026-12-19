# suyashshukla.com · Goofy Blue

The homepage as plain HTML, CSS and JS. No build step: open `index.html`, or serve the folder (`python3 -m http.server`).

- `index.html`: all content. Edit the words here.
- `styles.css`: animations, hover states and the section switcher.
- `main.js`: eye card, the My story binder (chapter text lives in `STORY`), the work slider, the section switcher and the domain fund bar.
- `config.js`: domain fund numbers and payment handles.
- `assets/`: portrait, project screenshots, night-sky photo.
- Brand rules and the design canvas: https://claude.ai/artifact/JzPFyBWZE4Yt9ogS6Y9mbx

## Section switcher (preview only)

The black **Sections** button in the bottom-left corner turns sections on and off, and remembers your choice in this browser. You can also link a layout: `?hide=learn,ventures`. Once the layout is final, delete the `secPanel`/`secBtn` markup in `index.html`, the `Section switcher` block in `main.js` and the `.sec-*` rules in `styles.css`.
