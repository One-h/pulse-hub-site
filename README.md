# Pulse Hub Official Website & Interactive Demo

Official product website, SEO landing pages, and interactive spatial canvas demo for [One-h/pulse-hub](https://github.com/One-h/pulse-hub).

- Live site: https://pulse-hub.cloud.run
- English site: https://pulse-hub.cloud.run/en/
- Main repository: https://github.com/One-h/pulse-hub

## Pages (Bilingual `zh-CN` / `en`)

- `/` & `/en/` — Product homepage & interactive spatial canvas demo
- `/guides/parallel-pr-review/` & `/en/guides/parallel-pr-review/` — Parallel PR review guide for Claude Code & Codex (`TechArticle` JSON-LD)
- `/changelog/` & `/en/changelog/` — Real GitHub Releases changelog synced from `data/releases.json`
- `/faq/` & `/en/faq/` — FAQ page (`FAQPage` JSON-LD)
- `/robots.txt` & `/sitemap.xml` — Dynamic sitemap with mutual `hreflang` alternates

## Features

- Interactive spatial canvas demo (`Main Canvas`, `PR Review`, `Focus Radar`)
- Draggable cards with 20px grid snapping, pan & zoom, 4 auto-layouts, simulated Push pulse beams, **Living Graph 2.0** replay, Developer Mode toggle, and `⌘K` Command Palette
- 4 authentic Design Token themes (`Obsidian`, `Paper`, `Nordic Slate`, `Studio Amber`)
- `1200×630` custom OG cover (`public/assets/og-cover.png`) + WebP-optimized screenshots & icon
- Automated daily release sync workflow (`.github/workflows/sync-release.yml`)

## Local Development & Scripts

Zero external npm dependencies — requires Node.js 22+:

```bash
# Start local server (http://localhost:8080)
npm start

# Rebuild all 8 bilingual HTML pages and sitemap.xml
npm run build:seo

# Sync latest release from One-h/pulse-hub and rebuild
npm run sync:release
```

Regenerate the `1200×630` social share image (requires Python Pillow):

```bash
python3 scripts/generate-og.py v0.1.27
```

## License

Assets and product specifications originate from [One-h/pulse-hub](https://github.com/One-h/pulse-hub) (MIT License).
