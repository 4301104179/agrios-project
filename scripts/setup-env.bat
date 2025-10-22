@echo off
echo Setting up environment files...

REM Check if .env already exists
if exist ".env" (
    echo Warning: .env file already exists!
    set /p overwrite="Do you want to overwrite it? (y/N): "
    if /i not "%overwrite%"=="y" (
        echo Setup cancelled.
        exit /b 1
    )
)

REM Copy example file to .env
if exist "src\config\env.example" (
    copy "src\config\env.example" ".env" >nul
    echo Created .env file
) else (
    echo Error: Example file not found!
    exit /b 1
)

REM Copy example file to .env.local
copy "src\config\env.example" ".env.local" >nul
echo Created .env.local file

echo.
echo Environment setup completed!
echo Please review and update the values in .env file
echo Run "npm run dev" to start the development server
pause
