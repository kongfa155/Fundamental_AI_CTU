$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$python = Join-Path $dir ".venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
  Write-Error "Chưa có virtualenv tại $python."
}

& $python -m uvicorn server:app --app-dir $dir --host 0.0.0.0 --port 8000
