@echo off
echo ===================================================
echo Starting Missing Person Finder System
echo ===================================================

echo.
echo Launching Backend Server...
cd backend
start "Missing Person Backend" cmd /k "npm run dev"
cd ..

echo.
echo Launching Frontend Client...
cd frontend
start "Missing Person Frontend" cmd /k "npm run dev"
cd ..

echo.
echo Both services are starting up!
echo You can close this window, but do not close the other two pop-up windows.
echo.
pause
