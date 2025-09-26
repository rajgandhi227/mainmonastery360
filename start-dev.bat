@echo off
echo ========================================
echo   Monastery 360 Development Environment
echo ========================================
echo.

echo Checking if dependencies are installed...
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed.
)

if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
) else (
    echo Backend dependencies already installed.
)

echo.
echo Starting backend server...
start "Backend Server" cmd /k "cd backend && npm start"

echo.
echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo Starting frontend development server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo   Servers are starting...
echo ========================================
echo Frontend: https://localhost:8080
echo Backend:  http://localhost:5000
echo.
echo Note: The frontend uses HTTPS with self-signed certificates.
echo You may need to accept the security warning in your browser.
echo.
echo Press any key to exit this window...
pause > nul
