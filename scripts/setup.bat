@echo off
REM Smart Comments Setup Script for Windows
REM This script sets up the development environment for both backend and frontend

echo Setting up Smart Comments Development Environment...

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Python 3 is not installed. Please install Python 3.11+
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Node.js is not installed. Please install Node.js 18+
    exit /b 1
)

echo Prerequisites check passed

REM Setup Backend
echo.
echo Setting up Backend...
cd backend

REM Create virtual environment
echo Creating Python virtual environment...
python -m venv venv

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    (
        echo SECRET_KEY=dev-secret-key-change-in-production
        echo DEBUG=True
        echo ALLOWED_HOSTS=localhost,127.0.0.1
        echo CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
        echo CLASSIFICATION_MODE=rule_based
    ) > .env
)

REM Run migrations
echo Running database migrations...
python manage.py migrate

REM Seed database
echo Seeding database with sample data...
python manage.py seed_data

echo Backend setup complete

REM Setup Frontend
echo.
echo Setting up Frontend...
cd ..\frontend

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    echo REACT_APP_API_URL=http://localhost:8000/api > .env
)

REM Install dependencies
echo Installing Node.js dependencies...
call npm install

echo Frontend setup complete

REM Return to root directory
cd ..

echo.
echo Setup complete!
echo.
echo To start the application:
echo   Backend:  cd backend ^&^& venv\Scripts\activate ^&^& python manage.py runserver
echo   Frontend: cd frontend ^&^& npm start
echo.
echo   Or use Docker: docker-compose up
echo.
echo Access the application:
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:8000/api
echo   Admin Panel: http://localhost:8000/admin

pause

