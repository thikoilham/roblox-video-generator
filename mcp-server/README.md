# MCP Server — Roblox Video Generator

Backend MCP remote yang merender animasi 3D blocky prosedural dengan Three.js (via Playwright Chromium) dan menggabungkan frame menjadi MP4 dengan FFmpeg. Backend ini di-host terpisah dari plugin Claude.

## Kebutuhan

- Node.js 20+
- FFmpeg di PATH (atau set `FFMPEG_PATH`)
- Chromium Playwright: `npx playwright install chromium` (di server Linux: `npx playwright install --with-deps chromium`)
- API key: Anthropic (wajib untuk cerita), OpenAI Images (opsional), ElevenLabs (opsional)

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env   # isi API key dan MCP_BEARER_TOKEN
npm run build
npm start
```

Server berjalan di `PORT` (default 3000).

## Endpoint

- `GET /health` — pemeriksaan kesehatan, tanpa autentikasi.
- `POST /mcp` — endpoint MCP Streamable HTTP. Wajib header `Authorization: Bearer <MCP_BEARER_TOKEN>`.
- `GET /files/...` — aset hasil render (MP4/PNG/MP3) dari `OUTPUT_DIR`.

## Tools

| Tool | Fungsi | Kebutuhan |
| --- | --- | --- |
| `create_story` | Cerita pendek Indonesia dari ide | Anthropic API |
| `plan_scenes` | Rencana adegan terstruktur dari cerita | Anthropic API |
| `generate_image` | Keyframe/reference 9:16 | OpenAI Images |
| `generate_voice` | Narasi bahasa Indonesia | ElevenLabs |
| `render_animation` | Render MP4 720×1280 24fps + audio + subtitle | Playwright Chromium + FFmpeg |
| `workflow_help` | Urutan pipeline dan batasan renderer | — |

Urutan produksi: `create_story` → `plan_scenes` → `generate_image` (opsional) → `generate_voice` → `render_animation`.

## Deploy

1. Deploy ke server dengan HTTPS publik (mis. VPS + reverse proxy, atau platform hosting Node).
2. Set environment variables dari `.env.example` di hosting — jangan commit `.env`.
3. Set `PUBLIC_BASE_URL` ke URL HTTPS publik backend agar URL aset bisa diakses Claude.
4. Periksa `https://host-anda/health`.
5. Tambahkan `https://host-anda/mcp` lewat **Claude Settings → Connectors → Add custom connector** dengan bearer token.

## Batas saat ini

- Renderer adalah template prosedural kota/tembok/karakter, bukan sistem animasi karakter sinematik penuh.
- Renderer tidak menjalankan JavaScript arbitrer hasil Claude.
- OpenAI Images dan ElevenLabs berbayar sesuai penggunaan; Claude API butuh API key Anthropic terpisah.
