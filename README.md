# Levi's portfolio

One person, two shadows: the left one is a technical drawing, the right one is code. The site is a building you walk through by scrolling, drawn live in the browser.

Next.js 16, React 19 and TypeScript for the pages. The 3D is WebGL2 written by hand, without a 3D or animation library.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev                  # http://localhost:4000, follows every change
npm run build && npm start   # the finished site
```

## Structure

```
app/                  pages, words and styles
  [[...place]]/         one page for Home, About, Works and Contact, and the text of the four cases
  styles/               one file per part of the site; globals.css puts them in order
engine/               everything that moves, in plain JavaScript
  site.js               starts here
  state.js              what the parts share: place, open work, size of the picture
  places.js, basics.js  the addresses, and a few small helpers
  scene/                what stands in the 3D: building, statues, camera, lamps
  render/               how it becomes a picture: shaders, textures, when to draw
  works/                the wall of works, playing them, reading a case
  drawings/             the four designed works, drawn in code
  interface/            menu, moving between places, cursor, contact, the 404
  opening/              the loading line and the question about music
  sound/                music, and sound effects made by code
public/               statues, pictures, recordings
```

## How it works

- **The page comes first.** The server sends plain HTML with every word in it. The engine starts after React and works on that HTML, so React must not render those parts again.
- **Without WebGL** the same pages show still pictures (`engine/render/sketches.js`).
- **Drawing on demand.** While something moves, the engine draws as often as the screen asks, up to 120 times a second. When nothing moves it refines the picture and stops (`engine/render/loop.js`).
- **Fewer walls to look at.** Every point on the screen asks every wall whether it is seen or in the way of a lamp, so walls that cannot matter are left out first (`engine/render/in-view.js`).
- **A slow computer** gets two samples per picture instead of three, and only then a coarser picture.

## Where to change what

| To change                                               | Go to                                                                                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Words on a page                                         | `app/[[...place]]/page.tsx`                                                                                                                                                                      |
| The text of a case                                      | `app/[[...place]]/cases.tsx`. Each paragraph names its part of the drawing (`data-see`), its moment in the story (`data-t`), and where its line ends (`data-r` on a laptop, `data-l` on a phone) |
| Title, description, fonts                               | `app/layout.tsx`                                                                                                                                                                                 |
| Tab icon and link preview                               | `app/icon*`, `app/apple-icon.png`, `app/opengraph-image.*`                                                                                                                                       |
| Links in Contact                                        | `engine/interface/contact.js`                                                                                                                                                                    |
| The light in Contact, which follows the time in Jakarta | `engine/interface/daylight.js`. Add `?hour=18.5` to the address to see another hour                                                                                                              |
