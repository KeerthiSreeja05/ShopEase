@echo off
echo ===================================================
echo          Starting ShopEase Full-Stack Application
echo ===================================================
echo.
echo 1. Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "ShopEase Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000"

echo 2. Launching React Frontend on http://localhost:3000 ...
start "ShopEase Frontend (React + Vite)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo.
echo ===================================================
echo Both Backend and Frontend have been launched in separate windows!
echo - Storefront: http://localhost:3000
echo - API Docs:   http://127.0.0.1:8000/docs
echo ===================================================
pause
