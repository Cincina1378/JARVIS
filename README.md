# JARVIX

JARVIX is a private, Turkish-first personal assistant project. The repository contains a browser-based 3D control-center interface and a separate tools page. It is not yet the complete native iPad assistant.

## Current web interface (0.3.0)

- 3D rotating core adapted from [devyuv/JARVIS](https://github.com/devyuv/JARVIS), under its MIT license.
- Responsive sci-fi HUD with system information panels below the core.
- Live date/time and a real health check against `/api?action=health`.
- Existing browser tools are preserved at `/control.html`.
- Vercel build uses Vite, React, Three.js, React Three Fiber, and Drei.

## Not implemented yet

- A working JARVIX language model or inference runtime.
- Always-on wake word / clap activation in the background.
- Native iPadOS camera hand tracking and system-wide controls.
- Persistent server-side memory and authenticated multi-device sync.
- Full video editor, TV receiver/casting, and phone-call integration.

The 3D core is an interface component, not an AI model. The status panels report the actual web/API state and do not simulate a connected model.

## Deploy

The project is connected to GitHub and Vercel. Vercel runs `npm install` and `npm run build`, then serves the Vite `dist` output. The API health endpoint remains under `/api`.

## Open-source attribution

The 3D reactor component is adapted from `devyuv/JARVIS`. Its MIT license is preserved in `licenses/devyuv-JARVIS-MIT.txt`; see `THIRD_PARTY_NOTICES.md`.
