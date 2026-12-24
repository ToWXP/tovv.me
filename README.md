# tovv.me

Home page for my projects. React and Vite, published by GitHub Pages from the `docs/` folder of `main`, without GitHub Actions.

## Working on it

```
npm install
npm run dev      # local server
npm run build    # writes the finished site to docs/
```

GitHub Pages only serves what is in `docs/`, so run `npm run build` before committing a change.

## Adding a project

1. Add an entry to `src/data/projects.js`.
2. Put `<id>-16.png` and `<id>-32.png` in `public/icons/`, and a 480x360 screenshot in `public/img/shots/`.
3. Give it a `hosted` block if it should also get a column at the top of the page.

News items are in `src/data/news.js`, newest first. The `workingOn` line at the top of that file is what the bar under the banner shows.

## GitHub Pages settings

Settings > Pages > Deploy from a branch, `main`, `/docs`. The custom domain comes from `public/CNAME`.

## The computers

The four machines are 3D scenes in `render/`, drawn with three.js in Chrome. To change what a screen shows, replace the picture in `render/screens/` (4:3) or edit `render/hero-screen.html`, then:

```
cd render
npm install
node render.mjs uso    # or cisco, info, hero; a few minutes each
node export.mjs
```

Then run `npm run build` in the main folder.
