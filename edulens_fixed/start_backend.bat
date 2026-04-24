@echo off
title EduLens Backend
color 0A

echo ========================================
echo   EduLens Backend Starting...
echo ========================================
echo.

cd /d "%~dp0backend"

echo Installing required packages (first time only)...
call pip install -r requirements.txt --quiet

echo.
echo ========================================
echo   Backend is RUNNING at:
echo   http://localhost:8000
echo.
echo   Keep this window OPEN!
echo   Press Ctrl+C to stop
echo ========================================
echo.

call uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
