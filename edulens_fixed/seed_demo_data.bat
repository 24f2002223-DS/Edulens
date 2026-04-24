@echo off
title Load Demo Data
color 0D
echo ========================================
echo   Loading Demo Data into Database...
echo ========================================
echo.
cd /d "%~dp0backend"
pip install -r requirements.txt --quiet
python seed_data.py
echo.
echo ========================================
echo   Done! You can now login with:
echo   Email:    teacher@edulens.com
echo   Password: password123
echo ========================================
pause
