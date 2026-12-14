# Filum — Your Desk. In Your Pocket.

Official landing page and release hub for **Filum**, a local-first remote console linking your Android phone to the AI coding workflows on your Windows computer.

## Download & Setup

Filum requires both parts installed together from [GitHub Releases](https://github.com/gosinbun/filum-app/releases):

### 1. Windows PC Host Daemon

**Option A — One-Line CMD Installer (Command Prompt):**

```bat
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/gosinbun/filum-app/main/public/install.ps1 | iex"
```

Then run `filum setup` in the same Command Prompt window.

**Option B — Standalone Windows Installer:**

Download and launch [`Filum-Setup.exe`](https://github.com/gosinbun/filum-app/releases/latest/download/Filum-Setup.exe) on Windows.

### 2. Android Companion App

Download and install [`Filum.apk`](https://github.com/gosinbun/filum-app/releases/latest/download/Filum.apk) on Android, then sign in with the same GitHub account you paired on Windows.

## Local Development (Landing Page)

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## License

MIT
