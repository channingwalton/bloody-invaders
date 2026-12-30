# Bloody Invaders

A blood-themed Space Invaders game, written in [Blood](https://github.com/anomalyco/blood).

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
| Escape | Quit |

The game pauses when the window loses focus.

## Run

You need the Blood compiler. This project was developed with version 0.0.26 on macOS, where the UI
library also needs the Xcode Command Line Tools 16.3 or newer. Run this command from this folder:

```sh
blood run
```

The game uses Blood's own `ui` and `ui.app` packages. They contain native code, so `package.blood`
gives them permission to run it.

## Code

| File | Content |
| --- | --- |
| `game.blood` | The rules. It has no I/O, clock or UI. |
| `view.blood` | Draws the game world |
| `canvas.blood` | Rectangles, pixel sprites and pixel text |
| `main.blood` | The window, the keyboard and the timer |

Run the checks and the tests with these commands:

```sh
blood check
blood lint
blood test
```
