@echo off
setlocal
cd /d "%~dp0"

if not exist ".env" (
    if exist ".env.example" (
        copy /Y ".env.example" ".env" >nul
        echo Created .env from .env.example. Update DB_PASSWORD if your MySQL root user has a password.
    )
)

set "PY_CMD=python"
where python >nul 2>&1
if errorlevel 1 (
    echo Python is required on PATH.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Creating Python virtual environment in .venv...
    %PY_CMD% -m venv .venv
    if errorlevel 1 (
        echo Failed to create virtual environment. Trying active Python directly...
        goto run_app
    )
)

echo Installing Flask and MySQL dependencies...
".venv\Scripts\pip.exe" install -r "backend\requirements.txt"

:run_app
if exist ".venv\Scripts\python.exe" (
    set "PY_CMD=.venv\Scripts\python.exe"
)

echo Starting UdyamSetu Python Flask Application at http://127.0.0.1:5000 ...
%PY_CMD% run.py
pause
