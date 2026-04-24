@echo off
title EduLens App (QR Code)
color 0B

echo ========================================
echo   EduLens App - QR Code Generator
echo ========================================
echo.

cd /d "%~dp0frontend"

echo Cleaning old packages...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo Installing packages (~2 minutes, please wait)...
call npm install

echo.
echo ========================================
echo   IMPORTANT BEFORE SCANNING QR CODE:
echo.
echo   1. Phone and laptop on SAME WiFi!
echo   2. Install "Expo Go" on your phone
echo      (free on Google Play Store)
echo   3. Open Expo Go and scan the QR code
echo ========================================
echo.

call npx expo start --tunnel

pause
