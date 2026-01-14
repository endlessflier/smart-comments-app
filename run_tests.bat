@echo off
echo ========================================
echo Running Smart Comments App Tests
echo ========================================
echo.

echo [1/2] Running Backend Tests...
echo ========================================
cd backend
call venv\Scripts\activate
python manage.py test --verbosity=2
set BACKEND_RESULT=%ERRORLEVEL%
cd ..

echo.
echo ========================================
echo [2/2] Running Frontend Tests...
echo ========================================
cd frontend
call npm test -- --watchAll=false
set FRONTEND_RESULT=%ERRORLEVEL%
cd ..

echo.
echo ========================================
echo Test Results Summary
echo ========================================
if %BACKEND_RESULT%==0 (
    echo Backend Tests: PASSED ✓
) else (
    echo Backend Tests: FAILED ✗
)

if %FRONTEND_RESULT%==0 (
    echo Frontend Tests: PASSED ✓
) else (
    echo Frontend Tests: FAILED ✗
)

echo.
if %BACKEND_RESULT%==0 if %FRONTEND_RESULT%==0 (
    echo All tests PASSED! ✓
    exit /b 0
) else (
    echo Some tests FAILED! ✗
    exit /b 1
)
pause

