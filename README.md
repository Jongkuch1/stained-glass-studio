# Stained glass studio

Draw a stained glass pattern, choose the glass for each pane, then hang the window in a stone room and watch the light come through it. It runs in the browser, with no account, no build step and no libraries.

![The finished window in a stone room, with coloured light on the floor](docs/window.jpg)

## What it does

**Draw the leads**
- Straight lines, freehand curves and circles
- Ends snap to nearby leads, to the frame and to the centre, so shapes close properly
- Mirror symmetry, or 4, 6, 8 and 12-way rotation for rose windows
- Fine, medium or bold leads, and three window shapes: arch, round and wide

**Choose the glass**
- Any closed shape becomes a pane you can fill with a tap
- 17 glass colours, plus a mixer for your own
- Five textures: clear, hammered, streaky, opal and reeded
- "Shuffle colours" tries a new palette and keeps matching panes the same

**See the light**
- Drag to move the sun, and the beams and the pattern on the floor move with it
- Sun, cloud or moonlight, a time of day slider and a haze slider
- "Play the day" runs from morning to evening

There is also undo and redo, four starting points (Valley, Rose, Fish and Blank) and a button that saves a PNG. The current design is remembered in the browser it was made in. Nothing is sent to a server.

![The rose window on the bench, being painted](docs/bench.jpg)

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `L` | Line |
| `F` | Freehand |
| `C` | Circle |
| `P` | Paint |
| `E` | Remove a lead |
| `B` | Bench view |
| `W` | Window view |
| `Shift` while drawing a line | Lock to 15° steps |
| `Esc` | Cancel the line being drawn |
| `Ctrl` or `Cmd` + `Z` | Undo |
| `Ctrl` or `Cmd` + `Shift` + `Z` | Redo |

## Run it

Open `index.html` in a browser. To use a local server instead:

```sh
python3 -m http.server 8000
```

Then go to http://localhost:8000.

The light needs WebGL 2, which current versions of Chrome, Edge, Firefox and Safari support. Without it, the window is shown flat and drawing still works.

## How it works

1. **Finding the panes.** The leads are drawn to a hidden canvas, and a flood fill finds each closed area between them. When a lead is added or removed, each new pane takes the glass that covered most of it before, so the colours survive edits.
2. **The glass.** A fragment shader gives each pane its texture, thickness and ripples. Lead lines carry a height profile, which is what lets them catch the light like rounded metal.
3. **The light.** For any point on the floor, the shader follows the sun's direction back to the window and reads the colour of the glass there. Points further from the window read a blurrier copy, so the edges soften with distance.
4. **The beams.** The shader takes 44 steps through the air for every pixel, does the same lookup at each step and adds up the result.

The scene is only redrawn when something changes. If movement gets slow, the picture drops to a lower resolution and sharpens again when it stops.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page and its controls |
| `style.css` | Layout for phone, tablet and desktop |
| `js/pattern.js` | Glass colours, window shapes, lead geometry and finding panes |
| `js/starters.js` | The ready-made windows |
| `js/light.js` | The shaders for the glass, room, beams and floor |
| `js/studio.js` | State, drawing tools, controls, undo and saving |

The scripts are plain files that load in that order.

To add a colour, add a name and hex value to `GLASS` in `js/pattern.js`. To add a starting window, add an entry to `START` in `js/starters.js` with its leads and a function that picks the glass for each pane.

## Deploy

It is a static site. On Render, create a Static Site from this repository, leave the build command empty and set the publish directory to `.`.

## Fonts

[Grenze Gotisch](https://fonts.google.com/specimen/Grenze+Gotisch) and [Alegreya Sans](https://fonts.google.com/specimen/Alegreya+Sans), both from Google Fonts.
