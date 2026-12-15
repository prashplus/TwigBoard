$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

Write-Host "==> Installing backend dependencies..."
Push-Location "$RootDir\backend"
uv sync
Pop-Location

Write-Host "==> Installing frontend dependencies..."
Push-Location "$RootDir\frontend"
npm install
Pop-Location

Write-Host "==> Starting backend (port 8000) and frontend (port 5173)..."

$backend = Start-Process -NoNewWindow -PassThru -FilePath "uv" -ArgumentList "run", "uvicorn", "app.main:app", "--reload", "--port", "8000" -WorkingDirectory "$RootDir\backend"
$frontend = Start-Process -NoNewWindow -PassThru -FilePath "npm" -ArgumentList "run", "dev" -WorkingDirectory "$RootDir\frontend"

try {
    Write-Host "Press Ctrl+C to stop..."
    Wait-Process -Id $backend.Id, $frontend.Id
} finally {
    Stop-Process -Id $backend.Id -ErrorAction SilentlyContinue
    Stop-Process -Id $frontend.Id -ErrorAction SilentlyContinue
}
