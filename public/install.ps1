# Filum PC Host - Windows One-Line Terminal Installer
# Usage (PowerShell):
#   irm https://<your-filum-domain>/install.ps1 | iex
#   irm https://raw.githubusercontent.com/gosinbun/filum-app/main/public/install.ps1 | iex
#
# Optional environment variables:
#   $env:FILUM_VERSION      = "v1.0.1"   # Pin a specific release tag (default: latest)
#   $env:FILUM_NO_AUTOSTART = "1"        # Skip Windows auto-start registration
#   $env:FILUM_NO_LAUNCH    = "1"        # Do not launch FilumTray after install

& {
    $ErrorActionPreference = 'Stop'

    $repo = 'gosinbun/filum-app'
    $apiBase = "https://api.github.com/repos/$repo/releases"
    $installDir = Join-Path $env:LOCALAPPDATA 'Programs\Filum'
    $binDir = Join-Path $installDir 'bin'
    $pkgPath = Join-Path $installDir 'app\package.json'
    $filumDataDir = Join-Path $env:USERPROFILE '.filum'
    $installerLog = Join-Path $filumDataDir 'installer.log'

    function Write-Step([string]$msg) {
        Write-Host "  > $msg" -ForegroundColor Cyan
    }

    function Write-Ok([string]$msg) {
        Write-Host "  [OK] $msg" -ForegroundColor Green
    }

    function Write-Warn([string]$msg) {
        Write-Host "  [!] $msg" -ForegroundColor Yellow
    }

    function Read-InstalledFilumVersion {
        if (-not (Test-Path $pkgPath)) { return $null }
        try {
            $raw = Get-Content -Path $pkgPath -Raw -Encoding UTF8
            if ($raw -match '"version"\s*:\s*"([^"]+)"') {
                return $Matches[1].Trim().TrimStart('v', 'V')
            }
        } catch { }
        return $null
    }

    function Read-ConfiguredPort {
        $cfgPath = Join-Path $filumDataDir 'config.json'
        if (-not (Test-Path $cfgPath)) { return 45890 }
        try {
            $raw = Get-Content -Path $cfgPath -Raw -Encoding UTF8
            if ($raw -match '"localPort"\s*:\s*(\d+)') {
                $p = [int]$Matches[1]
                if ($p -gt 0 -and $p -le 65535) { return $p }
            }
        } catch { }
        return 45890
    }

    function Test-DaemonOnline([int]$port) {
        try {
            $req = [System.Net.HttpWebRequest]::Create("http://127.0.0.1:$port/health")
            $req.Method = 'GET'
            $req.Timeout = 1200
            $req.ReadWriteTimeout = 1200
            $resp = $req.GetResponse()
            $code = [int]$resp.StatusCode
            $resp.Close()
            return ($code -eq 200)
        } catch {
            return $false
        }
    }

    function Download-FileWithProgress([string]$url, [string]$destPath, [long]$expectedBytes, [string]$label) {
        $req = [System.Net.HttpWebRequest]::Create($url)
        $req.Method = 'GET'
        $req.AllowAutoRedirect = $true
        $req.UserAgent = 'Filum-Terminal-Installer/1.0'
        $req.Timeout = 30000
        $req.ReadWriteTimeout = 30000

        $resp = $null
        $inStream = $null
        $outStream = $null
        $lastLineLen = 0
        try {
            $resp = $req.GetResponse()
            $total = [long]$resp.ContentLength
            if ($total -le 0 -and $expectedBytes -gt 0) { $total = $expectedBytes }
            $inStream = $resp.GetResponseStream()
            $outStream = [System.IO.File]::Create($destPath)
            $buf = New-Object byte[] 65536
            $received = [long]0
            $sw = [System.Diagnostics.Stopwatch]::StartNew()
            $lastRenderMs = [long]-500

            while ($true) {
                $read = $inStream.Read($buf, 0, $buf.Length)
                if ($read -le 0) { break }
                $outStream.Write($buf, 0, $read)
                $received += $read
                if (($sw.ElapsedMilliseconds - $lastRenderMs) -ge 100) {
                    $lastRenderMs = $sw.ElapsedMilliseconds
                    $rxMb = [math]::Round($received / 1MB, 1)
                    if ($total -gt 0) {
                        $totMb = [math]::Round($total / 1MB, 1)
                        $pct = [math]::Min(100, [math]::Max(0, [int][math]::Floor(($received * 100.0) / $total)))
                        $line = "  Downloading $label... $rxMb MB / $totMb MB ($pct%)"
                    } else {
                        $line = "  Downloading $label... $rxMb MB"
                    }
                    $pad = if ($line.Length -lt $lastLineLen) { ' ' * ($lastLineLen - $line.Length) } else { '' }
                    Write-Host -NoNewline ("`r" + $line + $pad) -ForegroundColor DarkGray
                    $lastLineLen = $line.Length
                }
            }
            $outStream.Flush()
        } finally {
            if ($lastLineLen -gt 0) {
                Write-Host ("`r" + (' ' * $lastLineLen) + "`r") -NoNewline
            }
            if ($outStream) { $outStream.Dispose() }
            if ($inStream) { $inStream.Dispose() }
            if ($resp) { $resp.Close() }
        }
    }

    # Guard: Windows only
    if ($env:OS -ne 'Windows_NT') {
        throw 'Filum install.ps1 is for Windows. Please run this command on a Windows PC.'
    }

    # Enable TLS 1.2 / 1.3 for Windows PowerShell 5.1 compatibility
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor 3072
    } catch {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    }

    Write-Host ''
    Write-Host '  FILUM PC HOST - Windows Installer' -ForegroundColor White
    Write-Host '  Local-first remote host for mobile AI coding' -ForegroundColor DarkGray
    Write-Host ''

    $prevVersion = Read-InstalledFilumVersion
    $localPort = Read-ConfiguredPort
    $wasDaemonOnline = Test-DaemonOnline -port $localPort

    # Resolve release download URL from GitHub Releases
    $pinnedTag = if ($env:FILUM_VERSION) { $env:FILUM_VERSION.Trim() } else { '' }
    $targetTag = if ($pinnedTag) { $pinnedTag } else { 'latest' }
    $downloadUrl = if ($pinnedTag) {
        "https://github.com/$repo/releases/download/$pinnedTag/Filum-Setup.exe"
    } else {
        "https://github.com/$repo/releases/latest/download/Filum-Setup.exe"
    }
    $expectedSize = [long]0
    $expectedSha256 = ''

    Write-Step "Checking GitHub Releases ($repo)..."
    try {
        $metaUrl = if ($pinnedTag) { "$apiBase/tags/$pinnedTag" } else { "$apiBase/latest" }
        $release = Invoke-RestMethod -Uri $metaUrl -Headers @{
            'Accept'     = 'application/vnd.github+json'
            'User-Agent' = 'Filum-Terminal-Installer/1.0'
        } -TimeoutSec 12
        if ($release -and $release.tag_name) {
            $targetTag = [string]$release.tag_name
        }
        if ($release -and $release.assets) {
            $asset = $release.assets | Where-Object { $_.name -ieq 'Filum-Setup.exe' } | Select-Object -First 1
            if ($asset) {
                if ($asset.browser_download_url) { $downloadUrl = [string]$asset.browser_download_url }
                if ($asset.size) { $expectedSize = [long]$asset.size }
                if ($asset.digest -and ([string]$asset.digest -match '^sha256:([0-9a-fA-F]{64})$')) {
                    $expectedSha256 = $Matches[1].ToLowerInvariant()
                }
            }
        }
    } catch {
        Write-Warn "GitHub API lookup skipped ($($_.Exception.Message)); using direct release URL."
    }

    $dlUri = [System.Uri]$downloadUrl
    if ($dlUri.Scheme -ne 'https' -or -not ($dlUri.Host -ieq 'github.com' -or $dlUri.Host -ieq 'www.github.com' -or $dlUri.Host.EndsWith('.githubusercontent.com', [System.StringComparison]::OrdinalIgnoreCase))) {
        throw "Untrusted installer download URL blocked: $downloadUrl"
    }

    $safeVer = $targetTag.TrimStart('v', 'V')
    $tempExe = Join-Path $env:TEMP ("Filum-Setup-" + $safeVer + "-" + $PID + ".exe")

    try {
        if ($prevVersion) {
            Write-Step "Found existing Filum v$prevVersion - preparing upgrade to $targetTag..."
        } else {
            Write-Step "Installing Filum $targetTag into $installDir (no admin required)..."
        }

        Download-FileWithProgress -url $downloadUrl -destPath $tempExe -expectedBytes $expectedSize -label "Filum $targetTag"

        if (-not (Test-Path $tempExe)) {
            throw 'Downloaded installer file was not found.'
        }
        $fileSize = (Get-Item $tempExe).Length
        if ($fileSize -lt 1MB) {
            throw "Downloaded installer appears incomplete ($([math]::Round($fileSize / 1KB, 1)) KB)."
        }
        if ($expectedSize -gt 0 -and $fileSize -ne $expectedSize) {
            throw "Installer size mismatch (expected $expectedSize bytes, got $fileSize bytes)."
        }
        if ($expectedSha256) {
            $actualSha256 = (Get-FileHash -Path $tempExe -Algorithm SHA256).Hash.ToLowerInvariant()
            if ($actualSha256 -ne $expectedSha256) {
                throw "Installer SHA-256 integrity mismatch (expected $expectedSha256, got $actualSha256)."
            }
            Write-Ok ("Downloaded & verified Filum-Setup.exe ({0:0.0} MB, SHA-256 OK)" -f ($fileSize / 1MB))
        } else {
            Write-Ok ("Downloaded Filum-Setup.exe ({0:0.0} MB)" -f ($fileSize / 1MB))
        }

        $installerArgs = @('--silent', '--no-ui')
        if ($wasDaemonOnline) { $installerArgs += '--restart-daemon' }
        if ($env:FILUM_NO_AUTOSTART -eq '1') { $installerArgs += '--no-autostart' }
        if ($env:FILUM_NO_LAUNCH -eq '1') { $installerArgs += '--no-launch' }

        Write-Step 'Extracting runtime & configuring filum CLI...'
        Unblock-File -Path $tempExe -ErrorAction SilentlyContinue
        $psi = New-Object System.Diagnostics.ProcessStartInfo
        $psi.FileName = $tempExe
        $psi.Arguments = ($installerArgs -join ' ')
        $psi.UseShellExecute = $true
        $proc = [System.Diagnostics.Process]::Start($psi)
        if (-not $proc) {
            throw 'Failed to launch Filum-Setup.exe.'
        }
        try {
            if (-not $proc.WaitForExit(120000)) {
                throw 'Filum installer timed out after 120 seconds.'
            }
            $exitCode = $proc.ExitCode
        } finally {
            $proc.Dispose()
        }
        if ($exitCode -ne 0) {
            $logHint = ''
            if (Test-Path $installerLog) {
                $lastLine = Get-Content $installerLog -Tail 3 | Out-String
                if ($lastLine.Trim()) { $logHint = "`n  Log: $($lastLine.Trim())" }
            }
            throw "Installer exited with code $exitCode.$logHint"
        }

        # Refresh PATH for the current PowerShell session so `filum` works immediately
        if (Test-Path $binDir) {
            $currentParts = ($env:Path -split ';') | Where-Object { $_ }
            $alreadyInSession = $false
            foreach ($part in $currentParts) {
                if ($part.Trim().TrimEnd('\') -ieq $binDir.TrimEnd('\')) {
                    $alreadyInSession = $true
                    break
                }
            }
            if (-not $alreadyInSession) {
                $env:Path = "$binDir;$env:Path"
            }
        }

        $installedVer = Read-InstalledFilumVersion
        if (-not $installedVer) { $installedVer = $safeVer }

        Write-Host ''
        if ($prevVersion -and ($prevVersion -ne $installedVer)) {
            Write-Ok "Filum PC Host upgraded: v$prevVersion -> v$installedVer"
        } else {
            Write-Ok "Filum PC Host v$installedVer installed successfully!"
        }
        Write-Host "  Location : $installDir" -ForegroundColor Gray
        Write-Host "  CLI      : filum (available now in this terminal)" -ForegroundColor Gray
        if ($env:FILUM_NO_LAUNCH -ne '1') {
            Write-Host '  Tray     : Running in Windows Hidden Icons (^)' -ForegroundColor Gray
        }
        Write-Host ''
        $hasAuth = Test-Path (Join-Path $filumDataDir 'auth.json')
        if ($hasAuth) {
            Write-Host '  Useful commands:' -ForegroundColor White
            Write-Host '    filum status   View host status & detected AI CLIs' -ForegroundColor DarkGray
            Write-Host '    filum start    Start daemon interactively in terminal' -ForegroundColor DarkGray
            Write-Host '    filum setup    Re-configure workspace or GitHub pairing' -ForegroundColor DarkGray
        } else {
            Write-Host '  Next step - run the interactive Setup Wizard:' -ForegroundColor White
            Write-Host '    filum setup' -ForegroundColor Cyan
        }
        Write-Host ''
    } finally {
        if (Test-Path $tempExe) {
            Remove-Item -Path $tempExe -Force -ErrorAction SilentlyContinue
        }
    }
}
