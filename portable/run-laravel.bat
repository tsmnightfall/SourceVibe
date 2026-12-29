@echo off
rem Chay SourceVibe voi backend Laravel 12 (mon PFL)
cd /d "%~dp0"

docker compose up backend-laravel backend-frontend db --build -d

echo.
echo   Frontend:  http://localhost:4200
echo   API:       http://localhost:4000/api
echo   Admin:     admin@sourcevibe.com / Admin@123
echo   (Tat: dong cua so nay khong duoc, chay stop-all.bat)
pause
