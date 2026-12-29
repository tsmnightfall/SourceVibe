@echo off
rem Chay SourceVibe voi backend Node + TypeScript + Express (ban goc)
cd /d "%~dp0"

rem Dong backend PHP/Laravel con mo (chung port 4000)
docker compose stop backend-laravel backend-php 2>nul

docker compose up backend backend-frontend db --build -d

echo.
echo   Frontend:  http://localhost:4200
echo   API:       http://localhost:4000/api
echo   Swagger:   http://localhost:4000/api/docs
pause
