# Pulse Hub Official Website & Interactive Demo

Official product website and interactive spatial canvas demo for [One-h/pulse-hub](https://github.com/One-h/pulse-hub) (`v0.1.27`).

- Live site: https://pulse-hub.cloud.run
- Main repository: https://github.com/One-h/pulse-hub

## Features

- Interactive spatial canvas demo:
  - 3 switchable canvases (`Main Canvas`, `PR Review`, `Focus Radar`)
  - Draggable cards with 20px grid snapping, canvas pan & zoom, and fit-to-view
  - 4 one-click auto-layouts (`Grid`, `Masonry`, `Focus`, `Cluster`)
  - Simulated Push pulse beams with live CPU waveform updates
  - Parallel PR review demo with collapsible tool traces, version bump delivery (`v1 → v2`), and **Living Graph 2.0** replay
  - Developer Mode toggle revealing renderer badges, package IDs, and `0 FPS` idle indicators
  - Global Command Palette (`⌘K` / `Ctrl+K`)
- Bilingual UI (`简体中文` / `English`)
- 4 authentic Design Token themes (`Obsidian`, `Paper`, `Nordic Slate`, `Studio Amber`) synced with `One-h/pulse-hub`
- Filterable catalog of all 19 built-in widgets
- 32 built-in MCP tools explorer across 8 domains
- Direct `v0.1.27` download links, Homebrew install command, source build instructions, and keyboard shortcuts

## Local Development

Zero external dependencies — requires Node.js 22+:

```bash
npm start
```

Open `http://localhost:8080`.

## Deployment

The included `server.js` listens on `PORT` (default `8080`), binds to `0.0.0.0` in Cloud Run (`K_SERVICE` set) and `127.0.0.1` locally, and exposes `/healthz` for health checks.

## License

Assets and product specifications originate from [One-h/pulse-hub](https://github.com/One-h/pulse-hub) (MIT License).
