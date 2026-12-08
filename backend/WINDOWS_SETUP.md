

## Windows 11 setup (8 GB RAM)

A small local model profile is provided for memory-constrained laptops.

1. Install Python 3.11 or newer: https://www.python.org/downloads/windows/
2. Install Ollama for Windows: https://ollama.com/download
3. Open PowerShell in the repository root.
4. Run:
   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\backend\scripts\setup_windows.ps1
   ```
5. Start the backend:
   ```powershell
   .\backend\scripts\run_windows.ps1
   ```

The setup script selects `qwen3:1.7b` as a conservative starting point for an 8 GB machine. Actual speed depends on available memory, CPU/GPU, and other running applications. Close memory-heavy apps before running inference.

The backend binds to `0.0.0.0:8000` for phone testing on the same trusted Wi-Fi. This development API currently has no user authentication: **do not use public Wi-Fi, port-forward it, or expose it to the public internet.** For production, add authentication, TLS, rate limiting, request-size controls, and abuse protection first.

From the laptop, test:
- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/v1/providers`

The phone must use the laptop's private LAN IPv4 address (not `127.0.0.1`). Find it with `ipconfig` in PowerShell. Both devices must be on the same trusted Wi-Fi. Windows Firewall may ask whether to allow Python on a private network; allow only on a trusted private network if you choose to test from the phone.

Cloud fallback remains disabled in the launcher. No API key is needed for local Ollama.
