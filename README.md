# Brian Ferguson portfolio website

## What's in this folder
- `index.html`: the page design. You won't normally need to touch it.
- `content.js`: **all the words, projects and pictures**. This is the file you edit.
- `images/`: every picture and PDF the site uses.

## Add a new project (about 5 minutes)
1. Save your pictures into `images/` with simple names, like `drone-arm-1.jpg`. Screenshots work fine.
2. Open `content.js` in any text editor (TextEdit works: Format > Make Plain Text).
3. Find `projects: [`. Copy an existing project block from `{` to `},` and paste it
   right after `projects: [` so the newest project comes first. The first project is always the big featured one.
4. Change the title, date, tools, summary and image file names. Save.
5. Upload the changed files (see below).

Teams, creative work and experience work the same way: copy an entry, then change the text.
To add photos to the Aeronautics or escape-room entries, fill in their `images: []` like this:
`images: [ { src: "images/plane-1.jpg", caption: "Wing ribs" } ]`

Also change `lastUpdated` when you update the site, and add your LinkedIn link when you have one.

## Put it online for free (GitHub Pages)
1. Make a free account at github.com. The username becomes your web address:
   username `brianferguson` gives you **brianferguson.github.io**.
2. Click **New repository** and name it exactly `<username>.github.io`. Make it Public, then click Create.
3. Click **uploading an existing file**, then drag in everything inside this `website` folder
   (index.html, content.js, README.md and the images folder). Click **Commit changes**.
4. After a minute or two, the site is live at `https://<username>.github.io`.
5. To update the site later, open the repository, click **Add file > Upload files**, drag in the changed files, and commit.

## Before sharing
- Open your Google Doc resume, click **Share**, and set **General access** to "Anyone with the link" (Viewer).
  Otherwise the Resume button won't open for recruiters.
