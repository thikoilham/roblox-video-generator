# Roblox Video Generator — GitHub Repository

Repository ini berisi dua komponen terpisah:

1. `plugins/roblox-video-generator/` — plugin Claude berisi manifest dan Skill produksi.
2. `mcp-server/` — backend remote MCP/Three.js untuk render animasi prosedural. Backend ini perlu dijalankan dan di-host secara terpisah.

## A. Buat repository GitHub dari HP

1. Download ZIP repository ini dan ekstrak di HP.
2. Buka https://github.com/new dan login.
3. Isi Repository name: `roblox-video-generator`.
4. Pilih **Public** jika ingin menambahkan marketplace dari repository personal Claude.ai. Jangan masukkan API key atau file `.env`.
5. Pilih **Add a README file** boleh diaktifkan, lalu tekan **Create repository**.
6. Buka repository baru, pilih **Add file → Upload files**.
7. Upload seluruh isi folder hasil ekstrak, termasuk folder tersembunyi `.claude-plugin` dan semua folder di dalamnya. Jika pemilih file HP tidak menampilkan folder tersembunyi, gunakan GitHub Desktop/komputer atau unggah file tersembunyi lewat GitHub Codespaces.
8. Tekan **Commit changes**.

> Jangan mengunggah file ZIP ini sebagai satu file ke repository dan berharap GitHub mengekstraknya. Upload isi folder yang sudah diekstrak.

## B. Tambahkan marketplace di Claude.ai

Untuk akun Claude yang menyediakan fitur marketplace:
1. Buka https://claude.ai/customize
2. Masuk ke tab **Plugins**.
3. Pilih **Add → Add marketplace**.
4. Pilih opsi repository/GitHub.
5. Masukkan `USERNAME_GITHUB/roblox-video-generator`.
6. Selesaikan proses penambahan marketplace.
7. Cari `Roblox Video Generator`, lalu pilih **Add**.

Dokumentasi: https://support.claude.com/en/articles/13837440-use-plugins-in-claude

Jika antarmuka akun hanya menampilkan **Upload plugin**, gunakan ZIP plugin khusus yang berisi folder `plugins/roblox-video-generator` sebagai root arsip, bukan ZIP repository ini.

## C. Deploy MCP backend

Backend ada di `mcp-server/`. Baca `mcp-server/README.md`, siapkan Node.js 20+, FFmpeg, Chromium Playwright, dan API keys di environment hosting. Deploy ke server HTTPS publik. Jangan pernah commit `.env`.

Setelah aktif, periksa `/health`, lalu tambahkan URL `/mcp` melalui **Claude Settings → Connectors → Add custom connector**, dengan metode autentikasi yang didukung akun/workspace.

## D. Batas saat ini

- Skill plugin memberi workflow dan instruksi produksi; tidak merender video sendirian.
- Backend Three.js adalah renderer prosedural awal, bukan sistem film Roblox lengkap.
- Backend belum di-deploy atau diuji terhadap API key milik pengguna.
- OpenAI Images dan ElevenLabs memerlukan API key dan dapat menimbulkan biaya.
- Claude API memerlukan API key Anthropic terpisah; langganan Claude.ai bukan API key API.
- Jangan mengunggah API key, token, atau file `.env` ke GitHub.

## Struktur

```text
roblox-video-generator/
├── .claude-plugin/
│   └── marketplace.json
├── plugins/
│   └── roblox-video-generator/
│       ├── .claude-plugin/
│       │   └── plugin.json
│       └── skills/
│           └── roblox-video-production/
│               └── SKILL.md
├── mcp-server/
│   ├── src/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── .gitignore
└── README.md
```
