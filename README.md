# JARVIX

JARVIX is a private, Turkish-first personal assistant project. This repository contains its responsive 3D control interface and a configurable connection to a self-hosted open-weight language model.

## Current web interface

- 3D reactor adapted from [devyuv/JARVIS](https://github.com/devyuv/JARVIS), under MIT.
- Responsive sci-fi HUD, live date/time and truthful service status.
- Turkish chat panel connected through the private `/api` proxy.
- No Gemini/OpenAI hosted model API is used as a fallback.

## Self-hosted model connection

The Vercel API route forwards chat requests to an OpenAI-compatible inference server. Configure these server-side environment variables in Vercel:

- `JARVIX_MODEL_URL`: base URL of the user's own inference service (without `/v1/chat/completions`).
- `JARVIX_MODEL_NAME`: model identifier accepted by that server (default `qwen2.5:3b`).
- `JARVIX_MODEL_TOKEN`: optional bearer token for a protected inference gateway.

The model service must expose `POST /v1/chat/completions`. Do not expose an unauthenticated model server to the public internet. Keep credentials in server-side environment variables; never put them in React/Vite variables or source files.

A starter Docker Compose configuration for Ollama is in `model-server/docker-compose.yml`. The included Qwen 2.5 3B model is a balanced small-model starting point; actual speed and quality depend on server RAM/CPU/GPU. Read `model-server/README.md` before deploying.

## Gemini API note

Gemini API is not enabled in this project. Google's current additional terms require API users to be 18 or older and prohibit API clients directed toward or likely to be accessed by under-18 users. They also require paid services for API clients made available in the UK. JARVIX is being developed as a private assistant for a teen user, so this integration must not be enabled. See Google's [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms).

## Free-start limitation

A free notebook runtime can be used for a temporary proof of concept, but it can disconnect, reset storage, and change availability. It is not a reliable always-on production host. A persistent GPU host may cost money. JARVIX reports an unconfigured model honestly until a reachable model endpoint is configured.

## Planned / not yet implemented

- Full native iPadOS hand tracking and remote gestures.
- Background wake-word/clap activation (restricted by iPadOS).
- Persistent encrypted memory with user review/export/delete controls.
- Camera/photo analysis, full video editor, TV casting, multi-device handoff.
- Maps, radar, calling and notification integrations.
- 3D Lab / Digital Twin / spatial workflows and the FJUK admin system.

These are project requirements, not claims that the features are already working. The 3D core is a visual component, not the AI model.

## Deploy

Vercel builds the Vite app with `npm run build`; the `/api` serverless route handles health checks and model proxy requests.

## Open-source attribution

The 3D reactor component is adapted from `devyuv/JARVIS`. Its MIT license is preserved in `licenses/devyuv-JARVIS-MIT.txt`; see `THIRD_PARTY_NOTICES.md`.
