# JARVIX — Complete Product Specification

This is the consolidated scope for the private JARVIX assistant. It is a requirements document, not a claim that every feature is implemented. Do not silently remove requirements or mark a feature complete without a working implementation and test.

## Product principles

- Private personal assistant, Turkish-first, iPad-first.
- One coherent central-control experience; no disconnected low-quality tool pages.
- No Gemini/OpenAI hosted model API as the assistant's brain. Prefer open-weight models served by JARVIX-controlled infrastructure.
- Free-first development; clearly identify temporary free-tier limits and any costs before enabling paid resources.
- Preserve user approval for new permissions, research-generated abilities, device access, camera, microphone and memory.
- No arena, duel, opponent-fight or combat gameplay features.

## AI runtime and memory

- Self-hosted open-weight language model; model weights stored and served by JARVIX-controlled infrastructure.
- OpenAI-compatible private inference endpoint, protected with server-side credentials.
- Turkish chat, tool routing, research, command interpretation and structured ability modules.
- Model selection should balance quality, speed and available RAM/VRAM; current starter target: Qwen 2.5 3B through Ollama.
- Long-term memory with user-visible review, edit, export and delete controls; consent and source tracking.
- New capabilities discovered through research must be proposed for approval before activation; saved abilities remain modular and reviewable.
- Fine-tuning an existing model is distinct from training a model from scratch.

## Central interface

- Dark futuristic HUD with a central mechanical 3D core/reactor, rotating rings and staged startup animation.
- Movable/resizable floating data panels around the core; live system status, radar/map and system readouts.
- Touch and hand-gesture control; no generic chatbot dashboard or disconnected tools page.
- Accurate status indicators: never simulate camera, microphone, model, network or device connectivity.

## Wake, sleep, voice

- Foreground wake sequence: two claps plus configured Turkish wake phrase.
- Turkish speech recognition and speech output; fast, configurable voice.
- Sleep command and two-clap sequence; return to a dark/standby screen.
- Device must be unlocked; iPadOS restrictions mean no promise of continuous background microphone/wake-word listening after app termination.
- Microphone access only after permission and with clear active-state indication.

## Remote hand and spatial control

- Camera-based hand tracking while JARVIX is active and permission is granted.
- Pinch to select/click, point to target, open palm/navigation, fist/gesture shortcuts and hand rotation to manipulate the 3D core.
- Touch fallback and adjustable gesture sensitivity.
- Optional spatial scanning and 3D scene interactions where supported.
- Do not claim system-wide iPad control: iPadOS limits control of other apps and background camera access.
- Do not assume iPad 9th generation has LiDAR.

## Camera, gallery, files and object research

- Front/back camera access with explicit permission.
- Native photo picker; open selected photos in separate movable/resizable JARVIX windows.
- Ask the model to describe, analyze and research user-selected images and objects.
- File viewer windows and supported document analysis.
- Optional later casting of a selected photo/window to a paired TV.

## Video studio

- Import and preview video.
- Natural-language editing requests; trim, split, merge, speed, audio, filters, transitions and aspect ratio.
- Automatic speech transcription and editable subtitles, with styling and positioning.
- Export to the iPad photo library where platform permissions allow.
- Clearly distinguish implemented editing operations from advanced generative effects requiring separate models or compute.

## Devices and screen transfer

- Pair other JARVIX instances and supported devices with explicit approval on both ends.
- Transfer a selected JARVIX screen/panel or camera feed to another paired device.
- Device radar limited to approved local-network/Bluetooth devices.
- TV second-screen target: ONVO SMART2KTVe (Android TV 13 / Whale TV); discovery, receiver and remote controls are later milestones.
- Never enable covert camera, screen or microphone monitoring.

## Calls, notifications and safety controls

- Notification summaries and replies only through supported permissions/integrations.
- Call interface for supported JARVIX VoIP sessions: participant, duration, mute, speaker, hangup, add participant, report and screen share.
- Cellular calls cannot be secretly intercepted or controlled by an ordinary third-party iPad app.
- AI may assist in a call only with clear disclosure and consent; no impersonation or covert voice imitation.
- Suspected fraud workflow: advise user to end the call, mute/block/report using supported device controls; no covert call takeover.

## Radar, places and maps

- Compact circular radar with scan sweep, progress, completion feedback and result markers.
- Selecting a result shows its name, image, distance and estimated travel time when supported data exists.
- Home distance only when the user explicitly configures a home location.
- Separate expandable map view with route choice and supported travel modes.
- Live traffic and route avoidance only when a real provider supplies that data; label estimates and unavailable data accurately.

## Spatial lab and technology modules

- HoloDeck / 3D Lab, Room Scan / Digital Twin and Spatial Technology workflows.
- Project Genesis as a modular experimental workspace.
- F.R.I.D.A.Y. and ULTRON as named assistant/persona or system modules, gated by user choice and permissions.
- Smart-glasses integration only for compatible hardware and available APIs.

## Identity, research and administration

- User-controlled identity and object memory; no face identification without explicit setup and consent.
- Hidden FJUK creator-only management interface, with server-side authorization.
- Active/inactive session status, research point grants/removal, model access control, system status and undo/redo.
- All privileged actions validated on the server; hiding a button is not authorization.

## Milestones and truthful status

1. Model proxy and web chat foundation.
2. Temporary free model runtime proof of concept.
3. Secure, reachable self-hosted inference endpoint.
4. Persistent memory and tool/ability framework.
5. Foreground voice and camera hand-tracking prototype.
6. Photo/file windows and object research.
7. Video editing pipeline.
8. Pairing, screen transfer and TV receiver.
9. Radar/maps, notifications and supported communication.
10. Spatial lab, smart-glasses and FJUK administration.

Every milestone requires implementation, permission checks, error handling and a real test before being marked complete.
