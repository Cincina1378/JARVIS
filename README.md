# JARVIX

JARVIX is a private, Turkish-first personal assistant project. This repository currently contains a browser-based control layer; it is **not yet the complete native iPad assistant**.

## Current web layer (0.2.0)

Implemented in the browser:
- Responsive control-center UI for iPad and mobile.
- Local memory records with add, delete, import, and export.
- Camera preview and photo capture, with explicit browser permission.
- Photo and video file preview.
- Manual subtitle text to SRT export.
- Browser speech synthesis and optional Web Speech recognition when supported.
- Explicit, user-initiated geolocation and current weather lookup.
- Nearby place search through OpenStreetMap Nominatim, and external map links.
- Health endpoint that does not require a paid model API.

## Not implemented yet

These require native iPadOS code, a real model/runtime, a companion receiver, or external integrations:
- JARVIX's own trained language model and inference runtime.
- Image understanding and object scanning.
- Full non-linear video editor and automatic transcription/dubbing.
- Reliable clap wake while the app is backgrounded or terminated.
- TV receiver app, ONVO/Whale TV control, and casting/session handoff.
- Authenticated cross-device pairing and screen/camera transfer.
- Phone-call interception/management, which ordinary iPad web apps cannot provide.
- Live traffic routing and verified travel-time estimates.
- Persistent server-side memory and multi-device sync.

## AI model policy

There is no model weight file in this repository. The API intentionally does not call OpenAI or another paid provider. Until a compatible open-weight model and runtime are added and tested on the target hardware, the chat UI only supports a small set of local commands and explicitly reports that the model is unavailable. It must not pretend to be a general AI.

A from-scratch language model requires a dataset, tokenizer, training code, compute resources, evaluation, and model weights. A Vercel serverless function is not a suitable environment for training or hosting a large model. Model choice and hardware compatibility must be validated before integration.

## Run / deploy

This is a static web app with one Vercel serverless health endpoint. Deploy the repository through a GitHub-connected Vercel project. Camera, microphone, and geolocation require HTTPS and explicit browser permissions.

## Privacy

- Camera and microphone are not accessed until the user presses the relevant control or grants permission.
- Location is requested only after the user taps the location button.
- Memory is stored in browser localStorage; it is not uploaded by this web layer.
- Do not store API secrets in browser code or commit them to Git.
