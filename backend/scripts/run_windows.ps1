# Start ECOCAUSAL AI backend on the laptop.
# For phone access, this binds to the local network. Use a trusted private Wi-Fi only.
# Do not port-forward port 8000 or expose this unauthenticated development API publicly.

$ErrorActionPreference = "Stop"
$Python = Join-Path $PSScriptRoot "..\.venv\Scripts\python.exe"
if (-not (Test-Path $Python)) {
    throw "Virtual environment missing. Run backend/scripts/setup_windows.ps1 from the repository root first."
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    throw "Ollama is not installed or not on PATH."
}

$env:ECOCAUSAL_MODEL_STRATEGY = "local_first"
$env:ECOCAUSAL_LOCAL_BASE_URL = "http://127.0.0.1:11434/v1"
$env:ECOCAUSAL_LOCAL_MODEL = "qwen3:1.7b"
$env:ECOCAUSAL_CLOUD_BASE_URL = ""
$env:ECOCAUSAL_CLOUD_MODEL = ""
$env:ECOCAUSAL_CLOUD_API_KEY = ""

Write-Host "Checking Ollama model..."
ollama list
Write-Host "Starting API. Keep this window open."
Write-Host "Laptop health check: http://127.0.0.1:8000/health"
Write-Host "Phone API address: http://<LAPTOP-LAN-IP>:8000"
& $Python -m uvicorn app.main:app --app-dir (Join-Path $PSScriptRoot "..") --host 0.0.0.0 --port 8000
