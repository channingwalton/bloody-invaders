# Bloody Invaders

A blood-themed Space Invaders game, written in [Blood](https://github.com/anomalyco/blood).

**[Play it in your browser](https://channingwalton.github.io/bloody-invaders/)**. You need a keyboard and a browser with
WebGL 2.

<img src="docs/screenshot.png" alt="A game in progress: a syringe fires at rows of bats, skulls and ticks above a pool of blood" width="450">

You are a syringe. Shoot the invaders before they reach you, and avoid the blood that they drip.
Blood clots shield you until they wear away. Each wave marches faster than the last.

| Invader | Points |
| --- | --- |
| Leech | 150 |
| Bat | 30 |
| Skull | 20 |
| Tick | 10 |

## Controls

| Key | Action |
| --- | --- |
| Left and right arrows | Move |
| Space or Enter | Fire, or start a game |
| P | Pause or continue |
| Escape | Quit (desktop only) |

The game pauses when the window loses focus.

## Run on the desktop

You need the Blood compiler. This project was developed with version 0.0.26 on macOS, where the UI
library also needs the Xcode Command Line Tools 16.3 or newer. Run this command from this folder:

```sh
blood run
```

The game uses Blood's own `ui` and `ui.app` packages. They contain native code, so `package.blood`
gives them permission to run it.

## Build for the browser

The WebAssembly build also needs `wasm-ld`, which is part of LLVM's `lld`. If it is not on your path,
set `BLOOD_WASM_LD` to its location. These commands build the site and serve it on port 8000:

```sh
mkdir -p site
cp web/index.html web/game.js site/
blood build bloody_invaders --target wasm32-unknown-unknown --emit cdylib -o site/bloody_invaders.wasm
python3 -m http.server --directory site
```

The `pages` workflow does the same and deploys the site after each push to `main`.

## Code

| File | Content |
| --- | --- |
| `game.blood` | The rules. It has no I/O, clock or UI. |
| `view.blood` | Draws the game world |
| `canvas.blood` | Turns pixel sprites and pixel text into rectangles |
| `main.blood` | The desktop window, the keyboard and the timer |
| `web.blood` | The functions that the browser page calls |
| `web/` | The browser page: it loads the game, reads the keyboard and draws with WebGL |

Run the checks and the tests with these commands:

```sh
blood check
blood lint
blood test
```
