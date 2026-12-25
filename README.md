# Brian Ferguson portfolio website

## What's in this folder
- `index.html` – the page: all the section text lives here.
- `content.js` – lists you'll add to most: **More work** cards, **Experience**, the NES parts grid, Nerf Jolt changes and the process strip.
- `app.js` – animations, the physics playground, the exploded NES and the temple build.
- `models/` – your real Onshape parts, exported as glTF and reduced for the web.
- `models.js` – loads those models and redraws the printed artwork (NES decal, ruler markings).
- `vendor/` – three.js (3D) and cannon-es (physics). Don't edit.
- `images/` – every picture and PDF the site uses.

## Add something
- New card under More work, or a new job: open `content.js`, copy an entry in `more` or `experience`, paste it, change the words. Add a picture to `images/` and set `img: "images/your-file.jpg"`.
- A whole new featured project: copy one of the `<section class="band ...">` blocks in `index.html` and change the text and images.

## Put it online (GitHub Pages)
1. Sign in to GitHub as **brianfergy** and open the **brianfergy.github.io** repository.
2. Click **Add file → Upload files**, then drag in everything inside this `website` folder, including the `vendor` and `images` folders.
3. Click **Commit changes**. The site updates at https://brianfergy.github.io within a minute or two.

The 3D pages need to be served from a website (GitHub Pages is fine). Double-clicking `index.html` on your computer won't load the 3D parts.

## Updating
After changing `content.js`, `app.js` or `models.js`, change the `?v=` number where they are loaded in `index.html` (and `models.js` in the top of `app.js`), so visitors get the new version right away.
