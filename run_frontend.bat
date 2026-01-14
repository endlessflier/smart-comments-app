@echo off
echo Setting up and running frontend...
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install --legacy-peer-deps
    if errorlevel 1 (
        echo Error installing dependencies
        pause
        exit /b 1
    )
    echo.
    echo Fixing ajv dependency issue...
    call npm install ajv@^8.12.0 --legacy-peer-deps --save-dev
)
echo.
echo Starting React app on http://localhost:3000
echo Press Ctrl+C to stop
call npm start

