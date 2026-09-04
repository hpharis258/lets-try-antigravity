# Web Strike

A browser-based 3D survival shooter prototype built with React, Three.js, and Socket.io. Explore a gritty abandoned environment, survive hostile bots, manage ammo and health, and fight through a low-poly wasteland.

![Gameplay screenshot](./chrome_H0J72z2c02.png)

## Overview

Web Strike is a first-person arena shooter experience with:

- A stylized post-industrial map with rusted props and ruined structures
- Bot enemies that patrol and pursue the player
- A HUD for health, ammo, and targeting
- Physics-driven movement and world interaction
- Multiplayer-enabled networking support for remote players
- A pause menu and respawn flow

## Features

- First-person controls using pointer lock and keyboard input
- Shooting, reloading, sprinting, and movement systems
- Hostile AI bots with chase and combat behavior
- Client/server multiplayer sync using Socket.io
- Lightweight 3D world rendered with React Three Fiber
- HUD and game flow elements for survival gameplay

## Controls

- `W`, `A`, `S`, `D` — move
- `Mouse` — look around
- `Shift` — sprint
- `Space` — jump
- `R` — reload
- `Esc` — pause menu

## Local development

### 1) Install dependencies

```bash
npm install
```

### 2) Start the frontend

```bash
npm run dev
```

The app runs in Vite on the default local development port.

### 3) Start the multiplayer server

In a separate terminal:

```bash
node server/index.js
```

The server listens on port `3000` and provides the multiplayer/game state backend.

## Production build

```bash
npm run build
```

Then preview the production bundle:

```bash
npm run preview
```

## Project structure

```text
.
├── public/
│   └── models/
├── server/
│   └── index.js
├── src/
│   ├── App.jsx
│   ├── components/
│   ├── game/
│   ├── assets/
│   ├── index.css
│   └── main.jsx
├── package.json
├── vite.config.js
├── README.md
└── chrome_H0J72z2c02.png
```

## Tech stack

- React
- Vite
- Three.js / React Three Fiber
- @react-three/drei
- @react-three/rapier
- Socket.io
- Zustand

## Notes

This project is best understood as a playable prototype and a technical sandbox for experimenting with 3D browser gameplay, bot logic, and multiplayer synchronization. It is designed to be easy to extend with additional weapons, maps, sound effects, or a richer game loop.

## License

See the project assets and model folders for their respective licensing information.
