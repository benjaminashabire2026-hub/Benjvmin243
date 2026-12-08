# Start ECOCAUSAL AI backend on a trusted private LAN only.
$ErrorActionPreference = "Stop"
$Python = Join-Path $PSScriptRoot "..\.venv\Scripts\python.exe"
$TokenFile = Join-Path $PSScriptRoot "..\.api-token"
if (-not (Test-Path $Python)) { throw "Virtual environment missing. Run backend/scripts/setup_windows.ps1 first." }
if (-not (Test-Path $TokenFile)) { throw "API token missing. Rerun backend/scripts/setup_windows.ps1." }
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) { throw "Ollama is not installed or not on PATH." }

$env:ECOCAUSAL_MODEL_STRATEGY = "local_first"
$env:ECOCAUSAL_LOCAL_BASE_URL = "http://127.0.0.1:11434/v1"
$env:ECOCAUSAL_LOCAL_MODEL = "qwen3:1.7b"
$visionInstalled = (ollama list | Select-String -Pattern "^moondream\s").Count -gt 0
if ($visionInstalled) {
    $env:ECOCAUSAL_VISION_MODEL = "moondream"
} else {
    $env:ECOCAUSAL_VISION_MODEL = ""
    Write-Host "Vision model not installed. To enable camera analysis, run: ollama pull moondream"
}
$env:ECOCAUSAL_API_TOKEN = (Get-Content $TokenFile -Raw).Trim()
$env:ECOCAUSAL_CLOUD_BASE_URL = ""
$env:ECOCAUSAL_CLOUD_MODEL = ""
$env:ECOCAUSAL_CLOUD_API_KEY = ""

Write-Host "Ollama models currently installed:"
ollama list
Write-Host "Starting protected API on trusted private Wi-Fi. Keep this window open."
Write-Host "Laptop health: http://127.0.0.1:8000/health"
Write-Host "Phone backend: http://<LAPTOP-LAN-IP>:8000"
Write-Host "Private API token (enter only in your ECOCAUSAL app; do not share):"
Write-Host $env:ECOCAUSAL_API_TOKEN
& $Python -m uvicorn app.main:app --app-dir (Join-Path $PSScriptRoot "..") --host 0.0.0.0 --port 8000
