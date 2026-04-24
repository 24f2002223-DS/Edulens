@echo off
title Find My IP Address
color 0E
echo ========================================
echo   Your Laptop's IP Address:
echo ========================================
echo.
ipconfig | findstr /i "IPv4"
echo.
echo   Copy the IP address shown above
echo   (usually looks like 192.168.x.x)
echo.
echo   Then open: frontend\utils\api.js
echo   Replace YOUR_LAPTOP_IP with that number
echo ========================================
pause
