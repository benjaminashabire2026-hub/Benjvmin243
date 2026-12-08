# ECOCAUSAL AI setup for Windows 11 / low-memory laptop profile.
$ErrorActionPreference = "Stop"
$Model = "qwen3:1.7b"
Write-Host "Checking available memory..."
$os = Get-CimInstance Win32_OperatingSystem
$totalRamGB = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
Write-Host "Detected RAM: $totalRamGB GB"
if ($totalRamGB -lt 7) { Write-Warning "Low available RAM may limit local inference speed." }

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    throw "Install Python 3.11+ from https://www.python.org/downloads/windows/ and enable Add Python to PATH."
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id Ollama.Ollama --exact --accept-package-agreements --accept-source-agreements
        $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
    }
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    throw "Install Ollama from https://ollama.com/download, reopen PowerShell, and rerun."
}
if (-not (Test-Path "backend")) { throw "Run from repository root." }
if (-not (Test-Path "backend/.venv")) { python -m venv backend/.venv }
& "backend/.venv/Scripts/python.exe" -m pip install --upgrade pip
& "backend/.venv/Scripts/python.exe" -m pip install -r backend/requirements.txt
if (-not (Test-Path "backend/.api-token")) {
    $bytes = New-Object byte[] 32
    $rng = New-Object System.Security.Cryptography.RNGCryptoServiceProvider
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $token = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_')
    Set-Content -Path "backend/.api-token" -Value $token -NoNewline
    Write-Host "Created private API token at backend/.api-token"
}
Write-Host "Downloading text model $Model (internet and disk space required)..."
ollama pull $Model
Write-Host "Optional vision model: run 'ollama pull moondream' in a separate terminal when ready."
Write-Host "Next: .\backend\scripts\run_windows.ps1"
