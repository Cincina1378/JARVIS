# JARVIX private model server starter

This folder starts an Ollama inference service. It does not automatically deploy a cloud server or download a model until you run the commands below.

## Start

On a machine or cloud VM with Docker Compose:

```bash
docker compose -f model-server/docker-compose.yml up -d
docker exec -it jarvix-ollama ollama pull qwen2.5:3b
```

Ollama exposes an OpenAI-compatible endpoint at `http://127.0.0.1:11434/v1/chat/completions`. The Compose file binds only to loopback by default; this is intentional. Do not change it to a public bind unless you put an authenticated HTTPS gateway in front of it.

## Connect Vercel

Set the following server-side Vercel environment variables after you have a reachable, authenticated HTTPS gateway:

- `JARVIX_MODEL_URL`: gateway base URL (not including `/v1/chat/completions`).
- `JARVIX_MODEL_NAME`: `qwen2.5:3b`.
- `JARVIX_MODEL_TOKEN`: bearer token accepted by your gateway, if configured.

Redeploy after setting environment variables. The Vercel API proxy appends `/v1/chat/completions`.

## Free test

A temporary notebook runtime can test the model without paying for a permanent server, but it may stop at any time and its public URL changes. Do not treat a temporary notebook as permanent hosting. Keep the inference endpoint private or protected; never publish an unauthenticated Ollama port.

## Device constraint

The user's iPad can manage the GitHub/Vercel project and use the web interface, but cannot reliably host a continuously running 3B model server itself. A separate cloud runtime is required for remote inference.
