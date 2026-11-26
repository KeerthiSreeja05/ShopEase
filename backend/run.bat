@echo off
echo ===================================================
echo Starting ShopEase FastAPI Backend (Port 8000)...
echo ===================================================
cd /d "%~dp0"
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
pause
