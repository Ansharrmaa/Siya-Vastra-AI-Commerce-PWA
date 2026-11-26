$BASE = $PSScriptRoot
Set-Location $BASE
Write-Host "Starting Vite React Frontend on http://localhost:5173..."
npm run dev -- --host
