# Start Raja Club Athletic — backend + frontend for local demo
$root = $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $backend "frontend"

Write-Host "Starting Django API on http://localhost:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; .\venv\Scripts\python manage.py runserver 8000"

Start-Sleep -Seconds 3

Write-Host "Starting React app on http://localhost:3000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm start"

Write-Host ""
Write-Host "Open: http://localhost:3000/welcome" -ForegroundColor Cyan
Write-Host "Login: president / president123" -ForegroundColor Yellow
