# Ethical Hacker Academy — FLAT VERSION

Every file is at the root level. **No folders inside this folder.** Upload all of these files to your GitHub repo as-is.

## Go live (no build, no commands)

1. Upload **all** files from this folder to your repo root.
2. In your repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`. Save.
4. Your site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`.

`index.html` is the complete, finished website — HTML, CSS, JavaScript, and logo are all inside that one file. GitHub Pages will serve it directly, so it works 24/7 with no Actions, no npm, and no server.

Free GitHub Pages requires a public repo.

## The files

| File | Purpose |
|---|---|
| `index.html` | ✅ The live website — self-contained, upload as-is |
| `app.html` | Source entry used for rebuilding |
| `main.jsx` | React entry point |
| `App.jsx` | Path map, unit view, top bar |
| `Lesson.jsx` | Lesson player, feedback, hearts |
| `Simulators.jsx` | The 5 hands-on labs |
| `simRegistry.jsx` | Maps simulator names to components |
| `course.js` | All 8 units, 25 lessons, 79 activities |
| `useProgress.js` | XP, streaks, hearts, saving progress |
| `index.css` | All styling |
| `favicon.svg` | Website logo |
| `package.json` / `package-lock.json` | Dependencies (only needed for rebuilding) |
| `vite.config.js` | Build settings |
| `App.css`, `hero.png`, `icons.svg`, `react.svg`, `vite.svg` | Extra assets from the template |

## If you want to edit the course

Edit `course.js`, then rebuild with:

```bash
npm install
npm run build
```

The build automatically regenerates the root `index.html` (via `make-index.js`). Just push the updated file — that's the only time you need a build step.

Progress is saved in each browser (localStorage), so it does not sync between devices.
