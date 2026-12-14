# #146 Pong — Intermediate

Classic Pong on canvas: you (left paddle) against a computer opponent, first to 7 points wins.

## Features
- Four AI difficulties (Easy/Medium/Hard/Insane) controlling CPU paddle speed, aim error, and ball speed
- Real physics: wall bounces, paddle-angle deflection (hit position sets return angle), ball accelerates during a rally, rally counter
- Controls: W/S or Up/Down keys, mouse move, and touch-drag on the canvas; Space or button to pause/resume
- Start, pause, reset match, play-again flow, live score and status messages
- Optional retro beeps via WebAudio (off by default)
- Difficulty, longest rally, and matches won persist in `localStorage`

## Run
Open `index.html` in any browser (works from `file://`, fully offline, no dependencies). Best with a keyboard, fully playable by touch.

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript, Canvas 2D with `requestAnimationFrame`, inline SVG logo, `localStorage` only.

## Honest limits
- Single player vs AI only — no two-player or online mode.
- The AI tracks the ball with a difficulty-based error; on Insane it is intentionally near-perfect.
- Sound needs a user gesture first (browser rule); enable the Sound checkbox after starting.

Built by MITHAIGHAR TOUFIQ
