@echo off
chcp 65001 >nul
title Eduka+ Web 2.0 — Classroom Server
cd /d "%~dp0"

set "PORT=%~1"
if "%PORT%"=="" set "PORT=3000"

echo ========================================================
echo   Eduka+ Web 2.0 — Local Classroom Server
echo ========================================================
echo.

if not exist "node_modules" (
  echo [1/3] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo ERROR: npm install failed.
    pause
    exit /b 1
  )
)

if not exist ".next\BUILD_ID" (
  echo [2/3] Building production bundle...
  call npm run build
  if errorlevel 1 (
    echo ERROR: npm run build failed.
    pause
    exit /b 1
  )
)

echo [3/3] Starting server on port %PORT%...
echo.
echo   This PC (Student Login):  http://localhost:%PORT%/student/login
echo   This PC (Teacher Panel):  http://localhost:%PORT%/teacher
echo   This PC (Admin Panel):    http://localhost:%PORT%/admin
echo.
echo   LAN addresses for student PCs:
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -ExpandProperty IPAddress"`) do (
  echo     http://%%i:%PORT%/student/login
)
echo.
echo   Default Admin login: admin / admin123
echo   Press Ctrl+C to stop the server.
echo ========================================================
echo.

call npx next start -H 0.0.0.0 -p %PORT%
echo.
pause
