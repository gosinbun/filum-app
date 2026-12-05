# Filum — Your Desk. In Your Pocket.

Official landing page and release hub for **Filum**, a local-first remote console linking your Android phone to the AI coding workflows on your Windows computer.

## Download & Setup

Filum requires both parts installed together from [GitHub Releases](https://github.com/gosinbun/filum-app/releases):

### 1. Windows PC Host Daemon

**Option A — One-Line Terminal Installer (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/gosinbun/filum-app/main/public/install.ps1 | iex
```

Or from Command Prompt (CMD):

```bat
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/gosinbun/filum-app/main/public/install.ps1 | iex"
```

Optional environment variables before running the installer:
- `$env:FILUM_VERSION = "v1.0.1"` — Pin a specific release tag (default: latest).
- `$env:FILUM_NO_AUTOSTART = "1"` — Skip Windows auto-start registration.
- `$env:FILUM_NO_LAUNCH = "1"` — Do not launch `FilumTray.exe` after install.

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
