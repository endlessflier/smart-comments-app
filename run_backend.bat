@echo off
echo Setting up and running backend...
cd backend
call venv\Scripts\activate
echo Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo Error installing dependencies. Please check requirements.txt
    pause
    exit /b 1
)
echo.
echo Creating migrations...
python manage.py makemigrations
if errorlevel 1 (
    echo Error creating migrations
    pause
    exit /b 1
)
echo.
echo Running database migrations...
python manage.py migrate
if errorlevel 1 (
    echo Error running migrations
    pause
    exit /b 1
)
echo.
echo Seeding database...
python manage.py seed_data
echo.
echo Starting Django server on http://localhost:8000
echo Press Ctrl+C to stop
python manage.py runserver

