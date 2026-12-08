# ECOCAUSAL AI - Windows 11 setup (8 GB RAM profile)
# Run from the repository root in PowerShell. This installs project dependencies
# and a small local model. It does not configure any cloud provider or API key.

$ErrorActionPreference = "Stop"
$Model = "qwen3:1.7b"

Write-Host "Checking Windows and available memory..."
$os = Get-CimInstance Win32_OperatingSystem
$totalRamGB = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
Write-Host "Detected RAM: $totalRamGB GB"
if ($totalRamGB -lt 7) {
    Write-Warning "Less than 7 GB usable RAM detected. Local model performance may be poor."
}

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    throw "Python was not found. Install Python 3.11+ from https://www.python.org/downloads/windows/ and enable Add Python to PATH, then rerun."
}

if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        Write-Host "Installing Ollama using Windows Package Manager..."
        winget install --id Ollama.Ollama --exact --accept-package-agreements --accept-source-agreements
        $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
    }
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    throw "Ollama is not available. Install it from https://ollama.com/download, reopen PowerShell, and rerun."
}

if (-not (Test-Path "backend")) {
    throw "Run this script from the repository root (the folder containing backend)."
}

if (-not (Test-Path "backend/.venv")) {
    python -m venv backend/.venv
}
& "backend/.venv/Scripts/python.exe" -m pip install --upgrade pip
& "backend/.venv/Scripts/python.exe" -m pip install -r backend/requirements.txt

Write-Host "Downloading the small Qwen3 model. This requires an internet connection and disk space."
ollama pull $Model

Write-Host ""
Write-Host "Setup completed. Next run:"
Write-Host "  .\backend\scripts\run_windows.ps1"
